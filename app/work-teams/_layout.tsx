/**
 * app/work-teams/_layout.tsx — Stack «Робочих команд» (B36,
 * docs/specs/s4-api-contract.md §4). Шапку кожного екрана малює
 * ScreenHeader, тож нативна шапка вимкнена (як у app/training/_layout.tsx).
 */
import { Stack } from 'expo-router';
import React from 'react';

export default function WorkTeamsLayout() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}
