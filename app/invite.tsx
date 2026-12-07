/**
 * app/invite.tsx — обробка запрошення в проєкт (WORKSPACE_PROJECTS_PLAN.md §4,
 * контракт §4.3).
 *
 * Відкривається `hooks/use-incoming-invite-links.ts` на deep link
 * `ftrackingapp://invite?ws=...&p=...&t=...` — і холодним стартом, і поки
 * застосунок уже відкритий. Параметри дублюються в `pending_invite`
 * (§9.1): якщо застосунок перезапустили ПОСЕРЕД цього екрана (наприклад,
 * пішли реєструватись і повернулись), параметри навігації втрачаються, а
 * сховище — ні.
 *
 * Порядок дій дослівно повторює контракт §4.3(a)/(b)/(c)/(d):
 *  (a) інший workspace, гість — перевірити й підставити;
 *  (b) інший workspace, автентифікований — діалог «це вихід»;
 *  (c) той самий workspace, автентифікований — preview → «Приєднатися» → accept;
 *  (d) без акаунта — превʼю з посилання на реєстрацію з `invite_token`.
 */
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { getScreenColors } from '@/constants/tokens';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { dsTokens } from '@/hooks/use-ds';
import { useContentWidth } from '@/hooks/use-content-width';
import { useAnnounce } from '@/hooks/use-announce';
import { UnsyncedOutboxError, useAuth } from '@/store/auth';
import { useI18n } from '@/store/i18n';
import { addRecentProject, syncProject } from '@/store/project-sync';
import {
  acceptInvite, alreadyMemberFromInviteError, classifyInviteError, previewInvite, type InviteFailure, type InvitePreview,
} from '@/store/project-team';
import { inviteFailureText } from '@/store/invite-messages';
import {
  clearPendingInvite, getPendingInvite, type ParsedInviteLink,
} from '@/store/invite-link';
import {
  buildWorkspaceConfig, checkWorkspace, DEFAULT_WORKSPACE_ORIGIN, loadWorkspaceConfig, normalizeWorkspaceOrigin, setWorkspaceConfig,
  type WorkspaceCheckSuccess,
} from '@/store/workspace';
import { haptic } from '@/utils/haptics';
import { fontFamily, shadow } from '@/constants/theme';
import { MeshBackground } from '@/components/ds';

type Stage = 'loading' | 'switch-confirm' | 'confirm-workspace' | 'preview' | 'joining' | 'joined' | 'already-member' | 'error';

/** Людина вже в проєкті (власний проєкт / повторне посилання) — Invite API v2 §2. */
interface AlreadyMemberInfo {
  projectId: string;
  name: string;
  color: string;
  role: InvitePreview['member_role'];
}

export default function InviteScreen() {
  const cs = useColorScheme();
  const isDark = cs === 'dark';
  const router = useRouter();
  const { tr, lang } = useI18n();
  // review finding: `toLocaleDateString()` без аргументу ігнорує вибір мови
  // застосунку й читає локаль пристрою — тут же ідемо тим самим
  // uk-UA/en-US вибором, що й решта екранів (напр. `app/project/[id]/tasks.tsx`).
  const dateLocale = lang === 'uk' ? 'uk-UA' : 'en-US';
  const { status: authStatus, switchWorkspace } = useAuth();
  const contentWidth = useContentWidth();
  const k = dsTokens(isDark);
  const c = getScreenColors('auth', isDark);
  // `projectId`/`token` — назви, якими штовхає наш власний слухач
  // (hooks/use-incoming-invite-links.ts). `p`/`t` — запасний варіант: якщо
  // ОС/expo-router колись перехопить `ftrackingapp://invite?ws=&p=&t=`
  // (контракт §4.3) як звичайний маршрут ще ДО того, як наш слухач встиг
  // розібрати посилання сам, параметри прийдуть під контрактними іменами.
  const rawParams = useLocalSearchParams<{ ws?: string; projectId?: string; token?: string; p?: string; t?: string }>();
  const params = {
    ws: rawParams.ws,
    projectId: rawParams.projectId ?? rawParams.p,
    token: rawParams.token ?? rawParams.t,
  };

  const [stage, setStage] = useState<Stage>('loading');
  const [errorText, setErrorText] = useState('');
  // Заголовок екрана помилки: причина «мертвого» запрошення (decision 7) —
  // людина має одразу бачити, ЩО сталось, а не загальне «помилка».
  const [errorTitle, setErrorTitle] = useState('');
  useAnnounce(stage === 'error' ? [errorTitle, errorText].filter(Boolean).join('. ') : ''); // WCAG 4.1.3
  const [preview, setPreview] = useState<InvitePreview | null>(null);
  const [link, setLink] = useState<ParsedInviteLink | null>(null);
  const [joinedProjectId, setJoinedProjectId] = useState<string | null>(null);
  const [alreadyMember, setAlreadyMember] = useState<AlreadyMemberInfo | null>(null);
  // Case (a)/(d): результат перевірки НЕ конфігурованого/чужого workspace,
  // ще НЕ підставлений — чекає явного підтвердження (contract §4.3: «(a) …
  // перевірка /workspace/, підтвердження, встановити workspace»). Раніше
  // адреса підставлялась мовчки одразу після успішної перевірки — гостьовий
  // акаунт міг непомітно опинитись на сервері з довільного посилання (review
  // finding: атакер керує наступним логіном/реєстрацією через підмінений origin).
  const [pendingWorkspace, setPendingWorkspace] = useState<WorkspaceCheckSuccess | null>(null);

  // ST-INV-01: «Повторити» — лише для збоїв, які може виправити повтор
  // (мережа, недоступний сервер), а не для мертвого/чужого запрошення.
  const [canRetry, setCanRetry] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const fail = useCallback((text: string, title?: string, retryable = false) => {
    setErrorText(text);
    setErrorTitle(title ?? '');
    setCanRetry(retryable);
    setStage('error');
  }, []);

  const failWith = useCallback((failure: InviteFailure) => {
    const title = failure.kind === 'dead' ? tr.inviteUnavailableTitle
      : failure.kind === 'invalid' ? tr.inviteInvalidTitle
        : failure.kind === 'wrong_account' ? tr.inviteWrongAccountTitle
          : '';
    fail(inviteFailureText(failure, tr), title, !title);
  }, [fail, tr]);

  // Власний проєкт / уже учасник: не «Приєднатися» і не загальне «Готово!»,
  // а чесне «Ви вже в цьому проєкті» + «Відкрити проєкт».
  const showAlreadyMember = useCallback((info: AlreadyMemberInfo) => {
    void clearPendingInvite();
    void addRecentProject(info.projectId);
    setJoinedProjectId(info.projectId);
    setAlreadyMember(info);
    setStage('already-member');
  }, []);

  const loadPreview = useCallback(async (token: string) => {
    try {
      // З токеном (якщо він є): сервер ігнорує відсутній/битий токен і
      // ніколи не відповідає 401 на прев'ю, зате повідомить `already_member`.
      const p = await previewInvite(token, { withAuth: true });
      if (p.already_member) {
        showAlreadyMember({ projectId: p.project.id, name: p.project.name, color: p.project.color, role: p.member_role ?? null });
        return;
      }
      setPreview(p);
      setStage('preview');
    } catch (e) {
      // 410 для учасника: посилання мертве, але людина вже в проєкті.
      const member = alreadyMemberFromInviteError(e);
      if (member?.project) {
        showAlreadyMember({ projectId: member.project.id, name: member.project.name, color: member.project.color, role: member.memberRole });
        return;
      }
      failWith(classifyInviteError(e));
    }
  }, [failWith, showAlreadyMember]);

  // ── Крок 1: розібрати посилання (параметри навігації АБО те, що лишилось
  // у сховищі, якщо застосунок перезапустили посеред цього екрана) ─────────
  useEffect(() => {
    let cancelled = false;
    setStage('loading');
    void (async () => {
      let resolved: ParsedInviteLink | null = null;
      if (params.ws && params.projectId && params.token) {
        resolved = { ws: params.ws, projectId: params.projectId, token: params.token };
      } else {
        const pending = await getPendingInvite();
        if (pending) resolved = { ws: pending.ws, projectId: pending.projectId, token: pending.token };
      }
      if (cancelled) return;
      if (!resolved) { fail(tr.inviteInvalid); return; }
      setLink(resolved);

      const current = await loadWorkspaceConfig();
      if (cancelled) return;
      // Порівняння з НОРМАЛІЗОВАНИМ `ws`, а не сирим рядком з посилання
      // (review finding): `current.origin` завжди нормалізований
      // (`buildWorkspaceConfig`), а кінцевий слеш/регістр у `ws` посилання
      // раніше відправляли автентифікованого користувача в гілку «вихід»
      // навіть для його ж власного workspace.
      const normalizedWs = normalizeWorkspaceOrigin(resolved.ws);
      const sameWorkspace = !!current && normalizedWs.ok && current.origin === normalizedWs.origin;

      // (c) той самий workspace — одразу превʼю.
      if (sameWorkspace) {
        void loadPreview(resolved.token);
        return;
      }
      // Decision 7: застосунок ще не підключено до жодного workspace, а
      // посилання веде на стандартний Flowi Cloud — питати «відкрити інший
      // workspace?» нема про що (людина нічого іншого й не обирала).
      // Підставляємо після перевірки сумісності без зайвого діалогу.
      if (!current && normalizedWs.ok && normalizedWs.origin === DEFAULT_WORKSPACE_ORIGIN) {
        const result = await checkWorkspace(resolved.ws);
        if (cancelled) return;
        if (!result.ok) { fail(tr.inviteWorkspaceUnreachable, undefined, true); return; }
        await setWorkspaceConfig(buildWorkspaceConfig(result.origin, result.info));
        if (cancelled) return;
        void loadPreview(resolved.token);
        return;
      }
      // (b) інший workspace, уже автентифіковані — явне підтвердження: це вихід.
      if (current && authStatus === 'authed') {
        setStage('switch-confirm');
        return;
      }
      // (a)/(d) інший workspace (або взагалі жодного ще не обрано) і гість —
      // перевірити, але ПІДСТАВИТИ лише після явного підтвердження людини
      // (contract §4.3(a)): посилання несе довільний `ws`, і мовчазна
      // підстава дала б чужому посиланню непомітно перепідключити застосунок
      // до чужого сервера — наступний вхід/реєстрація пішли б туди (review
      // finding: attacker-controlled origin).
      const result = await checkWorkspace(resolved.ws);
      if (cancelled) return;
      if (!result.ok) { fail(tr.inviteWorkspaceUnreachable, undefined, true); return; }
      setPendingWorkspace(result);
      setStage('confirm-workspace');
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  // Case (a)/(d): людина побачила назву/колір чужого workspace і явно
  // погодилась — лише тепер підставляємо адресу (contract §4.3(a)).
  const confirmSetWorkspace = useCallback(async () => {
    if (!link || !pendingWorkspace) return;
    setStage('loading');
    await setWorkspaceConfig(buildWorkspaceConfig(pendingWorkspace.origin, pendingWorkspace.info));
    void loadPreview(link.token);
  }, [link, pendingWorkspace, loadPreview]);

  const confirmSwitch = useCallback(async () => {
    if (!link) return;
    setStage('loading');
    try {
      // `link.ws` — контракт §9.3: switchWorkspace() прибирає pending_invite
      // ІНШОГО workspace, а не лишає його висіти назавжди (мінор із ревʼю).
      // Це посилання САМЕ і є цільовий workspace, тож нормалізація/звірка
      // всередині switchWorkspace або збереже цей-таки pending_invite (коли
      // він і є тим самим посиланням), або прибере чужий застарілий запис.
      await switchWorkspace(false, link.ws);
    } catch (e) {
      if (e instanceof UnsyncedOutboxError) {
        setStage('switch-confirm');
        Alert.alert(tr.workspaceSwitchSyncFailedTitle, tr.workspaceSwitchSyncFailedMsg, [
          { text: tr.cancel, style: 'cancel' },
          {
            text: tr.workspaceSwitchProceedAnyway,
            style: 'destructive',
            onPress: () => {
              void switchWorkspace(true, link.ws)
                .then(() => proceedAfterSwitch())
                .catch(() => fail(tr.inviteNetworkError, undefined, true));
            },
          },
        ]);
        return;
      }
      // Будь-яка ІНША помилка (наприклад, обрив мережі посеред multiRemove) —
      // review finding: раніше код мовчки провалювався сюди й усе одно
      // виконував `proceedAfterSwitch()`, тобто підставляв НОВИЙ workspace,
      // хоча старий міг лишитись недочищеним — дані одного сервера впереміш
      // із іншим. Тепер зупиняємось і показуємо помилку.
      fail(tr.inviteNetworkError, undefined, true);
      return;
    }
    await proceedAfterSwitch();

    async function proceedAfterSwitch() {
      if (!link) return;
      const result = await checkWorkspace(link.ws);
      if (!result.ok) { fail(tr.inviteWorkspaceUnreachable, undefined, true); return; }
      await setWorkspaceConfig(buildWorkspaceConfig(result.origin, result.info));
      void loadPreview(link.token);
    }
  }, [link, switchWorkspace, fail, tr, loadPreview]);

  const handleJoin = useCallback(async () => {
    if (!link) return;
    setStage('joining');
    try {
      const result = await acceptInvite(link.token);
      const projectId = (result.project as { id?: string } | null)?.id ?? link.projectId;
      if (result.already_member) {
        haptic.success();
        void syncProject(projectId);
        showAlreadyMember({
          projectId,
          name: (result.project as { name?: string } | null)?.name ?? preview?.project.name ?? '',
          color: (result.project as { color?: string } | null)?.color ?? preview?.project.color ?? '',
          role: preview?.member_role ?? null,
        });
        return;
      }
      await clearPendingInvite();
      await addRecentProject(projectId);
      void syncProject(projectId);
      setJoinedProjectId(projectId);
      setStage('joined');
      haptic.success();
    } catch (e) {
      haptic.error();
      const failure = classifyInviteError(e);
      if (failure.kind === 'other') {
        setStage('preview');
        Alert.alert(tr.error, failure.message || tr.inviteNetworkError);
      } else {
        const member = alreadyMemberFromInviteError(e);
        if (member?.project) {
          showAlreadyMember({ projectId: member.project.id, name: member.project.name, color: member.project.color, role: member.memberRole });
          return;
        }
        failWith(failure);
      }
    }
  }, [link, failWith, tr, showAlreadyMember, preview]);

  const openProject = useCallback(() => {
    if (!joinedProjectId) { router.replace('/(tabs)/today'); return; }
    router.replace({ pathname: '/project/[id]/overview', params: { id: joinedProjectId } } as never);
  }, [joinedProjectId, router]);

  // ST-INV-01: вихід з будь-якої стадії — назад у стек, а коли стека нема
  // (холодний старт із посилання) — на корінь.
  const leave = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace(authStatus === 'authed' ? '/(tabs)/today' : '/welcome');
  }, [router, authStatus]);
  const retry = useCallback(() => {
    setErrorText('');
    setErrorTitle('');
    setCanRetry(false);
    setAttempt((n) => n + 1);
  }, []);

  const goLogin = useCallback(() => router.push('/login'), [router]);
  const goRegister = useCallback(() => {
    router.push({ pathname: '/register', params: { inviteToken: link?.token ?? '' } } as never);
  }, [router, link]);

  return (
    <View style={{ flex: 1 }}>
      <MeshBackground />
      <SafeAreaView style={{ flex: 1 }}>
        <View style={[st.topBar, contentWidth]}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={tr.close}
            onPress={leave}
            style={[st.closeBtn, { backgroundColor: k.surface.card }]}>
            <IconSymbol name="xmark" size={16} color={c.text} />
          </TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={[st.scroll, contentWidth]} showsVerticalScrollIndicator={false}>
          <Text accessibilityRole="header" style={[st.title, { color: c.text }]}>{tr.inviteScreenTitle}</Text>

          {(stage === 'loading' || stage === 'joining') && (
            <View style={{ alignItems: 'center', marginTop: 40 }}>
              <ActivityIndicator color={c.sub} />
              <Text style={{ color: c.sub, fontSize: 13, marginTop: 12 }}>
                {stage === 'joining' ? tr.inviteJoining : tr.inviteLoading}
              </Text>
            </View>
          )}

          {stage === 'switch-confirm' && (
            <View style={[st.card, { backgroundColor: k.surface.card, ...shadow[isDark ? 'dark' : 'light'].card }]}>
              <Text style={{ color: c.text, fontSize: 15, fontFamily: fontFamily.semibold, marginBottom: 8 }}>{tr.inviteSwitchWorkspaceTitle}</Text>
              <Text style={{ color: c.sub, fontSize: 13, lineHeight: 19, marginBottom: 16 }}>{tr.inviteSwitchWorkspaceMsg}</Text>
              <TouchableOpacity accessibilityRole="button" onPress={confirmSwitch} style={[st.primaryBtn, { backgroundColor: k.action.primary }]}>
                <Text style={[st.primaryBtnText, { color: k.text.onAction }]}>{tr.inviteSwitchWorkspaceConfirm}</Text>
              </TouchableOpacity>
              <TouchableOpacity accessibilityRole="button" onPress={() => router.replace('/(tabs)/today')} style={st.linkBtn}>
                <Text style={{ color: c.sub, fontSize: 14, fontFamily: fontFamily.medium }}>{tr.cancel}</Text>
              </TouchableOpacity>
            </View>
          )}

          {stage === 'confirm-workspace' && pendingWorkspace && (
            <View style={[st.card, { backgroundColor: k.surface.card, ...shadow[isDark ? 'dark' : 'light'].card }]}>
              <Text style={{ color: c.text, fontSize: 15, fontFamily: fontFamily.semibold, marginBottom: 8 }}>{tr.inviteConfirmWorkspaceTitle}</Text>
              <Text style={{ color: c.sub, fontSize: 13, lineHeight: 19, marginBottom: 16 }}>
                {tr.inviteConfirmWorkspaceMsg.replace('{name}', pendingWorkspace.info.name || pendingWorkspace.origin)}
              </Text>
              <TouchableOpacity accessibilityRole="button" onPress={confirmSetWorkspace} style={[st.primaryBtn, { backgroundColor: k.action.primary }]}>
                <Text style={[st.primaryBtnText, { color: k.text.onAction }]}>{tr.inviteConfirmWorkspaceButton}</Text>
              </TouchableOpacity>
              <TouchableOpacity accessibilityRole="button" onPress={() => router.replace(authStatus === 'authed' ? '/(tabs)/today' : '/welcome')} style={st.linkBtn}>
                <Text style={{ color: c.sub, fontSize: 14, fontFamily: fontFamily.medium }}>{tr.cancel}</Text>
              </TouchableOpacity>
            </View>
          )}

          {stage === 'preview' && preview && (
            <View style={[st.card, { backgroundColor: k.surface.card, ...shadow[isDark ? 'dark' : 'light'].card }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <View style={[st.colorDot, { backgroundColor: preview.project.color || c.accent }]} />
                <Text numberOfLines={1} style={{ flex: 1, color: c.text, fontSize: 18, fontFamily: fontFamily.semibold }}>{preview.project.name}</Text>
              </View>
              {preview.invited_by ? <Text style={{ color: c.sub, fontSize: 13, marginBottom: 4 }}>
                {tr.inviteInvitedByLabel}: {preview.invited_by.name}
              </Text> : null}
              <Text style={{ color: c.sub, fontSize: 13, marginBottom: 4 }}>
                {preview.role === 'manager' ? tr.roleManager : preview.role === 'member' ? tr.roleMember : tr.roleViewer}
              </Text>
              {preview.kind === 'email' && preview.email_hint ? (
                <Text style={{ color: c.sub, fontSize: 13, marginBottom: 4 }}>
                  {tr.inviteForEmail.replace('{email}', preview.email_hint)}
                </Text>
              ) : null}
              <Text style={{ color: c.sub, fontSize: 12, marginBottom: 16 }}>
                {tr.inviteExpiresLabel}: {new Date(preview.expires_at).toLocaleDateString(dateLocale)}
              </Text>

              {authStatus === 'authed' ? (
                <>
                  <TouchableOpacity accessibilityRole="button" onPress={handleJoin} style={[st.primaryBtn, { backgroundColor: k.action.primary }]}>
                    <Text style={[st.primaryBtnText, { color: k.text.onAction }]}>{tr.inviteJoinButton}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity accessibilityRole="button" onPress={leave} style={st.linkBtn}>
                    <Text style={{ color: c.sub, fontSize: 14, fontFamily: fontFamily.medium }}>{tr.uxInviteNotNow}</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <Text style={{ color: c.sub, fontSize: 13, marginBottom: 12 }}>{tr.inviteGuestHint}</Text>
                  <TouchableOpacity accessibilityRole="button" onPress={goRegister} style={[st.primaryBtn, { backgroundColor: k.action.primary }]}>
                    <Text style={[st.primaryBtnText, { color: k.text.onAction }]}>{tr.inviteRegisterButton}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity accessibilityRole="button" onPress={goLogin} style={st.linkBtn}>
                    <Text style={{ color: c.text, fontSize: 14, fontFamily: fontFamily.semibold, textDecorationLine: 'underline' }}>{tr.inviteLoginButton}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity accessibilityRole="button" onPress={leave} style={st.linkBtn}>
                    <Text style={{ color: c.sub, fontSize: 14, fontFamily: fontFamily.medium }}>{tr.uxInviteNotNow}</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          )}

          {stage === 'joined' && (
            <View style={[st.card, { backgroundColor: k.surface.card, ...shadow[isDark ? 'dark' : 'light'].card, alignItems: 'center' }]}>
              <IconSymbol name="checkmark.circle.fill" size={40} color={c.accent} />
              <Text style={{ color: c.text, fontSize: 17, fontFamily: fontFamily.semibold, marginTop: 12, marginBottom: 16 }}>{tr.inviteJoinedTitle}</Text>
              <TouchableOpacity accessibilityRole="button" onPress={openProject} style={[st.primaryBtn, { backgroundColor: k.action.primary, alignSelf: 'stretch' }]}>
                <Text style={[st.primaryBtnText, { color: k.text.onAction }]}>{tr.inviteJoinedOpenProject}</Text>
              </TouchableOpacity>
              <TouchableOpacity accessibilityRole="button" onPress={leave} style={[st.linkBtn, { alignSelf: 'stretch' }]}>
                <Text style={{ color: c.sub, fontSize: 14, fontFamily: fontFamily.medium }}>{tr.uxInviteNotNow}</Text>
              </TouchableOpacity>
            </View>
          )}

          {stage === 'already-member' && alreadyMember && (
            <View style={[st.card, { backgroundColor: k.surface.card, ...shadow[isDark ? 'dark' : 'light'].card, alignItems: 'center' }]}>
              <IconSymbol name="person.crop.circle" size={40} color={c.accent} />
              <Text accessibilityRole="header" style={{ color: c.text, fontSize: 17, fontFamily: fontFamily.semibold, marginTop: 12, marginBottom: 6, textAlign: 'center' }}>
                {tr.inviteAlreadyMemberTitle}
              </Text>
              {alreadyMember.name ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6, maxWidth: '100%' }}>
                  <View style={[st.colorDot, { backgroundColor: alreadyMember.color || c.accent }]} />
                  <Text numberOfLines={1} style={{ flexShrink: 1, color: c.text, fontSize: 15, fontFamily: fontFamily.semibold }}>{alreadyMember.name}</Text>
                </View>
              ) : null}
              {alreadyMember.role ? (
                <Text style={{ color: c.sub, fontSize: 13, marginBottom: 6 }}>
                  {tr.inviteAlreadyMemberRole.replace('{role}', alreadyMember.role === 'owner' ? tr.roleOwner
                    : alreadyMember.role === 'manager' ? tr.roleManager
                      : alreadyMember.role === 'member' ? tr.roleMember : tr.roleViewer)}
                </Text>
              ) : null}
              <Text style={{ color: c.sub, fontSize: 13, lineHeight: 19, marginBottom: 16, textAlign: 'center' }}>{tr.inviteAlreadyMemberMsg}</Text>
              <TouchableOpacity
                onPress={openProject}
                accessibilityRole="button"
                style={[st.primaryBtn, { backgroundColor: k.action.primary, alignSelf: 'stretch' }]}>
                <Text style={[st.primaryBtnText, { color: k.text.onAction }]}>{tr.inviteJoinedOpenProject}</Text>
              </TouchableOpacity>
            </View>
          )}

          {stage === 'error' && errorTitle ? (
            <Text accessibilityRole="header" style={{ color: c.text, fontSize: 17, fontFamily: fontFamily.semibold, marginBottom: 10 }}>
              {errorTitle}
            </Text>
          ) : null}

          {stage === 'error' && (
            <View style={[st.hintRow, { backgroundColor: k.status.danger + '14' }]}>
              <IconSymbol name="exclamationmark.circle" size={16} color={k.status.danger} />
              <Text style={{ color: k.status.danger, fontSize: 13, lineHeight: 18, flex: 1, marginLeft: 8 }}>{errorText}</Text>
            </View>
          )}

          {stage === 'error' && canRetry && (
            <TouchableOpacity accessibilityRole="button" onPress={retry} style={[st.primaryBtn, { backgroundColor: k.action.primary, marginTop: 16 }]}>
              <Text style={[st.primaryBtnText, { color: k.text.onAction }]}>{tr.loadErrorRetry}</Text>
            </TouchableOpacity>
          )}

          {(stage === 'error' && !canRetry) && (
            <TouchableOpacity accessibilityRole="button" onPress={() => router.replace(authStatus === 'authed' ? '/(tabs)/today' : '/welcome')} style={[st.primaryBtn, { backgroundColor: k.action.primary, marginTop: 16 }]}>
              <Text style={[st.primaryBtnText, { color: k.text.onAction }]}>{tr.back}</Text>
            </TouchableOpacity>
          )}

          {stage === 'error' && canRetry && (
            <TouchableOpacity accessibilityRole="button" onPress={leave} style={st.linkBtn}>
              <Text style={{ color: c.sub, fontSize: 14, fontFamily: fontFamily.medium }}>{tr.back}</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const st = StyleSheet.create({
  scroll: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 60 },
  topBar: { paddingHorizontal: 20, paddingTop: 8, flexDirection: 'row', justifyContent: 'flex-end' },
  closeBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 32, fontFamily: fontFamily.medium, letterSpacing: -0.32, marginBottom: 20 },
  card: { borderRadius: 16, overflow: 'hidden', padding: 24 },
  colorDot: { width: 14, height: 14, borderRadius: 7 },
  primaryBtn: { borderRadius: 999, minHeight: 52, justifyContent: 'center', paddingVertical: 16, alignItems: 'center' },
  primaryBtnText: { fontSize: 15, fontFamily: fontFamily.semibold },
  linkBtn: { marginTop: 12, alignItems: 'center', justifyContent: 'center', minHeight: 44, paddingVertical: 6 },
  hintRow: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 16 },
});
