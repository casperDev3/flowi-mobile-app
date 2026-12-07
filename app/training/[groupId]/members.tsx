/**
 * app/training/[groupId]/members.tsx — учасники групи (training-module.md
 * §8, §10.1). Тренер: стрік, XP тижня, % виконання, ролі, видалення,
 * запрошення (посилання/email). Учасник: склад групи й «Вийти з групи».
 */
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Alert, Text, View } from 'react-native';

import { KpiCounter } from '@/components/ds';
import { GroupScreenShell } from '@/components/training/GroupScreenShell';
import { useGroupStream, useGroupSummary } from '@/components/training/hooks';
import { InvitePanel } from '@/components/training/InvitePanel';
import { MembersList } from '@/components/training/MembersList';
import { trainingRoutes } from '@/components/training/routes';
import { TG_ERR, useTrainingColors } from '@/components/training/theme';
import { Card, EmptyState, Notice, PrimaryButton } from '@/components/training/TrainingBits';
import { useMembers } from '@/components/training/useMembers';
import { useResponsive } from '@/hooks/use-responsive';
import { useI18n } from '@/store/i18n';
import { dayKeyInZone } from '@/utils/trainingSessions';

export default function MembersScreen() {
  const { groupId = '' } = useLocalSearchParams<{ groupId: string }>();
  const router = useRouter();
  const { tr } = useI18n();
  const c = useTrainingColors();
  const { group } = useGroupSummary(groupId);
  const stream = useGroupStream(groupId);
  const isCoach = (stream.role ?? group?.role) === 'coach';
  const today = dayKeyInZone(new Date(), group?.timezone);
  const m = useMembers(groupId, stream, isCoach, today, group?.name ?? '');
  // Планшет (рішення 6): у тренера склад групи ліворуч, запрошення праворуч —
  // обидва видно одночасно; учасник має лише список, йому вистачає колонки.
  const { isWide } = useResponsive();
  const split = isWide && isCoach;

  // NAT-IPH-TRAIN-02: єдиний тренер не може вийти (сервер відмовить) — кнопку
  // вимикаємо й пояснюємо чому, а не показуємо помилку десь угорі прокрутки.
  const coachCount = m.members.filter(mem => mem.role === 'coach').length;
  const soleCoach = isCoach && m.members.length > 0 && coachCount <= 1;
  // Помилки дій (вихід, ролі, видалення) — через Alert: Notice стоїть угорі
  // списку, і після тапу внизу її просто не видно.
  const shownError = useRef<string | null>(null);
  useEffect(() => {
    if (m.error && m.error !== shownError.current) Alert.alert(tr.error, m.error);
    shownError.current = m.error;
  }, [m.error, tr.error]);

  const membersCard = m.members.length ? (
    <Card c={c}>
      <MembersList
        c={c}
        members={m.members}
        stats={m.stats}
        isCoach={isCoach}
        meId={m.userId}
        onOpen={isCoach ? mem => router.push(trainingRoutes.member(groupId, mem.user.id)) : undefined}
        onMenu={isCoach ? m.memberMenu : undefined}
      />
    </Card>
  ) : m.issue ? null : <EmptyState c={c} icon="person.2.fill" title={tr.tgNoMembers} />;
  const invitePanel = isCoach ? <InvitePanel c={c} groupId={groupId} onMemberAdded={() => { void m.load(); }} /> : null;

  return (
    <GroupScreenShell
      c={c}
      title={tr.tgMembers}
      wide={split}
      groupId={groupId}
      groupName={group?.name}
      issue={m.issue}
      kpis={m.members.length ? <KpiCounter value={m.members.length} label={tr.tgMembers} /> : undefined}
      onRefresh={() => { void m.load(); void stream.sync(); }}>
      {m.error ? <Notice c={c} text={m.error} tone="error" /> : null}
      {isCoach ? <Notice c={c} text={tr.tgPrivacyNote} tone="info" /> : null}
      {split ? (
        <View style={{ flexDirection: 'row', gap: 16, alignItems: 'flex-start' }}>
          <View style={{ flex: 3, minWidth: 0 }}>{membersCard}</View>
          <View style={{ flex: 2, minWidth: 0 }}>{invitePanel}</View>
        </View>
      ) : (
        <>
          {membersCard}
          {invitePanel}
        </>
      )}

      <View style={{ gap: 10, marginTop: 24 }}>
        <PrimaryButton label={tr.tgLeaveGroup} variant="soft" color={TG_ERR} onPress={m.leave} disabled={soleCoach} />
        {soleCoach ? <Text style={{ color: c.sub, fontSize: 12, textAlign: 'center' }}>{tr.tgLastCoach}</Text> : null}
        {isCoach ? <PrimaryButton label={tr.tgDeleteGroup} variant="soft" color={TG_ERR} onPress={m.deleteGroup} /> : null}
      </View>
    </GroupScreenShell>
  );
}
