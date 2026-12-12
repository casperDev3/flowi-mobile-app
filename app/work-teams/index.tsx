/**
 * app/work-teams/index.tsx — «Робочі команди» (B36, s4-api-contract.md §4.1–4.2):
 * мої команди, запрошення, що чекають відповіді (Прийняти / Відхилити),
 * «Створити команду».
 *
 * «Робоча команда» ≠ «команда проєкту» (учасники одного проєкту,
 * app/project/[id]/members.tsx). Список завжди з мережі — без кешу:
 * команди визначають доступ до проєктів.
 */
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BentoCard, MeshBackground } from '@/components/ds';
import { ScreenHeader } from '@/components/shared/ScreenHeader';
import { IconSymbol } from '@/components/ui/icon-symbol';
import {
  ActionPill, InlineInput, Notice, Pill, useWorkTeamColors, workTeamStyles as ws,
} from '@/components/work-teams/WorkTeamBits';
import { useContentWidth } from '@/hooks/use-content-width';
import { OfflineError } from '@/store/api';
import { useI18n } from '@/store/i18n';
import { syncAllMyProjects } from '@/store/project-sync';
import {
  acceptWorkTeam,
  createWorkTeam,
  declineWorkTeam,
  isValidWorkTeamName,
  listWorkTeams,
  subscribeWorkTeamsChanged,
  workTeamErrorMessage,
  type WorkTeamSummary,
} from '@/store/work-teams';
import { haptic } from '@/utils/haptics';
import { fillTemplate, workTeamRoleKey } from '@/utils/workTeamUi';

export default function WorkTeamsScreen() {
  const router = useRouter();
  const { tr } = useI18n();
  const c = useWorkTeamColors();
  const contentWidth = useContentWidth();

  const [workTeams, setWorkTeams] = useState<WorkTeamSummary[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [issue, setIssue] = useState<'offline' | 'error' | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ text: string; tone: 'success' | 'error' } | null>(null);

  const [name, setName] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  const load = useCallback(async () => {
    try {
      setWorkTeams(await listWorkTeams());
      setIssue(null);
    } catch (e) {
      // «Не завантажилось» ≠ «команд немає»: попередній список лишається.
      setIssue(e instanceof OfflineError ? 'offline' : 'error');
      if (__DEV__ && !(e instanceof OfflineError)) console.warn('[work-teams] список не завантажено:', e);
    } finally {
      setLoaded(true);
    }
  }, []);

  useFocusEffect(useCallback(() => { void load(); }, [load]));
  // WS `work_teams_changed` (§4.6) — склад моїх команд змінився деінде.
  useEffect(() => subscribeWorkTeamsChanged(() => { void load(); }), [load]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    load().finally(() => setRefreshing(false));
  }, [load]);

  const pending = useMemo(() => workTeams.filter(t => t.myStatus === 'pending' && !t.archivedAt), [workTeams]);
  const active = useMemo(() => workTeams.filter(t => t.myStatus === 'active' && !t.archivedAt), [workTeams]);
  const archived = useMemo(() => workTeams.filter(t => t.myStatus === 'active' && !!t.archivedAt), [workTeams]);

  const open = useCallback((id: string) => router.push(`/work-teams/${encodeURIComponent(id)}` as never), [router]);

  const handleCreate = useCallback(async () => {
    if (!isValidWorkTeamName(name)) { setCreateError(tr.workTeamErrInvalidName); return; }
    setCreating(true);
    setCreateError('');
    try {
      const workTeam = await createWorkTeam(name);
      haptic.success();
      setName('');
      void load();
      open(workTeam.id);
    } catch (e) {
      haptic.error();
      setCreateError(workTeamErrorMessage(e, tr));
    } finally {
      setCreating(false);
    }
  }, [name, tr, load, open]);

  const handleAccept = useCallback(async (workTeam: WorkTeamSummary) => {
    setBusyId(workTeam.id);
    setNotice(null);
    try {
      const res = await acceptWorkTeam(workTeam.id);
      haptic.success();
      setNotice({ text: fillTemplate(tr.workTeamAccepted, { n: res?.affectedProjects ?? 0 }), tone: 'success' });
      // Нові проєкти зʼявились — підтягнути список проєктів одразу, не чекаючи WS.
      void syncAllMyProjects();
      void load();
    } catch (e) {
      haptic.error();
      setNotice({ text: workTeamErrorMessage(e, tr), tone: 'error' });
      void load();
    } finally {
      setBusyId(null);
    }
  }, [tr, load]);

  const handleDecline = useCallback((workTeam: WorkTeamSummary) => {
    Alert.alert(tr.workTeamDecline, workTeam.name, [
      { text: tr.cancel, style: 'cancel' },
      {
        text: tr.workTeamDecline,
        style: 'destructive',
        onPress: () => {
          void (async () => {
            setBusyId(workTeam.id);
            setNotice(null);
            try {
              await declineWorkTeam(workTeam.id);
              haptic.success();
              setWorkTeams(prev => prev.filter(t => t.id !== workTeam.id));
            } catch (e) {
              haptic.error();
              setNotice({ text: workTeamErrorMessage(e, tr), tone: 'error' });
              void load();
            } finally {
              setBusyId(null);
            }
          })();
        },
      },
    ]);
  }, [tr, load]);

  const renderWorkTeamRow = (workTeam: WorkTeamSummary, index: number) => {
    const roleLabel = tr[workTeamRoleKey(workTeam.myRole)];
    const meta = [fillTemplate(tr.workTeamMembersCount, { n: workTeam.memberCount ?? 0 }), fillTemplate(tr.workTeamProjectsCount, { n: workTeam.projectCount ?? 0 })].join(' · ');
    return (
      <TouchableOpacity
        key={workTeam.id}
        onPress={() => open(workTeam.id)}
        accessibilityRole="button"
        accessibilityLabel={`${fillTemplate(tr.workTeamOpenA11y, { name: workTeam.name })}, ${roleLabel}, ${meta}`}
        style={[ws.row, index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.border }]}>
        <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: c.accentTint, alignItems: 'center', justifyContent: 'center' }}>
          <IconSymbol name="person.2.fill" size={16} color={c.accent} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={[ws.name, { color: c.text }]} numberOfLines={1}>{workTeam.name}</Text>
            {workTeam.archivedAt ? <Pill c={c} label={tr.workTeamArchived} /> : null}
          </View>
          <Text style={[ws.meta, { color: c.sub }]} numberOfLines={1}>{meta}</Text>
        </View>
        <Pill c={c} label={roleLabel} tone={workTeam.myRole === 'admin' ? 'accent' : 'neutral'} />
        <IconSymbol name="chevron.right" size={16} color={c.sub} />
      </TouchableOpacity>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <MeshBackground />
      <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'left', 'right']}>
        <ScreenHeader
          title={tr.workTeams}
          color={c.text}
          titleStyle={ws.title}
          back={{ onPress: () => router.back(), label: tr.back, color: c.text }}
          crumbs={[
            { label: tr.projects, onPress: () => router.push('/projects') },
            { label: tr.workTeams },
          ]}
          crumbColor={c.sub}
        />
        <ScrollView
          contentContainerStyle={[ws.scroll, contentWidth]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.sub} />}>
          {issue === 'offline' ? <Notice c={c} text={tr.workTeamOnlineOnly} /> : null}
          {issue === 'error' ? <Notice c={c} text={tr.workTeamLoadError} tone="error" onRetry={() => { void load(); }} retryLabel={tr.loadErrorRetry} /> : null}
          {notice ? <Notice c={c} text={notice.text} tone={notice.tone} onClose={() => setNotice(null)} closeLabel={tr.close} /> : null}

          {!loaded ? (
            <ActivityIndicator color={c.sub} style={{ marginTop: 24 }} accessibilityLabel={tr.loading} />
          ) : (
            <>
              {pending.length > 0 ? (
                <BentoCard title={tr.workTeamStatusPending} icon="bell" accent="amber" style={{ marginTop: 8 }}>
                  <View style={[ws.group, { backgroundColor: c.subtle }]}>
                    {pending.map((workTeam, i) => (
                      <View key={workTeam.id} style={[ws.row, { flexWrap: 'wrap' }, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.border }]}>
                        <View style={{ flex: 1, minWidth: 160, gap: 2 }}>
                          <Text style={[ws.name, { color: c.text }]} numberOfLines={1}>{workTeam.name}</Text>
                          <Text style={[ws.meta, { color: c.sub }]}>{tr[workTeamRoleKey(workTeam.myRole)]}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', gap: 8 }}>
                          <ActionPill c={c} label={tr.workTeamDecline} tone="soft" onPress={() => handleDecline(workTeam)} disabled={busyId != null} />
                          <ActionPill c={c} label={tr.workTeamAccept} onPress={() => { void handleAccept(workTeam); }} busy={busyId === workTeam.id} disabled={busyId != null && busyId !== workTeam.id} />
                        </View>
                      </View>
                    ))}
                  </View>
                  <Text style={[ws.hint, { color: c.sub }]}>{tr.workTeamPendingInvite}</Text>
                </BentoCard>
              ) : null}

              <BentoCard title={tr.workTeams} icon="person.2.fill" accent="info" style={{ marginTop: 16 }}>
                {active.length === 0 && !issue ? (
                  <View style={{ paddingVertical: 8 }}>
                    <Text style={[ws.name, { color: c.text, textAlign: 'center' }]}>{tr.workTeamsEmptyTitle}</Text>
                    <Text style={[ws.hint, { color: c.sub, textAlign: 'center' }]}>{tr.workTeamsEmptyBody}</Text>
                  </View>
                ) : active.length > 0 ? (
                  <View style={[ws.group, { backgroundColor: c.subtle }]}>{active.map(renderWorkTeamRow)}</View>
                ) : null}
              </BentoCard>

              {issue !== 'offline' ? (
                <BentoCard title={tr.workTeamCreate} icon="plus" accent="lavender" style={{ marginTop: 16 }}>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <InlineInput
                      c={c}
                      value={name}
                      onChange={v => { setName(v); if (createError) setCreateError(''); }}
                      placeholder={tr.workTeamNamePlaceholder}
                      onSubmit={() => { void handleCreate(); }}
                    />
                    <ActionPill c={c} label={tr.create} onPress={() => { void handleCreate(); }} disabled={!name.trim()} busy={creating} />
                  </View>
                  {createError ? <Text accessibilityLiveRegion="polite" style={[ws.hint, { color: c.red }]}>{createError}</Text> : null}
                  <Text style={[ws.hint, { color: c.sub }]}>{tr.workTeamRoleHint}</Text>
                </BentoCard>
              ) : null}

              {archived.length > 0 ? (
                <BentoCard title={tr.workTeamArchived} icon="archivebox" style={{ marginTop: 16 }}>
                  <View style={[ws.group, { backgroundColor: c.subtle }]}>{archived.map(renderWorkTeamRow)}</View>
                </BentoCard>
              ) : null}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
