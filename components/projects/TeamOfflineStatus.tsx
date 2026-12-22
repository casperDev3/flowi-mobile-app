import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { fontFamily, radius } from '@/constants/theme';
import { useDS } from '@/hooks/use-ds';
import { useI18n } from '@/store/i18n';
import { dismissRejectedProjectDrafts, hasPendingProjectOutbox } from '@/store/project-sync';
import { loadData, subscribeToStorage } from '@/store/storage';
import { loadConflicts, type SyncConflict } from '@/store/sync-conflicts';
import { OUTBOX_KEY } from '@/store/synced-storage';
import { summarizeRejected, type RejectedDraftRow } from '@/utils/teamRejected';

// Лише ключі, з яких читає read() нижче. Раніше перечитування (outbox,
// конфлікти, чернетки) запускав БУДЬ-ЯКИЙ запис у сховище — кожна правка
// задачі, кожен синк, кожен знімок таймера.
const WATCHED_KEYS: readonly string[] = [OUTBOX_KEY, 'sync_pending_conflicts', 'team_rejected_drafts'];

/** Скільки назв показати під причиною; решта — «і ще N». */
const TITLES_PREVIEW = 3;

export function TeamOfflineStatus({ projectId }: { projectId: string }) {
  const { tr } = useI18n(); const t = tr.teamOffline;
  const { t: tk } = useDS(); const color = tk.text.primary;
  const [pending, setPending] = useState(false), [conflicts, setConflicts] = useState<SyncConflict[]>([]);
  const [rejected, setRejected] = useState<(RejectedDraftRow & { projectId: string })[]>([]);
  useEffect(() => {
    let alive = true;
    const read = async () => {
      const [p, c, r] = await Promise.all([hasPendingProjectOutbox(projectId), loadConflicts(), loadData<typeof rejected>('team_rejected_drafts', [])]);
      if (alive) { setPending(p); setConflicts(c.filter(row => row.local?.projectId === projectId)); setRejected(r.filter(row => row.projectId === projectId)); }
    };
    void read(); const off = subscribeToStorage(key => { if (WATCHED_KEYS.includes(key)) void read(); }); return () => { alive = false; off(); };
  }, [projectId]);

  // Відхилення — одна картка зі зведенням за причиною і кнопкою «Сховати».
  // Раніше це був голий список «Зміну не застосовано: …» на кожен синк (десятки
  // однакових рядків без картки й без способу прибрати, аудит 2026-12-22).
  const groups = useMemo(() => summarizeRejected(rejected), [rejected]);
  const rejectedCount = useMemo(() => groups.reduce((n, g) => n + Math.max(1, g.titles.length), 0), [groups]);

  return (
    <View style={{ gap: 8 }}>
      {pending && <Text accessibilityRole="alert" style={{ color }}>{t.pending}</Text>}
      {conflicts.map(row => (
        <View key={row.id} style={{ gap: 6 }}>
          <Text style={{ color, fontFamily: fontFamily.semibold }}>{t.conflict.replace('{title}', String(row.local?.title ?? t.recordFallback))}</Text>
          {([[t.fieldTitle, row.local?.title], [t.fieldDescription, row.local?.description], [t.fieldComment, row.local?.body], [t.fieldResult, row.local?.resultSummary], [t.fieldDeadline, row.local?.deadline], [t.fieldPriority, row.local?.priorityLevel]] as [string, unknown][])
            .filter(([, value]) => value != null)
            .map(([label, value]) => <Text key={label} selectable style={{ color }}>{label}: {String(value)}</Text>)}
        </View>
      ))}
      {groups.length > 0 ? (
        <View testID="team-rejected-card" style={[st.card, { backgroundColor: tk.surface.card, borderColor: tk.border.hairline }]}>
          <View style={st.head}>
            <IconSymbol name="exclamationmark.triangle" size={16} color={tk.status.warning} />
            <Text accessibilityRole="header" style={[st.title, { color }]}>{t.rejectedTitle.replace('{n}', String(rejectedCount))}</Text>
            <TouchableOpacity
              testID="team-rejected-dismiss"
              onPress={() => { setRejected([]); void dismissRejectedProjectDrafts(projectId); }}
              accessibilityRole="button"
              accessibilityLabel={t.rejectedDismiss}
              style={st.dismiss}>
              <Text style={{ color: tk.text.secondary, fontSize: 13, fontFamily: fontFamily.semibold }}>{t.rejectedDismiss}</Text>
            </TouchableOpacity>
          </View>
          {groups.map(group => {
            const shown = group.titles.slice(0, TITLES_PREVIEW);
            const more = group.titles.length - shown.length;
            return (
              <View key={group.detail ?? ''} style={{ gap: 2 }}>
                <Text style={{ color: tk.text.secondary, fontSize: 13, lineHeight: 18 }}>{t.rejected.replace('{detail}', group.detail ?? t.rejectedFallback)}</Text>
                {shown.map(title => (
                  <Text key={title} selectable numberOfLines={1} style={{ color, fontSize: 14, lineHeight: 20 }}>· {title}</Text>
                ))}
                {more > 0 ? <Text style={{ color: tk.text.secondary, fontSize: 13 }}>{t.rejectedMore.replace('{n}', String(more))}</Text> : null}
              </View>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const st = StyleSheet.create({
  card: { borderRadius: radius.cardCompact, borderWidth: StyleSheet.hairlineWidth, padding: 14, gap: 10 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontSize: 15, fontFamily: fontFamily.semibold },
  dismiss: { minHeight: 44, minWidth: 44, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center', marginVertical: -10, marginRight: -8 },
});
