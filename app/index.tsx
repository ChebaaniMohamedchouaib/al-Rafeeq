// app/index.tsx
import { Redirect } from "expo-router";

export default function Index() {
  // توجيه المستخدم تلقائياً إلى شاشة أوقات الصلاة الموجودة داخل الـ tabs
  return <Redirect href="/(tabs)" />;
}