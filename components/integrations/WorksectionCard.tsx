/**
 * components/integrations/WorksectionCard.tsx — картка Worksection у хабі
 * інтеграцій (worksection-2way §A4, §E3, §F4, §I, §J4, §M2).
 *
 * Три стани власника акаунта:
 *  1. форма ключа (host + key) → `POST /integrations/` з `flow:"ws_mirror"`;
 *  2. список WS-проєктів з «Увімкнути» / «Вимкнути»;
 *  3. майстер увімкнення: новий / існуючий проєкт → попередній перегляд →
 *     «Підтвердити».
 * Далі: люди (E), відображення привʼязки (I), конфлікти (F), помилки черги (J).
 *
 * Хто не власник акаунта, бачить лише свої дзеркальні проєкти зі зведень
 * (`ProjectSummary.integration`) — без форми ключа й без керування.
 *
 * Сервер реалізується паралельно — шляхи й форми відповідей рівно за
 * контрактом. Legacy-підключення Worksection (без `flow`) тут не
 * показуються: вони лишаються в «Інших сервісах».
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Text, View } from 'react-native';
import { router } from 'expo-router';

import { apiFetch } from '@/store/api';
import { useI18n } from '@/store/i18n';
import { fetchWorkspaceProjects, getWorkspaceProjects, type ProjectSummary } from '@/store/project-sync';
import { useProjectIntegrations } from '@/hooks/use-project-integrations';
import { useAuth } from '@/store/auth';
import { integrationCodeMessage, integrationErrorMessage, INTEGRATION_HOST_EXAMPLES } from '@/utils/integrationErrors';
import {
  DEFAULT_WS_DISPLAY, normalizeDisplay, WS_CARD_FIELDS, type WsCardField, type WsDisplay,
} from '@/utils/integrationDisplay';
import { isWsMirrorConnection } from '@/utils/wsTask';
import { fontFamily } from '@/constants/theme';
import {
  HubButton, HubCard, HubChips, HubError, HubField, HubNote, HubRow, HubSection, HubToggle, fill, useHubTheme,
} from './hubKit';
import { WsConflictSheet, wsConflictFieldLabel, type WsConflict } from './WsConflictSheet';

// ─── Форми відповідей сервера (контракт A2/E2/J2) ────────────────────────────

export interface WsMirrorSource { id: string; external_id?: string; label: string; enabled: boolean; conflicts: number; config?: Record<string, unknown> }
export interface WsMirrorConnection {
  id: string; label: string; provider: string; state: string; error_code: string; last_success: string | null;
  sources: WsMirrorSource[];
  people_summary?: { mapped: number; unmatched: number };
  webhook?: { state?: string } | null;
  people?: WsPerson[];
}
export interface WsProjectRow {
  wsProjectId: string; name: string; sourceId: string | null; enabled: boolean;
  flowiProject: { id: string; name: string } | null; errorCode: string;
  counts?: { linked: number; conflicts: number; pending: number; dead: number };
}
export interface WsPerson { wsUserId: string; name: string; email?: string; flowiUserId: string | null; match: 'auto' | 'manual' | 'none' | string }
export interface WsPeopleResponse { people: WsPerson[]; flowiUsers: { id: string; label: string; email?: string }[]; refreshedAt?: string }
export interface WsPreview {
  token: string; count: number; items: { id: string; title: string; archived?: boolean }[]; truncated: boolean;
  project: { mode: 'new'; name: string } | { mode: 'existing'; id: string; name: string; localTasksKept: number };
  people?: { unmatched: { wsUserId: string; name: string }[] };
}
export interface WsOutboxItem { id: string; op: string; taskId: string; title: string; attempts: number; lastErrorCode: string; nextAttemptAt: string | null; deadAt: string | null }

type Wizard = {
  row: WsProjectRow; target: 'new' | 'existing'; projectId: string | null; preview: WsPreview | null;
  /**
   * Повторне ввімкнення вимкненої привʼязки: сервер приймає лише той самий
   * Flowi-проєкт (`ws_binding_project_fixed`), тож ціль зафіксовано.
   */
  fixed: boolean;
};

/**
 * Початок майстра для рядка WS-проєкту. Вимкнена привʼязка, що досі має
 * Flowi-проєкт (`flowiProject` при `enabled=false`), вмикається лише в нього
 * (A2, `preview_binding` → `ws_binding_project_fixed`).
 */
export function wizardFor(row: WsProjectRow): Wizard {
  if (!row.enabled && row.flowiProject) {
    return { row, target: 'existing', projectId: row.flowiProject.id, preview: null, fixed: true };
  }
  return { row, target: 'new', projectId: null, preview: null, fixed: false };
}

/** Проєкти, до яких можна привʼязати WS: я owner і привʼязки ще немає. */
export function ownedUnboundProjects(list: readonly ProjectSummary[]): ProjectSummary[] {
  return list.filter(p => p.role === 'owner' && !p.archived_at && !p.integration);
}

export function webhookText(state: string | undefined, tr: ReturnType<typeof useI18n>['tr']): string {
  const h = tr.integrationsHub;
  if (state === 'active') return h.wsWebhookActive;
  if (state === 'unavailable') return h.wsWebhookUnavailable;
  if (state === 'failed') return h.wsWebhookFailed;
  return '';
}

export function WorksectionCard() {
  const { tr } = useI18n();
  const h = tr.integrationsHub;
  const { t, text, sub } = useHubTheme();
  const { user } = useAuth();
  const integrations = useProjectIntegrations();

  const [loaded, setLoaded] = useState(false);
  const [connections, setConnections] = useState<WsMirrorConnection[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [projects, setProjects] = useState<WsProjectRow[] | null>(null);
  const [summaries, setSummaries] = useState<ProjectSummary[]>([]);
  const [host, setHost] = useState('');
  const [key, setKey] = useState('');
  const [label, setLabel] = useState('');
  const [reconnecting, setReconnecting] = useState(false);
  const [wizard, setWizard] = useState<Wizard | null>(null);
  const [people, setPeople] = useState<WsPeopleResponse | null>(null);
  const [showPeople, setShowPeople] = useState(false);
  const [displayFor, setDisplayFor] = useState<string | null>(null);
  const [displayDraft, setDisplayDraft] = useState<WsDisplay>(DEFAULT_WS_DISPLAY);
  const [conflicts, setConflicts] = useState<WsConflict[]>([]);
  const [openConflict, setOpenConflict] = useState<WsConflict | null>(null);
  const [dead, setDead] = useState<WsOutboxItem[]>([]);
  const [webhookState, setWebhookState] = useState<string | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const active = connections.find(c => c.id === activeId) ?? null;

  const run = useCallback(async (fn: () => Promise<void>) => {
    setBusy(true); setError(''); setNotice('');
    try { await fn(); } catch (e) { setError(integrationErrorMessage(e, tr, 'worksection')); } finally { setBusy(false); }
  }, [tr]);

  const loadAccount = useCallback(async (conn: WsMirrorConnection) => {
    // Список WS-проєктів — живий запит до WS (ключ, ліміт 1 запит/с): збій
    // показуємо текстом коду, а не як «проєктів немає».
    let projectError: unknown = null;
    const [projectRes, historyRes, deadRes] = await Promise.all([
      apiFetch<{ projects: WsProjectRow[] }>(`/integrations/${conn.id}/worksection/projects/`).catch(e => { projectError = e; return null; }),
      apiFetch<{ conflicts: WsConflict[] }>(`/integrations/${conn.id}/history/`).catch(() => null),
      apiFetch<{ items: WsOutboxItem[] }>(`/integrations/${conn.id}/outbox/?state=dead`).catch(() => null),
    ]);
    if (projectError) setError(integrationErrorMessage(projectError, tr, 'worksection'));
    setProjects(projectRes ? projectRes.projects ?? [] : null);
    setConflicts(historyRes?.conflicts ?? []);
    setDead(deadRes?.items ?? []);
  }, [tr]);

  const load = useCallback(async () => {
    const [res, list] = await Promise.all([
      apiFetch<{ connections: WsMirrorConnection[]; can_manage?: boolean }>('/integrations/?flow=ws_mirror'),
      getWorkspaceProjects(),
    ]);
    const mirror = (res.connections ?? []).filter(isWsMirrorConnection);
    setConnections(mirror);
    setSummaries(list);
    const next = mirror.find(c => c.id === activeId) ?? mirror[0] ?? null;
    setActiveId(next?.id ?? null);
    if (next) {
      setWebhookState(prev => next.webhook?.state ?? prev);
      await loadAccount(next);
    } else {
      setProjects(null);
    }
    setLoaded(true);
  }, [activeId, loadAccount]);

  useEffect(() => { void load().catch(e => { setLoaded(true); setError(integrationErrorMessage(e, tr, 'worksection')); }); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const connect = () => void run(async () => {
    const body = { provider: 'worksection', flow: 'ws_mirror', label: label.trim() || 'Worksection', credentials: { host: host.trim(), key } };
    const created = reconnecting && active
      ? await apiFetch<WsMirrorConnection>(`/integrations/${active.id}/reconnect/`, { method: 'POST', body: { credentials: { host: host.trim(), key } } })
      : await apiFetch<WsMirrorConnection>('/integrations/', { method: 'POST', body });
    setKey(''); setHost(''); setLabel(''); setReconnecting(false);
    setActiveId(created.id);
    if (created.error_code === 'ws_owner_not_mapped') {
      setNotice(h.wsOwnerNotMapped);
      setShowPeople(true);
    }
    await load();
    if (created.error_code === 'ws_owner_not_mapped') await loadPeople(created.id);
  });

  const loadPeople = useCallback(async (id: string) => {
    setPeople(await apiFetch<WsPeopleResponse>(`/integrations/${id}/people/`));
  }, []);

  const setPerson = (wsUserId: string, flowiUserId: string | null) => {
    if (!active) return;
    void run(async () => {
      setPeople(await apiFetch<WsPeopleResponse>(`/integrations/${active.id}/people/`, { method: 'PUT', body: { [wsUserId]: flowiUserId } }));
      await load();
    });
  };

  const startWizard = (row: WsProjectRow) => { setWizard(wizardFor(row)); setError(''); };

  const preview = () => {
    if (!active || !wizard) return;
    void run(async () => {
      const body = wizard.target === 'new' ? { target: 'new' } : { target: 'existing', projectId: wizard.projectId };
      const res = await apiFetch<WsPreview>(`/integrations/${active.id}/worksection/projects/${encodeURIComponent(wizard.row.wsProjectId)}/preview/`, { method: 'POST', body });
      setWizard(w => (w ? { ...w, preview: res } : w));
    });
  };

  const confirm = () => {
    if (!active || !wizard?.preview) return;
    void run(async () => {
      const res = await apiFetch<{ sourceId: string; projectId: string; counts?: { created?: number }; webhook?: { state?: string } }>(
        `/integrations/${active.id}/worksection/projects/${encodeURIComponent(wizard.row.wsProjectId)}/confirm/`,
        { method: 'POST', body: { token: wizard.preview!.token } },
      );
      setWizard(null);
      if (res.webhook?.state) setWebhookState(res.webhook.state);
      await fetchWorkspaceProjects();
      await load();
      setNotice(fill(h.wsEnabledNotice, { count: res.counts?.created ?? 0 }));
    });
  };

  const disable = (row: WsProjectRow) => {
    if (!active) return;
    Alert.alert(row.name, h.wsDisableConfirm, [
      { text: tr.cancel, style: 'cancel' },
      { text: h.wsDisable, style: 'destructive', onPress: () => void run(async () => {
        const res = await apiFetch<{ ok: boolean; webhook?: { state?: string } }>(`/integrations/${active.id}/worksection/projects/${encodeURIComponent(row.wsProjectId)}/disable/`, { method: 'POST' });
        if (res.webhook?.state) setWebhookState(res.webhook.state);
        await fetchWorkspaceProjects();
        await load();
      }) },
    ]);
  };

  const disconnect = () => {
    if (!active) return;
    Alert.alert(h.wsDisconnect, h.wsDisconnectConfirm, [
      { text: tr.cancel, style: 'cancel' },
      { text: h.wsDisconnect, style: 'destructive', onPress: () => void run(async () => {
        await apiFetch(`/integrations/${active.id}/`, { method: 'DELETE' });
        setActiveId(null);
        await fetchWorkspaceProjects();
        await load();
      }) },
    ]);
  };

  const openDisplay = (row: WsProjectRow) => {
    if (displayFor === row.sourceId) { setDisplayFor(null); return; }
    // Джерело правди — `sources[].config.display` акаунта (`GET /?flow=ws_mirror`);
    // кешоване зведення проєкту — запасний варіант.
    const source = active?.sources.find(s => s.id === row.sourceId);
    const summary = row.flowiProject ? integrations[row.flowiProject.id] : undefined;
    setDisplayDraft(normalizeDisplay((source?.config as { display?: unknown } | undefined)?.display ?? summary?.display));
    setDisplayFor(row.sourceId);
  };

  const patchDisplay = (patch: Partial<WsDisplay>) => {
    if (!active || !displayFor) return;
    const sid = displayFor;
    setDisplayDraft(d => ({ ...d, ...patch }));
    void run(async () => {
      const res = await apiFetch<WsDisplay | { display: WsDisplay }>(`/integrations/${active.id}/sources/${sid}/display/`, { method: 'PATCH', body: patch });
      const full = (res && typeof res === 'object' && 'display' in res) ? (res as { display: WsDisplay }).display : res as WsDisplay;
      setDisplayDraft(normalizeDisplay(full));
      await fetchWorkspaceProjects();
    });
  };

  const retry = (item: WsOutboxItem) => {
    if (!active) return;
    void run(async () => {
      await apiFetch(`/integrations/${active.id}/outbox/${item.id}/retry/`, { method: 'POST' });
      await loadAccount(active);
    });
  };

  const peopleNames = useMemo(() => Object.fromEntries((people?.people ?? []).map(p => [p.wsUserId, p.name])), [people]);
  const mirrorSourceIds = useMemo(() => new Set((active?.sources ?? []).map(s => s.id)), [active]);
  const accountConflicts = conflicts.filter(c => !c.source || mirrorSourceIds.has(c.source));

  // Дзеркальні проєкти, де я лише учасник — для читання.
  const memberMirrors = summaries.filter(p => p.integration?.provider === 'worksection' && !integrations[p.id]?.isAccountOwner && !connections.some(c => c.id === integrations[p.id]?.connectionId));
  const ownable = ownedUnboundProjects(summaries);
  const userId = String(user?.id ?? '');
  // A4: учасник чужого дзеркала бачить картку лише для читання; форма ключа —
  // лише за явним «Підключити свій акаунт» (щоб не заблокувати власний акаунт).
  const [ownKeyForm, setOwnKeyForm] = useState(false);
  const showKeyForm = loaded && !active && (ownKeyForm || memberMirrors.length === 0);
  const openConflictSheet = (c: WsConflict) => {
    setOpenConflict(c);
    // Імена WS-людей для поля «Виконавець» (інакше — сирі WS id).
    if (!people && active) void loadPeople(active.id).catch(() => {});
  };

  const keyForm = (
    <View style={{ gap: 10 }}>
      <HubField label={tr.integrationForm.connectionLabel} value={label} onChange={setLabel} placeholder="Acme" maxLength={120} />
      <HubField label={h.wsKeyHost} value={host} onChange={setHost} keyboardType="url" placeholder={INTEGRATION_HOST_EXAMPLES.worksection} />
      <HubField label={h.wsKeyKey} value={key} onChange={setKey} secret />
      <HubRow>
        <HubButton label={h.wsConnect} tone="primary" disabled={busy || !host.trim() || !key} onPress={connect} />
        {reconnecting ? <HubButton label={tr.cancel} onPress={() => { setReconnecting(false); setKey(''); }} /> : null}
      </HubRow>
      <HubNote text={h.wsKeyHint} />
    </View>
  );

  return (
    <HubCard title={h.cardWorksection} subtitle={active ? active.label : undefined} testID="ws-card">
      {busy ? <ActivityIndicator accessibilityLabel={h.cardWorksection} color={text} /> : null}
      <HubError text={error} />
      <HubNote text={notice} tone="text" />

      {showKeyForm ? keyForm : null}
      {loaded && !active && !showKeyForm ? (
        <HubRow><HubButton label={h.wsConnectOwn} onPress={() => setOwnKeyForm(true)} /></HubRow>
      ) : null}

      {active ? (
        <>
          {connections.length > 1 ? (
            <HubChips>
              {connections.map(c => (
                <HubButton key={c.id} label={c.label} active={c.id === active.id} onPress={() => { setActiveId(c.id); setWizard(null); void run(() => loadAccount(c)); }} />
              ))}
            </HubChips>
          ) : null}
          {active.error_code ? <HubError text={integrationCodeMessage(active.error_code, tr, 'worksection')} /> : null}
          {active.people_summary ? (
            <HubNote text={`${h.wsPeople}: ${active.people_summary.mapped} · ${h.wsPeopleUnmatched}: ${active.people_summary.unmatched}`} />
          ) : null}
          <HubNote text={webhookText(webhookState, tr)} />
          {reconnecting ? keyForm : null}

          {/* 2. Список WS-проєктів */}
          <HubSection title={h.wsProjects}>
            {projects && projects.length === 0 ? <HubNote text={h.wsNoProjects} /> : null}
            {(projects ?? []).map(row => (
              <View key={row.wsProjectId} style={{ gap: 6, paddingVertical: 6 }}>
                <Text style={{ color: text, fontFamily: fontFamily.semibold }}>{row.name}</Text>
                {row.enabled && row.flowiProject ? <Text style={{ color: sub }}>→ {row.flowiProject.name}</Text> : null}
                {row.enabled && row.counts ? <HubNote text={fill(h.wsCounts, row.counts)} /> : null}
                {row.errorCode ? <HubError text={integrationCodeMessage(row.errorCode, tr, 'worksection')} /> : null}
                <HubRow>
                  {row.enabled ? (
                    <>
                      <HubButton label={h.wsDisable} tone="danger" disabled={busy} onPress={() => disable(row)} />
                      {row.sourceId ? <HubButton label={h.wsDisplay} active={displayFor === row.sourceId} disabled={busy} onPress={() => openDisplay(row)} /> : null}
                      {row.flowiProject ? <HubButton label={row.flowiProject.name} onPress={() => router.push(`/project/${encodeURIComponent(row.flowiProject!.id)}/tasks` as never)} /> : null}
                    </>
                  ) : (
                    <HubButton label={h.wsEnable} tone="primary" disabled={busy} onPress={() => startWizard(row)} />
                  )}
                </HubRow>

                {/* 3. Майстер увімкнення */}
                {wizard?.row.wsProjectId === row.wsProjectId ? (
                  <View style={{ gap: 8, padding: 12, borderRadius: 12, backgroundColor: t.surface.subtle }}>
                    {wizard.fixed ? (
                      <HubNote tone="text" text={fill(h.wsReenableFixed, { name: wizard.row.flowiProject?.name ?? '' })} />
                    ) : (
                    <HubChips>
                      <HubButton label={h.wsTargetNew} active={wizard.target === 'new'} onPress={() => setWizard(w => (w ? { ...w, target: 'new', projectId: null, preview: null } : w))} />
                      <HubButton label={h.wsTargetExisting} active={wizard.target === 'existing'} onPress={() => setWizard(w => (w ? { ...w, target: 'existing', preview: null } : w))} />
                    </HubChips>
                    )}
                    {wizard.target === 'existing' && !wizard.fixed ? (
                      ownable.length ? (
                        <>
                          <HubNote text={h.wsPickProject} />
                          <HubChips>
                            {ownable.map(p => (
                              <HubButton key={p.id} label={p.name} active={wizard.projectId === p.id} onPress={() => setWizard(w => (w ? { ...w, projectId: p.id, preview: null } : w))} />
                            ))}
                          </HubChips>
                        </>
                      ) : <HubNote text={h.wsNoOwnedProjects} />
                    ) : null}
                    <HubRow>
                      <HubButton label={h.wsPreview} disabled={busy || (wizard.target === 'existing' && !wizard.projectId)} onPress={preview} />
                      <HubButton label={tr.cancel} onPress={() => setWizard(null)} />
                    </HubRow>
                    {wizard.preview ? (
                      <View style={{ gap: 6 }}>
                        <Text style={{ color: text, fontFamily: fontFamily.semibold }}>{fill(h.wsPreviewCount, { count: wizard.preview.count })}</Text>
                        {wizard.preview.project.mode === 'existing' ? (
                          <HubNote tone="text" text={fill(h.wsLocalTasksKept, { count: wizard.preview.project.localTasksKept })} />
                        ) : null}
                        {wizard.preview.items.slice(0, 100).map(item => (
                          <Text key={item.id} numberOfLines={1} style={{ color: item.archived ? sub : text }}>• {item.title}</Text>
                        ))}
                        {wizard.preview.truncated ? <HubNote text={h.wsPreviewTruncated} /> : null}
                        {wizard.preview.people?.unmatched.length ? (
                          <HubNote tone="warning" text={fill(h.wsUnmatchedPeople, { names: wizard.preview.people.unmatched.map(p => p.name).join(', ') })} />
                        ) : null}
                        <HubButton label={h.wsConfirm} tone="primary" disabled={busy} onPress={confirm} />
                      </View>
                    ) : null}
                  </View>
                ) : null}

                {/* Відображення привʼязки (I) */}
                {displayFor && displayFor === row.sourceId ? (
                  <DisplayEditor value={displayDraft} onChange={patchDisplay} disabled={busy} />
                ) : null}
              </View>
            ))}
          </HubSection>

          {/* Люди (E3) */}
          <HubSection title={h.wsPeople}>
            <HubRow>
              <HubButton label={showPeople ? tr.close : h.wsPeople} active={showPeople} onPress={() => {
                const next = !showPeople; setShowPeople(next);
                if (next && !people) void run(() => loadPeople(active.id));
              }} />
              {showPeople ? <HubButton label={h.wsPeopleRefresh} disabled={busy} onPress={() => void run(async () => {
                setPeople(await apiFetch<WsPeopleResponse>(`/integrations/${active.id}/people/refresh/`, { method: 'POST' }));
                await load();
              })} /> : null}
            </HubRow>
            {showPeople && people ? people.people.map(person => (
              <View key={person.wsUserId} style={{ gap: 4, paddingVertical: 4 }}>
                <Text style={{ color: text }}>
                  {person.name}{person.email ? ` · ${person.email}` : ''}{'  '}
                  <Text style={{ color: sub, fontSize: 12 }}>
                    {person.flowiUserId ? (person.match === 'manual' ? h.wsPeopleManual : h.wsPeopleAuto) : h.wsPeopleUnmatched}
                  </Text>
                </Text>
                <HubChips>
                  <HubButton label={h.wsPersonNone} active={!person.flowiUserId} disabled={busy} onPress={() => setPerson(person.wsUserId, null)} />
                  {people.flowiUsers.map(u => (
                    <HubButton
                      key={u.id}
                      label={u.label}
                      active={person.flowiUserId === u.id}
                      disabled={busy}
                      onPress={() => setPerson(person.wsUserId, u.id)}
                    />
                  ))}
                </HubChips>
              </View>
            )) : null}
          </HubSection>

          {/* Конфлікти (F4) */}
          {accountConflicts.length ? (
            <HubSection title={`${h.wsConflictsTitle} · ${accountConflicts.length}`}>
              {accountConflicts.map(c => (
                <View key={c.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={{ color: text, flex: 1 }} numberOfLines={2}>
                    {String(c.conflict.local?.title ?? c.conflict.remote?.title ?? h.wsConflict)} · {c.conflict.fields.map(f => wsConflictFieldLabel(f, tr)).join(', ')}
                  </Text>
                  <HubButton label={h.wsConflictApply} onPress={() => openConflictSheet(c)} />
                </View>
              ))}
            </HubSection>
          ) : null}

          {/* Помилки черги (J4) */}
          {dead.length ? (
            <HubSection title={`${h.wsOutboxDead} · ${dead.length}`}>
              {dead.map(item => (
                <View key={item.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: text }} numberOfLines={1}>{item.title || item.taskId}</Text>
                    <Text style={{ color: t.status.danger, fontSize: 12 }}>{integrationCodeMessage(item.lastErrorCode, tr, 'worksection')}</Text>
                  </View>
                  <HubButton label={h.wsRetry} disabled={busy} onPress={() => retry(item)} />
                </View>
              ))}
            </HubSection>
          ) : null}

          <HubRow>
            {!reconnecting ? <HubButton label={h.wsReconnect} disabled={busy} onPress={() => { setReconnecting(true); setLabel(active.label); }} /> : null}
            <HubButton label={h.wsDisconnect} tone="danger" disabled={busy} onPress={disconnect} />
          </HubRow>

          <WsConflictSheet
            connectionId={active.id}
            conflict={openConflict}
            people={peopleNames}
            onClose={() => setOpenConflict(null)}
            onResolved={() => { setOpenConflict(null); void run(() => loadAccount(active)); }}
          />
        </>
      ) : null}

      {/* Учасник, не власник акаунта — лише читання */}
      {memberMirrors.length ? (
        <HubSection title={h.wsMirroredProjects}>
          <HubNote text={h.wsReadOnlyCard} />
          {memberMirrors.map(p => {
            const i = integrations[p.id] ?? p.integration!;
            return (
              <View key={p.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: text }} numberOfLines={1}>{i.label || p.name}</Text>
                  {i.errorCode ? <Text style={{ color: t.status.danger, fontSize: 12 }}>{integrationCodeMessage(i.errorCode, tr, 'worksection')}</Text> : null}
                  {!(i.wsEditors ?? []).map(String).includes(userId) ? <Text style={{ color: sub, fontSize: 12 }}>{h.wsReadOnlyUnmapped}</Text> : null}
                </View>
                {i.url && /^https?:\/\//.test(i.url) ? <HubButton label={h.wsOpenInWs} onPress={() => { void Linking.openURL(i.url!); }} /> : null}
              </View>
            );
          })}
        </HubSection>
      ) : null}
    </HubCard>
  );
}

/** I1: фільтр, вид, три showIn* і поля картки. Кожна зміна — окремий PATCH. */
export function DisplayEditor({ value, onChange, disabled }: { value: WsDisplay; onChange: (patch: Partial<WsDisplay>) => void; disabled?: boolean }) {
  const { tr } = useI18n();
  const h = tr.integrationsHub;
  const { t } = useHubTheme();
  const fieldLabel: Record<WsCardField, string> = {
    assignee: h.wsFieldAssignee, deadline: h.wsFieldDeadline, priority: h.wsFieldPriority,
    status: h.wsFieldStatus, wsLink: h.wsFieldWsLink, externalPriority: h.wsFieldExternalPriority,
  };
  const toggleField = (f: WsCardField) => {
    const next = value.cardFields.includes(f) ? value.cardFields.filter(x => x !== f) : WS_CARD_FIELDS.filter(x => x === f || value.cardFields.includes(x));
    onChange({ cardFields: next });
  };
  return (
    <View style={{ gap: 8, padding: 12, borderRadius: 12, backgroundColor: t.surface.subtle }}>
      <HubSection title={h.wsDisplay}>
        <HubChips>
          <HubButton label={h.wsFilterAll} active={value.filter === 'all'} disabled={disabled} onPress={() => onChange({ filter: 'all' })} />
          <HubButton label={h.wsFilterMine} active={value.filter === 'mine'} disabled={disabled} onPress={() => onChange({ filter: 'mine' })} />
        </HubChips>
      </HubSection>
      <HubSection title={h.wsDefaultView}>
        <HubChips>
          <HubButton label={h.wsViewList} active={value.defaultView === 'list'} disabled={disabled} onPress={() => onChange({ defaultView: 'list' })} />
          <HubButton label={h.wsViewKanban} active={value.defaultView === 'kanban'} disabled={disabled} onPress={() => onChange({ defaultView: 'kanban' })} />
          <HubButton label={h.wsViewTimeline} active={value.defaultView === 'timeline'} disabled={disabled} onPress={() => onChange({ defaultView: 'timeline' })} />
        </HubChips>
      </HubSection>
      <HubToggle label={h.wsShowInTasks} value={value.showInTasks} disabled={disabled} onChange={v => onChange({ showInTasks: v })} />
      <HubToggle label={h.wsShowInHome} value={value.showInHome} disabled={disabled} onChange={v => onChange({ showInHome: v })} />
      <HubToggle label={h.wsShowInCalendar} value={value.showInCalendar} disabled={disabled} onChange={v => onChange({ showInCalendar: v })} />
      <HubSection title={h.wsCardFields}>
        <HubRow>
          {WS_CARD_FIELDS.map(f => (
            <HubButton key={f} label={fieldLabel[f]} active={value.cardFields.includes(f)} disabled={disabled} onPress={() => toggleField(f)} />
          ))}
        </HubRow>
      </HubSection>
    </View>
  );
}
