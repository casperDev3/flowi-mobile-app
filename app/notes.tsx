import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler } from 'react-native';
import { Stack, useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { NoteCaptureSheet } from '@/components/notes/NoteCaptureSheet';
import { NotesWorkspace } from '@/components/notes/NotesWorkspace';
// Omni (DS v2.2): AppHeader — це ScreenHeader (інсет, «Назад») + дзвіник і аватар.
import { AppHeader } from '@/components/shared/AppHeader';
import { useDS } from '@/hooks/use-ds';
import { useI18n } from '@/store/i18n';
import { GlassScreen } from '@/components/ds';

/**
 * Нотатник. Параметри маршруту:
 *  - `?create=1`   — одразу нова нотатка в повному редакторі;
 *  - `?capture=1`  — швидкий запис (міні-аркуш) поверх списку;
 *  - `?open=<id>`  — відкрити наявну нотатку («Розгорнути» зі швидкого запису,
 *                    «Нотатки» в деталі задачі/зустрічі);
 *  - `?note=<id>`  — відкрита нотатка зони деталей (Layout System, дзеркалиться).
 */
export default function NotesScreen() {
  const { t, isDark } = useDS();
  const { tr } = useI18n();
  const router = useRouter();
  const navigation = useNavigation();
  const { create, capture, open } = useLocalSearchParams<{ create?: string; capture?: string; open?: string }>();
  // Закритий аркуш не має відкритись знову, поки параметр ще не прибрано.
  const [captureClosed, setCaptureClosed] = useState(false);
  useEffect(() => { if (capture !== '1') setCaptureClosed(false); }, [capture]);
  const captureVisible = capture === '1' && !captureClosed;

  // Редактор на весь екран (телефон / вузький iPad): у нього своя «Назад» до
  // списку, тож «Назад» шапки ховаємо — інакше їх дві, і верхня виводила з
  // Нотаток повз список. Системне «назад» (Android, свайп iOS, beforeRemove)
  // теж спершу закриває редактор (ST-NOTES-01 / NAT-IPH-NOTES-02).
  const [editorOpen, setEditorOpen] = useState(false);
  const editorOpenRef = useRef(false);
  editorOpenRef.current = editorOpen;
  const closeEditorRef = useRef<(() => void) | null>(null);
  const onEditorFullscreenChange = useCallback((value: boolean) => setEditorOpen(value), []);
  const closeEditorFirst = useCallback(() => {
    if (!editorOpenRef.current || !closeEditorRef.current) return false;
    closeEditorRef.current();
    return true;
  }, []);

  useEffect(() => {
    if (!editorOpen) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', closeEditorFirst);
    return () => sub.remove();
  }, [editorOpen, closeEditorFirst]);

  useEffect(() => navigation.addListener('beforeRemove', e => {
    if (!editorOpenRef.current) return;
    e.preventDefault();
    closeEditorFirst();
  }), [navigation, closeEditorFirst]);

  // DS v2.1: фон — mesh (скло нотаток заломлює плями), акцент — amber (notes).
  const color = t.text.primary;
  return <GlassScreen module="notes">
    {/* Свайп «назад» iOS не скасовується з JS — поки редактор відкритий, вимикаємо його. */}
    <Stack.Screen options={{ gestureEnabled: !editorOpen }} />
    <AppHeader
      title={tr.notes}
      back={editorOpen ? undefined : { onPress: () => router.back(), label: tr.back, color }}
    />
    <NotesWorkspace
      isDark={isDark}
      createRequested={create === '1'}
      onCreateHandled={() => router.setParams({ create: '' })}
      openRequested={typeof open === 'string' && open ? open : undefined}
      onOpenHandled={() => router.setParams({ open: '' })}
      onEditorFullscreenChange={onEditorFullscreenChange}
      closeEditorRef={closeEditorRef}
    />
    <NoteCaptureSheet
      visible={captureVisible}
      isDark={isDark}
      onClose={() => { setCaptureClosed(true); router.setParams({ capture: '' }); }}
      onExpand={id => router.setParams({ open: id })}
    />
  </GlassScreen>;
}
