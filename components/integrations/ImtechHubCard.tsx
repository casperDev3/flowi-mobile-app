/**
 * components/integrations/ImtechHubCard.tsx — налаштування IMtechHub у хабі
 * інтеграцій (worksection-2way §K4): стан, проєкт, URL webhook з копіюванням,
 * новий ключ `ihk_…`, останні події й відмови, черга, ротація секрету з
 * вікном двох секретів, позначка «з env».
 *
 * Шляхи — під `/api/integrations/` (як `imtechhub/webhook/` і
 * `imtechhub/status/` у `integrations/urls.py`): `/integrations/imtechhub/settings/…`.
 * 403/404 — людина не учасник налаштованого проєкту: картка лише пояснює це.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { ApiError, apiFetch } from '@/store/api';
import { useI18n } from '@/store/i18n';
import { getWorkspaceProjects, type ProjectSummary } from '@/store/project-sync';
import { copyTextToClipboard } from '@/utils/clipboard';
import { integrationCodeMessage, integrationErrorMessage } from '@/utils/integrationErrors';
import { fontFamily } from '@/constants/theme';
import { HubButton, HubCard, HubChips, HubError, HubField, HubNote, HubRow, HubSection, fill, useHubTheme } from './hubKit';

export interface ImtechHubSettings {
  configured: boolean;
  source: { project: 'db' | 'env'; secret: 'db' | 'env'; apiKey: 'db' | 'env' };
  project: { id: string; name: string } | null;
  apiUrl: string;
  hasApiKey: boolean;
  webhookUrl: string;
  secret: { state: 'single' | 'rotating'; nextExpiresAt: string | null };
  outbox: { pending: number; dead: number; lastError: string };
  recentEvents: { id: string; type: string; result: string; receivedAt: string }[];
  recentRejections: { at: string; code: string }[];
  oldProjectLinks: number;
  canManage: boolean;
}

const BASE = '/integrations/imtechhub/settings/';

/** Відповідь сервера → повна форма (поля, яких немає, — типові). */
export function normalizeSettings(raw: Partial<ImtechHubSettings> | null | undefined): ImtechHubSettings {
  const r = raw ?? {};
  return {
    configured: !!r.configured,
    source: { project: r.source?.project ?? 'env', secret: r.source?.secret ?? 'env', apiKey: r.source?.apiKey ?? 'env' },
    project: r.project ?? null,
    apiUrl: r.apiUrl ?? '',
    hasApiKey: !!r.hasApiKey,
    webhookUrl: r.webhookUrl ?? '',
    secret: { state: r.secret?.state === 'rotating' ? 'rotating' : 'single', nextExpiresAt: r.secret?.nextExpiresAt ?? null },
    outbox: { pending: r.outbox?.pending ?? 0, dead: r.outbox?.dead ?? 0, lastError: r.outbox?.lastError ?? '' },
    recentEvents: Array.isArray(r.recentEvents) ? r.recentEvents : [],
    recentRejections: Array.isArray(r.recentRejections) ? r.recentRejections : [],
    oldProjectLinks: r.oldProjectLinks ?? 0,
    canManage: !!r.canManage,
  };
}

/** Залишок вікна ротації, хвилин (≥0), або null. */
export function rotationMinutesLeft(expiresAt: string | null | undefined, now: number = Date.now()): number | null {
  if (!expiresAt) return null;
  const ms = new Date(expiresAt).getTime();
  if (!Number.isFinite(ms)) return null;
  return Math.max(0, Math.round((ms - now) / 60000));
}

export function ImtechHubCard() {
  const { tr, lang } = useI18n();
  const h = tr.integrationsHub;
  const { t, text, sub } = useHubTheme();
  const locale = lang === 'en' ? 'en-GB' : 'uk-UA';
  const [data, setData] = useState<ImtechHubSettings | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [owned, setOwned] = useState<ProjectSummary[]>([]);
  const [apiUrl, setApiUrl] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [nextSecret, setNextSecret] = useState<{ value: string; expiresAt: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const apply = useCallback((res: ImtechHubSettings) => { const next = normalizeSettings(res); setData(next); setApiUrl(next.apiUrl); }, []);

  const load = useCallback(async () => {
    try {
      apply(await apiFetch<ImtechHubSettings>(BASE));
      setForbidden(false);
    } catch (e) {
      if (e instanceof ApiError && (e.status === 403 || e.status === 404)) { setForbidden(true); return; }
      throw e;
    }
  }, [apply]);

  useEffect(() => {
    void load().catch(e => setError(integrationErrorMessage(e, tr)));
    void getWorkspaceProjects().then(list => setOwned(list.filter(p => p.role === 'owner' && !p.archived_at))).catch(() => {});
  }, [load, tr]);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setError(''); setNotice('');
    try { await fn(); } catch (e) { setError(integrationErrorMessage(e, tr)); } finally { setBusy(false); }
  };

  const put = (body: Record<string, string>) => run(async () => { apply(await apiFetch<ImtechHubSettings>(BASE, { method: 'PUT', body })); });

  const envTag = (src: 'db' | 'env' | undefined) => (src === 'env' ? ` · ${h.ihFromEnv}` : '');

  if (forbidden) {
    return <HubCard title={h.cardImtechhub} testID="ih-card"><HubNote text={h.ihUnavailable} /></HubCard>;
  }

  const manage = !!data?.canManage;
  const minutes = rotationMinutesLeft(nextSecret?.expiresAt ?? data?.secret.nextExpiresAt);
  const windowDate = nextSecret?.expiresAt ?? data?.secret.nextExpiresAt;

  return (
    <HubCard title={h.cardImtechhub} subtitle={data ? `${h.ihStatus}: ${data.configured ? h.ihConfigured : h.ihNotConfigured}` : undefined} testID="ih-card">
      {!data && !error ? <ActivityIndicator accessibilityLabel={h.cardImtechhub} color={text} /> : null}
      <HubError text={error} />
      <HubNote text={notice} tone="text" />
      {data ? (
        <>
          <HubSection title={h.ihProject}>
            <Text style={{ color: text }}>{(data.project?.name ?? '—') + envTag(data.source.project)}</Text>
            {manage && owned.length ? (
              <HubChips>
                {owned.map(p => (
                  <HubButton key={p.id} label={p.name} active={data.project?.id === p.id} disabled={busy} onPress={() => { void put({ projectId: p.id }); }} />
                ))}
              </HubChips>
            ) : null}
            <HubNote text={h.ihProjectAuthorNote} />
            {data.oldProjectLinks > 0 ? <HubNote tone="warning" text={fill(h.ihOldLinks, { count: data.oldProjectLinks })} /> : null}
          </HubSection>

          <HubSection title={h.ihWebhookUrl}>
            <Text selectable style={{ color: text }}>{data.webhookUrl}</Text>
            <HubRow>
              <HubButton label={h.ihCopy} onPress={() => { void copyTextToClipboard(data.webhookUrl).then(ok => { if (ok) setNotice(h.ihCopied); }); }} />
            </HubRow>
          </HubSection>

          {manage ? (
            <View style={{ gap: 10 }}>
              <HubField label={h.ihApiUrl} value={apiUrl} onChange={setApiUrl} keyboardType="url" />
              <HubField label={h.ihApiKey + (data.hasApiKey ? ' ✓' : '') + envTag(data.source.apiKey)} value={apiKey} onChange={setApiKey} secret placeholder="ihk_…" />
              <HubButton label={h.ihSave} tone="primary" disabled={busy} onPress={() => {
                const body: Record<string, string> = {};
                if (apiUrl !== data.apiUrl) body.apiUrl = apiUrl.trim();
                if (apiKey.trim()) body.apiKey = apiKey.trim();
                void put(body).then(() => { if (body.apiKey) { setApiKey(''); setNotice(h.ihKeySet); } });
              }} />
            </View>
          ) : null}

          <HubSection title={h.ihOutbox}>
            <HubNote text={fill(h.ihOutboxCounts, { pending: data.outbox.pending, dead: data.outbox.dead })} />
            {/* `lastError` — вільний текст доставки (`"404 not_found"`, текст винятку), не код:
                відомий код — перекладом, інакше — як є (діагностика для власника). */}
            {data.outbox.lastError ? (
              <HubError text={Object.prototype.hasOwnProperty.call(tr.integrationErrors, data.outbox.lastError) ? integrationCodeMessage(data.outbox.lastError, tr) : data.outbox.lastError} />
            ) : null}
          </HubSection>

          <HubSection title={h.ihRecentEvents}>
            {data.recentEvents.length ? data.recentEvents.slice(0, 20).map(ev => (
              <Text key={ev.id} style={{ color: sub, fontSize: 13 }}>
                {new Date(ev.receivedAt).toLocaleString(locale)} · {ev.type} · {ev.result}
              </Text>
            )) : <HubNote text={h.ihNone} />}
          </HubSection>

          <HubSection title={h.ihRejections}>
            {data.recentRejections.length ? data.recentRejections.slice(0, 20).map((r, i) => (
              <Text key={`${r.at}-${i}`} style={{ color: sub, fontSize: 13 }}>{new Date(r.at).toLocaleString(locale)} · {r.code}</Text>
            )) : <HubNote text={h.ihNone} />}
          </HubSection>

          {manage ? (
            <HubSection title={h.ihRotate + envTag(data.source.secret)}>
              {data.secret.state === 'rotating' || nextSecret ? (
                <View style={{ gap: 8, padding: 12, borderRadius: 12, backgroundColor: t.surface.subtle }}>
                  {nextSecret ? (
                    <>
                      <HubNote tone="text" text={h.ihRotateHint} />
                      <Text style={{ color: text, fontFamily: fontFamily.semibold }}>{h.ihNextSecret}</Text>
                      <Text selectable style={{ color: text }}>{nextSecret.value}</Text>
                      <HubButton label={h.ihCopy} onPress={() => { void copyTextToClipboard(nextSecret.value).then(ok => { if (ok) setNotice(h.ihCopied); }); }} />
                    </>
                  ) : null}
                  {windowDate ? (
                    <HubNote text={`${fill(h.ihRotateWindow, { date: new Date(windowDate).toLocaleString(locale) })}${minutes !== null ? ` (${minutes} ${tr.unitMinute})` : ''}`} />
                  ) : null}
                  <HubRow>
                    <HubButton label={h.ihRotateFinish} tone="primary" disabled={busy} onPress={() => void run(async () => {
                      await apiFetch(`${BASE}rotate/finish/`, { method: 'POST' }); setNextSecret(null); await load();
                    })} />
                    <HubButton label={h.ihRotateCancel} tone="danger" disabled={busy} onPress={() => void run(async () => {
                      await apiFetch(`${BASE}rotate/cancel/`, { method: 'POST' }); setNextSecret(null); await load();
                    })} />
                  </HubRow>
                </View>
              ) : (
                <HubButton label={h.ihRotate} disabled={busy} onPress={() => void run(async () => {
                  const res = await apiFetch<{ nextSecret: string; expiresAt: string }>(`${BASE}rotate/`, { method: 'POST' });
                  setNextSecret({ value: res.nextSecret, expiresAt: res.expiresAt });
                  await load();
                })} />
              )}
            </HubSection>
          ) : null}
        </>
      ) : null}
    </HubCard>
  );
}
