// app/_layout.tsx
import { Stack } from "expo-router";
import { ThemeProvider } from "./context/ThemeContext";
import '../i18n'; // <--- أضف هذا السطر فقط هنا

export default function RootLayout() {
  return (
    <ThemeProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="surah/[id]" />
      </Stack>
    </ThemeProvider>
  );
}