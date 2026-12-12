/**
 * components/notes/NoteMoreSheet.tsx — «Ще дії» нотатки: архів, «Перенести /
 * Копіювати в…», видалення.
 *
 * Перенесення (B38) — окремий кореневий аркуш (RecordMoveSheet) з preview
 * сервера; цей аркуш лише закривається і ПІСЛЯ анімації закриття передає дію
 * (NEW-02: два аркуші в одному тіку лишають невидимий шар).
 */
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

import { OverlaySurface } from '@/components/ds/OverlaySurface';
import { SheetModal } from '@/components/shared/SheetModal';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Atlas } from '@/constants/atlas';
import { fontFamily, radius } from '@/constants/theme';
import { useI18n } from '@/store/i18n';

import type { NotesPalette } from './notesTheme';

export function NoteMoreSheet({
  visible, onClose, colors: c, archived, canArchive, canMove, onArchive, onMove, onDelete,
}: {
  visible: boolean;
  onClose: () => void;
  colors: NotesPalette;
  archived: boolean;
  canArchive: boolean;
  /** Нотатка вже збережена (є що переносити). */
  canMove: boolean;
  onArchive: () => void;
  /** Відкрити «Перенести / Копіювати в…» (після закриття цього аркуша). */
  onMove: () => void;
  onDelete: () => void;
}) {
  const { tr } = useI18n();
  /** Дію виконуємо ПІСЛЯ анімації закриття — інакше Alert/аркуш лягає на шар, що зникає. */
  const [pending, setPending] = useState<(() => void) | null>(null);
  const [open, setOpen] = useState(visible);
  useEffect(() => { if (visible) setOpen(true); }, [visible]);

  const choose = (action: () => void) => { setPending(() => action); setOpen(false); };
  const row = (id: string, icon: string, label: string, onPress: () => void, danger = false) => (
    <TouchableOpacity key={id} testID={id} accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={[s.row, { borderColor: c.border }]}>
      <IconSymbol name={icon} size={18} color={danger ? c.danger : c.text} />
      <Text style={{ color: danger ? c.danger : c.text, fontSize: 16, fontFamily: fontFamily.medium, flex: 1 }}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <SheetModal visible={visible && open} presentation="dialog" onClose={() => {
      const action = pending; setPending(null); onClose(); action?.();
    }}>
      <OverlaySurface radius={radius.card} style={s.card}>
        <Text accessibilityRole="header" style={[s.title, { color: c.text }]}>{tr.notesMore}</Text>
        {canArchive && row('notes-more-archive', 'archivebox', archived ? tr.notesUnarchive : tr.notesArchive, () => choose(onArchive))}
        {canMove && row('notes-more-move', 'folder', tr.recordMoveAction, () => choose(onMove))}
        {row('notes-more-delete', 'trash', tr.delete, () => choose(onDelete), true)}
      </OverlaySurface>
    </SheetModal>
  );
}

const s = StyleSheet.create({
  card: { padding: 20, gap: 4 },
  title: { fontSize: 17, fontFamily: fontFamily.semibold, paddingBottom: 8 },
  row: { minHeight: Atlas.controlHeight + 4, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: StyleSheet.hairlineWidth },
});
