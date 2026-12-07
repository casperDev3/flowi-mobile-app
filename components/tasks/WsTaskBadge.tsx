/**
 * components/tasks/WsTaskBadge.tsx — бейдж Worksection на задачі
 * (worksection-2way §C4, §F4, §G4, §J4).
 *
 *  - «WS» — задача повʼязана з дзеркалом; червона крапка — помилка черги;
 *  - «Надсилається у WS…» — `integration.pending`;
 *  - «Конфлікт з WS» — `integration.state === 'conflict'`;
 *  - «Видалено у WS» — `integrationArchiveReason === 'removed_at_source'`;
 *  - «Лише в Flowi» — задача з `localOnly` у дзеркальному проєкті (лише читання).
 *
 * Тап по бейджу з помилкою — текст коду; власник акаунта бачить «Повторити»
 * (`POST /integrations/{id}/outbox/{oid}/retry/` для рядків цієї задачі).
 */
import React from 'react';
import { AccessibilityInfo, Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { router } from 'expo-router';
import { apiFetch } from '@/store/api';
import { useAuth } from '@/store/auth';
import { useProjectIntegrations } from '@/hooks/use-project-integrations';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { dsTokens } from '@/hooks/use-ds';
import { WsLocalOnlySwitch } from '@/components/tasks/WsLocalOnlySwitch';
import { useI18n } from '@/store/i18n';
import { fontFamily } from '@/constants/theme';
import { integrationCodeMessage, integrationErrorMessage } from '@/utils/integrationErrors';
import type { ProjectIntegrationSummary } from '@/utils/integrationDisplay';
import { localOnlyCreateFields, localOnlyToggleState, wsBadgeState, type WsTaskLike } from '@/utils/wsTask';

/**
 * Кольори бейджа — токени теми (світла/темна), не літерали: «WS» — `status.info`,
 * конфлікт/видалено/крапка помилки — `status.danger`, «Лише в Flowi» — `surface.subtle`.
 */
export function wsBadgePalette(isDark: boolean) {
  const t = dsTokens(isDark);
  return { tint: t.status.info, danger: t.status.danger, neutral: t.surface.subtle };
}

/** Повторити мертві рядки черги цієї задачі. Повертає кількість. */
export async function retryWsTask(connectionId: string, taskId: string): Promise<number> {
  const res = await apiFetch<{ items?: { id: string; taskId: string }[] }>(`/integrations/${connectionId}/outbox/?state=dead`);
  const rows = (res.items ?? []).filter(r => r.taskId === taskId);
  for (const row of rows) await apiFetch(`/integrations/${connectionId}/outbox/${row.id}/retry/`, { method: 'POST' });
  return rows.length;
}

/**
 * G2: «Відвʼязати від WS» з підтвердженням — `POST /integrations/tasks/unlink/`,
 * потім одразу обмін проєкту (задача стає звичайною без очікування опитування).
 * Повертає true, якщо відвʼязано.
 */
export function confirmUnlinkWsTask(
  projectId: string,
  taskId: string,
  tr: ReturnType<typeof useI18n>['tr'],
  onDone?: () => void,
): void {
  const h = tr.integrationsHub;
  Alert.alert(h.wsUnlink, h.wsUnlinkConfirm, [
    { text: tr.cancel, style: 'cancel' },
    { text: h.wsUnlink, style: 'destructive', onPress: () => {
      void (async () => {
        try {
          await apiFetch('/integrations/tasks/unlink/', { method: 'POST', body: { project: projectId, taskId } });
          // Динамічно: важкий граф синку не тягнемо в картки й тести.
          const { refreshProjectNow } = await import('@/store/project-sync');
          await refreshProjectNow(projectId).catch(() => {});
          AccessibilityInfo.announceForAccessibility?.(h.wsUnlinked);
          onDone?.();
        } catch (e) {
          Alert.alert(h.wsUnlink, integrationErrorMessage(e, tr, 'worksection'));
        }
      })();
    } },
  ]);
}

export function WsTaskBadge({ task, summary, compact = false, colors }: {
  task: WsTaskLike;
  summary?: ProjectIntegrationSummary | null;
  /** На картці списку — лише «WS» + крапка, без підпису. */
  compact?: boolean;
  colors: { text: string; sub: string; dim?: string };
}) {
  const { tr } = useI18n();
  const h = tr.integrationsHub;
  const palette = wsBadgePalette(useColorScheme() === 'dark');
  const state = wsBadgeState(task);
  const localOnly = !!task.localOnly && !!summary && summary.provider === 'worksection';
  if (!state && !localOnly) return null;

  if (!state && localOnly) {
    return (
      <View accessible accessibilityLabel={h.wsLocalOnly} style={[st.pill, { backgroundColor: colors.dim ?? palette.neutral }]}>
        <Text style={[st.text, { color: colors.sub }]}>{h.wsLocalOnly}</Text>
      </View>
    );
  }

  const label = state === 'pending' ? h.wsSending
    : state === 'conflict' ? h.wsConflict
      : state === 'removed' ? h.wsDeletedBadge
        : null;
  const errorCode = task.integration?.errorCode;

  const onPress = state === 'error' && errorCode ? () => {
    const message = integrationCodeMessage(errorCode, tr, 'worksection');
    const canRetry = !!summary?.isAccountOwner && !!summary.connectionId && !!task.id;
    Alert.alert(h.cardWorksection, message, canRetry ? [
      { text: tr.cancel, style: 'cancel' },
      { text: h.wsRetry, onPress: () => {
        void retryWsTask(summary!.connectionId, task.id!).catch(e => Alert.alert(h.cardWorksection, integrationErrorMessage(e, tr, 'worksection')));
      } },
    ] : undefined);
  } : undefined;

  const a11y = [h.wsBadge, label, state === 'error' && errorCode ? integrationCodeMessage(errorCode, tr, 'worksection') : null].filter(Boolean).join(', ');
  const tint = state === 'conflict' || state === 'removed' ? palette.danger : palette.tint;

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityLabel={a11y}
      disabled={!onPress}
      onPress={onPress}
      hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
      style={[st.pill, { backgroundColor: tint + '1F' }]}>
      <Text style={[st.text, { color: tint }]}>{h.wsBadge}</Text>
      {state === 'error' ? <View testID="ws-badge-error" style={[st.dot, { backgroundColor: palette.danger }]} /> : null}
      {label && !compact ? <Text numberOfLines={1} style={[st.text, { color: tint }]}>{label}</Text> : null}
    </Pressable>
  );
}

/**
 * M2: бейдж «WS» і ярлик на інтеграції проєкту — у шапці простору проєкту,
 * на картці в «Проєктах» і в свічері. Проєкт без дзеркала — нічого.
 * Червона крапка — помилка або конфлікти привʼязки.
 */
export function WsProjectBadge({ projectId, size = 'regular', interactive = true }: {
  projectId: string | null | undefined;
  size?: 'regular' | 'small';
  /** false — лише позначка (рядок свічера в модалці: перехід із-під модалки не годиться). */
  interactive?: boolean;
}) {
  const { tr } = useI18n();
  const h = tr.integrationsHub;
  const integrations = useProjectIntegrations();
  const palette = wsBadgePalette(useColorScheme() === 'dark');
  const summary = projectId ? integrations[projectId] : undefined;
  if (!projectId || !summary || summary.provider !== 'worksection') return null;
  const alert = !!summary.errorCode || (summary.conflicts ?? 0) > 0 || summary.state === 'attention' || summary.state === 'retry';
  if (!interactive) {
    return (
      <View accessible accessibilityLabel={`${h.wsShortcut}: ${summary.label}`} style={[st.pill, { backgroundColor: palette.tint + '1F' }, size === 'small' ? st.pillSmall : null]}>
        <Text style={[st.text, { color: palette.tint }]}>{h.wsBadge}</Text>
        {alert ? <View style={[st.dot, { backgroundColor: palette.danger }]} /> : null}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${h.wsShortcut}: ${summary.label}`}
      hitSlop={{ top: 10, bottom: 10, left: 6, right: 6 }}
      onPress={() => router.push(`/project/${encodeURIComponent(projectId)}/integrations` as never)}
      style={[st.pill, { backgroundColor: palette.tint + '1F' }, size === 'small' ? st.pillSmall : null]}>
      <Text style={[st.text, { color: palette.tint }]}>{h.wsBadge}</Text>
      {alert ? <View style={[st.dot, { backgroundColor: palette.danger }]} /> : null}
    </Pressable>
  );
}

/**
 * C4: перемикач «Лише в Flowi» у формі нової задачі дзеркального проєкту.
 * Типово вимкнений; людина, не зіставлена з WS, створити задачу у WS не
 * може — перемикач заблоковано ввімкненим. Поза дзеркалом нічого не малює.
 */
export function WsLocalOnlyToggle({ projectId, value, onChange, colors }: {
  projectId: string | null | undefined;
  value: boolean;
  onChange: (v: boolean) => void;
  colors: { text: string; sub: string };
}) {
  const { tr } = useI18n();
  const h = tr.integrationsHub;
  const integrations = useProjectIntegrations();
  const { user } = useAuth();
  const { visible, forced } = localOnlyToggleState(projectId, integrations, user?.id ? String(user.id) : null);
  if (!visible) return null;
  return <WsLocalOnlySwitch forced={forced} value={value} onChange={onChange} colors={colors} label={h.wsLocalOnly} hint={forced ? h.wsReadOnlyUnmapped : h.wsLocalOnlyFixed} />;
}

/** Поля нової задачі `localOnly` за вибором перемикача — для екранів створення. */
export function useWsLocalOnlyFields(): (projectId: string | null | undefined, chosen: boolean) => { localOnly?: true } {
  const integrations = useProjectIntegrations();
  const { user } = useAuth();
  const me = user?.id ? String(user.id) : null;
  return React.useCallback((projectId, chosen) => localOnlyCreateFields(projectId, integrations, me, chosen), [integrations, me]);
}

const st = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, alignSelf: 'flex-start' },
  text: { fontSize: 11, fontFamily: fontFamily.semibold },
  dot: { width: 6, height: 6, borderRadius: 3 },
  pillSmall: { paddingHorizontal: 6, paddingVertical: 2 },
});
