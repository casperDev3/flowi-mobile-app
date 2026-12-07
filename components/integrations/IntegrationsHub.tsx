/**
 * components/integrations/IntegrationsHub.tsx — «Налаштування → Інтеграції»
 * (worksection-2way §M2): три картки — Worksection, Google Calendar,
 * IMtechHub. Планшет (isExpanded) — дві колонки MasonryColumns, телефон —
 * одна. Генеричний екран trello / notion / jira і legacy-підключень лишається
 * під «Інші сервіси» (згорнутий блок → `/integrations/settings`).
 */
import React, { useCallback, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GoogleCalendarPanel } from '@/components/calendar/GoogleCalendarPanel';
import { useGoogleCalendarSync } from '@/components/calendar/useGoogleCalendarSync';
import { MasonryColumns, type MasonryEntry } from '@/components/shared/MasonryColumns';
import { MeshCanvas } from '@/components/shared/MeshCanvas';
import { ScreenHeader } from '@/components/shared/ScreenHeader';
import { dsTheme } from '@/components/shared/dsTheme';
import { fontFamily } from '@/constants/theme';
import { useContentWidth } from '@/hooks/use-content-width';
import { useResponsive } from '@/hooks/use-responsive';
import { useI18n } from '@/store/i18n';
import { HubButton, HubCard, HubNote } from './hubKit';
import { ImtechHubCard } from './ImtechHubCard';
import { WorksectionCard } from './WorksectionCard';

/** Інструкція з налаштування Google Calendar (L): `docs/google-calendar-setup.md` сервера. */
export const GCAL_SETUP_GUIDE_URL = 'https://github.com/casperDev3/flowi-server-app/blob/main/docs/google-calendar-setup.md';

/** M2: дві колонки лише на розгорнутому вікні планшета. */
export function hubColumnCount(isExpanded: boolean): number {
  return isExpanded ? 2 : 1;
}

function GoogleCard() {
  const { tr } = useI18n();
  const h = tr.integrationsHub;
  const isDark = useColorScheme() === 'dark';
  const gcal = useGoogleCalendarSync();
  const { refresh } = gcal;
  useFocusEffect(useCallback(() => { void refresh().catch(() => {}); }, [refresh]));
  return (
    <HubCard title={h.cardGoogle} testID="gcal-card">
      <GoogleCalendarPanel gcal={gcal} isDark={isDark} showHeader={false} />
      {gcal.status && !gcal.status.configured ? (
        <HubButton label={h.gcalSetupGuide} onPress={() => { void Linking.openURL(GCAL_SETUP_GUIDE_URL); }} />
      ) : null}
    </HubCard>
  );
}

function OtherServicesCard() {
  const { tr } = useI18n();
  const h = tr.integrationsHub;
  const [open, setOpen] = useState(false);
  return (
    <HubCard
      title={h.otherServices}
      testID="other-services"
      right={<HubButton label={open ? '−' : '+'} accessibilityLabel={h.otherServices} active={open} onPress={() => setOpen(v => !v)} />}>
      {open ? (
        <>
          <HubNote text="Trello · Notion · Jira · iCloud · Worksection" />
          <HubButton label={`${h.otherServices} →`} onPress={() => router.push('/integrations/settings' as never)} />
        </>
      ) : null}
    </HubCard>
  );
}

export function IntegrationsHub() {
  const { tr } = useI18n();
  const h = tr.integrationsHub;
  const insets = useSafeAreaInsets();
  const { isExpanded } = useResponsive();
  const contentWidth = useContentWidth();
  const isDark = useColorScheme() === 'dark';
  const t = dsTheme(isDark);
  const goBack = () => { if (router.canGoBack?.()) router.back(); else router.replace('/(tabs)/settings' as never); };

  const items: MasonryEntry[] = [
    { key: 'worksection', node: <WorksectionCard /> },
    { key: 'google', node: <GoogleCard /> },
    { key: 'imtechhub', node: <ImtechHubCard /> },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: t.bg.canvas }}>
      <MeshCanvas isDark={isDark} />
      <View style={contentWidth}>
        <ScreenHeader title={h.title} color={t.text.primary} titleStyle={st.title} back={{ onPress: goBack, label: tr.back, color: t.text.primary }} />
      </View>
      <ScrollView
        contentContainerStyle={[st.root, isExpanded ? null : contentWidth, { paddingBottom: Math.max(100, insets.bottom + 24) }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets>
        <Text style={{ color: t.text.secondary, marginBottom: 12 }}>{h.subtitle}</Text>
        <MasonryColumns items={items} columnCount={hubColumnCount(isExpanded)} columnGap={16} />
        <OtherServicesCard />
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  root: { padding: 20, paddingTop: 8, flexGrow: 1 },
  title: { fontSize: 32, lineHeight: 38, letterSpacing: -0.32, fontFamily: fontFamily.medium },
});
