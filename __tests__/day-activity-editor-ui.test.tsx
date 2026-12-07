/**
 * __tests__/day-activity-editor-ui.test.tsx — UI правки «Активності дня»
 * (components/tasks/TasksTodayPaneEditable.tsx): тап по блоку → аркуш →
 * «Зберегти» / «Видалити» пише в сховище; тап по таймеру, що йде, — лише
 * підказка; «Очистити проміжок» показує підсумок і застосовує.
 */
const mockStore = new Map<string, string>();
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async (k: string) => mockStore.get(k) ?? null),
  setItem: jest.fn(async (k: string, v: string) => { mockStore.set(k, v); }),
  removeItem: jest.fn(async (k: string) => { mockStore.delete(k); }),
  multiGet: jest.fn(async (keys: string[]) => keys.map(k => [k, mockStore.get(k) ?? null])),
}));
jest.mock('@/components/ui/icon-symbol', () => ({ IconSymbol: () => null }));
jest.mock('expo-blur', () => ({ BlurView: 'BlurView' }));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: 'SafeAreaView',
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('react-native-gesture-handler', () => {
  const chain: any = new Proxy({}, { get: () => () => chain });
  return {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    GestureHandlerRootView: require('react-native').View,
    GestureDetector: ({ children }: any) => children,
    Gesture: { Pan: () => chain },
  };
});
jest.mock('react-native-reanimated', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const actual = jest.requireActual('react-native-reanimated');
  return { __esModule: true, ...actual, default: actual.default, useReducedMotion: () => true };
});

import React from 'react';

import { TasksTodayPaneEditable } from '@/components/tasks/TasksTodayPaneEditable';
import { allTranslations } from '@/store/translations';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { create, act } = require('react-test-renderer') as any;

type Rec = Record<string, any>;
const tr = allTranslations.uk;
const read = <T,>(key: string): T => JSON.parse(mockStore.get(key) ?? 'null') as T;
const seed = (key: string, value: unknown) => mockStore.set(key, JSON.stringify(value));
const iso = (d: number, h: number, m = 0) => new Date(2026, 10, d, h, m).toISOString();
const DAY = new Date(2026, 10, 26);
const NOW = new Date(2026, 10, 26, 12, 0);

const night = { id: 'task:t1-abc', startedAt: iso(25, 21, 8), endedAt: iso(26, 7, 47), duration: (10 * 60 + 39) * 60 };
const task = { id: 't1', title: 'Звіт', status: 'active', subtasks: [], createdAt: '', timeEntries: [night] };

function render(timers: Rec[] = []) {
  let root: any;
  act(() => {
    root = create(
      <TasksTodayPaneEditable
        today={DAY}
        locale="uk-UA"
        meetings={[]}
        activitySources={{ tasks: [task], meetings: [], timers: timers as any }}
        onOpenMeeting={() => {}}
        onOpenCalendar={() => {}}
        colors={{ text: '#111111', sub: '#666666', border: '#DDDDDD', dim: '#F4F4F4', accent: '#7C3AED' }}
        tr={tr}
        now={NOW}
      />,
    );
  });
  return root;
}

const byTestId = (root: any, id: string) => root.root.findAll((n: any) => n.props?.testID === id && typeof n.props?.onPress === 'function');
const press = async (node: any) => { await act(async () => { node.props.onPress({ nativeEvent: {} }); }); };
const flush = () => act(async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); await new Promise(r => setTimeout(r, 0)); });

beforeEach(() => { mockStore.clear(); jest.spyOn(Date, 'now').mockReturnValue(NOW.getTime()); });
afterEach(() => jest.restoreAllMocks());

it('block is labelled as editable and opens the editor with full cross-midnight bounds', async () => {
  const root = render();
  const [block] = byTestId(root, 'day-activity-block');
  expect(block.props.accessibilityRole).toBe('button');
  expect(block.props.accessibilityLabel).toContain(tr.dayActBlockEditable);
  await press(block);
  // День межі — чипи (сесія перетинає північ): обрано 25-те для початку, 26-те для кінця.
  const startDay = byTestId(root, 'day-activity-start-day-2026-11-25')[0];
  const endDay = byTestId(root, 'day-activity-end-day-2026-11-26')[0];
  expect(startDay.props.accessibilityState).toEqual({ selected: true });
  expect(endDay.props.accessibilityState).toEqual({ selected: true });
  expect(byTestId(root, 'day-activity-start-day-2026-11-26')[0].props.accessibilityState).toEqual({ selected: false });
  const startTime = root.root.find((n: any) => n.props?.testID === 'day-activity-start-time' && n.props.onChangeText);
  expect(startTime.props.value).toBe('21:08');
});

it('save writes new bounds; future end shows an inline error', async () => {
  seed('tasks', [task]);
  const root = render();
  await press(byTestId(root, 'day-activity-block')[0]);
  const endTime = root.root.find((n: any) => n.props?.testID === 'day-activity-end-time' && n.props.onChangeText);
  act(() => endTime.props.onChangeText('13:00'));
  await press(byTestId(root, 'day-activity-save')[0]);
  expect(root.root.findAll((n: any) => n.props?.children === tr.dayActErrFuture).length).toBeGreaterThan(0);

  await press(byTestId(root, 'day-activity-end-day-2026-11-25')[0]);
  act(() => root.root.find((n: any) => n.props?.testID === 'day-activity-end-time' && n.props.onChangeText).props.onChangeText('23:30'));
  await press(byTestId(root, 'day-activity-save')[0]);
  await flush();
  expect(read<Rec[]>('tasks')[0].timeEntries).toEqual([
    { id: night.id, startedAt: night.startedAt, endedAt: iso(25, 23, 30), duration: (2 * 60 + 22) * 60 },
  ]);
});

it('delete asks for confirmation, then removes the session', async () => {
  seed('tasks', [task]);
  const root = render();
  await press(byTestId(root, 'day-activity-block')[0]);
  await press(byTestId(root, 'day-activity-delete')[0]);
  expect(read<Rec[]>('tasks')[0].timeEntries).toHaveLength(1);
  await press(byTestId(root, 'day-activity-delete-yes')[0]);
  await flush();
  expect(read<Rec[]>('tasks')[0].timeEntries).toEqual([]);
});

it('running timer block shows the stop-first hint instead of the editor', async () => {
  const root = render([{ id: 'task:t2', taskId: 't2', label: 'Код', startedAt: iso(26, 11) }]);
  const blocks = byTestId(root, 'day-activity-block');
  const running = blocks.find((b: any) => b.props.accessibilityLabel.includes('Код'));
  expect(running.props.accessibilityLabel).toContain(tr.dayActBlockRunning);
  await press(running);
  expect(root.root.findAll((n: any) => n.props?.children === tr.dayActRunningHint).length).toBeGreaterThan(0);
  expect(byTestId(root, 'day-activity-save')).toHaveLength(0);
});

it('clear interval: summary then apply trims the night session', async () => {
  seed('tasks', [task]);
  const root = render();
  await press(byTestId(root, 'day-activity-clear')[0]);
  await press(byTestId(root, 'day-activity-preset-8')[0]);
  const summary = root.root.find((n: any) => n.props?.testID === 'day-activity-clear-summary' && n.type === 'Text');
  expect(String(summary.props.children)).toContain('1');
  await press(byTestId(root, 'day-activity-clear-apply')[0]);
  await flush();
  expect(read<Rec[]>('tasks')[0].timeEntries).toEqual([
    { id: night.id, startedAt: night.startedAt, endedAt: iso(26, 0), duration: (2 * 60 + 52) * 60 },
  ]);
});

it('save without changes writes nothing; editing only the end keeps the exact start (seconds)', async () => {
  const startSec = new Date(2026, 10, 25, 21, 8, 37, 250);
  const withSec = {
    ...night, startedAt: startSec.toISOString(),
    duration: Math.floor((Date.parse(night.endedAt) - startSec.getTime()) / 1000),
  };
  const t2 = { ...task, timeEntries: [withSec] };
  seed('tasks', [t2]);
  let root: any;
  act(() => {
    root = create(
      <TasksTodayPaneEditable
        today={DAY} locale="uk-UA" meetings={[]}
        activitySources={{ tasks: [t2], meetings: [], timers: [] }}
        onOpenMeeting={() => {}} onOpenCalendar={() => {}}
        colors={{ text: '#111111', sub: '#666666', border: '#DDDDDD', dim: '#F4F4F4', accent: '#7C3AED' }}
        tr={tr} now={NOW}
      />,
    );
  });
  const before = mockStore.get('tasks');
  await press(byTestId(root, 'day-activity-block')[0]);
  await press(byTestId(root, 'day-activity-save')[0]);
  await flush();
  expect(mockStore.get('tasks')).toBe(before);
  expect(mockStore.get('sync_outbox')).toBeUndefined();

  await press(byTestId(root, 'day-activity-block')[0]);
  await press(byTestId(root, 'day-activity-end-day-2026-11-25')[0]);
  act(() => root.root.find((n: any) => n.props?.testID === 'day-activity-end-time' && n.props.onChangeText).props.onChangeText('23:30'));
  await press(byTestId(root, 'day-activity-save')[0]);
  await flush();
  const [entry] = read<Rec[]>('tasks')[0].timeEntries;
  expect(entry.startedAt).toBe(withSec.startedAt);
  expect(entry.endedAt).toBe(iso(25, 23, 30));
});
