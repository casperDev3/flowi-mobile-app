/**
 * components/shared/RecordMoveSheet.tsx — «Перенести / Копіювати в…» (B38,
 * s4-api-contract.md §8, s4-b38-move.md §5, §10) для задач, нотаток і зустрічей.
 *
 * Один кореневий аркуш (`RecordMoveHost` у app/_layout.tsx), який відкривається
 * через `openRecordMove(target, { delayMs })`. Викликач спершу закриває свою
 * деталь (модальний аркуш) і передає затримку ~320 мс — інакше iOS не покаже
 * другий модал, а SheetModal лишає невидимий шар (NEW-02).
 *
 * Кроки: вибір режиму й цілі → preview (ціль, хто отримає / втратить доступ,
 * що зміниться, блокери, попередження) → підтвердження. `moveId` і все тіло
 * заморожує `createMoveSession` (utils/recordMove.ts): повтор після збою мережі
 * шле те саме тіло, `revision_conflict` перечитує preview.
 *
 * Без мережі не працює взагалі («Перенесення потребує зʼєднання», §10): ні
 * preview, ні виконання. Легасі-пара delete+upsert тут не використовується.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { OverlaySurface } from '@/components/ds/OverlaySurface';
import { SheetModal } from '@/components/shared/SheetModal';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { ActionPill, Notice, Segments, useWorkTeamColors } from '@/components/work-teams/WorkTeamBits';
import { useWritableProjects, type NoteTargetKind } from '@/components/notes/useNoteTargets';
import { Atlas } from '@/constants/atlas';
import { fontFamily, radius } from '@/constants/theme';
import { ApiError } from '@/store/api';
import { isOnlineMode } from '@/store/app-mode';
import { useI18n } from '@/store/i18n';
import { getWorkspaceProjects, syncProject } from '@/store/project-sync';
import {
  applyRecordMoveLocally,
  commitRecordMove,
  hasPendingRecordMutations,
  previewRecordMove,
  resolveRecordSpace,
} from '@/store/record-move';
import { flushPendingSync } from '@/store/sync-engine';
import type { Translations } from '@/store/translations';
import { haptic } from '@/utils/haptics';
import {
  buildPreviewRequest,
  createMoveSession,
  newCopyLocalId,
  PERSONAL_SPACE,
  projectSpace,
  sameSpace,
  spaceKey,
  type MovableCollection,
  type MoveMode,
  type MovePreview,
  type MoveResult,
  type MoveSession,
  type MoveSpace,
} from '@/utils/recordMove';
import { fillTemplate } from '@/utils/workTeamUi';

type StringKey = { [K in keyof Translations]: Translations[K] extends string ? K : never }[keyof Translations];

export interface RecordMoveTarget {
  collection: MovableCollection;
  /** Для повторюваної зустрічі — id ОРИГІНАЛУ (`_origId ?? id`). */
  localId: string;
  title: string;
  /** Поточний вміст запису — для визначення простору джерела. */
  record?: Record<string, unknown>;
  /** Після успіху (вже після локального застосування). */
  onDone?: (result: MoveResult) => void;
}

// ─── Глобальний запит (як store/note-capture.ts) ─────────────────────────────

type Listener = (target: RecordMoveTarget | null) => void;
const listeners = new Set<Listener>();
let pendingTimer: ReturnType<typeof setTimeout> | null = null;

export function openRecordMove(target: RecordMoveTarget, options?: { delayMs?: number }): void {
  if (pendingTimer) { clearTimeout(pendingTimer); pendingTimer = null; }
  const emit = () => { pendingTimer = null; for (const l of [...listeners]) l(target); };
  if (options?.delayMs && options.delayMs > 0) pendingTimer = setTimeout(emit, options.delayMs);
  else emit();
}

/** Затримка після закриття модальної деталі перед відкриттям аркуша (NEW-02). */
export const RECORD_MOVE_AFTER_CLOSE_MS = 320;

export function subscribeRecordMove(listener: Listener): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

// ─── Рядки ───────────────────────────────────────────────────────────────────

const BLOCKER_KEYS: Record<string, StringKey> = {
  no_source_delete_right: 'recordMoveBlockerNoSourceDelete',
  no_dest_create_right: 'recordMoveBlockerNoDestCreate',
  integration_bound: 'recordMoveBlockerIntegration',
  result_files_to_personal: 'recordMoveBlockerResultFiles',
  comments_from_others_to_personal: 'recordMoveBlockerOthersComments',
  destination_conflict: 'recordMoveBlockerDestConflict',
  quota_exceeded: 'recordMoveBlockerQuota',
  same_space: 'recordMoveBlockerSameSpace',
};

export function blockerText(code: string, tr: Translations): string {
  const key = BLOCKER_KEYS[code];
  return key ? tr[key] : fillTemplate(tr.recordMoveBlockerUnknown, { code });
}

export function warningText(code: string, tr: Translations): string {
  return code === 'comments_authors_not_members' ? tr.recordMoveWarnCommentAuthors : fillTemplate(tr.recordMoveWarnUnknown, { code });
}

const REASON_KEYS: Record<string, StringKey> = {
  not_member: 'recordMoveReasonNotMember',
  other_space: 'recordMoveReasonOtherSpace',
  remapped: 'recordMoveReasonRemapped',
};

/**
 * Підписи КОЖНОГО поля, яке сервер може повернути у `fieldChanges`
 * (s4-server core/record_move.py `_transform`: PERSON_FIELDS, reviewState,
 * dependencyIds, kanbanColumnId, SPACE_SCOPED_FIELDS, CLIENT_FIELD, projectId,
 * resultFiles). Перелік закріплено фікстурою
 * `__tests__/fixtures/record-move-field-changes.json`.
 */
export const FIELD_LABEL_KEYS: Record<string, StringKey> = {
  assigneeId: 'recordMoveFieldAssignee',
  reviewerId: 'recordMoveFieldReviewer',
  blockedById: 'recordMoveFieldBlockedBy',
  reviewState: 'recordMoveFieldReviewState',
  dependencyIds: 'recordMoveFieldDependencies',
  kanbanColumnId: 'recordMoveFieldColumn',
  sprintId: 'recordMoveFieldSprint',
  milestoneId: 'recordMoveFieldMilestone',
  clientId: 'recordMoveFieldClient',
  projectId: 'recordMoveFieldProject',
  resultFiles: 'recordMoveFieldResultFiles',
};

export function fieldChangeText(change: { field: string; to: unknown; reason: string }, tr: Translations): string {
  const reason = REASON_KEYS[change.reason] ? tr[REASON_KEYS[change.reason]] : tr.recordMoveReasonUnknown;
  const labelKey = FIELD_LABEL_KEYS[change.field];
  const field = labelKey ? tr[labelKey] : change.field;
  const cleared = change.to === null || change.to === undefined || (Array.isArray(change.to) && change.to.length === 0);
  return fillTemplate(cleared ? tr.recordMoveFieldCleared : tr.recordMoveFieldChanged, { field, reason });
}

function fatalText(error: unknown, tr: Translations): string {
  if (error instanceof ApiError) {
    if (error.code === 'project_not_found' || error.status === 404) return tr.recordMoveErrNotFound;
    if (error.code === 'collection_not_movable' || error.status === 422) return tr.recordMoveErrNotMovable;
    if (error.code === 'invalid_move' || error.code === 'move_id_reused') return tr.recordMoveErrInvalid;
  }
  return tr.recordMoveError;
}

const KIND: Record<MovableCollection, NoteTargetKind> = { tasks: 'task', notes: 'note', meetings: 'meeting' };

// ─── Хост ────────────────────────────────────────────────────────────────────

export function RecordMoveHost() {
  const [target, setTarget] = useState<RecordMoveTarget | null>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => subscribeRecordMove(next => {
    if (!next) { setVisible(false); return; }
    setTarget(next); setVisible(true);
  }), []);
  if (!target) return null;
  return (
    <RecordMoveSheet
      key={`${target.collection}:${target.localId}`}
      target={target}
      visible={visible}
      onClose={() => setVisible(false)}
      onClosed={() => setTarget(null)}
    />
  );
}

type Phase = 'pick' | 'checking' | 'preview' | 'committing' | 'done';

function RecordMoveSheet({ target, visible, onClose, onClosed }: {
  target: RecordMoveTarget;
  visible: boolean;
  onClose: () => void;
  onClosed: () => void;
}) {
  const { tr } = useI18n();
  const c = useWorkTeamColors();
  const writable = useWritableProjects(KIND[target.collection]);
  const [serverProjectIds, setServerProjectIds] = useState<Set<string> | null>(null);
  const [source, setSource] = useState<MoveSpace | null>(null);
  const [mode, setMode] = useState<MoveMode>('move');
  const [destination, setDestination] = useState<MoveSpace | null>(null);
  const [phase, setPhase] = useState<Phase>('pick');
  const [preview, setPreview] = useState<MovePreview | null>(null);
  const [message, setMessage] = useState<{ text: string; tone: 'error' | 'info' | 'success' } | null>(null);
  const [canRetry, setCanRetry] = useState(false);
  const sessionRef = useRef<MoveSession | null>(null);
  /** Новий local_id копії — один на (аркуш, ціль), щоб повтор мав те саме тіло. */
  const copyIdRef = useRef<Map<string, string>>(new Map());
  const alive = useRef(true);
  useEffect(() => () => { alive.current = false; }, []);

  useEffect(() => {
    void resolveRecordSpace(target.collection, target.localId, target.record).then(s => { if (alive.current) setSource(s); });
    void getWorkspaceProjects().then(list => {
      if (alive.current) setServerProjectIds(new Set(list.filter(p => !p.archived_at).map(p => p.id)));
    }).catch(() => { if (alive.current) setServerProjectIds(new Set()); });
  }, [target]);

  const options = useMemo(() => {
    if (!source) return [];
    const list: { space: MoveSpace; name: string; color?: string }[] = [];
    if (source.space !== 'personal') list.push({ space: PERSONAL_SPACE, name: tr.recordMovePersonal });
    for (const p of writable) {
      if (serverProjectIds && !serverProjectIds.has(p.id)) continue; // лише проєкти, які знає сервер
      const space = projectSpace(p.id);
      if (sameSpace(space, source)) continue;
      list.push({ space, name: p.name, color: p.color });
    }
    return list;
  }, [source, writable, serverProjectIds, tr]);

  const resetToPick = () => { setPhase('pick'); setPreview(null); setMessage(null); setCanRetry(false); };

  const sessionFor = useCallback((m: MoveMode, dest: MoveSpace): MoveSession | null => {
    if (!source) return null;
    const key = `${m}|${spaceKey(dest)}`;
    const current = sessionRef.current;
    if (current && `${current.request.mode}|${spaceKey(current.request.destination)}` === key) return current;
    let destLocalId: string | null = null;
    if (m === 'copy') {
      destLocalId = copyIdRef.current.get(spaceKey(dest)) ?? newCopyLocalId(target.collection);
      copyIdRef.current.set(spaceKey(dest), destLocalId);
    }
    const request = buildPreviewRequest({ mode: m, collection: target.collection, localId: target.localId, source, destination: dest, destLocalId });
    sessionRef.current = createMoveSession(request);
    return sessionRef.current;
  }, [source, target]);

  const loadPreview = useCallback(async (m: MoveMode, dest: MoveSpace, extraBlockers: string[] = []): Promise<boolean> => {
    setPhase('checking'); setMessage(null); setCanRetry(false);
    if (!isOnlineMode()) { setPhase('pick'); setMessage({ text: tr.recordMoveNeedsConnection, tone: 'error' }); return false; }
    // Незбережені локальні правки запису — спершу проштовхнути, інакше сервер
    // перенесе стару версію, а наша правка ляже на тумбстоун.
    if (await hasPendingRecordMutations(target.collection, target.localId, source)) {
      try {
        if (source?.space === 'project') await syncProject(source.projectId);
        else await flushPendingSync();
      } catch { /* перевіримо outbox нижче */ }
      if (await hasPendingRecordMutations(target.collection, target.localId, source)) {
        if (!alive.current) return false;
        setPhase('pick'); setMessage({ text: tr.recordMovePendingSync, tone: 'error' }); return false;
      }
    }
    const session = sessionFor(m, dest);
    if (!session) return false;
    try {
      const p = await previewRecordMove(session.request);
      if (!alive.current) return false;
      const blockers = [...new Set([...p.blockers, ...extraBlockers])];
      setPreview({ ...p, blockers, allowed: p.allowed && blockers.length === 0 });
      setPhase('preview');
      return true;
    } catch (e) {
      if (!alive.current) return false;
      setPhase('pick');
      setMessage({ text: e instanceof ApiError && e.status !== 0 ? fatalText(e, tr) : tr.recordMoveNeedsConnection, tone: 'error' });
      return false;
    }
  }, [sessionFor, source, target, tr]);

  const confirm = useCallback(async () => {
    const session = sessionRef.current;
    if (!session || !preview || !destination) return;
    setPhase('committing'); setMessage(null); setCanRetry(false);
    // Між preview і підтвердженням користувач міг лишити правку чи коментар
    // (інша вкладка/екран): такий рядок outbox не дійшов до сервера, і після
    // move його прибрало б разом із записом. Повторна перевірка — і, якщо
    // щось є, новий preview (він проштовхує потік і перечитує ревізію).
    //
    // Повтор після «результат невідомий» (`session.pending`) мусить слати те
    // саме заморожене тіло (той самий moveId) — тож тут НЕ перебудовуємо
    // preview, а лише проштовхуємо потік джерела; не вийшло — повтор чекає.
    if (await hasPendingRecordMutations(target.collection, target.localId, source)) {
      if (!alive.current) return;
      if (session.pending) {
        try {
          if (source?.space === 'project') await syncProject(source.projectId);
          else await flushPendingSync();
        } catch { /* перевіримо outbox нижче */ }
        if (!alive.current) return;
        if (await hasPendingRecordMutations(target.collection, target.localId, source)) {
          if (!alive.current) return;
          setPhase('preview'); setCanRetry(true);
          setMessage({ text: tr.recordMovePendingSync, tone: 'error' });
          return;
        }
      } else {
        const ready = await loadPreview(mode, destination);
        if (ready && alive.current) setMessage({ text: tr.recordMoveRevisionConflict, tone: 'info' });
        return;
      }
    }
    if (!alive.current) return;
    const outcome = await session.commit(preview, commitRecordMove);
    if (!alive.current) return;
    if (outcome.ok) {
      try {
        const refresh = await applyRecordMoveLocally(target.collection, outcome.result);
        for (const id of refresh.projectIds) void syncProject(id).catch(() => {});
        if (refresh.personal) void flushPendingSync().catch(() => {});
      } catch (e) {
        if (__DEV__) console.warn('[record-move] локальне застосування впало:', e);
      }
      haptic.success();
      setPhase('done');
      setMessage({ text: mode === 'move' ? tr.recordMoveDoneMove : tr.recordMoveDoneCopy, tone: 'success' });
      target.onDone?.(outcome.result);
      setTimeout(() => { if (alive.current) onClose(); }, 700);
      return;
    }
    haptic.error();
    switch (outcome.kind) {
      case 'retry':
        // Результат невідомий — тіло (з тим самим moveId) лишається замороженим.
        setPhase('preview'); setCanRetry(true);
        setMessage({ text: tr.recordMoveUnknownOutcome, tone: 'error' });
        return;
      case 'revision_conflict':
        await loadPreview(mode, destination);
        if (alive.current) setMessage({ text: tr.recordMoveRevisionConflict, tone: 'info' });
        return;
      case 'blocked':
        await loadPreview(mode, destination, outcome.blockers);
        return;
      case 'destination_conflict':
        await loadPreview(mode, destination, ['destination_conflict']);
        return;
      default:
        setPhase('preview');
        setPreview(p => (p ? { ...p, allowed: false } : p));
        setMessage({ text: fatalText(outcome.error, tr), tone: 'error' });
    }
  }, [preview, destination, target, source, mode, tr, loadPreview, onClose]);

  const title = target.title.trim() || tr.recordMoveTitle;
  const names = (list: { name: string }[]) => list.map(p => p.name).join(', ');
  const busy = phase === 'checking' || phase === 'committing';

  return (
    <SheetModal visible={visible} presentation="dialog" onClose={() => { onClose(); onClosed(); }}>
      <OverlaySurface radius={radius.card} style={s.card}>
        <ScrollView style={{ maxHeight: 520 }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 10 }}>
          <Text accessibilityRole="header" style={[s.title, { color: c.text }]}>{tr.recordMoveTitle}</Text>
          <Text style={{ color: c.sub, fontSize: 14 }} numberOfLines={2}>{title}</Text>
          {message ? <Notice c={c} text={message.text} tone={message.tone} /> : null}

          {phase === 'pick' || phase === 'checking' ? (
            <>
              <Segments c={c} label={tr.recordMoveTitle} value={mode}
                options={[{ value: 'move', label: tr.recordMoveModeMove }, { value: 'copy', label: tr.recordMoveModeCopy }]}
                onChange={m => { setMode(m); sessionRef.current = null; }} />
              <Text style={{ color: c.sub, fontSize: 13 }}>{tr.recordMoveModeHint}</Text>
              <Text style={[s.section, { color: c.text }]}>{tr.recordMoveDestination}</Text>
              {!source ? <ActivityIndicator color={c.sub} accessibilityLabel={tr.loading} /> : options.length === 0 ? (
                <Text style={{ color: c.sub }}>{tr.recordMoveNoDestinations}</Text>
              ) : options.map(opt => {
                const on = !!destination && sameSpace(opt.space, destination);
                return (
                  <TouchableOpacity key={spaceKey(opt.space)} testID={`record-move-dest-${spaceKey(opt.space)}`}
                    accessibilityRole="radio" accessibilityState={{ selected: on, checked: on }} accessibilityLabel={opt.name}
                    onPress={() => { setDestination(opt.space); sessionRef.current = null; }}
                    style={[s.row, { borderColor: c.border }]}>
                    <View style={[s.dot, { backgroundColor: opt.color ?? c.accent }]} />
                    <Text style={{ color: c.text, fontSize: 16, fontFamily: fontFamily.regular, flex: 1 }} numberOfLines={1}>{opt.name}</Text>
                    {on ? <IconSymbol name="checkmark" size={16} color={c.accent} /> : null}
                  </TouchableOpacity>
                );
              })}
              <View style={s.actions}>
                <ActionPill c={c} tone="soft" label={tr.cancel} onPress={onClose} />
                <ActionPill c={c} label={tr.recordMovePreview} disabled={!destination} busy={phase === 'checking'}
                  onPress={() => { if (destination) void loadPreview(mode, destination); }} />
              </View>
            </>
          ) : null}

          {(phase === 'preview' || phase === 'committing' || phase === 'done') && preview ? (
            <>
              <Text style={[s.section, { color: c.text }]}>
                {fillTemplate(tr.recordMoveTo, { name: preview.destination.space === 'personal' ? tr.recordMovePersonal : (preview.destination.name || options.find(o => destination && sameSpace(o.space, destination))?.name || '—') })}
              </Text>
              {preview.audience.gained.length ? <Text style={{ color: c.text }}>{fillTemplate(tr.recordMoveGained, { names: names(preview.audience.gained) })}</Text> : null}
              {preview.audience.lost.length ? <Text style={{ color: c.text }}>{fillTemplate(tr.recordMoveLost, { names: names(preview.audience.lost) })}</Text> : null}
              {!preview.audience.gained.length && !preview.audience.lost.length ? <Text style={{ color: c.sub }}>{tr.recordMoveAudienceSame}</Text> : null}
              {preview.audience.unchangedCount > 0 && (preview.audience.gained.length || preview.audience.lost.length)
                ? <Text style={{ color: c.sub }}>{fillTemplate(tr.recordMoveUnchanged, { n: preview.audience.unchangedCount })}</Text> : null}
              {preview.fieldChanges.length ? (
                <>
                  <Text style={[s.section, { color: c.text }]}>{tr.recordMoveFieldChanges}</Text>
                  {preview.fieldChanges.map((f, i) => <Text key={`${f.field}-${i}`} style={{ color: c.text }}>• {fieldChangeText(f, tr)}</Text>)}
                </>
              ) : null}
              <Text style={{ color: c.sub, fontSize: 13 }}>
                {fillTemplate(tr.recordMoveCarried, {
                  comments: preview.carried.comments,
                  files: preview.carried.noteAttachments + preview.carried.meetingAudio + preview.carried.resultFiles.repointed + preview.carried.resultFiles.copied,
                  revisions: preview.carried.revisions,
                })}
              </Text>
              {preview.blockers.length ? (
                <>
                  <Text style={[s.section, { color: c.red }]}>{tr.recordMoveBlockers}</Text>
                  {preview.blockers.map(b => <Text key={b} testID={`record-move-blocker-${b}`} style={{ color: c.red }}>• {blockerText(b, tr)}</Text>)}
                </>
              ) : null}
              {preview.warnings.length ? (
                <>
                  <Text style={[s.section, { color: c.text }]}>{tr.recordMoveWarnings}</Text>
                  {preview.warnings.map(w => <Text key={w} style={{ color: c.text }}>• {warningText(w, tr)}</Text>)}
                </>
              ) : null}
              {phase !== 'done' ? (
                <View style={s.actions}>
                  {/* Поки результат невідомий (заморожене тіло) — лише «Повторити»:
                      повернення до вибору могло б загубити шлях до повтору. */}
                  {canRetry ? null : <ActionPill c={c} tone="soft" label={tr.recordMoveBack} disabled={busy}
                    // Заморожене тіло НЕ скидаємо: якщо результат був невідомий, повтор
                    // до тієї ж цілі мусить піти з тим самим moveId.
                    onPress={resetToPick} />}
                  <ActionPill c={c}
                    label={canRetry ? tr.recordMoveRetry : mode === 'move' ? tr.recordMoveConfirmMove : tr.recordMoveConfirmCopy}
                    disabled={!preview.allowed || preview.blockers.length > 0}
                    busy={phase === 'committing'}
                    onPress={() => { void confirm(); }} />
                </View>
              ) : null}
            </>
          ) : null}
        </ScrollView>
      </OverlaySurface>
    </SheetModal>
  );
}

const s = StyleSheet.create({
  card: { padding: 20 },
  title: { fontSize: 17, fontFamily: fontFamily.semibold },
  section: { fontSize: 15, fontFamily: fontFamily.semibold, paddingTop: 4 },
  row: { minHeight: Atlas.controlHeight + 4, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  dot: { width: 12, height: 12, borderRadius: 6 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, paddingTop: 8 },
});
