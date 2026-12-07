/**
 * components/integrations/WsConflictSheet.tsx — розвʼязання конфлікту WS-задачі
 * по полях (worksection-2way §F4): «У Flowi: … / У WS: …» з вибором на кожне
 * поле, `POST /integrations/{id}/conflicts/{link}/resolve/` з `choices`.
 *
 * `409 conflict_changed` — WS знову змінився: показуємо текст коду, аркуш
 * лишається відкритим, список конфліктів перечитує викликач.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { SheetModal } from '@/components/shared/SheetModal';
import { useI18n } from '@/store/i18n';
import { apiFetch } from '@/store/api';
import type { Translations } from '@/store/translations';
import { integrationErrorMessage } from '@/utils/integrationErrors';
import { fontFamily } from '@/constants/theme';
import { HubButton, HubError, HubRow, fill, useHubTheme } from './hubKit';

/** WS_FIELDS сервера (B3.3). */
export const WS_CONFLICT_FIELDS = ['title', 'deadlineDate', 'priorityLevel', 'assignee', 'state'] as const;
export type WsConflictField = typeof WS_CONFLICT_FIELDS[number];

export interface WsConflict {
  id: string;
  source?: string;
  conflict: { fields: string[]; local: Record<string, unknown>; remote: Record<string, unknown> };
}

export function wsConflictFieldLabel(field: string, tr: Translations): string {
  const h = tr.integrationsHub;
  const map: Record<string, string> = {
    title: h.wsFieldTitle, deadlineDate: h.wsFieldDeadline, priorityLevel: h.wsFieldPriority,
    assignee: h.wsFieldAssignee, state: h.wsFieldStatus,
  };
  return map[field] ?? field;
}

export function wsConflictValue(field: string, value: unknown, tr: Translations, people?: Record<string, string>): string {
  if (value === null || value === undefined || value === '') return field === 'priorityLevel' ? tr.priorityNone : '—';
  if (field === 'priorityLevel' && typeof value === 'number') return `P${value}`;
  if (field === 'state') return value === 'done' ? tr.statusTypeDone : value === 'in_progress' ? tr.statusTypeInProgress : tr.statusTypeTodo;
  if (field === 'assignee') return people?.[String(value)] ?? String(value);
  return String(value);
}

/** Тіло запиту: один вибір на всі поля — `choice`, інакше `choices`. */
export function resolveBody(choices: Record<string, 'local' | 'remote'>): { choice: 'local' | 'remote' } | { choices: Record<string, 'local' | 'remote'> } {
  const values = Object.values(choices);
  if (values.length > 0 && values.every(v => v === values[0])) return { choice: values[0] };
  return { choices };
}

export function WsConflictSheet({ connectionId, conflict, people, onClose, onResolved }: {
  connectionId: string;
  conflict: WsConflict | null;
  people?: Record<string, string>;
  onClose: () => void;
  onResolved: () => void;
}) {
  const { tr } = useI18n();
  const h = tr.integrationsHub;
  const { t, text, sub } = useHubTheme();
  const fields = useMemo(() => conflict?.conflict.fields ?? [], [conflict]);
  const [choices, setChoices] = useState<Record<string, 'local' | 'remote'>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setChoices(Object.fromEntries(fields.map(f => [f, 'local' as const])));
    setError('');
  }, [fields]);

  const apply = async () => {
    if (!conflict) return;
    setBusy(true); setError('');
    try {
      await apiFetch(`/integrations/${connectionId}/conflicts/${conflict.id}/resolve/`, { method: 'POST', body: resolveBody(choices) });
      onResolved();
    } catch (e) {
      setError(integrationErrorMessage(e, tr, 'worksection'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <SheetModal visible={!!conflict} onClose={onClose}>
      <View style={[st.sheet, { backgroundColor: t.surface.card }]}>
        <Text accessibilityRole="header" style={[st.title, { color: text }]}>{h.wsConflict}</Text>
        <ScrollView style={{ maxHeight: 460 }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 16 }}>
          {conflict && fields.map(field => (
            <View key={field} style={{ gap: 6 }}>
              <Text style={{ color: text, fontFamily: fontFamily.semibold }}>{wsConflictFieldLabel(field, tr)}</Text>
              <Text style={{ color: sub }}>{fill(h.wsConflictLocal, { value: wsConflictValue(field, conflict.conflict.local?.[field], tr, people) })}</Text>
              <Text style={{ color: sub }}>{fill(h.wsConflictRemote, { value: wsConflictValue(field, conflict.conflict.remote?.[field], tr, people) })}</Text>
              <HubRow>
                <HubButton
                  label={fill(h.wsConflictLocal, { value: '' }).replace(/[:\s]+$/, '')}
                  accessibilityLabel={`${wsConflictFieldLabel(field, tr)}: Flowi`}
                  active={choices[field] === 'local'}
                  onPress={() => setChoices(c => ({ ...c, [field]: 'local' }))}
                />
                <HubButton
                  label={fill(h.wsConflictRemote, { value: '' }).replace(/[:\s]+$/, '')}
                  accessibilityLabel={`${wsConflictFieldLabel(field, tr)}: WS`}
                  active={choices[field] === 'remote'}
                  onPress={() => setChoices(c => ({ ...c, [field]: 'remote' }))}
                />
              </HubRow>
            </View>
          ))}
        </ScrollView>
        <HubError text={error} />
        <HubRow>
          <HubButton label={tr.cancel} onPress={onClose} disabled={busy} />
          <HubButton label={h.wsConflictApply} tone="primary" onPress={() => { void apply(); }} disabled={busy || !fields.length} />
        </HubRow>
      </View>
    </SheetModal>
  );
}

const st = StyleSheet.create({
  sheet: { padding: 20, gap: 12, borderRadius: 20 },
  title: { fontSize: 18, fontFamily: fontFamily.semibold },
});
