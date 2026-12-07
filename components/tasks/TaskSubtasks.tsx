/**
 * components/tasks/TaskSubtasks.tsx
 *
 * Блок підзавдань у деталі: смужка прогресу, список і рядок додавання.
 *
 * Показується не більше чотирьох: деталь — це огляд завдання, а не
 * робота зі списком. Коли підзавдань більше, знизу зʼявляється перехід
 * на окремий екран, де їх видно всі й можна впорядковувати.
 */
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Keyboard, Linking, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View, findNodeHandle } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import type { Translations } from '@/store/translations';
import { fontFamily, radius } from '@/constants/theme';
import { dsTokens } from '@/hooks/use-ds';
import { glassOf, glassRim } from '@/components/shared/dsTheme';

/**
 * Як доскролити прокрутку картки до поля «Додати підзавдання» (NAT-IPAD-PROJ-07).
 *
 * Картку малюють різні господарі (особистий екран Завдань, картка проєкту), і
 * не кожен передає робочий `onFocusInput`. Екран, що знає свою прокрутку
 * деталі, кладе сюди функцію (зазвичай
 * `scrollRef.current?.scrollResponderScrollNativeHandleToKeyboard(node, …)`):
 * тоді поле саме просить доскролити себе над клавіатурою, а під ним
 * з'являється місце висотою з клавіатуру, щоб було куди гортати.
 */
export const SubtaskInputScrollContext = createContext<((node: number) => void) | null>(null);

/** Висота клавіатури, поки вона видима (0 — схована). */
function useKeyboardHeight(enabled: boolean): number {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    const showEvt = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvt = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const show = Keyboard.addListener(showEvt, e => setHeight(e.endCoordinates?.height ?? 0));
    const hide = Keyboard.addListener(hideEvt, () => setHeight(0));
    return () => { show.remove(); hide.remove(); };
  }, [enabled]);
  return height;
}

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface TaskSubtasksProps {
  task: { id: string; status: 'active' | 'done'; subtasks: Subtask[] };
  progressPercent: number;
  /** Підзавдання в режимі перейменування, якщо таке є. */
  editingId: string | null;
  editingText: string;
  onChangeEditingText: (text: string) => void;
  onSaveEdit: (subtaskId: string, text: string) => void;
  onToggle: (subtaskId: string) => void;
  /** Кнопка копіювання в рядку: у буфер іде лише назва підзавдання. */
  onCopy: (subtask: Subtask) => void;
  /** Довгий тап або «…»: меню дій над підзавданням. */
  onShowActions: (subtask: Subtask, indexInTask: number) => void;
  /**
   * Перехід на повний екран підзавдань. Без нього (картка в просторі проєкту:
   * екран /subtasks — особистий, і перехід виводив би з проєкту) список
   * показується повністю тут же.
   */
  onOpenAll?: () => void;
  newText: string;
  onChangeNewText: (text: string) => void;
  onAdd: () => void;
  /** Доскролити до низу, щоб клавіатура не накрила поле вводу. */
  onFocusInput: () => void;
  colors: any;
  isDark: boolean;
  tr: Translations;
  /**
   * Задача дзеркала Worksection (worksection-2way §B4/§C3/§C4): чекліст лише
   * для читання (замок, «Редагується у Worksection», «Відкрити в WS»);
   * рядок додавання створює WS-коментар із `todo` (`onAdd` викликача), а
   * «Додати підзадачу у WS» — окрема задача з `parentTaskId`.
   * `canAdd=false` — людина не зіставлена з WS: додавати нічого не можна.
   */
  ws?: {
    url: string | null;
    checklist?: Subtask[];
    canAdd: boolean;
    onAddSubtaskWs?: () => void;
  };
}

export function TaskSubtasks({
  task: rawTask, progressPercent, editingId, editingText, onChangeEditingText, onSaveEdit,
  onToggle, onCopy, onShowActions, onOpenAll, newText, onChangeNewText, onAdd, onFocusInput,
  colors: c, isDark, tr, ws,
}: TaskSubtasksProps) {
  const locked = !!ws;
  const hub = tr.integrationsHub;
  // WS-чекліст (`externalChecklist`) — те, що зараз у Worksection; без нього —
  // пункти, з якими задачу створено.
  const task = ws?.checklist?.length ? { ...rawTask, subtasks: ws.checklist } : rawTask;
  const t = dsTokens(isDark);
  const scrollToInput = useContext(SubtaskInputScrollContext);
  const inputRef = useRef<TextInput>(null);
  const [inputFocused, setInputFocused] = useState(false);
  const keyboardHeight = useKeyboardHeight(!!scrollToInput);
  const focusTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (focusTimer.current) clearTimeout(focusTimer.current); }, []);
  const onInputFocus = () => {
    setInputFocused(true);
    onFocusInput();
    if (!scrollToInput) return;
    // Після появи клавіатури: прокрутка вже знає її висоту, а місце під
    // полем (spacer нижче) — уже є.
    if (focusTimer.current) clearTimeout(focusTimer.current);
    focusTimer.current = setTimeout(() => {
      const node = inputRef.current ? findNodeHandle(inputRef.current) : null;
      if (node) scrollToInput(node);
    }, 320);
  };
  return (
    <View style={{ marginTop: 14, borderRadius: radius.nested, backgroundColor: glassOf(t).surfaceSubtle, padding: 16 }}>
    {locked ? (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 }}>
        <IconSymbol name="lock.fill" size={12} color={c.sub} />
        <Text style={{ color: c.sub, fontSize: 12, fontFamily: fontFamily.medium, flex: 1 }}>{hub.wsChecklist} · {hub.wsLockedHint}</Text>
        {ws?.url ? (
          <TouchableOpacity accessibilityRole="link" onPress={() => { void Linking.openURL(ws.url!); }} hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}>
            <Text style={{ color: c.accent ?? c.text, fontSize: 12, fontFamily: fontFamily.semibold }}>{hub.wsOpenInWs}</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    ) : null}

    {task.subtasks.length > 0 && (
      <View style={{ marginBottom: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
          <IconSymbol name="list.bullet" size={14} color={c.sub} />
          <Text style={[st.label, { color: c.sub, marginLeft: 4, marginTop: 0, marginBottom: 0, flex: 1 }]}>
            {tr.subtasks} · {task.subtasks.filter(x => x.done).length}/{task.subtasks.length}
          </Text>
          <Text style={{ color: c.text, fontSize: 12, fontFamily: fontFamily.medium, fontVariant: ['tabular-nums'] }}>{progressPercent}%</Text>
        </View>
        <View style={[st.progressBg, { backgroundColor: glassOf(t).surface }]}>
          <View style={[st.progressFill, { width: `${progressPercent}%`, backgroundColor: task.status === 'done' ? t.status.success : t.accent.amber }]} />
        </View>
      </View>
    )}

    {!task.subtasks.length && (
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
        <IconSymbol name="list.bullet" size={14} color={c.sub} />
        <Text style={[st.label, { color: c.sub, marginLeft: 4, marginTop: 0, marginBottom: 0 }]}>{tr.subtasks}</Text>
      </View>
    )}

    {(() => {
      // completed subtasks go to end
      const sortedSubs = [...task.subtasks].sort((a, b) => Number(a.done) - Number(b.done));
      const LIMIT = 4;
      const hasMore = !!onOpenAll && sortedSubs.length > LIMIT;
      const displaySubs = hasMore ? sortedSubs.slice(0, LIMIT) : sortedSubs;
      return (
        <View style={{ gap: 8 }}>
          {displaySubs.map((sub) => {
            const originalIdx = task.subtasks.findIndex(item => item.id === sub.id);
            if (editingId === sub.id) {
              return (
                <View key={sub.id} style={[st.subRow, { backgroundColor: glassOf(t).surface, borderColor: t.focus.ring }]}>
                  <View style={[st.subCheck, { borderColor: c.sub, backgroundColor: 'transparent' }]} />
                  <TextInput
                    value={editingText}
                    onChangeText={onChangeEditingText}
                    autoFocus
                    accessibilityLabel={tr.subtasks}
                    onSubmitEditing={() => onSaveEdit(sub.id, editingText)}
                    returnKeyType="done"
                    style={[st.subTitle, { color: c.text, flex: 1, marginHorizontal: 10 }]}
                  />
                  <TouchableOpacity onPress={() => onSaveEdit(sub.id, editingText)} accessibilityRole="button" accessibilityLabel={tr.a11ySaveSubtask} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
                    <IconSymbol name="checkmark.circle.fill" size={20} color={c.text} />
                  </TouchableOpacity>
                </View>
              );
            }
            return (
              <TouchableOpacity
                key={sub.id}
                activeOpacity={0.7}
                onPress={locked ? undefined : () => onToggle(sub.id)}
                onLongPress={locked ? undefined : () => onShowActions(sub, originalIdx)}
                disabled={locked}
                delayLongPress={350}
                // Рядок — чекбокс; вкладені «копіювати» й «…» VoiceOver не
                // бачить (батько ковтає дітей), тому вони продубльовані діями.
                accessibilityRole="checkbox"
                accessibilityLabel={sub.title}
                accessibilityState={{ checked: !!sub.done }}
                accessibilityActions={locked ? [{ name: 'copy', label: tr.copySubtask }] : [
                  { name: 'copy', label: tr.copySubtask },
                  { name: 'actions', label: tr.a11ySubtaskActions },
                ]}
                onAccessibilityAction={e => {
                  if (e.nativeEvent.actionName === 'copy') onCopy(sub);
                  else if (e.nativeEvent.actionName === 'actions') onShowActions(sub, originalIdx);
                }}
                style={[st.subRow, { backgroundColor: glassOf(t).surface, borderColor: 'transparent' }]}>
                <View style={[st.subCheck, { borderColor: sub.done ? t.status.success : c.sub, backgroundColor: sub.done ? t.status.success : 'transparent' }]}>
                  {sub.done && <IconSymbol name="checkmark" size={10} color="#FFFFFF" />}
                </View>
                <Text style={[st.subTitle, { color: sub.done ? c.sub : c.text, textDecorationLine: sub.done ? 'line-through' : 'none', flex: 1, marginHorizontal: 10 }]}>{sub.title}</Text>
                <TouchableOpacity
                  onPress={() => onCopy(sub)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 6 }}
                  accessibilityRole="button"
                  accessibilityLabel={`${tr.copySubtask}: ${sub.title}`}
                  style={{ marginRight: 14 }}>
                  <IconSymbol name="doc.on.doc" size={14} color={c.sub} />
                </TouchableOpacity>
                {locked ? null : (
                <TouchableOpacity onPress={() => onShowActions(sub, originalIdx)} hitSlop={{ top: 8, bottom: 8, left: 6, right: 8 }} accessibilityRole="button" accessibilityLabel={`${tr.a11ySubtaskActions}: ${sub.title}`}>
                  <IconSymbol name="ellipsis" size={14} color={c.sub} />
                </TouchableOpacity>
                )}
              </TouchableOpacity>
            );
          })}

          {hasMore && (
            <TouchableOpacity
              onPress={onOpenAll}
              accessibilityRole="button"
              style={[st.viewAllBtn, { backgroundColor: glassOf(t).surfaceSubtle, ...glassRim(t, 'subtle') }]}>
              <IconSymbol name="list.bullet" size={14} color={c.text} />
              <Text style={{ color: t.action.secondaryText, fontSize: 13, fontFamily: fontFamily.semibold, flex: 1, marginLeft: 8 }}>
                {tr.viewAllSubtasks} · {task.subtasks.length}
              </Text>
              <IconSymbol name="chevron.right" size={12} color={c.sub} />
            </TouchableOpacity>
          )}

          {locked && !ws?.canAdd ? null : (
          <View style={[st.addSubRow, { backgroundColor: glassOf(t).surface, ...glassRim(t, 'card') }]}>
            <IconSymbol name="plus" size={16} color={c.sub} />
            <TextInput
              ref={inputRef}
              placeholder={locked ? hub.wsChecklistPlaceholder : tr.addSubtask}
              accessibilityLabel={locked ? hub.wsChecklistPlaceholder : tr.addSubtask}
              placeholderTextColor={t.text.muted}
              value={newText}
              onChangeText={onChangeNewText}
              onSubmitEditing={() => onAdd()}
              returnKeyType="done"
              onFocus={onInputFocus}
              onBlur={() => setInputFocused(false)}
              style={[st.subInput, { color: c.text, flex: 1, marginLeft: 8 }]}
            />
            {newText.trim() ? (
              <TouchableOpacity onPress={() => onAdd()} accessibilityRole="button" accessibilityLabel={locked ? hub.wsChecklistPlaceholder : tr.addSubtask} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
                <IconSymbol name="checkmark.circle.fill" size={20} color={c.text} />
              </TouchableOpacity>
            ) : null}
          </View>
          )}
          {locked && ws?.canAdd ? <Text style={{ color: c.sub, fontSize: 12 }}>{hub.wsChecklistAsComment}</Text> : null}
          {locked && ws?.canAdd && ws.onAddSubtaskWs ? (
            <TouchableOpacity
              onPress={ws.onAddSubtaskWs}
              // Назва підзадачі береться з поля вище — без неї дії немає.
              disabled={!newText.trim()}
              accessibilityRole="button"
              accessibilityState={{ disabled: !newText.trim() }}
              style={[st.viewAllBtn, { backgroundColor: glassOf(t).surfaceSubtle, ...glassRim(t, 'subtle'), opacity: newText.trim() ? 1 : 0.5 }]}>
              <IconSymbol name="plus" size={14} color={c.text} />
              <Text style={{ color: t.action.secondaryText, fontSize: 13, fontFamily: fontFamily.semibold, flex: 1, marginLeft: 8 }}>{hub.wsAddSubtaskWs}</Text>
            </TouchableOpacity>
          ) : null}
          {/* Місце під полем на висоту клавіатури — інакше в кінці картки
              гортати нема куди, і поле лишається під клавіатурою. */}
          {scrollToInput && inputFocused && keyboardHeight > 0 ? <View style={{ height: keyboardHeight }} /> : null}
        </View>
      );
    })()}

    </View>
  );
}

const st = StyleSheet.create({
  label:        { fontSize: 13, fontFamily: fontFamily.medium, marginBottom: 8, marginTop: 16 },
  progressBg:   { height: 6, borderRadius: radius.pill, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: radius.pill },
  subRow:       { flexDirection: 'row', alignItems: 'center', borderRadius: radius.control, borderWidth: 1.5, minHeight: 44, paddingHorizontal: 12, paddingVertical: 10 },
  subCheck:     { width: 18, height: 18, borderRadius: 6, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  subTitle:     { fontSize: 13, fontFamily: fontFamily.medium },
  subInput:     { fontSize: 13, fontFamily: fontFamily.regular, paddingVertical: 0 },
  addSubRow:    { flexDirection: 'row', alignItems: 'center', borderRadius: radius.control, minHeight: 44, paddingHorizontal: 12, paddingVertical: 10 },
  viewAllBtn:   { flexDirection: 'row', alignItems: 'center', borderRadius: radius.pill, minHeight: 44, paddingHorizontal: 16, paddingVertical: 12 },
});
