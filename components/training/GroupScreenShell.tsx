/**
 * components/training/GroupScreenShell.tsx — каркас екранів усередині групи:
 * тло, шапка з крихтами «Групи тренувань → Назва групи» (на планшеті) або
 * «Назад» (на телефоні), плашки стану синку/доступу, прокрутний вміст.
 */
import { Stack, useRouter } from 'expo-router';
import React from 'react';
import { InputAccessoryView, Keyboard, KeyboardAvoidingView, Platform, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';

import { PageHeader } from '@/components/ds';
import { ScreenHeader, type Crumb } from '@/components/shared/ScreenHeader';
import { Layout } from '@/constants/tokens';
import { useResponsive } from '@/hooks/use-responsive';
import { useContentWidth } from '@/hooks/use-content-width';
import { trainingRoutes } from './routes';
import { useI18n } from '@/store/i18n';

import { Notice, ScreenBackground } from './TrainingBits';
import { fmt, type TrainingColors } from './theme';
import type { LoadIssue } from './hooks';
import { fontFamily } from '@/constants/theme';

/** ST-TRN-SES-02: id панелі «Готово» над цифровою клавіатурою (iOS) — підключають поля підходів. */
export const TRAINING_DONE_ACCESSORY_ID = 'training-keyboard-done';

export function GroupScreenShell({
  c, title, groupId, groupName, actions, issue, gone, rejectedReason, onRefresh, refreshing, children, wide, scroll = true, footer,
  kpis, subtitle,
}: {
  c: TrainingColors;
  title: string;
  groupId?: string;
  groupName?: string;
  actions?: React.ReactNode;
  issue?: LoadIssue;
  gone?: boolean;
  rejectedReason?: string | null;
  onRefresh?: () => void;
  refreshing?: boolean;
  children: React.ReactNode;
  /** Без стелі ширини колонки: для двоколонкових планшетних розкладок. */
  wide?: boolean;
  scroll?: boolean;
  /** Закріплено під прокруткою (напр. «Ваше місце» в лідерборді). */
  footer?: React.ReactNode;
  /** Omni: KPI-лічильники під заголовком (<KpiCounter/> × 2–3). */
  kpis?: React.ReactNode;
  /** Однорядковий підзаголовок під H1. */
  subtitle?: string;
}) {
  const { isCompact } = useResponsive();
  const router = useRouter();
  const { tr } = useI18n();
  const contentWidth = useContentWidth();
  const column = wide ? { width: '100%' as const, maxWidth: Layout.wideMaxWidth, alignSelf: 'center' as const } : contentWidth;

  const crumbs: Crumb[] = [{ label: tr.tgTitle, onPress: () => router.navigate(trainingRoutes.list()) }];
  if (groupId && groupName && title !== groupName) {
    crumbs.push({
      label: groupName,
      onPress: () => router.navigate(trainingRoutes.group(groupId)),
    });
  }

  const notices = (
    <>
      {gone ? <Notice c={c} text={tr.tgGroupGone} tone="error" /> : null}
      {issue === 'offline' ? <Notice c={c} text={tr.tgOfflineNotice} /> : null}
      {issue === 'error' ? (
        <Notice c={c} text={tr.tgErrorGeneric} tone="error" onRetry={onRefresh} retryLabel={tr.loadErrorRetry} />
      ) : null}
      {rejectedReason ? <Notice c={c} text={fmt(tr.tgRejected, { reason: rejectedReason })} tone="warn" /> : null}
    </>
  );

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenBackground c={c} />
      <View style={column}>
        <ScreenHeader
          title={title}
          color={c.text}
          back={{ onPress: () => (router.canGoBack() ? router.back() : router.navigate(trainingRoutes.list())), label: tr.back, color: c.text }}
          crumbs={crumbs}
          crumbColor={c.sub}
          actions={actions}>
          {/* Крихти «Групи → Група» лишаються за ScreenHeader (AppHeader їх не має);
              Omni-шар — підзаголовок і KPI під H1. */}
          {(kpis || subtitle) ? (
            <PageHeader subtitle={subtitle} kpis={kpis} bleed={isCompact ? 20 : 0} />
          ) : null}
        </ScreenHeader>
      </View>
      {/* Із закріпленим низом (Зберегти/Завершити) весь блок підіймається над
          клавіатурою (KAV); без нього — лише інсети прокрутки. */}
      <KeyboardAvoidingView style={{ flex: 1 }} enabled={!!footer} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {scroll ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          // ST-TRN-SES-02: поле підходу не ховається під клавіатуру.
          automaticallyAdjustKeyboardInsets={!footer}
          keyboardDismissMode="interactive"
          contentContainerStyle={[column, { paddingHorizontal: 16, paddingBottom: 100 }]}
          refreshControl={onRefresh ? (
            <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={c.sub} />
          ) : undefined}>
          {notices}
          {children}
        </ScrollView>
      ) : (
        <View style={[column, { flex: 1, paddingHorizontal: 16 }]}>
          {notices}
          {children}
        </View>
      )}
      {footer ? <View style={[column, { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 24 }]}>{footer}</View> : null}
      </KeyboardAvoidingView>
      {Platform.OS === 'ios' ? (
        <InputAccessoryView nativeID={TRAINING_DONE_ACCESSORY_ID}>
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', backgroundColor: c.t.surface.card, borderTopWidth: 0.5, borderTopColor: c.border, paddingHorizontal: 8 }}>
            <TouchableOpacity onPress={() => Keyboard.dismiss()} accessibilityRole="button" accessibilityLabel={tr.uxKeyboardDone}
              style={{ minHeight: 44, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: c.accent, fontSize: 15, fontFamily: fontFamily.semibold }}>{tr.uxKeyboardDone}</Text>
            </TouchableOpacity>
          </View>
        </InputAccessoryView>
      ) : null}
    </View>
  );
}
