import React, { useEffect, useState } from "react";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { UnsyncedOutboxError, useAuth } from "@/store/auth";
import { menuApi } from "@/store/menu-api";
import {
  buildWorkspaceConfig,
  cachedWorkspaceConfig,
  checkWorkspace,
  normalizeWorkspaceOrigin,
  setWorkspaceConfig,
} from "@/store/workspace";
import { saveData } from "@/store/storage";
import { ContentContainer } from "@/components/shared/ContentContainer";
import { ScreenHeader } from "@/components/shared/ScreenHeader";
import { menuBits } from "@/components/menu/MenuBits";
import { MENU_ERR, useMenuColors } from "@/components/menu/theme";
import { useI18n } from "@/store/i18n";
import { fontFamily } from '@/constants/theme';
export default function MenuInviteScreen() {
  const { ws, t } = useLocalSearchParams<{ ws?: string; t?: string }>();
  const { status, switchWorkspace } = useAuth();
  const router = useRouter(),
    c = useMenuColors(),
    { tr } = useI18n();
  const [name, setName] = useState(""),
    [error, setError] = useState(""),
    [ready, setReady] = useState(false),
    [busy, setBusy] = useState(false);
  const normalized = normalizeWorkspaceOrigin(ws ?? "");
  // MENU-INVITE: без токена або з битою адресою — одразу «недійсне», а не
  // «Відкрити workspace ?» з порожнім імʼям.
  const invalid = !t || !normalized.ok;
  const same =
    normalized.ok && cachedWorkspaceConfig()?.origin === normalized.origin;
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let alive = true;
    if (same && t) {
      setError("");
      menuApi
        .preview(t)
        .then((p) => {
          if (!alive) return;
          if (!p?.name) {
            setError(tr.inviteInvalid);
            return;
          }
          setName(p.name);
          setReady(true);
        })
        .catch((e) => {
          if (alive) setError(e instanceof Error && e.message ? e.message : tr.inviteNetworkError);
        });
    }
    return () => {
      alive = false;
    };
  }, [same, t, status, attempt, tr]);
  async function openTarget(origin: string, info: Parameters<typeof buildWorkspaceConfig>[1]) {
    await setWorkspaceConfig(buildWorkspaceConfig(origin, info));
    const p = await menuApi.preview(t ?? "");
    if (!p?.name) throw new Error(tr.inviteInvalid);
    setName(p.name);
    setReady(true);
  }
  async function connect() {
    setBusy(true);
    setError("");
    try {
      if (!ws || !t) throw new Error(tr.inviteInvalid);
      const check = await checkWorkspace(ws);
      if (!check.ok) throw new Error(tr.inviteWorkspaceUnreachable);
      // Той самий workspace — не виходимо з акаунта.
      const differs = cachedWorkspaceConfig()?.origin !== check.origin;
      if (status === "authed" && differs) {
        try {
          await switchWorkspace(false, check.origin);
        } catch (e) {
          if (e instanceof UnsyncedOutboxError) {
            Alert.alert(tr.workspaceSwitchSyncFailedTitle, tr.workspaceSwitchSyncFailedMsg, [
              { text: tr.cancel, style: "cancel" },
              {
                text: tr.workspaceSwitchProceedAnyway,
                style: "destructive",
                onPress: () => {
                  setBusy(true);
                  void switchWorkspace(true, check.origin)
                    .then(() => openTarget(check.origin, check.info))
                    .catch((err) => setError(err instanceof Error && err.message ? err.message : tr.inviteNetworkError))
                    .finally(() => setBusy(false));
                },
              },
            ]);
            return;
          }
          throw e;
        }
      }
      await openTarget(check.origin, check.info);
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : tr.inviteNetworkError);
    } finally {
      setBusy(false);
    }
  }
  async function join() {
    setBusy(true);
    try {
      const s = await menuApi.accept(t ?? "");
      await saveData("pending_menu_invite", null);
      router.replace({ pathname: "/menu", params: { space: s.id } } as never);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Помилка запрошення");
    } finally {
      setBusy(false);
    }
  }
  async function login(register = false) {
    if (!normalized.ok || !t) return;
    await saveData("pending_menu_invite", { ws: normalized.origin, t });
    router.push(register ? "/register" : "/login");
  }
  // Той самий вигляд, що й екран меню: ScreenHeader, фон і картки модуля.
  const { btn, panel } = menuBits(c, busy);
  return (
    <View style={{ flex: 1, backgroundColor: c.bg1 }}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: c.bg1 }]} />
      <ScreenHeader
        title="Запрошення до меню"
        color={c.text}
        back={{
          onPress: () => (router.canGoBack() ? router.back() : router.replace("/")),
          label: tr.back,
          style: { backgroundColor: c.card, borderColor: "transparent" },
        }}
      />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 100 }}>
        <ContentContainer variant="reading" style={{ paddingTop: 6 }}>
          {panel(
            <>
              {!!error && (
                <Text accessibilityRole="alert" style={{ color: MENU_ERR }}>
                  {error}
                </Text>
              )}
              {invalid ? (
                <Text accessibilityRole="header" style={{ color: c.text, fontSize: 17, fontFamily: fontFamily.semibold }}>
                  {tr.inviteInvalid}
                </Text>
              ) : same && !ready ? (
                error ? (
                  btn(tr.loadErrorRetry, () => setAttempt((n) => n + 1), true)
                ) : (
                  <ActivityIndicator accessibilityLabel={tr.loading} color={c.sub} />
                )
              ) : !ready ? (
                <>
                  <Text style={{ color: c.text, fontSize: 15, lineHeight: 22 }}>
                    Відкрити workspace {ws}?{" "}
                    {status === "authed"
                      ? "Перехід до іншого workspace потребує виходу з поточного акаунта."
                      : ""}
                  </Text>
                  {btn("Продовжити", () => void connect(), true)}
                </>
              ) : (
                <>
                  <Text style={{ color: c.text, fontSize: 20, fontFamily: fontFamily.semibold }}>{name}</Text>
                  <Text style={{ color: c.sub, fontSize: 15, lineHeight: 22 }}>
                    Переглядайте меню та надсилайте пропозиції або скарги автору.
                  </Text>
                  {status === "authed" ? (
                    btn("Приєднатися", () => void join(), true)
                  ) : (
                    <>
                      {btn("Увійти", () => void login(), true)}
                      {btn("Створити акаунт", () => void login(true))}
                    </>
                  )}
                </>
              )}
            </>,
          )}
        </ContentContainer>
      </ScrollView>
    </View>
  );
}
