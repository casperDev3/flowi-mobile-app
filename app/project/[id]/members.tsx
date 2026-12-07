import { TeamButton } from '@/components/projects/TeamControls';
/**
 * app/project/[id]/members.tsx — Учасники проєкту
 * (WORKSPACE_PROJECTS_PLAN.md §4, контракт §4.2–4.3).
 *
 * Не окремий розділ проєкту (`constants/projectNav.ts`) — досяжний лише з
 * «Налаштування → Учасники» (`app/project/[id]/settings.tsx`), тому й
 * зареєстрований у `_layout.tsx` прихованим табом (`href: null`), а тут
 * власна кнопка «назад»: Tabs, на відміну від Stack, її сама не малює.
 *
 * Список і команда керування — завжди з МЕРЕЖІ (не з кешу `project_members_v1`
 * — той лише для пікера виконавця, де точність «хто зараз у команді» не
 * критична): склад команди й роль тут — це те, заради чого екран узагалі
 * відкривають, і кеш хвилинної давнини тут ввів би в оману («видалив
 * учасника — а він і досі в списку»).
 */
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator, Alert, Modal, ScrollView, Share, StyleSheet, Text, TextInput, TouchableOpacity, View, useWindowDimensions,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';

import { ProjectScreenShell, projectShellColors } from '@/components/projects/ProjectScreenShell';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useContentWidth } from '@/hooks/use-content-width';
import { useProject } from '@/hooks/use-project';
import { useProjectRole } from '@/hooks/use-project-role';
import { useTabBarInset } from '@/hooks/use-tab-bar-inset';
import { useAuth } from '@/store/auth';
import { useI18n } from '@/store/i18n';
import { pluralForm } from '@/utils/activeTimersBar';
import { fetchWorkspaceProjects, getWorkspaceProjects, hasPendingProjectOutbox, setWorkspaceProjects, syncAllMyProjects } from '@/store/project-sync';
import { OfflineError, ApiError } from '@/store/api';
import {
  changeMemberRole,
  createInviteLink,
  fetchProjectMembers,
  getCachedMembers,
  inheritProjectMember,
  inviteByEmail,
  inviteDeliveryNotice,
  loadProjectInvites,
  removeProjectMember,
  resendProjectInvite,
  resendThrottleReason,
  revokeProjectInvite,
  setMembersCacheFor,
  setProjectVisibility,
  transferProjectOwnership,
  type InviteByEmailResult,
  type InviteOut,
  type MemberOut,
} from '@/store/project-team';
import { haptic } from '@/utils/haptics';
import { canInheritMember, fillTemplate, workTeamNamesFromMembers } from '@/utils/workTeamUi';
import { workTeamErrorMessage } from '@/store/work-teams';
import { fontFamily, radius } from '@/constants/theme';
import { dsTokens } from '@/hooks/use-ds';
import { Avatar, KpiCounter } from '@/components/ds';
import { glassOf, glassRim } from '@/components/shared/dsTheme';
import { OverlayMaterial } from '@/components/ds/OverlayMaterial';

const EXPIRY_OPTIONS: { hours: number; labelKey: 'projectMembersExpiry24h' | 'projectMembersExpiry7d' | 'projectMembersExpiry30d' }[] = [
  { hours: 24, labelKey: 'projectMembersExpiry24h' },
  { hours: 24 * 7, labelKey: 'projectMembersExpiry7d' },
  { hours: 24 * 30, labelKey: 'projectMembersExpiry30d' },
];

/**
 * Ліміт використань посилання (контракт §4.3: `max_uses: number|null`) —
 * review finding: форма раніше завжди слала `null`, тож одноразове
 * запрошення (найчастіший випадок — один конкретний новий учасник) не
 * відрізнялось від постійного лінка «на всіх».
 */
const MAX_USES_OPTIONS: readonly (number | null)[] = [1, 5, 20, null];

export default function ProjectMembersScreen() {
  const { id: projectId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const isDark = useColorScheme() === 'dark';
  const contentWidth = useContentWidth();
  const tabBarInset = useTabBarInset();
  const { tr, lang } = useI18n();
  // I18N-03: `toLocaleDateString()` без аргументу бере мову ПРИСТРОЮ, а не
  // застосунку — українець з англійським телефоном бачив третій варіант
  // дати. Той самий прийом, що в app/invite.tsx.
  const dateLocale = lang === 'uk' ? 'uk-UA' : 'en-US';
  const { project } = useProject(projectId);
  const { user } = useAuth();
  const role = useProjectRole(projectId);
  const [removing, setRemoving] = useState<MemberOut|null>(null);
  const isOwner = role === 'owner';
  const canManage = isOwner || role === 'manager';
  const c = projectShellColors(isDark, project?.color ?? '#7C3AED',project?.appearance);
  // DS v2: картки — surface.card, головні дії — pill action.primary (tk — щоб не
  // плутати з `t` у колбеках).
  const tk = dsTokens(isDark);

  const [members, setMembers] = useState<MemberOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  /**
   * ERR-09: 500/таймаут/429 раніше лишали екран у стані «у проєкті нікого
   * немає» — а це завжди неправда, бо сам користувач у ньому є. Збій мусить
   * бути відмінним від порожнього списку й мати кнопку «Повторити»:
   * `useFocusEffect` ретраїть лише на повторний вхід на екран.
   */
  const [loadError, setLoadError] = useState(false);
  const [busyUserId, setBusyUserId] = useState<number | null>(null);
  // §4.2/§9.4 (review finding): власник раніше не мав ЖОДНОГО способу вийти
  // з власного проєкту — блок нижче з'являється поверх звичайного списку й
  // пропонує обрати нового власника серед наявних учасників/глядачів.
  const {height:modalHeight}=useWindowDimensions();
  const [transferring, setTransferring] = useState(false);

  const [inviteRole, setInviteRole] = useState<'manager' | 'member' | 'viewer'>('member');
  const [inviteHours, setInviteHours] = useState(24 * 7);
  const [inviteMaxUses, setInviteMaxUses] = useState<number | null>(null);
  const [creatingLink, setCreatingLink] = useState(false);
  const [createdInvite, setCreatedInvite] = useState<InviteOut | null>(null);
  const [copied, setCopied] = useState(false);

  const [email, setEmail] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailError, setEmailError] = useState('');
  // Decision 7: чесний підсумок запрошення поштою — кого саме запрошено, чи
  // є в людини акаунт і чи справді пішов лист (SMTP може бути не налаштовано).
  const [emailNotice, setEmailNotice] = useState<string[] | null>(null);

  const [invites, setInvites] = useState<InviteOut[]>([]);
  /** «Очікують» — запрошення поштою, на які ще не відповіли. */
  const [pendingInvites, setPendingInvites] = useState<InviteOut[]>([]);
  const [emailConfigured, setEmailConfigured] = useState(true);
  const [busyInviteId, setBusyInviteId] = useState<string | null>(null);

  /**
   * B36 §4.4: приватність проєкту з `GET /projects/` (кеш `workspace_projects`).
   * `undefined` — старий сервер поля не віддає: перемикач не показуємо.
   */
  const [isPrivate, setIsPrivate] = useState<boolean | undefined>(undefined);
  const [privacyBusy, setPrivacyBusy] = useState(false);
  const [accessNotice, setAccessNotice] = useState<string | null>(null);

  const loadPrivacy = useCallback(async () => {
    if (!projectId) return;
    // Мережа з тихим фолбеком на кеш офлайн — приватність мусить бути свіжою.
    // Збій тут не має ламати екран Учасників: перемикач просто не показуємо.
    try {
      const list = await fetchWorkspaceProjects();
      const own = Array.isArray(list) ? list.find(p => p.id === projectId) : undefined;
      setIsPrivate(typeof own?.isPrivate === 'boolean' ? own.isPrivate : undefined);
    } catch (e) {
      setIsPrivate(undefined);
      if (__DEV__) console.warn('[project/members] приватність не прочитано:', e);
    }
  }, [projectId]);

  const load = useCallback(async () => {
    if (!projectId) return;
    void loadPrivacy();
    setLoading(true);
    try {
      const list = await fetchProjectMembers(projectId);
      setMembers(list);
      setOffline(false);
      setLoadError(false);
    } catch (e) {
      if (e instanceof OfflineError) {
        setMembers(await getCachedMembers(projectId));
        setOffline(true);
        setLoadError(false);
      } else {
        // Список НЕ замінюється порожнім: якщо попередня спроба щось
        // принесла, краще показати старе поруч зі смужкою збою, ніж
        // стверджувати, що в проєкті нікого немає.
        setLoadError(true);
        if (__DEV__) console.warn('[project/members] завантаження не вдалося:', e);
      }
    } finally {
      setLoading(false);
    }
  }, [projectId, loadPrivacy]);

  const loadInvites = useCallback(async () => {
    if (!projectId || !canManage) return;
    try {
      const state = await loadProjectInvites(projectId);
      setInvites(state.links);
      setPendingInvites(state.pending);
      setEmailConfigured(state.emailConfigured);
    } catch (e) {
      if (!(e instanceof OfflineError) && __DEV__) console.warn('[project/members] список запрошень не вдався:', e);
    }
  }, [projectId, canManage]);

  useFocusEffect(useCallback(() => { void load(); void loadInvites(); }, [load, loadInvites]));

  const myId = user?.id;

  /** «Повернути до успадкування» (§4.4): прибрати пряму роль, роль дасть робоча команда. */
  const handleInherit = useCallback((member: MemberOut) => {
    if (!projectId) return;
    const name = member.user.name || member.user.email;
    const workTeamNames = (member.workTeams ?? []).map(t => t.name).join(', ');
    Alert.alert(tr.projectMemberInherit, fillTemplate(tr.projectMemberInheritConfirm, { name, workTeams: workTeamNames }), [
      { text: tr.cancel, style: 'cancel' },
      {
        text: tr.projectMemberInherit,
        onPress: () => {
          void (async () => {
            setBusyUserId(member.user.id);
            setAccessNotice(null);
            try {
              const updated = await inheritProjectMember(projectId, member.user.id);
              const next = updated
                ? members.map(m => (m.user.id === member.user.id ? updated : m))
                : members.filter(m => m.user.id !== member.user.id);
              if (!updated) setAccessNotice(fillTemplate(tr.projectMemberInheritGone, { name }));
              setMembers(next);
              void setMembersCacheFor(projectId, next);
              haptic.success();
            } catch (e) {
              haptic.error();
              Alert.alert(tr.error, workTeamErrorMessage(e, tr));
              void load();
            } finally {
              setBusyUserId(null);
            }
          })();
        },
      },
    ]);
  }, [projectId, tr, members, load]);

  /**
   * Приватність (§4.4, лише owner). Зробити приватним — відвʼязати ВСІ робочі
   * команди (доступ «лише через команду» зникає); неприватним — доступу не
   * дає, команди треба привʼязати явно на екрані «Робочі команди».
   */
  const handleTogglePrivacy = useCallback(() => {
    if (!projectId || isPrivate === undefined) return;
    const nextPrivate = !isPrivate;
    const linkedWorkTeamNames = workTeamNamesFromMembers(members);
    const body = nextPrivate
      ? fillTemplate(tr.projectMakePrivateConfirm, { workTeams: linkedWorkTeamNames.length ? ` (${linkedWorkTeamNames.join(', ')})` : '' })
      : tr.projectMakeNonPrivateConfirm;
    const action = nextPrivate ? tr.projectMakePrivate : tr.projectMakeNonPrivate;
    Alert.alert(action, body, [
      { text: tr.cancel, style: 'cancel' },
      {
        text: action,
        style: nextPrivate ? 'destructive' : 'default',
        onPress: () => {
          void (async () => {
            setPrivacyBusy(true);
            setAccessNotice(null);
            try {
              const res = await setProjectVisibility(projectId, nextPrivate);
              setIsPrivate(res.isPrivate);
              const list = await getWorkspaceProjects();
              await setWorkspaceProjects(list.map(p => (p.id === projectId ? { ...p, isPrivate: res.isPrivate } : p)));
              setAccessNotice(fillTemplate(tr.projectPrivacyChanged, { n: res.affectedMembers }));
              haptic.success();
              void load();
            } catch (e) {
              haptic.error();
              Alert.alert(tr.error, workTeamErrorMessage(e, tr));
            } finally {
              setPrivacyBusy(false);
            }
          })();
        },
      },
    ]);
  }, [projectId, isPrivate, members, tr, load]);

  const handleChangeRole = useCallback((member: MemberOut) => {
    if (!projectId) return;
    const nextRole = isOwner ? (member.role === 'member' ? 'manager' : member.role === 'manager' ? 'viewer' : 'member') : (member.role === 'member' ? 'viewer' : 'member');
    Alert.alert(
      tr.projectMembersChangeRole,
      `${member.user.name || member.user.email} → ${nextRole === 'manager' ? tr.roleManager : nextRole === 'member' ? tr.roleMember : tr.roleViewer}`,
      [
        { text: tr.cancel, style: 'cancel' },
        {
          text: tr.projectMembersChangeRole,
          onPress: () => {
            void (async () => {
              setBusyUserId(member.user.id);
              try {
                const updated = await changeMemberRole(projectId, member.user.id, nextRole);
                const next = members.map(m => (m.user.id === updated.user.id ? updated : m));
                setMembers(next);
                // review finding: кеш `project_members_v1` (пікер виконавця)
                // інакше лишався зі старою роллю до наступного відкриття
                // цього ж екрана.
                void setMembersCacheFor(projectId, next);
                haptic.success();
              } catch (e) {
                haptic.error();
                Alert.alert(tr.error, e instanceof ApiError ? e.message : tr.projectMembersError);
              } finally {
                setBusyUserId(null);
              }
            })();
          },
        },
      ],
    );
  }, [projectId, tr, members, isOwner]);

  const handleRemove = useCallback((member: MemberOut, replacementId?: number) => {
    if (!projectId) return;
    Alert.alert(tr.projectMembersRemove, tr.projectMembersRemoveConfirm, [
      { text: tr.cancel, style: 'cancel' },
      {
        text: tr.projectMembersRemove,
        style: 'destructive',
        onPress: () => {
          void (async () => {
            setBusyUserId(member.user.id);
            try {
              await removeProjectMember(projectId, member.user.id, replacementId);
              const next = members.filter(m => m.user.id !== member.user.id);
              setMembers(next);
              // review finding: див. коментар у handleChangeRole — той самий
              // кеш мусить одразу забути видаленого учасника.
              void setMembersCacheFor(projectId, next);
              haptic.success();
            } catch (e) {
              haptic.error();
              Alert.alert(tr.error, e instanceof ApiError ? e.message : tr.projectMembersError);
            } finally {
              setBusyUserId(null);
            }
          })();
        },
      },
    ]);
  }, [projectId, tr, members]);

  const doLeave = useCallback(() => {
    if (!projectId || !myId) return;
    void (async () => {
      try {
        await removeProjectMember(projectId, Number(myId));
        haptic.success();
        // §9.4: доступу більше немає — прибрати локальні дані проєкту
        // одразу, а не чекати наступного 5-хвилинного циклу фонового
        // синку (той сам зробить це на 403 not_a_member, але зі
        // затримкою — людина вже пішла в Особисте раніше за нього).
        void syncAllMyProjects();
        router.replace('/(tabs)/today');
      } catch (e) {
        haptic.error();
        Alert.alert(tr.error, e instanceof ApiError ? e.message : tr.projectMembersError);
      }
    })();
  }, [projectId, myId, tr, router]);

  const handleLeave = useCallback(() => {
    if (!projectId || !myId) return;
    if (isOwner) {
      // §4.2: власника призначає лише transfer — Alert тут ЗАВЖДИ показував
      // би «спершу передайте власність» і не давав ЖОДНОГО способу це
      // зробити (review finding: «owner cannot leave at all»). Якщо в
      // проєкті є кому передати — пропонуємо це одразу.
      if (members.some(m => m.role !== 'owner')) {
        Alert.alert(tr.projectMembersLeave, tr.projectMembersOwnerCannotLeave, [
          { text: tr.cancel, style: 'cancel' },
          { text: tr.projectMembersTransferOwnership, onPress: () => setTransferring(true) },
        ]);
      } else {
        Alert.alert(tr.projectMembersLeave, tr.projectMembersOwnerCannotLeave);
      }
      return;
    }
    void (async () => {
      // Контракт §9.4: непорожній outbox цього проєкту — окреме, СИЛЬНІШЕ
      // попередження ПЕРЕД звичайним підтвердженням виходу (review finding:
      // раніше виходили без жодної перевірки, і незбережена офлайн-правка
      // губилась разом із `wipeLocalProject`, що йде за виходом).
      const pending = await hasPendingProjectOutbox(projectId);
      if (pending) {
        Alert.alert(tr.projectMembersLeave, tr.projectMembersLeaveUnsyncedWarning, [
          { text: tr.cancel, style: 'cancel' },
          { text: tr.projectMembersLeave, style: 'destructive', onPress: doLeave },
        ]);
        return;
      }
      Alert.alert(tr.projectMembersLeave, tr.projectMembersLeaveConfirm, [
        { text: tr.cancel, style: 'cancel' },
        { text: tr.projectMembersLeave, style: 'destructive', onPress: doLeave },
      ]);
    })();
  }, [projectId, myId, isOwner, tr, members, doLeave]);

  const handleTransferOwnership = useCallback((member: MemberOut) => {
    Alert.alert(
      tr.projectMembersTransferOwnership,
      tr.projectMembersTransferOwnershipConfirm.replace('{name}', member.user.name || member.user.email),
      [
        { text: tr.cancel, style: 'cancel' },
        {
          text: tr.projectMembersTransferOwnership,
          style: 'destructive',
          onPress: () => {
            void (async () => {
              if (!projectId) return;
              setBusyUserId(member.user.id);
              try {
                await transferProjectOwnership(projectId, member.user.id);
                setTransferring(false);
                haptic.success();
                // Роль щойно змінилась для обох сторін — той самий шлях, що
                // й після зміни ролі власником: перечитати з мережі, а не
                // вигадувати локальний патч на двох записах (owner→member,
                // member→owner) одразу.
                void load();
              } catch (e) {
                haptic.error();
                Alert.alert(tr.error, e instanceof ApiError ? e.message : tr.projectMembersError);
              } finally {
                setBusyUserId(null);
              }
            })();
          },
        },
      ],
    );
  }, [projectId, tr, load]);

  const handleCreateLink = useCallback(async () => {
    if (!projectId) return;
    setCreatingLink(true);
    setCreatedInvite(null);
    try {
      const invite = await createInviteLink(projectId, inviteRole, inviteHours, inviteMaxUses);
      setCreatedInvite(invite);
      setCopied(false);
      void loadInvites();
      haptic.success();
    } catch (e) {
      haptic.error();
      Alert.alert(tr.error, e instanceof OfflineError ? tr.projectMembersOfflineHint : (e instanceof ApiError ? e.message : tr.projectMembersError));
    } finally {
      setCreatingLink(false);
    }
  }, [projectId, inviteRole, inviteHours, inviteMaxUses, loadInvites, tr]);

  const handleShareLink = useCallback(async () => {
    if (!createdInvite?.url) return;
    try { await Share.share({ message: createdInvite.url }); } catch { /* користувач закрив аркуш — не помилка */ }
  }, [createdInvite]);

  const handleCopyLink = useCallback(async () => {
    if (!createdInvite?.url) return;
    await Clipboard.setStringAsync(createdInvite.url);
    setCopied(true);
    haptic.light();
  }, [createdInvite]);

  /** Рядки підсумку після запрошення/повторного надсилання — без перебільшень. */
  const describeEmailResult = useCallback((
    address: string,
    r: Pick<InviteByEmailResult, 'account_exists' | 'notified' | 'email_sent' | 'email_configured'> & { already_pending?: boolean },
  ): string[] => {
    const lines: string[] = [];
    if (r.already_pending) lines.push(tr.projectMembersInviteAlreadyPending);
    lines.push(
      r.account_exists
        ? (r.notified ? tr.projectMembersInviteNotified : tr.projectMembersInvitePendingCreated).replace('{email}', address)
        : tr.projectMembersInviteNoAccount.replace('{email}', address),
    );
    lines.push(
      r.email_sent ? tr.projectMembersInviteEmailSent
        : r.email_configured ? tr.projectMembersInviteEmailFailed
          : tr.projectMembersInviteEmailNotConfigured,
    );
    return lines;
  }, [tr]);

  const handleInviteEmail = useCallback(async () => {
    if (!projectId || !email.trim()) return;
    const address = email.trim();
    setSendingEmail(true);
    setEmailError('');
    setEmailNotice(null);
    try {
      const result = await inviteByEmail(projectId, inviteRole, address);
      setEmail('');
      haptic.success();
      setEmailNotice(describeEmailResult(result.invite?.email || address, result));
      setEmailConfigured(result.email_configured);
      void loadInvites();
    } catch (e) {
      haptic.error();
      if (e instanceof ApiError && e.status === 409) setEmailError(tr.projectMembersEmailAlreadyMember);
      else if (e instanceof ApiError && e.status === 400) setEmailError(tr.projectMembersEmailInvalid);
      else if (e instanceof OfflineError) setEmailError(tr.projectMembersOfflineHint);
      else setEmailError(e instanceof ApiError ? e.message : tr.projectMembersError);
    } finally {
      setSendingEmail(false);
    }
  }, [projectId, email, inviteRole, tr, loadInvites, describeEmailResult]);

  const handleResend = useCallback(async (invite: InviteOut) => {
    if (!projectId) return;
    setBusyInviteId(invite.id);
    try {
      const result = await resendProjectInvite(projectId, invite.id);
      haptic.success();
      setPendingInvites(prev => prev.map(i => (i.id === invite.id ? { ...result.invite, expired: false } : i)));
      setEmailConfigured(result.email_configured);
      Alert.alert(tr.projectMembersInviteResent, describeEmailResult(invite.email ?? '', result).join('\n'));
    } catch (e) {
      haptic.error();
      const throttle = resendThrottleReason(e);
      if (throttle) {
        // Сервер: `resend_too_soon` (кулдаун 60 с, Retry-After) чи `resend_limit`
        // (вичерпано листи одного запрошення — лише скасувати й створити нове).
        Alert.alert(tr.projectMembersInviteResend, throttle === 'limit' ? tr.projectMembersInviteResendLimit : tr.projectMembersInviteResendTooSoon);
      } else if (e instanceof ApiError && e.status === 409) {
        // Людина вже відповіла чи стала учасником — оновити обидва списки.
        Alert.alert(tr.projectMembersInviteResend, e.code === 'already_member' ? tr.projectMembersEmailAlreadyMember : tr.projectMembersInviteNotPending);
        void load();
        void loadInvites();
      } else {
        Alert.alert(tr.error, e instanceof OfflineError ? tr.projectMembersOfflineHint : (e instanceof ApiError ? e.message : tr.projectMembersError));
      }
    } finally {
      setBusyInviteId(null);
    }
  }, [projectId, tr, describeEmailResult, load, loadInvites]);

  const handleCancelInvite = useCallback((invite: InviteOut) => {
    if (!projectId) return;
    Alert.alert(tr.projectMembersInviteCancel, tr.projectMembersInviteCancelConfirm.replace('{email}', invite.email ?? ''), [
      { text: tr.cancel, style: 'cancel' },
      {
        text: tr.projectMembersInviteCancel,
        style: 'destructive',
        onPress: () => {
          setBusyInviteId(invite.id);
          void revokeProjectInvite(projectId, invite.id)
            .then(() => { setPendingInvites(prev => prev.filter(i => i.id !== invite.id)); haptic.success(); })
            .catch(e => {
              haptic.error();
              Alert.alert(tr.error, e instanceof OfflineError ? tr.projectMembersOfflineHint : (e instanceof ApiError ? e.message : tr.projectMembersError));
            })
            .finally(() => setBusyInviteId(null));
        },
      },
    ]);
  }, [projectId, tr]);

  const handleRevoke = useCallback((invite: InviteOut) => {
    if (!projectId) return;
    Alert.alert(tr.projectMembersRevokeLink, tr.projectMembersRevokeConfirm, [
      { text: tr.cancel, style: 'cancel' },
      {
        text: tr.projectMembersRevokeLink,
        style: 'destructive',
        onPress: () => {
          void revokeProjectInvite(projectId, invite.id)
            .then(() => setInvites(prev => prev.filter(i => i.id !== invite.id)))
            .catch(e => { if (!(e instanceof OfflineError) && __DEV__) console.warn('[project/members] відкликання не вдалося:', e); });
        },
      },
    ]);
  }, [projectId, tr]);

  // «Лишилось 4 використання» / «Використано 5 разів» — українська множина
  // (1 / 2–4 / 5+, з винятками 11–14) через спільний pluralForm.
  const inviteUsesLabel = (invite: { uses?: number; max_uses: number | null }) => {
    const used = Math.max(0, invite.uses ?? 0);
    if (invite.max_uses != null) {
      const left = Math.max(0, invite.max_uses - used);
      const form = pluralForm(left, lang);
      const tpl = form === 'one' ? tr.projectMembersUsesLeftOne : form === 'few' ? tr.projectMembersUsesLeftFew : tr.projectMembersUsesLeftMany;
      return tpl.replace('{n}', String(left));
    }
    const form = pluralForm(used, lang);
    const tpl = form === 'one' ? tr.projectMembersUsedOne : form === 'few' ? tr.projectMembersUsedFew : tr.projectMembersUsedMany;
    return `${tr.projectMembersInviteMaxUsesUnlimited} · ${tpl.replace('{n}', String(used))}`;
  };

  const roleLabel = (r: MemberOut['role']) => (r === 'owner' ? tr.roleOwner : r === 'manager' ? tr.roleManager : r === 'member' ? tr.roleMember : tr.roleViewer);

  const sortedMembers = useMemo(
    () => [...members].sort((a, b) => (a.role === b.role ? a.user.name.localeCompare(b.user.name, 'uk') : a.role === 'owner' ? -1 : b.role === 'owner' ? 1 : 0)),
    [members],
  );

  return (
    <ProjectScreenShell
      project={project}
      isDark={isDark}
      title={tr.projectMembersTitle}
      // Учасники — на рівень глибше за розділ і мають власну кнопку «Назад»;
      // шеврон «в особистий простір» поруч був другою стрілкою в шапці.
      hideSpaceExit
      // Omni KPI: учасники · активні посилання · запрошення, що чекають.
      kpis={members.length > 0 ? (
        <>
          <KpiCounter value={members.length} label={tr.projectMembersTitle} />
          {canManage ? <KpiCounter value={invites.length} label={tr.projectMembersActiveLinks} /> : null}
          {pendingInvites.length > 0 ? <KpiCounter value={pendingInvites.length} label={tr.projectMembersPendingSection} /> : null}
        </>
      ) : undefined}
      crumbs={project ? [{label:project.name,onPress:()=>router.push(`/project/${projectId}/overview` as never)},{label:tr.projectMembersTitle}] : undefined}
      // «Назад» — у проп back: ScreenHeader сам сховає стрілку на планшеті, де
      // оболонка вже малює крихти «Проєкт → …» (ScreenHeaderNav.ts).
      back={{
        onPress: () => router.back(),
        label: tr.back,
        color: c.text,
        style: { backgroundColor: glassOf(tk).surface, borderColor: 'transparent' },
      }}>
      <ScrollView
        contentContainerStyle={[contentWidth, { paddingHorizontal: 20, paddingBottom: tabBarInset + 40 }]}
        showsVerticalScrollIndicator={false}
        // L3: без цього перший тап по «Надіслати запрошення» лише ховав
        // клавіатуру, і кнопка виглядала мертвою.
        keyboardShouldPersistTaps="handled">

        {loadError && (
          <View style={[st.hint, { backgroundColor: tk.surface.card, marginBottom: 12 }]}>
            <IconSymbol name="exclamationmark.circle" size={14} color={tk.accent.coral} />
            <Text style={{ color: c.text, fontSize: 12, marginLeft: 6, flex: 1 }}>{tr.projectMembersError}</Text>
            <TouchableOpacity
              onPress={() => { void load(); void loadInvites(); }}
              accessibilityRole="button"
              accessibilityLabel={tr.adminRetry}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Text style={{ color: c.text, fontSize: 13, fontFamily: fontFamily.semibold, textDecorationLine: 'underline' }}>{tr.adminRetry}</Text>
            </TouchableOpacity>
          </View>
        )}

        {offline && (
          <View style={[st.hint, { backgroundColor: tk.surface.card, marginBottom: 12 }]}>
            <IconSymbol name="exclamationmark.circle" size={14} color={c.sub} />
            <Text style={{ color: c.sub, fontSize: 12, marginLeft: 6, flex: 1 }}>{tr.projectMembersOfflineHint}</Text>
          </View>
        )}

        {accessNotice ? (
          <View accessibilityLiveRegion="polite" style={[st.hint, { backgroundColor: tk.surface.card, marginBottom: 12 }]}>
            <IconSymbol name="info.circle" size={14} color={c.sub} />
            <Text style={{ color: c.text, fontSize: 12, marginLeft: 6, flex: 1 }}>{accessNotice}</Text>
            <TouchableOpacity
              onPress={() => setAccessNotice(null)}
              accessibilityRole="button"
              accessibilityLabel={tr.close}
              style={st.iconBtn}>
              <IconSymbol name="xmark" size={12} color={c.sub} />
            </TouchableOpacity>
          </View>
        ) : null}

        {isOwner && isPrivate !== undefined ? (
          <View style={[st.linkCard, { backgroundColor: tk.surface.card }]}>
            <Text accessibilityRole="header" style={{ color: c.text, fontSize: 13, fontFamily: fontFamily.semibold, marginBottom: 6 }}>{tr.projectPrivacyTitle}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <IconSymbol name={isPrivate ? 'eye.slash' : 'person.2.fill'} size={14} color={c.sub} />
              <Text style={{ color: c.sub, fontSize: 12, lineHeight: 17, flex: 1 }}>{isPrivate ? tr.projectPrivateOn : tr.projectPrivateOff}</Text>
            </View>
            <TouchableOpacity
              onPress={handleTogglePrivacy}
              disabled={privacyBusy}
              accessibilityRole="button"
              accessibilityLabel={isPrivate ? tr.projectMakeNonPrivate : tr.projectMakePrivate}
              accessibilityState={{ disabled: privacyBusy, busy: privacyBusy }}
              style={[st.smallBtn, { flex: 0, alignSelf: 'flex-start', paddingHorizontal: 16, marginTop: 10, backgroundColor: tk.surface.subtle }]}>
              {privacyBusy ? <ActivityIndicator size="small" color={c.sub} /> : (
                <Text style={{ color: isPrivate ? c.text : tk.status.danger, fontSize: 13, fontFamily: fontFamily.semibold }}>
                  {isPrivate ? tr.projectMakeNonPrivate : tr.projectMakePrivate}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        ) : null}

        {transferring && (
          <View style={[st.linkCard, { backgroundColor: tk.surface.card, marginBottom: 12 }]}>
            <Text style={{ color: c.text, fontSize: 13, fontFamily: fontFamily.semibold, marginBottom: 10 }}>{tr.projectMembersTransferOwnershipHint}</Text>
            {members.filter(m => m.role !== 'owner').length === 0 ? (
              <Text style={{ color: c.sub, fontSize: 12, marginBottom: 10 }}>{tr.projectMembersTransferOwnershipNoMembers}</Text>
            ) : members.filter(m => m.role !== 'owner').map(member => (
              <TouchableOpacity
                key={member.user.id}
                onPress={() => handleTransferOwnership(member)}
                disabled={busyUserId != null}
                style={[st.memberRow, { backgroundColor: c.dim, marginBottom: 8 }]}>
                <View style={{ flex: 1 }}>
                  <Text numberOfLines={1} style={{ color: c.text, fontSize: 13, fontFamily: fontFamily.semibold }}>{member.user.name || member.user.email}</Text>
                  <Text numberOfLines={1} style={{ color: c.sub, fontSize: 11, marginTop: 2 }}>{member.user.email}</Text>
                </View>
                {busyUserId === member.user.id ? <ActivityIndicator size="small" color={c.sub} /> : (
                  <IconSymbol name="chevron.right" size={18} color={c.sub} />
                )}
              </TouchableOpacity>
            ))}
            <TouchableOpacity onPress={() => setTransferring(false)} style={{ alignItems: 'center', paddingVertical: 6 }}>
              <Text style={{ color: c.sub, fontSize: 13, fontFamily: fontFamily.semibold }}>{tr.cancel}</Text>
            </TouchableOpacity>
          </View>
        )}

        {loading && members.length === 0 ? (
          <ActivityIndicator color={c.sub} style={{ marginTop: 32 }} />
        ) : loadError && members.length === 0 ? (
          // Порожній список малюється ЛИШЕ після успішної відповіді:
          // «нікого немає» і «не вдалося дізнатись» — різні стани.
          null
        ) : (
          <View style={{ marginBottom: 24 }}>
            {sortedMembers.map(member => {
              const isMe = String(member.user.id) === myId;
              const busy = busyUserId === member.user.id;
              return (
                <View
                  key={member.user.id}
                  style={[st.memberRow, { backgroundColor: tk.surface.card }]}>
                  {/* Omni: аватар з ініціалами ліворуч від імені. */}
                  <View style={{ marginRight: 12 }}>
                    <Avatar person={{ id: String(member.user.id), name: member.user.name || member.user.email }} size={36} ringColor="transparent" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text numberOfLines={1} style={{ color: c.text, fontSize: 14, fontFamily: fontFamily.semibold }}>
                      {member.user.name || member.user.email}{isMe ? ` (${tr.projectMembersYou})` : ''}
                    </Text>
                    <Text numberOfLines={1} style={{ color: c.sub, fontSize: 12, marginTop: 2 }}>{member.user.email}</Text>
                    {member.source ? (
                      <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                        <View style={[st.sourceBadge, { backgroundColor: c.dim }]}>
                          <Text style={{ color: c.sub, fontSize: 11, fontFamily: fontFamily.semibold }}>
                            {member.source === 'owner' ? tr.projectMemberSourceOwner : member.source === 'work_team' ? tr.projectMemberSourceWorkTeam : tr.projectMemberSourceDirect}
                          </Text>
                        </View>
                        {member.workTeams && member.workTeams.length > 0 ? (
                          <Text numberOfLines={1} style={{ color: c.sub, fontSize: 11, flexShrink: 1 }}>
                            {fillTemplate(tr.projectMemberViaWorkTeams, { names: member.workTeams.map(t => t.name).join(', ') })}
                          </Text>
                        ) : null}
                      </View>
                    ) : null}
                    {member.overridden ? (
                      <Text numberOfLines={2} style={{ color: c.sub, fontSize: 11, marginTop: 2 }}>{tr.projectMemberOverridden}</Text>
                    ) : null}
                    {/* Окрема дія, не пункт меню: Android показує лише 3 кнопки Alert. */}
                    {!isMe && !busy && canInheritMember(role, member) ? (
                      <TouchableOpacity
                        onPress={() => handleInherit(member)}
                        accessibilityRole="button"
                        accessibilityLabel={`${tr.projectMemberInherit}: ${member.user.name || member.user.email}`}
                        style={{ alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' }}>
                        <Text style={{ color: c.text, fontSize: 12, fontFamily: fontFamily.semibold, textDecorationLine: 'underline' }}>{tr.projectMemberInherit}</Text>
                      </TouchableOpacity>
                    ) : null}
                  </View>
                  <View style={[st.roleBadge, { backgroundColor: c.dim }]}>
                    <Text style={{ color: c.text, fontSize: 12, fontFamily: fontFamily.medium }}>{roleLabel(member.role)}</Text>
                  </View>
                  {busy ? (
                    <ActivityIndicator size="small" color={c.sub} style={{ marginLeft: 10 }} />
                  ) : canManage && !isMe && member.role !== 'owner' && (isOwner || member.role !== 'manager') ? (
                    <TouchableOpacity
                      onPress={() => {
                        Alert.alert(member.user.name || member.user.email, undefined, [
                          { text: tr.projectMembersChangeRole, onPress: () => handleChangeRole(member) },
                          { text: tr.projectMembersRemove, style: 'destructive', onPress: () => setRemoving(member) },
                          { text: tr.cancel, style: 'cancel' },
                        ]);
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={member.user.name || member.user.email}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      style={{ marginLeft: 8 }}>
                      <IconSymbol name="ellipsis" size={18} color={c.sub} />
                    </TouchableOpacity>
                  ) : isMe && !isOwner ? (
                    <TouchableOpacity onPress={handleLeave} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} style={{ marginLeft: 8 }}>
                      <Text style={{ color: tk.status.danger, fontSize: 13, fontFamily: fontFamily.semibold }}>{tr.projectMembersLeave}</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              );
            })}
          </View>
        )}

        {canManage && (
          <>
            <Text style={{ color: c.sub, fontSize: 11, fontFamily: fontFamily.semibold, marginBottom: 8 }}>{tr.projectMembersInviteSection}</Text>

            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
              {(isOwner ? ['manager', 'member', 'viewer'] as const : ['member', 'viewer'] as const).map(r => (
                <TouchableOpacity
                  key={r}
                  onPress={() => setInviteRole(r)}
                  style={[st.segment, { backgroundColor: inviteRole === r ? tk.action.primary : c.dim, borderColor: 'transparent' }]}>
                  <Text style={{ color: inviteRole === r ? tk.text.onAction : c.text, fontSize: 12, fontFamily: fontFamily.semibold }}>
                    {r === 'manager' ? tr.roleManager : r === 'member' ? tr.roleMember : tr.roleViewer}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={{ color: c.sub, fontSize: 11, fontFamily: fontFamily.semibold, marginBottom: 8 }}>{tr.projectMembersLinkExpiry}</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
              {EXPIRY_OPTIONS.map(opt => (
                <TouchableOpacity
                  key={opt.hours}
                  onPress={() => setInviteHours(opt.hours)}
                  style={[st.segment, { backgroundColor: inviteHours === opt.hours ? tk.action.primary : c.dim, borderColor: 'transparent' }]}>
                  <Text style={{ color: inviteHours === opt.hours ? tk.text.onAction : c.text, fontSize: 12, fontFamily: fontFamily.semibold }}>{String(tr[opt.labelKey])}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={{ color: c.sub, fontSize: 11, fontFamily: fontFamily.semibold, marginBottom: 8 }}>{tr.projectMembersInviteMaxUses}</Text>
            {/* Один рядок без переносу: «Без обмежень» отримує ширшу комірку
                (flex 2), підписи — в один рядок; висота й вирівнювання ті самі,
                що в рядках «Роль» і «Термін дії» (st.segment). */}
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
              {MAX_USES_OPTIONS.map(opt => {
                const on = inviteMaxUses === opt;
                const label = opt === null ? tr.projectMembersInviteMaxUsesUnlimited : String(opt);
                return (
                  <TouchableOpacity
                    key={opt ?? 'unlimited'}
                    onPress={() => setInviteMaxUses(opt)}
                    accessibilityRole="button"
                    accessibilityLabel={`${tr.projectMembersInviteMaxUses}: ${label}`}
                    accessibilityState={{ selected: on }}
                    style={[st.segment, opt === null && { flex: 2 }, { backgroundColor: on ? tk.action.primary : c.dim, borderColor: 'transparent' }]}>
                    <Text
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      minimumFontScale={0.85}
                      style={{ color: on ? tk.text.onAction : c.text, fontSize: 12, fontFamily: fontFamily.semibold, textAlign: 'center' }}>
                      {label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              onPress={handleCreateLink}
              disabled={creatingLink}
              style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: tk.action.primary, borderRadius: radius.pill, minHeight: 48, paddingVertical: 12, marginBottom: 12, opacity: creatingLink ? 0.7 : 1 }}>
              {creatingLink ? <ActivityIndicator color={tk.text.onAction} /> : (
                <>
                  <IconSymbol name="link" size={16} color={tk.text.onAction} />
                  <Text style={{ color: tk.text.onAction, fontFamily: fontFamily.semibold, fontSize: 14 }}>{tr.projectMembersCreateLink}</Text>
                </>
              )}
            </TouchableOpacity>

            {createdInvite?.url && (
              <View style={[st.linkCard, { backgroundColor: tk.surface.card }]}>
                <Text style={{ color: c.text, fontSize: 12, fontFamily: fontFamily.semibold, marginBottom: 8 }}>{tr.projectMembersLinkCreated}</Text>
                <Text numberOfLines={2} style={{ color: c.sub, fontSize: 12, marginBottom: 10 }}>{createdInvite.url}</Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <TouchableOpacity onPress={handleShareLink} style={[st.smallBtn, { backgroundColor: tk.action.primary }]}>
                    <IconSymbol name="square.and.arrow.up" size={14} color={tk.text.onAction} />
                    <Text style={{ color: tk.text.onAction, fontSize: 13, fontFamily: fontFamily.semibold, marginLeft: 6 }}>{tr.projectMembersShareLink}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={handleCopyLink} style={[st.smallBtn, { backgroundColor: tk.surface.subtle }]}>
                    <IconSymbol name={copied ? 'checkmark' : 'doc.on.doc'} size={14} color={c.text} />
                    <Text style={{ color: c.text, fontSize: 12, fontFamily: fontFamily.semibold, marginLeft: 6 }}>
                      {copied ? tr.projectMembersLinkCopied : tr.projectMembersCopyLink}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {invites.length > 0 && (
              <View style={{ marginBottom: 12 }}>
                <Text style={{ color: c.sub, fontSize: 11, fontFamily: fontFamily.semibold, marginBottom: 8 }}>{tr.projectMembersActiveLinks}</Text>
                {invites.map(invite => (
                  <View key={invite.id} style={[st.memberRow, { backgroundColor: tk.surface.card }]}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: c.text, fontSize: 13, fontFamily: fontFamily.semibold }}>{roleLabel(invite.role)}</Text>
                      <Text style={{ color: c.sub, fontSize: 11, marginTop: 2 }}>
                        {tr.inviteExpiresLabel} {new Date(invite.expires_at).toLocaleDateString(dateLocale)}
                        {' · '}{inviteUsesLabel(invite)}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => handleRevoke(invite)}
                      accessibilityRole="button"
                      accessibilityLabel={tr.projectMembersRevokeLink}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                      <IconSymbol name="trash" size={16} color={tk.status.danger} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            <Text style={{ color: c.sub, fontSize: 11, fontFamily: fontFamily.semibold, marginBottom: 8 }}>{tr.projectMembersInviteByEmail}</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 6 }}>
              <TextInput
                value={email}
                onChangeText={v => { setEmail(v); if (emailError) setEmailError(''); }}
                placeholder={tr.projectMembersEmailPlaceholder}
                accessibilityLabel={tr.projectMembersEmailPlaceholder}
                placeholderTextColor={c.sub}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                returnKeyType="send"
                onSubmitEditing={() => { void handleInviteEmail(); }}
                style={{ flex: 1, minHeight: 44, borderRadius: radius.pill, backgroundColor: tk.surface.card, paddingHorizontal: 16, paddingVertical: 10, color: c.text, fontSize: 14, fontFamily: fontFamily.regular }}
              />
              <TouchableOpacity
                onPress={handleInviteEmail}
                disabled={!email.trim() || sendingEmail}
                accessibilityRole="button"
                accessibilityLabel={tr.projectMembersSendInvite}
                accessibilityState={{ disabled: !email.trim() || sendingEmail, busy: sendingEmail }}
                style={{ minHeight: 44, borderRadius: radius.pill, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: email.trim() ? tk.action.primary : tk.state.disabledBg }}>
                {sendingEmail ? <ActivityIndicator color={tk.text.onAction} size="small" /> : (
                  <Text style={{ color: email.trim() ? tk.text.onAction : tk.state.disabledText, fontFamily: fontFamily.semibold, fontSize: 13 }}>{tr.projectMembersSendInvite}</Text>
                )}
              </TouchableOpacity>
            </View>
            <Text style={{ color: c.sub, fontSize: 11, lineHeight: 15, marginBottom: emailError || emailNotice ? 8 : 20 }}>
              {emailConfigured ? tr.projectMembersInviteEmailHint : tr.projectMembersInviteEmailHintNoSmtp}
            </Text>
            {emailError ? <Text accessibilityLiveRegion="polite" style={{ color: tk.status.danger, fontSize: 12, fontFamily: fontFamily.medium, marginBottom: 20 }}>{emailError}</Text> : null}
            {emailNotice ? (
              <View accessibilityLiveRegion="polite" style={[st.hint, { backgroundColor: tk.surface.card, marginBottom: 20, alignItems: 'flex-start' }]}>
                <IconSymbol name="bell" size={14} color={c.text} />
                <View style={{ flex: 1, marginLeft: 8, gap: 4 }}>
                  {emailNotice.map((line, i) => (
                    <Text key={i} style={{ color: i === emailNotice.length - 1 ? c.sub : c.text, fontSize: 12, lineHeight: 17 }}>{line}</Text>
                  ))}
                </View>
                <TouchableOpacity
                  onPress={() => setEmailNotice(null)}
                  accessibilityRole="button"
                  accessibilityLabel={tr.close}
                  style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginTop: -12, marginRight: -10 }}>
                  <IconSymbol name="xmark" size={12} color={c.sub} />
                </TouchableOpacity>
              </View>
            ) : null}

            {pendingInvites.length > 0 && (
              <View style={{ marginBottom: 20 }}>
                <Text accessibilityRole="header" style={{ color: c.sub, fontSize: 11, fontFamily: fontFamily.semibold, marginBottom: 8 }}>
                  {tr.projectMembersPendingSection} · {pendingInvites.length}
                </Text>
                {pendingInvites.map(invite => {
                  const busy = busyInviteId === invite.id;
                  const delivery = inviteDeliveryNotice(invite);
                  const sentAt = invite.last_sent_at ?? invite.created_at;
                  const status = invite.expired
                    ? tr.projectMembersInviteExpiredShort
                    : tr.projectMembersInviteSentAt.replace('{date}', new Date(sentAt).toLocaleDateString(dateLocale))
                      + ((invite.send_count ?? 1) > 1 ? ` · ×${invite.send_count}` : '');
                  return (
                    <View key={invite.id} style={[st.memberRow, { backgroundColor: tk.surface.card, paddingVertical: 6 }]}>
                      <View style={{ flex: 1, paddingVertical: 6 }}>
                        <Text numberOfLines={1} style={{ color: c.text, fontSize: 13, fontFamily: fontFamily.semibold }}>
                          {invite.invitee?.name || invite.email}
                        </Text>
                        <Text numberOfLines={1} style={{ color: c.sub, fontSize: 11, marginTop: 2 }}>
                          {roleLabel(invite.role)} · {status}
                        </Text>
                        {!invite.account_exists ? (
                          <Text numberOfLines={2} style={{ color: c.sub, fontSize: 11, marginTop: 2 }}>{tr.projectMembersInviteNoAccountShort}</Text>
                        ) : null}
                        {delivery === 'failed' ? (
                          <>
                            <Text numberOfLines={2} style={{ color: tk.status.danger, fontSize: 11, marginTop: 2 }}>
                              {tr.projectMembersInviteDeliveryFailed}
                            </Text>
                            {!busy ? (
                              <TouchableOpacity
                                onPress={() => { void handleResend(invite); }}
                                accessibilityRole="button"
                                accessibilityLabel={`${tr.projectMembersInviteResend}: ${invite.email ?? ''}`}
                                style={{ alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' }}>
                                <Text style={{ color: c.text, fontSize: 13, fontFamily: fontFamily.semibold, textDecorationLine: 'underline' }}>
                                  {tr.projectMembersInviteResend}
                                </Text>
                              </TouchableOpacity>
                            ) : null}
                          </>
                        ) : delivery === 'skipped' ? (
                          <Text numberOfLines={2} style={{ color: c.sub, fontSize: 11, marginTop: 2 }}>{tr.projectMembersInviteDeliverySkipped}</Text>
                        ) : null}
                      </View>
                      {busy ? <ActivityIndicator size="small" color={c.sub} style={{ width: 44 }} /> : (
                        <>
                          <TouchableOpacity
                            onPress={() => { void handleResend(invite); }}
                            accessibilityRole="button"
                            accessibilityLabel={`${tr.projectMembersInviteResend}: ${invite.email ?? ''}`}
                            style={st.iconBtn}>
                            <IconSymbol name="arrow.clockwise" size={16} color={c.text} />
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => handleCancelInvite(invite)}
                            accessibilityRole="button"
                            accessibilityLabel={`${tr.projectMembersInviteCancel}: ${invite.email ?? ''}`}
                            style={st.iconBtn}>
                            <IconSymbol name="xmark" size={16} color={tk.status.danger} />
                          </TouchableOpacity>
                        </>
                      )}
                    </View>
                  );
                })}
              </View>
            )}
          </>
        )}
      </ScrollView>
    {removing && <Modal visible transparent animationType="fade" onRequestClose={()=>setRemoving(null)}><View style={{flex:1,justifyContent:'center',backgroundColor:tk.surface.overlay,padding:20}}><View style={{maxHeight:modalHeight * 0.8,backgroundColor: glassOf(tk).sheet, ...glassRim(tk, 'strong'),borderRadius:radius.card,overflow:'hidden'}}><OverlayMaterial isDark={isDark} /><ScrollView contentContainerStyle={{padding:24,gap:10}}><Text style={{color:c.text,fontSize:18,fontFamily:fontFamily.semibold}}>{tr.projectReassignTitle}</Text>{members.filter(m=>m.user.id!==removing?.user.id&&m.role!=='viewer').map(m=><TeamButton key={m.user.id} label={m.user.name||m.user.email} onPress={()=>{if(removing)handleRemove(removing,m.user.id);setRemoving(null);}}/>)}<TeamButton label={tr.projectLeaveUnassigned} onPress={()=>{if(removing)handleRemove(removing);setRemoving(null);}}/><TeamButton label={tr.cancel} onPress={()=>setRemoving(null)}/></ScrollView></View></View></Modal>}
      </ProjectScreenShell>
  );
}

const st = StyleSheet.create({
  hint: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.nested, padding: 16 },
  memberRow: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.nested, padding: 16, marginBottom: 8 },
  roleBadge: { borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4, marginLeft: 8 },
  sourceBadge: { borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 2 },
  // 44 pt мін. висота й центр по обох осях — усі три ряди сегментів
  // (роль / термін / ліміт) однакові навіть коли підпис довший за комірку.
  segment: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill, borderWidth: 1, paddingVertical: 8, paddingHorizontal: 6 },
  linkCard: { borderRadius: radius.cardCompact, padding: 20, marginBottom: 12 },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  smallBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill, minHeight: 44, paddingVertical: 8 },
});
