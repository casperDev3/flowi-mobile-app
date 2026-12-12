/**
 * app/work-teams/[id].tsx — одна «Робоча команда» (B36, s4-api-contract.md
 * §4.1–4.3, §4.5):
 *  - запрошення, що чекає відповіді: Прийняти / Відхилити;
 *  - учасники: запросити за email (admin), змінити роль, видалити / вийти —
 *    з підтвердженням, яке називає проєкти, що втратять доступ;
 *  - привʼязані проєкти: привʼязати лише ВЛАСНИЙ НЕприватний проєкт зі
 *    стелею ролі member/viewer, змінити стелю, відвʼязати;
 *  - журнал змін (лише admin), посторінково `before=<id>`.
 *
 * Усе з мережі; на WS `work_teams_changed` екран перечитує деталь.
 */
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BentoCard, MeshBackground } from '@/components/ds';
import { HeaderButton, ScreenHeader } from '@/components/shared/ScreenHeader';
import { IconSymbol } from '@/components/ui/icon-symbol';
import {
  ActionPill, InlineInput, Notice, Pill, Segments, useWorkTeamColors, workTeamStyles as ws,
} from '@/components/work-teams/WorkTeamBits';
import { useContentWidth } from '@/hooks/use-content-width';
import { ApiError } from '@/store/api';
import { useAuth } from '@/store/auth';
import { useI18n } from '@/store/i18n';
import { fetchWorkspaceProjects, syncAllMyProjects, type ProjectSummary } from '@/store/project-sync';
import {
  acceptWorkTeam,
  archiveWorkTeam,
  changeWorkTeamLinkRole,
  changeWorkTeamMemberRole,
  declineWorkTeam,
  deleteWorkTeam,
  fetchWorkTeamAudit,
  getWorkTeam,
  inviteWorkTeamMember,
  isValidWorkTeamName,
  linkWorkTeamProject,
  removeWorkTeamMember,
  renameWorkTeam,
  subscribeWorkTeamsChanged,
  unlinkWorkTeamProject,
  workTeamErrorMessage,
  type WorkTeamAuditEvent,
  type WorkTeamDetail,
  type WorkTeamMember,
  type WorkTeamProjectLink,
} from '@/store/work-teams';
import { haptic } from '@/utils/haptics';
import type { WorkTeamLinkMaxRole, WorkTeamMemberRole } from '@/utils/workTeamPolicy';
import {
  auditVerbKey, fillTemplate, linkableProjects, ownPrivateProjects, projectRoleKey, projectsAtRisk, WORK_TEAM_ROLES, workTeamRoleKey,
} from '@/utils/workTeamUi';

const AUDIT_PAGE = 50;

export default function WorkTeamDetailScreen() {
  const { id: rawId } = useLocalSearchParams<{ id: string }>();
  const workTeamId = typeof rawId === 'string' ? rawId : '';
  const router = useRouter();
  const { tr, lang } = useI18n();
  const { user } = useAuth();
  const myId = user?.id != null ? Number(user.id) : null;
  const c = useWorkTeamColors();
  const contentWidth = useContentWidth();
  const locale = lang === 'uk' ? 'uk-UA' : 'en-US';

  const [workTeam, setWorkTeam] = useState<WorkTeamDetail | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [gone, setGone] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ text: string; tone: 'success' | 'error' } | null>(null);

  const [myProjects, setMyProjects] = useState<ProjectSummary[]>([]);

  const [renaming, setRenaming] = useState(false);
  const [newName, setNewName] = useState('');

  const [email, setEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<WorkTeamMemberRole>('member');
  const [inviteError, setInviteError] = useState('');

  const [linking, setLinking] = useState(false);
  const [linkRole, setLinkRole] = useState<WorkTeamLinkMaxRole>('viewer');

  const [audit, setAudit] = useState<WorkTeamAuditEvent[]>([]);
  const [auditNext, setAuditNext] = useState<number | null>(null);
  const [auditLoaded, setAuditLoaded] = useState(false);
  const [auditError, setAuditError] = useState(false);
  const [auditBusy, setAuditBusy] = useState(false);
  /** Лічильник «журнал застарів»: після своєї мутації чи WS-сигналу. */
  const [auditRev, setAuditRev] = useState(0);

  const isAdmin = workTeam?.myRole === 'admin' && workTeam?.myStatus === 'active';
  const isPending = workTeam?.myStatus === 'pending';
  const archived = !!workTeam?.archivedAt;

  const showError = useCallback((e: unknown) => {
    haptic.error();
    setNotice({ text: workTeamErrorMessage(e, tr), tone: 'error' });
  }, [tr]);

  const load = useCallback(async () => {
    if (!workTeamId) return;
    try {
      const detail = await getWorkTeam(workTeamId);
      setWorkTeam(detail);
      setLoadError(null);
      setGone(false);
    } catch (e) {
      if (e instanceof ApiError && e.code === 'work_team_not_found') {
        setGone(true);
        setWorkTeam(null);
      }
      setLoadError(workTeamErrorMessage(e, tr));
      if (__DEV__) console.warn('[work-teams] деталь не завантажено:', e);
    } finally {
      setLoaded(true);
    }
  }, [workTeamId, tr]);

  const loadMyProjects = useCallback(async () => {
    setMyProjects(await fetchWorkspaceProjects());
  }, []);

  const loadAudit = useCallback(async (before: number | null) => {
    if (!workTeamId) return;
    setAuditBusy(true);
    try {
      const page = await fetchWorkTeamAudit(workTeamId, { before, limit: AUDIT_PAGE });
      setAudit(prev => (before == null ? page.results : [...prev, ...page.results]));
      setAuditNext(page.next);
      setAuditError(false);
    } catch (e) {
      setAuditError(true);
      if (__DEV__) console.warn('[work-teams] журнал не завантажено:', e);
    } finally {
      setAuditLoaded(true);
      setAuditBusy(false);
    }
  }, [workTeamId]);

  useFocusEffect(useCallback(() => { void load(); void loadMyProjects(); }, [load, loadMyProjects]));
  useEffect(() => subscribeWorkTeamsChanged(() => { void load(); setAuditRev(r => r + 1); }), [load]);
  // Журнал — лише admin (§4.5). Перша сторінка — при вході, після власної
  // мутації і на WS; звичайне перечитування деталі «Показати ще» не згортає.
  useEffect(() => { if (isAdmin) void loadAudit(null); }, [isAdmin, auditRev, loadAudit]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    Promise.all([load(), loadMyProjects()]).finally(() => setRefreshing(false));
  }, [load, loadMyProjects]);

  /** Обгортка мутації: busy-ключ, перечитування, помилка — текстом §5. */
  const run = useCallback(async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    setNotice(null);
    try {
      await fn();
      setAuditRev(r => r + 1);
    } catch (e) {
      showError(e);
      void load();
    } finally {
      setBusy(null);
    }
  }, [showError, load]);

  // ─── Запрошення мене ────────────────────────────────────────────────────────
  const handleAccept = useCallback(() => run('accept', async () => {
    const res = await acceptWorkTeam(workTeamId);
    haptic.success();
    setNotice({ text: fillTemplate(tr.workTeamAccepted, { n: res?.affectedProjects ?? 0 }), tone: 'success' });
    void syncAllMyProjects();
    await load();
    void loadMyProjects();
  }), [run, workTeamId, tr, load, loadMyProjects]);

  const handleDecline = useCallback(() => {
    Alert.alert(tr.workTeamDecline, workTeam?.name, [
      { text: tr.cancel, style: 'cancel' },
      {
        text: tr.workTeamDecline, style: 'destructive',
        onPress: () => { void run('decline', async () => { await declineWorkTeam(workTeamId); haptic.success(); router.back(); }); },
      },
    ]);
  }, [tr, workTeam, run, workTeamId, router]);

  // ─── Адмін: назва / архів / видалення ──────────────────────────────────────
  const handleRename = useCallback(() => {
    if (!isValidWorkTeamName(newName)) { setNotice({ text: tr.workTeamErrInvalidName, tone: 'error' }); return; }
    void run('rename', async () => {
      await renameWorkTeam(workTeamId, newName);
      haptic.success();
      setRenaming(false);
      await load();
    });
  }, [newName, tr, run, workTeamId, load]);

  const handleArchive = useCallback(() => {
    Alert.alert(tr.workTeamArchive, tr.workTeamArchiveConfirm, [
      { text: tr.cancel, style: 'cancel' },
      {
        text: tr.workTeamArchive, style: 'destructive',
        onPress: () => { void run('archive', async () => { await archiveWorkTeam(workTeamId); haptic.success(); void syncAllMyProjects(); await load(); }); },
      },
    ]);
  }, [tr, run, workTeamId, load]);

  const handleDelete = useCallback(() => {
    Alert.alert(tr.workTeamDelete, fillTemplate(tr.workTeamDeleteConfirm, { name: workTeam?.name ?? '' }), [
      { text: tr.cancel, style: 'cancel' },
      {
        text: tr.workTeamDelete, style: 'destructive',
        onPress: () => { void run('delete', async () => { await deleteWorkTeam(workTeamId); haptic.success(); router.back(); }); },
      },
    ]);
  }, [tr, workTeam, run, workTeamId, router]);

  const openWorkTeamMenu = useCallback(() => {
    // Android показує не більше трьох кнопок Alert — «Перейменувати» окремою
    // кнопкою шапки, тут лише архів / видалення / скасувати.
    Alert.alert(workTeam?.name ?? tr.workTeam, undefined, [
      ...(!archived ? [{ text: tr.workTeamArchive, style: 'destructive' as const, onPress: handleArchive }] : []),
      { text: tr.workTeamDelete, style: 'destructive' as const, onPress: handleDelete },
      { text: tr.cancel, style: 'cancel' as const },
    ]);
  }, [workTeam, tr, archived, handleArchive, handleDelete]);

  // ─── Учасники ──────────────────────────────────────────────────────────────
  const handleInvite = useCallback(async () => {
    const address = email.trim();
    if (!address) return;
    setInviteError('');
    setBusy('invite');
    setNotice(null);
    try {
      await inviteWorkTeamMember(workTeamId, address, inviteRole);
      haptic.success();
      setAuditRev(r => r + 1);
      setEmail('');
      setNotice({ text: fillTemplate(tr.workTeamInvited, { email: address }), tone: 'success' });
      await load();
    } catch (e) {
      haptic.error();
      setInviteError(workTeamErrorMessage(e, tr));
    } finally {
      setBusy(null);
    }
  }, [email, workTeamId, inviteRole, tr, load]);

  const changeRole = useCallback((member: WorkTeamMember) => {
    Alert.alert(tr.workTeamChangeRole, member.name || member.email || '', [
      ...WORK_TEAM_ROLES.filter(r => r !== member.role).map(r => ({
        text: tr[workTeamRoleKey(r)],
        onPress: () => {
          void run(`m:${member.userId}`, async () => {
            await changeWorkTeamMemberRole(workTeamId, member.userId, r);
            haptic.success();
            await load();
          });
        },
      })),
      { text: tr.cancel, style: 'cancel' as const },
    ]);
  }, [tr, run, workTeamId, load]);

  const removeMember = useCallback((member: WorkTeamMember) => {
    if (!workTeam) return;
    const self = myId != null && member.userId === myId;
    const name = member.name || member.email || '';
    let body: string;
    if (member.status === 'pending') {
      body = name;
    } else {
      const risk = projectsAtRisk(workTeam.projects, { self, mySummaries: myProjects });
      const names = risk.map(p => p.name).join(', ');
      body = self
        ? (risk.length ? fillTemplate(tr.workTeamLeaveConfirm, { n: risk.length, projects: names }) : tr.workTeamLeaveConfirmNone)
        : (risk.length ? fillTemplate(tr.workTeamRemoveConfirm, { name, n: risk.length, projects: names }) : fillTemplate(tr.workTeamRemoveConfirmNone, { name }));
      if (risk.length) body += `\n\n${tr.workTeamKeepDirectHint}`;
    }
    const title = member.status === 'pending' ? tr.workTeamCancelInvite : self ? tr.workTeamLeave : tr.workTeamRemoveMember;
    Alert.alert(title, body, [
      { text: tr.cancel, style: 'cancel' },
      {
        text: title, style: 'destructive',
        onPress: () => {
          void run(`m:${member.userId}`, async () => {
            await removeWorkTeamMember(workTeamId, member.userId);
            haptic.success();
            // Доступ до проєктів змінюється одразу — не чекаємо WS.
            void syncAllMyProjects();
            if (self) { router.back(); return; }
            await load();
          });
        },
      },
    ]);
  }, [workTeam, myId, myProjects, tr, run, workTeamId, router, load]);

  const openMemberMenu = useCallback((member: WorkTeamMember) => {
    const name = member.name || member.email || '';
    if (member.status === 'pending') { removeMember(member); return; }
    Alert.alert(name, undefined, [
      { text: tr.workTeamChangeRole, onPress: () => changeRole(member) },
      { text: tr.workTeamRemoveMember, style: 'destructive', onPress: () => removeMember(member) },
      { text: tr.cancel, style: 'cancel' },
    ]);
  }, [tr, changeRole, removeMember]);

  // ─── Проєкти ───────────────────────────────────────────────────────────────
  const linkedIds = useMemo(() => (workTeam?.projects ?? []).map(p => p.id), [workTeam]);
  const candidates = useMemo(() => linkableProjects(myProjects, linkedIds), [myProjects, linkedIds]);
  const privateOwn = useMemo(() => ownPrivateProjects(myProjects, linkedIds), [myProjects, linkedIds]);

  const handleLink = useCallback((project: ProjectSummary) => {
    void run(`p:${project.id}`, async () => {
      const res = await linkWorkTeamProject(workTeamId, project.id, linkRole);
      haptic.success();
      setNotice({ text: fillTemplate(tr.workTeamLinked, { n: res?.affectedMembers ?? 0 }), tone: 'success' });
      setLinking(false);
      await load();
    });
  }, [run, workTeamId, linkRole, tr, load]);

  const changeLinkRole = useCallback((link: WorkTeamProjectLink) => {
    const next: WorkTeamLinkMaxRole = link.maxRole === 'member' ? 'viewer' : 'member';
    Alert.alert(tr.workTeamMaxRole, `${link.name} → ${tr[projectRoleKey(next)]}`, [
      { text: tr.cancel, style: 'cancel' },
      {
        text: tr.workTeamMaxRole,
        onPress: () => { void run(`p:${link.id}`, async () => { await changeWorkTeamLinkRole(workTeamId, link.id, next); haptic.success(); await load(); }); },
      },
    ]);
  }, [tr, run, workTeamId, load]);

  const unlink = useCallback((link: WorkTeamProjectLink) => {
    Alert.alert(tr.workTeamUnlink, fillTemplate(tr.workTeamUnlinkConfirm, { name: link.name }), [
      { text: tr.cancel, style: 'cancel' },
      {
        text: tr.workTeamUnlink, style: 'destructive',
        onPress: () => { void run(`p:${link.id}`, async () => { await unlinkWorkTeamProject(workTeamId, link.id); haptic.success(); void syncAllMyProjects(); await load(); }); },
      },
    ]);
  }, [tr, run, workTeamId, load]);

  const openLinkMenu = useCallback((link: WorkTeamProjectLink) => {
    // PATCH стелі — admin команди І owner проєкту; відвʼязати — будь-хто з двох.
    const canPatch = isAdmin && link.myRole === 'owner';
    Alert.alert(link.name, undefined, [
      ...(canPatch ? [{ text: tr.workTeamMaxRole, onPress: () => changeLinkRole(link) }] : []),
      { text: tr.workTeamUnlink, style: 'destructive' as const, onPress: () => unlink(link) },
      { text: tr.cancel, style: 'cancel' as const },
    ]);
  }, [isAdmin, tr, changeLinkRole, unlink]);

  // ─── Рендер ────────────────────────────────────────────────────────────────
  const roleOptions = useMemo(() => WORK_TEAM_ROLES.map(r => ({ value: r, label: tr[workTeamRoleKey(r)] })), [tr]);
  const linkRoleOptions = useMemo(() => (['viewer', 'member'] as const).map(r => ({ value: r, label: tr[projectRoleKey(r)] })), [tr]);

  const sortedMembers = useMemo(() => {
    const order: Record<WorkTeamMemberRole, number> = { admin: 0, member: 1, viewer: 2 };
    return [...(workTeam?.members ?? [])].sort((a, b) =>
      (a.status === b.status ? 0 : a.status === 'active' ? -1 : 1)
      || order[a.role] - order[b.role]
      || (a.name || '').localeCompare(b.name || '', 'uk'));
  }, [workTeam]);

  const divider = (i: number) => (i > 0 ? { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.border } : null);

  const auditLine = (ev: WorkTeamAuditEvent) => {
    const actor = ev.actor?.name || tr.workTeamAuditSomeone;
    const parts = [actor, tr[auditVerbKey(ev.verb)]];
    if (ev.subjectUser?.name && ev.subjectUser.userId !== ev.actor?.userId) parts.push(ev.subjectUser.name);
    if (ev.verb.startsWith('project_') || ev.verb === 'link_role_changed') parts.push(ev.project ? `«${ev.project.name}»` : `(${tr.workTeamAuditHiddenProject})`);
    const ch = ev.changes ?? {};
    const extra: string[] = [];
    if (ch.role === 'admin' || ch.role === 'member' || ch.role === 'viewer') extra.push(tr[workTeamRoleKey(ch.role)]);
    if (ch.maxRole === 'member' || ch.maxRole === 'viewer') extra.push(`${tr.workTeamMaxRole}: ${tr[projectRoleKey(ch.maxRole)]}`);
    if (typeof ch.name === 'string' && ch.name) extra.push(`«${ch.name}»`);
    if (typeof ch.affectedProjects === 'number') extra.push(fillTemplate(tr.workTeamAuditAffected, { n: ch.affectedProjects }));
    return `${parts.join(' ')}${extra.length ? ` · ${extra.join(' · ')}` : ''}`;
  };

  const title = workTeam?.name ?? tr.workTeam;

  return (
    <View style={{ flex: 1 }}>
      <MeshBackground />
      <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'left', 'right']}>
        <ScreenHeader
          title={title}
          color={c.text}
          titleStyle={ws.title}
          back={{ onPress: () => router.back(), label: tr.back, color: c.text }}
          crumbs={[
            { label: tr.workTeams, onPress: () => router.push('/work-teams' as never) },
            { label: title },
          ]}
          crumbColor={c.sub}
          actions={isAdmin ? (
            <>
              <HeaderButton onPress={() => { setNewName(workTeam?.name ?? ''); setRenaming(true); }} accessibilityLabel={tr.workTeamRename}>
                <IconSymbol name="pencil" size={18} color={c.text} />
              </HeaderButton>
              <HeaderButton onPress={openWorkTeamMenu} accessibilityLabel={tr.workTeamActions}>
                <IconSymbol name="ellipsis" size={18} color={c.text} />
              </HeaderButton>
            </>
          ) : undefined}
        />
        <ScrollView
          contentContainerStyle={[ws.scroll, contentWidth]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.sub} />}>
          {loadError ? (
            <Notice c={c} text={loadError} tone="error" onRetry={gone ? undefined : () => { void load(); }} retryLabel={tr.loadErrorRetry} />
          ) : null}
          {notice ? <Notice c={c} text={notice.text} tone={notice.tone} onClose={() => setNotice(null)} closeLabel={tr.close} /> : null}

          {!loaded ? (
            <ActivityIndicator color={c.sub} style={{ marginTop: 24 }} accessibilityLabel={tr.loading} />
          ) : !workTeam ? null : (
            <>
              {archived ? <Notice c={c} text={`${tr.workTeamArchived}. ${tr.workTeamArchiveConfirm}`} /> : null}

              {isPending ? (
                <BentoCard title={tr.workTeamStatusPending} icon="bell" accent="amber" style={{ marginTop: 8 }}>
                  <Text style={[ws.meta, { color: c.text, marginBottom: 12 }]}>{tr.workTeamPendingInvite}</Text>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <ActionPill c={c} label={tr.workTeamDecline} tone="soft" onPress={handleDecline} disabled={busy != null} />
                    <ActionPill c={c} label={tr.workTeamAccept} onPress={() => { void handleAccept(); }} busy={busy === 'accept'} disabled={busy != null && busy !== 'accept'} />
                  </View>
                </BentoCard>
              ) : null}

              {renaming && isAdmin ? (
                <BentoCard title={tr.workTeamRename} icon="pencil" style={{ marginTop: 8 }}>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <InlineInput c={c} value={newName} onChange={setNewName} placeholder={tr.workTeamNameLabel} onSubmit={handleRename} />
                    <ActionPill c={c} label={tr.save} onPress={handleRename} disabled={!newName.trim()} busy={busy === 'rename'} />
                  </View>
                  <TouchableOpacity onPress={() => setRenaming(false)} accessibilityRole="button" accessibilityLabel={tr.cancel} style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}>
                    <Text style={{ color: c.sub, fontSize: 13 }}>{tr.cancel}</Text>
                  </TouchableOpacity>
                </BentoCard>
              ) : null}

              {/* ── Учасники ─────────────────────────────────────────────── */}
              <BentoCard title={tr.workTeamMembers} icon="person.2.fill" accent="info" style={{ marginTop: 16 }}>
                <View style={[ws.group, { backgroundColor: c.subtle }]}>
                  {sortedMembers.map((m, i) => {
                    const self = myId != null && m.userId === myId;
                    const rowBusy = busy === `m:${m.userId}`;
                    const display = m.name || m.email || '';
                    return (
                      <View key={m.userId} style={[ws.row, divider(i)]}>
                        <View style={{ flex: 1, gap: 2 }}>
                          <Text style={[ws.name, { color: c.text }]} numberOfLines={1}>
                            {display}{self ? ` (${tr.projectMembersYou})` : ''}
                          </Text>
                          {m.email && m.name ? <Text style={[ws.meta, { color: c.sub }]} numberOfLines={1}>{m.email}</Text> : null}
                        </View>
                        {m.status === 'pending' ? <Pill c={c} label={tr.workTeamStatusPending} tone="warn" /> : null}
                        <Pill c={c} label={tr[workTeamRoleKey(m.role)]} tone={m.role === 'admin' ? 'accent' : 'neutral'} />
                        {rowBusy ? (
                          <ActivityIndicator size="small" color={c.sub} style={ws.iconBtn} />
                        ) : isAdmin && !self ? (
                          <TouchableOpacity
                            onPress={() => openMemberMenu(m)}
                            accessibilityRole="button"
                            accessibilityLabel={fillTemplate(tr.workTeamMemberActionsA11y, { name: display })}
                            style={ws.iconBtn}>
                            <IconSymbol name="ellipsis" size={18} color={c.sub} />
                          </TouchableOpacity>
                        ) : self && !isPending ? (
                          <TouchableOpacity
                            onPress={() => removeMember(m)}
                            accessibilityRole="button"
                            accessibilityLabel={tr.workTeamLeave}
                            style={{ minHeight: 44, justifyContent: 'center', paddingLeft: 4 }}>
                            <Text style={{ color: c.red, fontSize: 13, fontWeight: '600' }}>{tr.workTeamLeave}</Text>
                          </TouchableOpacity>
                        ) : null}
                      </View>
                    );
                  })}
                </View>

                {isAdmin && !archived ? (
                  <View style={{ marginTop: 16 }}>
                    <Text style={[ws.sectionLabel, { color: c.sub }]}>{tr.workTeamInviteByEmail}</Text>
                    <Segments c={c} value={inviteRole} options={roleOptions} onChange={setInviteRole} label={tr.workTeamRoleLabel} />
                    <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                      <InlineInput
                        c={c}
                        email
                        value={email}
                        onChange={v => { setEmail(v); if (inviteError) setInviteError(''); }}
                        placeholder={tr.workTeamEmailPlaceholder}
                        onSubmit={() => { void handleInvite(); }}
                      />
                      <ActionPill c={c} label={tr.workTeamInviteSend} onPress={() => { void handleInvite(); }} disabled={!email.trim()} busy={busy === 'invite'} />
                    </View>
                    {inviteError ? <Text accessibilityLiveRegion="polite" style={[ws.hint, { color: c.red }]}>{inviteError}</Text> : null}
                    <Text style={[ws.hint, { color: c.sub }]}>{tr.workTeamInviteHint}</Text>
                    <Text style={[ws.hint, { color: c.sub }]}>{tr.workTeamRoleHint}</Text>
                  </View>
                ) : null}
              </BentoCard>

              {/* ── Проєкти ──────────────────────────────────────────────── */}
              <BentoCard title={tr.workTeamProjects} icon="folder" accent="lavender" style={{ marginTop: 16 }}>
                {workTeam.projects.length === 0 ? (
                  <Text style={[ws.empty, { color: c.sub }]}>{tr.workTeamProjectsEmpty}</Text>
                ) : (
                  <View style={[ws.group, { backgroundColor: c.subtle }]}>
                    {workTeam.projects.map((p, i) => {
                      const canManageLink = isAdmin || p.myRole === 'owner';
                      return (
                        <View key={p.id} style={[ws.row, divider(i)]}>
                          <TouchableOpacity
                            style={{ flex: 1, gap: 2, minHeight: 44, justifyContent: 'center' }}
                            onPress={() => router.push(`/project/${encodeURIComponent(p.id)}/overview` as never)}
                            accessibilityRole="link"
                            accessibilityLabel={p.name}>
                            <Text style={[ws.name, { color: c.text }]} numberOfLines={1}>{p.name}</Text>
                            {p.myRole ? (
                              <Text style={[ws.meta, { color: c.sub }]} numberOfLines={1}>
                                {fillTemplate(tr.workTeamMyRoleInProject, { role: tr[projectRoleKey(p.myRole)] })}
                              </Text>
                            ) : null}
                          </TouchableOpacity>
                          <Pill c={c} label={`≤ ${tr[projectRoleKey(p.maxRole)]}`} />
                          {busy === `p:${p.id}` ? (
                            <ActivityIndicator size="small" color={c.sub} style={ws.iconBtn} />
                          ) : canManageLink ? (
                            <TouchableOpacity
                              onPress={() => openLinkMenu(p)}
                              accessibilityRole="button"
                              accessibilityLabel={`${tr.workTeamUnlink}: ${p.name}`}
                              style={ws.iconBtn}>
                              <IconSymbol name="ellipsis" size={18} color={c.sub} />
                            </TouchableOpacity>
                          ) : null}
                        </View>
                      );
                    })}
                  </View>
                )}
                <Text style={[ws.hint, { color: c.sub }]}>{tr.workTeamKeepDirectHint}</Text>

                {isAdmin && !archived ? (
                  linking ? (
                    <View style={{ marginTop: 16 }}>
                      <Text style={[ws.sectionLabel, { color: c.sub }]}>{tr.workTeamMaxRole}</Text>
                      <Segments c={c} value={linkRole} options={linkRoleOptions} onChange={setLinkRole} label={tr.workTeamMaxRole} />
                      <Text style={[ws.hint, { color: c.sub, marginBottom: 8 }]}>{tr.workTeamLinkHint}</Text>
                      {candidates.length === 0 && privateOwn.length === 0 ? (
                        <Text style={[ws.empty, { color: c.sub }]}>{tr.workTeamLinkNoProjects}</Text>
                      ) : (
                        <View style={[ws.group, { backgroundColor: c.subtle }]}>
                          {candidates.map((p, i) => (
                            <TouchableOpacity
                              key={p.id}
                              onPress={() => handleLink(p)}
                              disabled={busy != null}
                              accessibilityRole="button"
                              accessibilityLabel={`${tr.workTeamLinkProject}: ${p.name}, ${tr[projectRoleKey(linkRole)]}`}
                              style={[ws.row, divider(i)]}>
                              <Text style={[ws.name, { color: c.text, flex: 1 }]} numberOfLines={1}>{p.name}</Text>
                              {busy === `p:${p.id}` ? <ActivityIndicator size="small" color={c.sub} /> : <IconSymbol name="link" size={16} color={c.accent} />}
                            </TouchableOpacity>
                          ))}
                          {privateOwn.map((p, i) => (
                            <View
                              key={p.id}
                              accessible
                              accessibilityLabel={`${p.name}, ${tr.workTeamLinkPrivateBadge}. ${tr.workTeamErrProjectPrivate}`}
                              accessibilityState={{ disabled: true }}
                              style={[ws.row, divider(candidates.length + i), { opacity: 0.6 }]}>
                              <Text style={[ws.name, { color: c.text, flex: 1 }]} numberOfLines={1}>{p.name}</Text>
                              <Pill c={c} label={tr.workTeamLinkPrivateBadge} />
                            </View>
                          ))}
                        </View>
                      )}
                      {candidates.length === 0 && privateOwn.length > 0 ? (
                        <Text style={[ws.hint, { color: c.sub }]}>{tr.workTeamLinkNoProjects}</Text>
                      ) : null}
                      <TouchableOpacity onPress={() => setLinking(false)} accessibilityRole="button" accessibilityLabel={tr.cancel} style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}>
                        <Text style={{ color: c.sub, fontSize: 13 }}>{tr.cancel}</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View style={{ marginTop: 12, alignItems: 'flex-start' }}>
                      <ActionPill c={c} label={tr.workTeamLinkProject} icon="link" tone="soft" onPress={() => { setLinkRole('viewer'); setLinking(true); void loadMyProjects(); }} />
                    </View>
                  )
                ) : null}
              </BentoCard>

              {/* ── Журнал змін (лише admin) ─────────────────────────────── */}
              {isAdmin ? (
                <BentoCard title={tr.workTeamAudit} icon="clock.arrow.circlepath" style={{ marginTop: 16 }}>
                  {auditError ? (
                    <Notice c={c} text={tr.workTeamLoadError} tone="error" onRetry={() => { void loadAudit(null); }} retryLabel={tr.loadErrorRetry} />
                  ) : null}
                  {!auditLoaded ? (
                    <ActivityIndicator color={c.sub} accessibilityLabel={tr.loading} />
                  ) : audit.length === 0 && !auditError ? (
                    <Text style={[ws.empty, { color: c.sub }]}>{tr.workTeamAuditEmpty}</Text>
                  ) : (
                    <View style={[ws.group, { backgroundColor: c.subtle }]}>
                      {audit.map((ev, i) => (
                        <View key={ev.id} style={[ws.row, divider(i), { alignItems: 'flex-start' }]}>
                          <View style={{ flex: 1, gap: 2 }}>
                            <Text style={[ws.meta, { color: c.text }]}>{auditLine(ev)}</Text>
                            <Text style={{ color: c.sub, fontSize: 12 }}>
                              {new Date(ev.createdAt).toLocaleString(locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                            </Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  )}
                  {auditNext != null ? (
                    <View style={{ marginTop: 12, alignItems: 'flex-start' }}>
                      <ActionPill c={c} label={tr.workTeamAuditMore} tone="soft" onPress={() => { void loadAudit(auditNext); }} busy={auditBusy} />
                    </View>
                  ) : null}
                </BentoCard>
              ) : null}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
