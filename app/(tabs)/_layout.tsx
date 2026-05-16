import { Tabs } from "expo-router";
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useContext } from 'react';
import { ThemeContext } from '../context/ThemeContext';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context'; // المكتبة السحرية للحل

export default function TabLayout() {
  const { isDarkMode } = useContext(ThemeContext);
  const { t } = useTranslation();
  const insets = useSafeAreaInsets(); // جلب مسافات الأمان للهاتف الحالي

  const bgColor = isDarkMode ? '#1f2937' : '#ffffff';
  const borderColor = isDarkMode ? '#374151' : '#f3f4f6';
  const activeColor = isDarkMode ? '#14b8a6' : '#0d9488';

  return (
    <Tabs 
      screenOptions={{
        tabBarActiveTintColor: activeColor,
        tabBarInactiveTintColor: '#9ca3af',
        tabBarStyle: { 
          backgroundColor: bgColor, 
          // هنا السر: نجمع الارتفاع الأساسي (60) مع مسافة الأمان السفلية للهاتف
          height: 60 + insets.bottom, 
          paddingBottom: insets.bottom > 0 ? insets.bottom : 10,
          paddingTop: 10,
          borderTopWidth: 1,
          borderTopColor: borderColor,
          elevation: 10,
          shadowOpacity: 0.1,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          // إذا لم تكن هناك مساحة أمان (هاتف قديم)، نضع مسافة صغيرة
          marginBottom: insets.bottom === 0 ? 5 : 0, 
        },
        headerShown: false
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('prayerTimes'),
          tabBarIcon: ({ color }) => <Feather name="clock" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="quran"
        options={{
          title: t('quran'),
          tabBarIcon: ({ color }) => <Feather name="book-open" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="qibla" // يجب أن يطابق اسم الملف الذي أنشأناه
        options={{
          title: 'القبلة', 
          tabBarIcon: ({ color }) => <MaterialCommunityIcons name="compass-outline" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t('settings'),
          tabBarIcon: ({ color }) => <Feather name="settings" size={24} color={color} />,
        }}
      />
    </Tabs>
  );
}