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
  groupNeedsStopInMenu,
  groupTimerAction,
  periodGroupView,
  planGroupStart,
  runningTaskIdSet,
  taskGroupStats,
  taskGroupsForPeriod,
  withTasksMovedTo,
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

/**
 * Аркуш, що закривається, ще ~150 ms змонтований (NEW-02) — наступний
 * відкриваємо після його закриття, інакше iOS не покаже другий Modal.
 */
const SHEET_SWAP_MS = 250;
const openLater = (fn: () => void) => setTimeout(fn, SHEET_SWAP_MS);

export interface TaskGroupsPanelProps {
  groups: TaskGroup[];
  setGroups: React.Dispatch<React.SetStateAction<TaskGroup[]>>;
  tasksById: ReadonlyMap<string, Task>;
  /**
   * id задач, які зараз показує список дня (той самий `filtered` екрана, ДО
   * вилучення задач груп). Група видна, лише якщо в ній є хоч одна така.
   */
  periodIds: ReadonlySet<string>;
  /** Кандидати редактора — задачі обраного періоду без чужих груп + обрані. */
  pickerTasks: (groupId: string | null, seed: readonly string[]) => Task[];
  periodLabel: string;
  sectionsOf: (tasks: readonly Task[]) => TaskGroupSection[];
  /** Картка — та сама, що в списку (TaskCompactCard), її будує екран. */
  renderCard: (task: Task, mode: CardMode) => React.ReactNode;
  canEdit: (task: Task) => boolean;
  /** Перемкнути «виконано» одній задачі — те саме, що галочка в списку. */
  onToggle: (task: Task) => void;
  /** «Копіювати» групу: екран форматує задачі (taskToMarkdown) і показує тост. */
  onCopyGroup: (group: TaskGroup, tasks: Task[]) => void;
}

/** Кольори аркушів груп — однакові для смуги й для вибору «До групи…». */
function useSheetColors(): CardColors {
  const { t } = useDS();
  return useMemo(() => ({
    text: t.text.primary,
    sub: t.text.secondary,
    border: t.border.hairline,
    dim: glassOf(t).surfaceSubtle,
    accent: t.action.primary,
    sheet: glassOf(t).sheet,
  }), [t]);
}

type EditorState =
  | { mode: 'create'; seed: string[] }
  | { mode: 'edit'; groupId: string; tasksOnly?: boolean };

export function TaskGroupsPanel(props: TaskGroupsPanelProps) {
  const {
    groups, setGroups, tasksById, periodIds, pickerTasks, periodLabel, sectionsOf, renderCard,
    canEdit, onToggle, onCopyGroup,
  } = props;
  const { tr } = useI18n();
  const g = tr.taskGroups;
  const { t, isDark } = useDS();
  const { activeTimers, startTaskTimer, stopTimerForTask } = useTimerContext();
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => new Set());
  const [outsideOpen, setOutsideOpen] = useState<ReadonlySet<string>>(() => new Set());
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [manageOpen, setManageOpen] = useState(false);
  const [busyGroup, setBusyGroup] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const running = useMemo(() => runningTaskIdSet(activeTimers), [activeTimers]);
  const views = useMemo(() => taskGroupsForPeriod(groups, tasksById, periodIds), [groups, tasksById, periodIds]);

  const colors = useSheetColors();

  const toggleIn = (setter: React.Dispatch<React.SetStateAction<ReadonlySet<string>>>, id: string) => setter(current => {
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

  // Дії групи — ЛИШЕ над задачами періоду. «Свої» для stopOthersOnStart —
  // уся група (planGroupStart бере group.taskIds).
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

  const confirmDelete = (group: TaskGroup) => {
    Alert.alert(g.deleteTitle.replace('{name}', group.name), g.deleteBody, [
      { text: tr.cancel, style: 'cancel' },
      { text: tr.delete, style: 'destructive', onPress: () => setGroups(prev => prev.filter(item => item.id !== group.id)) },
    ]);
  };

  const renderTaskRow = (group: TaskGroup, task: Task) => {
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
  };

  const renderSections = (group: TaskGroup, list: readonly Task[]) => sectionsOf(list).map(section => (
    <View key={section.key} style={{ gap: 6 }}>
      <SectionHead section={section} />
      {section.tasks.map(task => renderTaskRow(group, task))}
    </View>
  ));

  const menuView = menuFor ? views.find(view => view.group.id === menuFor) ?? null : null;
  const menuStats = menuView ? taskGroupStats(menuView.period, running) : null;
  const menuAllDone = !!menuStats && menuStats.total > 0 && menuStats.done === menuStats.total;
  // Рядок показує ▶, а частина таймерів уже йде — «Зупинити всі» в ⋯ (одним тапом).
  const menuStop = !!menuStats && groupNeedsStopInMenu(menuStats);

  return (
    <View style={{ marginBottom: 16, gap: 8 }} testID="task-groups">
      <View style={st.head}>
        <IconSymbol name="rectangle.stack" size={15} color={t.text.secondary} />
        <Text accessibilityRole="header" numberOfLines={1} style={[st.headText, { color: t.text.primary }]}>{g.title}</Text>
        <View style={{ flex: 1 }} />
        {groups.length ? (
          <TouchableOpacity
            onPress={() => setManageOpen(true)}
            accessibilityRole="button"
            testID="task-groups-manage"
            style={[st.pillBtn, { backgroundColor: glassOf(t).surfaceSubtle }]}>
            <Text numberOfLines={1} style={{ color: t.text.primary, fontFamily: fontFamily.semibold, fontSize: 13 }}>
              {g.manage.replace('{n}', String(groups.length))}
            </Text>
          </TouchableOpacity>
        ) : null}
        <TouchableOpacity
          onPress={() => setEditor({ mode: 'create', seed: [] })}
          accessibilityRole="button"
          accessibilityLabel={g.newGroup}
          testID="task-groups-new"
          style={[st.plusBtn, { backgroundColor: glassOf(t).surfaceSubtle }]}>
          <IconSymbol name="plus" size={16} color={t.text.primary} />
        </TouchableOpacity>
      </View>

      {!groups.length ? (
        <Text style={[st.hint, { color: t.text.secondary, backgroundColor: t.surface.fill }]}>{g.emptyHint}</Text>
      ) : !views.length ? (
        <Text style={{ color: t.text.secondary, fontSize: 12 }}>{g.noneInPeriod.replace('{period}', periodLabel)}</Text>
      ) : null}
      {notice ? <Text accessibilityLiveRegion="polite" style={{ color: t.text.secondary, fontSize: 12 }}>{notice}</Text> : null}

      {views.map(({ group, period, shown, shownOutside }) => {
        const stats = taskGroupStats(period, running);
        const open = expanded.has(group.id);
        const outside = outsideOpen.has(group.id);
        const busy = busyGroup === group.id;
        const dot = group.color || t.text.secondary;
        const progress = g.progressA11y.replace('{done}', String(stats.done)).replace('{total}', String(stats.total));
        return (
          <View key={group.id} testID={`task-group-${group.id}`} style={[st.card, { backgroundColor: glassOf(t).surface }]}>
            {/* Згорнута група — ОДИН рядок без переносу: крапка, назва, лічильник, ▶/■, ⋯. */}
            <View style={st.cardHead}>
              <TouchableOpacity
                onPress={() => toggleIn(setExpanded, group.id)}
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
                // Мітка замінює дітей — лічильник done/total озвучуємо в ній.
                accessibilityLabel={`${(open ? g.collapse : g.expand).replace('{name}', group.name)}, ${progress}`}
                style={st.cardTitle}>
                <IconSymbol name={open ? 'chevron.down' : 'chevron.right'} size={12} color={t.text.secondary} />
                <View style={[st.dot, { backgroundColor: dot }]} />
                <Text numberOfLines={1} style={[st.name, { color: t.text.primary }]}>{group.name}</Text>
                <Text numberOfLines={1} style={[st.count, { color: t.text.secondary }]}>{stats.done}/{stats.total}</Text>
              </TouchableOpacity>
              {groupTimerAction(stats) === 'stop' ? (
                <IconAction label={g.stopAll} icon="stop.fill" disabled={busy} onPress={() => void stopAll(group, period)} color={t.status.success} testID={`task-group-timer-${group.id}`} />
              ) : (
                <IconAction label={g.startAll} icon="play.fill" disabled={busy || !stats.startable} onPress={() => void startAll(group, period)} color={stats.running ? t.status.success : t.text.primary} testID={`task-group-timer-${group.id}`} />
              )}
              <IconAction
                label={g.menu.replace('{name}', group.name)}
                icon="ellipsis"
                disabled={busy}
                onPress={() => setMenuFor(group.id)}
                color={t.text.secondary}
                testID={`task-group-menu-${group.id}`}
              />
            </View>

            <View style={[st.track, { backgroundColor: t.surface.fill }]} accessible={false} importantForAccessibility="no-hide-descendants">
              <View style={[st.fill, { width: `${stats.total ? Math.round((stats.done / stats.total) * 100) : 0}%`, backgroundColor: group.color || t.status.success }]} />
            </View>

            {open ? (
              <View style={{ gap: 10, marginTop: 10 }}>
                {shown.length ? renderSections(group, shown) : (
                  <Text style={{ color: t.text.secondary, textAlign: 'center', paddingVertical: 8 }}>{g.allDone}</Text>
                )}
                {shownOutside.length ? (
                  <>
                    <TouchableOpacity
                      onPress={() => toggleIn(setOutsideOpen, group.id)}
                      accessibilityRole="button"
                      accessibilityState={{ expanded: outside }}
                      // Мітка явно — інакше iOS дописує назву SF-символу («go down»).
                      accessibilityLabel={outside ? g.hideOutside : g.outsidePeriod.replace('{n}', String(shownOutside.length))}
                      testID={`task-group-outside-${group.id}`}
                      style={st.outsideBtn}>
                      <IconSymbol name={outside ? 'chevron.up' : 'chevron.down'} size={12} color={t.text.muted} />
                      <Text style={{ color: t.text.muted, fontSize: 13 }}>
                        {outside ? g.hideOutside : g.outsidePeriod.replace('{n}', String(shownOutside.length))}
                      </Text>
                    </TouchableOpacity>
                    {outside ? renderSections(group, shownOutside) : null}
                  </>
                ) : null}
              </View>
            ) : null}
          </View>
        );
      })}

      {/* ⋯ групи. */}
      <PropertySheet
        visible={!!menuView && !editor}
        title={menuView?.group.name ?? ''}
        onClose={() => setMenuFor(null)}
        colors={colors}
        isDark={isDark}>
        {menuView ? (
          <View style={{ gap: 6 }}>
            {menuStats?.total ? (
              <OptionRow
                label={menuAllDone ? g.restoreAllShort : g.doneAllShort}
                icon={menuAllDone ? 'arrow.uturn.backward' : 'checkmark.circle'}
                active={false}
                colors={colors}
                onPress={() => { setMenuFor(null); void setAllDone(menuView.group, menuView.period, !menuAllDone); }}
              />
            ) : null}
            {menuStop ? (
              <OptionRow
                label={g.stopAllShort}
                icon="stop.fill"
                active={false}
                colors={colors}
                onPress={() => { setMenuFor(null); void stopAll(menuView.group, menuView.period); }}
              />
            ) : null}
            <OptionRow
              label={g.addTasks}
              icon="plus"
              active={false}
              colors={colors}
              onPress={() => { const id = menuView.group.id; setMenuFor(null); openLater(() => setEditor({ mode: 'edit', groupId: id, tasksOnly: true })); }}
            />
            <OptionRow
              label={g.copy}
              icon="doc.on.doc"
              active={false}
              colors={colors}
              onPress={() => { setMenuFor(null); onCopyGroup(menuView.group, menuView.shown); }}
            />
            <OptionRow
              label={g.settingsShort}
              icon="slider.horizontal.3"
              active={false}
              colors={colors}
              onPress={() => { const id = menuView.group.id; setMenuFor(null); openLater(() => setEditor({ mode: 'edit', groupId: id })); }}
            />
          </View>
        ) : null}
      </PropertySheet>

      {/* «Групи (N)» — УСІ групи, і ті, що в цьому періоді сховані. */}
      <PropertySheet
        visible={manageOpen && !editor}
        title={g.manageTitle}
        onClose={() => setManageOpen(false)}
        colors={colors}
        isDark={isDark}>
        <View style={{ gap: 6 }}>
          {groups.map(group => {
            const view = periodGroupView(group, tasksById, periodIds);
            return (
              <View key={group.id} style={st.manageRow}>
                <View style={{ flex: 1 }}>
                  <OptionRow
                    label={group.name}
                    sub={g.manageSub.replace('{n}', String(view.period.length + view.outside.length)).replace('{p}', String(view.period.length))}
                    active={false}
                    color={group.color || t.text.secondary}
                    colors={colors}
                    onPress={() => { setManageOpen(false); openLater(() => setEditor({ mode: 'edit', groupId: group.id })); }}
                  />
                </View>
                <IconAction
                  label={g.deleteNamed.replace('{name}', group.name)}
                  icon="trash"
                  onPress={() => confirmDelete(group)}
                  color={t.status.danger}
                />
              </View>
            );
          })}
          <OptionRow
            label={g.newGroup}
            icon="plus"
            active={false}
            colors={colors}
            onPress={() => { setManageOpen(false); openLater(() => setEditor({ mode: 'create', seed: [] })); }}
          />
        </View>
      </PropertySheet>

      {editor ? (
        <TaskGroupEditor
          key={editor.mode === 'edit' ? `${editor.groupId}:${editor.tasksOnly ? 'tasks' : 'all'}` : 'new'}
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
    </View>
  );
}

/**
 * «До групи…» — вибір групи для задач з масової дії «Дії» або з картки однієї
 * задачі. Змонтований екраном ЗАВЖДИ (і в «Колонках», і у «Виконаних»), а не
 * в смузі груп: смуга є лише в режимі «Список». У переліку — УСІ групи (і
 * сховані в періоді) + «Нова група» (той самий редактор, задачі вже обрані).
 */
export function TaskGroupPicker({ ids, onDone, groups, setGroups, pickerTasks, periodLabel, sectionsOf, renderCard }: {
  ids: string[] | null;
  onDone: () => void;
  groups: TaskGroup[];
  setGroups: TaskGroupsPanelProps['setGroups'];
  pickerTasks: TaskGroupsPanelProps['pickerTasks'];
  periodLabel: string;
  sectionsOf: TaskGroupsPanelProps['sectionsOf'];
  renderCard: TaskGroupsPanelProps['renderCard'];
}) {
  const { tr } = useI18n();
  const g = tr.taskGroups;
  const { t, isDark } = useDS();
  const colors = useSheetColors();
  const [createSeed, setCreateSeed] = useState<string[] | null>(null);

  return (
    <>
      <PropertySheet
        visible={!!ids && !createSeed}
        title={g.pickGroup}
        onClose={onDone}
        colors={colors}
        isDark={isDark}>
        <View style={{ gap: 6 }} testID="task-group-picker">
          {groups.map(group => {
            const already = !!ids?.length && ids.every(id => group.taskIds.includes(id));
            return (
              <OptionRow
                key={group.id}
                label={group.name}
                sub={already ? g.inGroup : undefined}
                active={already}
                color={group.color || t.text.secondary}
                colors={colors}
                onPress={() => { if (ids) setGroups(prev => withTasksMovedTo(prev, group.id, ids)); onDone(); }}
              />
            );
          })}
          <OptionRow
            label={g.newGroup}
            active={false}
            icon="plus"
            colors={colors}
            onPress={() => {
              const seed = ids ?? [];
              onDone();
              openLater(() => setCreateSeed(seed));
            }}
          />
        </View>
      </PropertySheet>

      {createSeed ? (
        <TaskGroupEditor
          state={{ mode: 'create', seed: createSeed }}
          groups={groups}
          setGroups={setGroups}
          pickerTasks={pickerTasks}
          periodLabel={periodLabel}
          sectionsOf={sectionsOf}
          renderCard={renderCard}
          colors={colors}
          onClose={() => setCreateSeed(null)}
        />
      ) : null}
    </>
  );
}

function IconAction({ label, icon, onPress, color, disabled, testID }: {
  label: string;
  icon: React.ComponentProps<typeof IconSymbol>['name'];
  onPress: () => void;
  color: string;
  disabled?: boolean;
  testID?: string;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      testID={testID}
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
  // «Додати задачі» з ⋯ групи — той самий редактор, лише блок вибору задач.
  const tasksOnly = state.mode === 'edit' && !!state.tasksOnly && !!existing;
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
        // Задача — щонайбільше в одній групі: додані зникають з інших.
        if (item.id !== existing.id) return added.length ? withTasksRemoved(item, added) ?? item : item;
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
      setGroups(prev => [
        ...prev.map(item => withTasksRemoved(item, taskIds) ?? item),
        buildTaskGroup({ name, color, taskIds, stopOthersOnStart: stopOthers, hideDone }, prev),
      ]);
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
      title={tasksOnly ? `${g.addTasks} · ${existing!.name}` : existing ? g.settings : g.editorNew}
      onClose={onClose}
      colors={colors}
      isDark={isDark}
      footer={<SheetButtons colors={colors}
        secondary={existing && !tasksOnly ? { label: tr.delete, onPress: remove, destructive: true } : { label: tr.cancel, onPress: onClose }}
        primary={{ label: existing ? g.save : g.create, onPress: save }} />}>
      <View style={{ gap: 14 }}>
        {!tasksOnly ? (<>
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
        </>) : null}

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
  head: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 },
  headText: { fontSize: 14, fontFamily: fontFamily.semibold, flexShrink: 1 },
  count: { fontSize: 12, fontFamily: fontFamily.semibold, fontVariant: ['tabular-nums'] },
  pillBtn: { flexDirection: 'row', alignItems: 'center', minHeight: 44, paddingHorizontal: 14, borderRadius: radius.pill, flexShrink: 1 },
  plusBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  hint: { fontSize: 13, lineHeight: 18, padding: 12, borderRadius: radius.nested, overflow: 'hidden' },
  card: { borderRadius: radius.card, padding: 12 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 2, flexWrap: 'nowrap' },
  cardTitle: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  name: { fontSize: 15, fontFamily: fontFamily.semibold, flexShrink: 1 },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  outsideBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, alignSelf: 'flex-start', paddingRight: 8 },
  manageRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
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
