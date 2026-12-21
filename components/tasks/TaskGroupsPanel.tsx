/**
 * components/tasks/TaskGroupsPanel.tsx — групи задач на екрані «Завдання»
 * (utils/taskGroups.ts; паритет із веб components/tasks/task-groups-bar.tsx).
 *
 * Дії групи не мають власної логіки запису — послідовно викликають ті самі
 * операції, що й одиночні: таймер — стор таймерів (store/timer-context.tsx),
 * «виконано» — колбек екрана (toggleTask: права проєкту, колонка, undo,
 * зупинка таймера).
 *
 * Колір групи — лише крапка біля назви й смужка прогресу. Бокових кольорових
 * смуг / акцентних бордерів НЕ ставимо (правило власника, 2026-12-21).
 */
import React, { useMemo, useState } from 'react';
import { Alert, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { OptionRow, PropertySheet, SheetButtons, type CardColors } from '@/components/tasks/card/primitives';
import { glassOf } from '@/components/shared/dsTheme';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { fontFamily, radius } from '@/constants/theme';
import { useDS } from '@/hooks/use-ds';
import { useI18n } from '@/store/i18n';
import { useTimerContext } from '@/store/timer-context';
import {
  TASK_GROUP_COLORS,
  TASK_GROUP_NAME_MAX,
  buildTaskGroup,
  planGroupStart,
  runningTaskIdSet,
  taskGroupStats,
  tasksOfGroup,
  withTasksAdded,
  withTasksRemoved,
  type TaskGroup,
} from '@/utils/taskGroups';
import type { TaskStatusColumn } from '@/utils/taskStatuses';
import type { Task } from '@/utils/taskUtils';

const HIT = { top: 6, bottom: 6, left: 6, right: 6 };

export interface TaskGroupSection {
  key: string;
  label: string;
  color?: string;
  tasks: Task[];
}

/** Розкладка за статусом — у порядку дошки, як секції списку. */
export function sectionsByStatus(
  tasks: readonly Task[],
  columns: readonly TaskStatusColumn[],
  columnOf: (task: Task) => TaskStatusColumn,
): TaskGroupSection[] {
  const ordered = [...columns].sort((a, b) => a.position - b.position);
  const buckets = new Map<string, Task[]>();
  const extra: TaskStatusColumn[] = [];
  for (const task of tasks) {
    const col = columnOf(task);
    if (!buckets.has(col.id)) {
      buckets.set(col.id, []);
      if (!ordered.some(c => c.id === col.id)) extra.push(col);
    }
    buckets.get(col.id)!.push(task);
  }
  return [...ordered, ...extra]
    .filter(col => buckets.get(col.id)?.length)
    .map(col => ({ key: col.id, label: col.name, color: col.color, tasks: buckets.get(col.id)! }));
}

type CardMode = { kind: 'group' } | { kind: 'picker'; selected: boolean; onPress: () => void };

export interface TaskGroupsPanelProps {
  groups: TaskGroup[];
  setGroups: React.Dispatch<React.SetStateAction<TaskGroup[]>>;
  tasksById: ReadonlyMap<string, Task>;
  /** Кандидати редактора — задачі обраного періоду без чужих груп + обрані. */
  pickerTasks: (groupId: string | null, seed: readonly string[]) => Task[];
  periodLabel: string;
  sectionsOf: (tasks: readonly Task[]) => TaskGroupSection[];
  /** Картка — та сама, що в списку (TaskCompactCard), її будує екран. */
  renderCard: (task: Task, mode: CardMode) => React.ReactNode;
  canEdit: (task: Task) => boolean;
  /** Перемкнути «виконано» одній задачі — те саме, що галочка в списку. */
  onToggle: (task: Task) => void;
  /** Задачі з масової дії «До групи»: показати вибір групи. */
  bulkIds: string[] | null;
  onBulkDone: () => void;
}

type EditorState = { mode: 'create'; seed: string[] } | { mode: 'edit'; groupId: string };

export function TaskGroupsPanel(props: TaskGroupsPanelProps) {
  const {
    groups, setGroups, tasksById, pickerTasks, periodLabel, sectionsOf, renderCard,
    canEdit, onToggle, bulkIds, onBulkDone,
  } = props;
  const { tr } = useI18n();
  const g = tr.taskGroups;
  const { t, isDark } = useDS();
  const { activeTimers, startTaskTimer, stopTimerForTask } = useTimerContext();
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => new Set());
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [busyGroup, setBusyGroup] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const running = useMemo(() => runningTaskIdSet(activeTimers), [activeTimers]);

  const colors: CardColors = useMemo(() => ({
    text: t.text.primary,
    sub: t.text.secondary,
    border: t.border.hairline,
    dim: glassOf(t).surfaceSubtle,
    accent: t.action.primary,
    sheet: glassOf(t).sheet,
  }), [t]);

  const toggleExpanded = (id: string) => setExpanded(current => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  const runGroup = async (group: TaskGroup, work: () => Promise<string | null>) => {
    setBusyGroup(group.id);
    setNotice(null);
    try {
      setNotice(await work());
    } catch (e) {
      if (__DEV__) console.warn('[task_groups] дія групи не вдалася:', e);
    } finally {
      setBusyGroup(null);
    }
  };

  const skippedNote = (group: TaskGroup, n: number) =>
    n ? g.skipped.replace('{name}', group.name).replace('{n}', String(n)) : null;

  const startAll = (group: TaskGroup, tasks: Task[]) => runGroup(group, async () => {
    const plan = planGroupStart(group, tasks, activeTimers, canEdit);
    for (const taskId of plan.stopTaskIds) await stopTimerForTask(taskId);
    for (const task of plan.start) {
      await startTaskTimer({ id: task.id, title: task.title, status: task.status, kanbanColumnId: task.kanbanColumnId, projectId: task.projectId });
    }
    return skippedNote(group, plan.skipped);
  });

  const stopAll = (group: TaskGroup, tasks: Task[]) => runGroup(group, async () => {
    for (const task of tasks) if (running.has(task.id)) await stopTimerForTask(task.id);
    return null;
  });

  const setAllDone = (group: TaskGroup, tasks: Task[], done: boolean) => runGroup(group, async () => {
    let skipped = 0;
    for (const task of tasks) {
      if ((task.status === 'done') === done) continue;
      if (!canEdit(task)) { skipped += 1; continue; }
      onToggle(task);
    }
    return skippedNote(group, skipped);
  });

  const removeTask = (groupId: string, taskId: string) =>
    setGroups(prev => prev.map(item => (item.id === groupId ? withTasksRemoved(item, [taskId]) ?? item : item)));

  const addToGroup = (groupId: string, ids: readonly string[]) =>
    setGroups(prev => prev.map(item => (item.id === groupId ? withTasksAdded(item, ids) ?? item : item)));

  return (
    <View style={{ marginBottom: 16, gap: 8 }} testID="task-groups">
      <View style={st.head}>
        <IconSymbol name="rectangle.stack" size={15} color={t.text.secondary} />
        <Text accessibilityRole="header" style={[st.headText, { color: t.text.primary }]}>{g.title}</Text>
        {groups.length ? <Text style={[st.count, { color: t.text.secondary }]}>{groups.length}</Text> : null}
        <View style={{ flex: 1 }} />
        <TouchableOpacity
          onPress={() => setEditor({ mode: 'create', seed: [] })}
          accessibilityRole="button"
          testID="task-groups-new"
          style={[st.newBtn, { backgroundColor: glassOf(t).surfaceSubtle }]}>
          <IconSymbol name="plus" size={14} color={t.text.primary} />
          <Text style={{ color: t.text.primary, fontFamily: fontFamily.semibold, fontSize: 13 }}>{g.newGroup}</Text>
        </TouchableOpacity>
      </View>

      {!groups.length ? (
        <Text style={[st.hint, { color: t.text.secondary, backgroundColor: t.surface.fill }]}>{g.emptyHint}</Text>
      ) : null}
      {notice ? <Text accessibilityLiveRegion="polite" style={{ color: t.text.secondary, fontSize: 12 }}>{notice}</Text> : null}

      {groups.map(group => {
        const all = tasksOfGroup(group, tasksById);
        const stats = taskGroupStats(all, running);
        const shown = group.hideDone ? all.filter(task => task.status !== 'done') : all;
        const open = expanded.has(group.id);
        const busy = busyGroup === group.id;
        const allDone = stats.total > 0 && stats.done === stats.total;
        const dot = group.color || t.text.secondary;
        return (
          <View key={group.id} testID={`task-group-${group.id}`} style={[st.card, { backgroundColor: glassOf(t).surface }]}>
            <View style={st.cardHead}>
              <TouchableOpacity
                onPress={() => toggleExpanded(group.id)}
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
                accessibilityLabel={(open ? g.collapse : g.expand).replace('{name}', group.name)}
                style={st.cardTitle}>
                <IconSymbol name={open ? 'chevron.down' : 'chevron.right'} size={12} color={t.text.secondary} />
                <View style={[st.dot, { backgroundColor: dot }]} />
                <Text numberOfLines={1} style={[st.name, { color: t.text.primary }]}>{group.name}</Text>
                <Text style={[st.count, { color: t.text.secondary }]}>{stats.done}/{stats.total}</Text>
                {stats.running ? (
                  <Text style={{ color: t.status.success, fontSize: 12, fontFamily: fontFamily.semibold }}>
                    {g.running.replace('{n}', String(stats.running))}
                  </Text>
                ) : null}
              </TouchableOpacity>
              {stats.running ? (
                <IconAction label={g.stopAll} icon="stop.fill" disabled={busy} onPress={() => void stopAll(group, all)} color={t.text.primary} />
              ) : null}
              {stats.startable ? (
                <IconAction label={g.startAll} icon="play.fill" disabled={busy} onPress={() => void startAll(group, all)} color={t.text.primary} />
              ) : null}
              {stats.total ? (
                allDone
                  ? <IconAction label={g.restoreAll} icon="arrow.uturn.backward" disabled={busy} onPress={() => void setAllDone(group, all, false)} color={t.text.primary} />
                  : <IconAction label={g.doneAll} icon="checkmark.circle" disabled={busy} onPress={() => void setAllDone(group, all, true)} color={t.text.primary} />
              ) : null}
              <IconAction label={g.settings} icon="slider.horizontal.3" disabled={busy} onPress={() => setEditor({ mode: 'edit', groupId: group.id })} color={t.text.secondary} />
            </View>

            {stats.total ? (
              <View style={[st.track, { backgroundColor: t.surface.fill }]}>
                <View style={[st.fill, { width: `${Math.round((stats.done / stats.total) * 100)}%`, backgroundColor: group.color || t.status.success }]} />
              </View>
            ) : null}

            {open ? (
              <View style={{ gap: 10, marginTop: 10 }}>
                {shown.length ? sectionsOf(shown).map(section => (
                  <View key={section.key} style={{ gap: 6 }}>
                    <SectionHead section={section} />
                    {section.tasks.map(task => {
                      const isRunning = running.has(task.id);
                      const editable = canEdit(task);
                      return (
                        <View key={task.id} style={st.row}>
                          <View style={{ flex: 1 }}>{renderCard(task, { kind: 'group' })}</View>
                          <View style={st.rowActions}>
                            {task.status !== 'done' && editable ? (
                              <IconAction
                                label={(isRunning ? g.stopTimer : g.startTimer).replace('{title}', task.title)}
                                icon={isRunning ? 'stop.fill' : 'play.fill'}
                                onPress={() => void (isRunning
                                  ? stopTimerForTask(task.id)
                                  : startTaskTimer({ id: task.id, title: task.title, status: task.status, kanbanColumnId: task.kanbanColumnId, projectId: task.projectId }))}
                                color={isRunning ? t.status.success : t.text.primary}
                              />
                            ) : null}
                            <IconAction
                              label={g.removeFromGroup.replace('{title}', task.title)}
                              icon="xmark"
                              onPress={() => removeTask(group.id, task.id)}
                              color={t.text.secondary}
                            />
                          </View>
                        </View>
                      );
                    })}
                  </View>
                )) : (
                  <Text style={{ color: t.text.secondary, textAlign: 'center', paddingVertical: 8 }}>
                    {all.length ? g.allDone : g.emptyGroup}
                  </Text>
                )}
              </View>
            ) : null}
          </View>
        );
      })}

      {editor ? (
        <TaskGroupEditor
          key={editor.mode === 'edit' ? editor.groupId : 'new'}
          state={editor}
          groups={groups}
          setGroups={setGroups}
          pickerTasks={pickerTasks}
          periodLabel={periodLabel}
          sectionsOf={sectionsOf}
          renderCard={renderCard}
          colors={colors}
          onClose={() => setEditor(null)}
        />
      ) : null}

      <PropertySheet
        visible={!!bulkIds && !editor}
        title={g.pickGroup}
        onClose={onBulkDone}
        colors={colors}
        isDark={isDark}>
        <View style={{ gap: 6 }}>
          {groups.map(group => (
            <OptionRow
              key={group.id}
              label={group.name}
              active={false}
              color={group.color}
              colors={colors}
              onPress={() => { if (bulkIds) addToGroup(group.id, bulkIds); onBulkDone(); }}
            />
          ))}
          <OptionRow
            label={`+ ${g.newGroup}`}
            active={false}
            icon="plus"
            colors={colors}
            onPress={() => {
              const seed = bulkIds ?? [];
              onBulkDone();
              // Аркуш вибору ще ~150 ms змонтований (NEW-02) — наступний
              // відкриваємо після його закриття.
              setTimeout(() => setEditor({ mode: 'create', seed }), 250);
            }}
          />
        </View>
      </PropertySheet>
    </View>
  );
}

function IconAction({ label, icon, onPress, color, disabled }: {
  label: string;
  icon: React.ComponentProps<typeof IconSymbol>['name'];
  onPress: () => void;
  color: string;
  disabled?: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      hitSlop={HIT}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      style={[st.iconBtn, disabled && { opacity: 0.5 }]}>
      <IconSymbol name={icon} size={16} color={color} />
    </TouchableOpacity>
  );
}

function SectionHead({ section }: { section: TaskGroupSection }) {
  const { t } = useDS();
  return (
    <View style={st.secHead} accessibilityRole="header" accessible accessibilityLabel={`${section.label}, ${section.tasks.length}`}>
      <View style={[st.ring, { borderColor: section.color || t.text.secondary }]} />
      <Text numberOfLines={1} style={{ color: t.text.primary, fontFamily: fontFamily.semibold, fontSize: 13, flexShrink: 1 }}>{section.label}</Text>
      <View style={[st.pill, { backgroundColor: t.surface.subtle }]}>
        <Text style={{ color: t.text.secondary, fontSize: 11, fontFamily: fontFamily.semibold }}>{section.tasks.length}</Text>
      </View>
    </View>
  );
}

function TaskGroupEditor({ state, groups, setGroups, pickerTasks, periodLabel, sectionsOf, renderCard, colors, onClose }: {
  state: EditorState;
  groups: TaskGroup[];
  setGroups: TaskGroupsPanelProps['setGroups'];
  pickerTasks: TaskGroupsPanelProps['pickerTasks'];
  periodLabel: string;
  sectionsOf: TaskGroupsPanelProps['sectionsOf'];
  renderCard: TaskGroupsPanelProps['renderCard'];
  colors: CardColors;
  onClose: () => void;
}) {
  const { tr } = useI18n();
  const g = tr.taskGroups;
  const { t, isDark } = useDS();
  const existing = state.mode === 'edit' ? groups.find(item => item.id === state.groupId) : undefined;
  const [name, setName] = useState(existing?.name ?? '');
  const [color, setColor] = useState(existing?.color ?? TASK_GROUP_COLORS[groups.length % TASK_GROUP_COLORS.length]);
  const [taskIds, setTaskIds] = useState<string[]>(existing?.taskIds ?? (state.mode === 'create' ? state.seed : []));
  const [stopOthers, setStopOthers] = useState(!!existing?.stopOthersOnStart);
  const [hideDone, setHideDone] = useState(!!existing?.hideDone);
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  // Кандидати рахуються ОДИН раз на відкриття — рядки не стрибають під пальцем.
  const [pool] = useState<Task[]>(() => pickerTasks(existing?.id ?? null, taskIds));
  const selected = new Set(taskIds);
  const needle = query.trim().toLocaleLowerCase('uk');
  const filtered = needle ? pool.filter(task => task.title.toLocaleLowerCase('uk').includes(needle)) : pool;
  const sections = sectionsOf(filtered);

  const toggle = (id: string) => setTaskIds(current => (current.includes(id) ? current.filter(x => x !== id) : [...current, id]));

  const save = () => {
    if (!name.trim()) { setError(g.nameRequired); return; }
    if (existing) {
      const initial = new Set(existing.taskIds);
      const added = taskIds.filter(id => !initial.has(id));
      const removed = new Set(existing.taskIds.filter(id => !selected.has(id)));
      setGroups(prev => prev.map(item => {
        if (item.id !== existing.id) return item;
        const merged = item.taskIds.filter(id => !removed.has(id));
        for (const id of added) if (!merged.includes(id)) merged.push(id);
        return {
          ...item,
          name: name.trim().slice(0, TASK_GROUP_NAME_MAX),
          color,
          taskIds: merged,
          stopOthersOnStart: stopOthers || undefined,
          hideDone: hideDone || undefined,
          updatedAt: new Date().toISOString(),
        };
      }));
    } else {
      setGroups(prev => [...prev, buildTaskGroup({ name, color, taskIds, stopOthersOnStart: stopOthers, hideDone }, prev)]);
    }
    onClose();
  };

  const remove = () => {
    if (!existing) return;
    Alert.alert(g.deleteTitle.replace('{name}', existing.name), g.deleteBody, [
      { text: tr.cancel, style: 'cancel' },
      { text: tr.delete, style: 'destructive', onPress: () => { setGroups(prev => prev.filter(item => item.id !== existing.id)); onClose(); } },
    ]);
  };

  return (
    <PropertySheet
      visible
      title={existing ? g.settings : g.editorNew}
      onClose={onClose}
      colors={colors}
      isDark={isDark}
      footer={<SheetButtons colors={colors}
        secondary={existing ? { label: tr.delete, onPress: remove, destructive: true } : { label: tr.cancel, onPress: onClose }}
        primary={{ label: existing ? g.save : g.create, onPress: save }} />}>
      <View style={{ gap: 14 }}>
        <Text style={{ color: t.text.secondary, fontSize: 12 }}>{g.syncHint}</Text>
        <View style={{ gap: 6 }}>
          <Text style={[st.label, { color: t.text.primary }]}>{g.name}</Text>
          <TextInput
            value={name}
            onChangeText={v => { setName(v); setError(null); }}
            maxLength={TASK_GROUP_NAME_MAX}
            placeholder={g.namePlaceholder}
            placeholderTextColor={t.text.muted}
            accessibilityLabel={g.name}
            testID="task-group-name"
            style={[st.input, { backgroundColor: colors.dim, color: t.text.primary }]}
          />
          {error ? <Text accessibilityLiveRegion="assertive" style={{ color: t.status.danger, fontSize: 12 }}>{error}</Text> : null}
        </View>

        <View style={{ gap: 6 }}>
          <Text style={[st.label, { color: t.text.primary }]}>{g.color}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }} accessibilityRole="radiogroup">
            {TASK_GROUP_COLORS.map(option => (
              <TouchableOpacity
                key={option}
                onPress={() => setColor(option)}
                accessibilityRole="radio"
                accessibilityState={{ selected: color === option }}
                accessibilityLabel={option}
                style={[st.swatch, { backgroundColor: option }, color === option && { transform: [{ scale: 1.15 }] }]}>
                {color === option ? <IconSymbol name="checkmark" size={14} color="#FFFFFF" /> : null}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={{ gap: 8 }}>
          <Text style={[st.label, { color: t.text.primary }]}>{g.behaviour}</Text>
          <View style={st.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: t.text.primary, fontSize: 14 }}>{g.stopOthers}</Text>
              <Text style={{ color: t.text.secondary, fontSize: 12 }}>{g.stopOthersHint}</Text>
            </View>
            <Switch value={stopOthers} onValueChange={setStopOthers} accessibilityLabel={g.stopOthers} />
          </View>
          <View style={st.switchRow}>
            <Text style={{ color: t.text.primary, fontSize: 14, flex: 1 }}>{g.hideDone}</Text>
            <Switch value={hideDone} onValueChange={setHideDone} accessibilityLabel={g.hideDone} />
          </View>
        </View>

        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
            <Text style={[st.label, { color: t.text.primary }]}>{g.tasks}</Text>
            <Text style={{ color: t.text.secondary, fontSize: 12, flex: 1 }} numberOfLines={1}>{g.fromPeriod.replace('{period}', periodLabel)}</Text>
            <Text style={{ color: t.text.secondary, fontSize: 12 }}>{g.selectedCount.replace('{n}', String(taskIds.length))}</Text>
          </View>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={g.search}
            placeholderTextColor={t.text.muted}
            accessibilityLabel={g.search}
            style={[st.input, { backgroundColor: colors.dim, color: t.text.primary }]}
          />
          {sections.length ? sections.map(section => (
            <View key={section.key} style={{ gap: 6 }}>
              <SectionHead section={section} />
              {section.tasks.map(task => (
                <View key={task.id}>
                  {renderCard(task, { kind: 'picker', selected: selected.has(task.id), onPress: () => toggle(task.id) })}
                </View>
              ))}
            </View>
          )) : (
            <Text style={{ color: t.text.secondary, textAlign: 'center', paddingVertical: 12 }}>
              {needle ? g.nothingFound : g.noFree.replace('{period}', periodLabel)}
            </Text>
          )}
        </View>
      </View>
    </PropertySheet>
  );
}

const st = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 36 },
  headText: { fontSize: 14, fontFamily: fontFamily.semibold },
  count: { fontSize: 12, fontFamily: fontFamily.semibold, fontVariant: ['tabular-nums'] },
  newBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 36, paddingHorizontal: 12, borderRadius: radius.pill },
  hint: { fontSize: 13, lineHeight: 18, padding: 12, borderRadius: radius.nested, overflow: 'hidden' },
  card: { borderRadius: radius.card, padding: 12 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  cardTitle: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  name: { fontSize: 15, fontFamily: fontFamily.semibold, flexShrink: 1 },
  iconBtn: { width: 40, height: 44, alignItems: 'center', justifyContent: 'center' },
  track: { height: 4, borderRadius: 2, overflow: 'hidden', marginTop: 4 },
  fill: { height: 4, borderRadius: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  rowActions: { flexDirection: 'column', alignItems: 'center' },
  secHead: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 24 },
  ring: { width: 12, height: 12, borderRadius: 6, borderWidth: 2 },
  pill: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  label: { fontSize: 14, fontFamily: fontFamily.semibold },
  input: { minHeight: 44, borderRadius: radius.nested, paddingHorizontal: 12, fontSize: 15 },
  swatch: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 },
});
