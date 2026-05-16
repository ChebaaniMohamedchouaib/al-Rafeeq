import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ThemeContext } from '../context/ThemeContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next'; // استدعاء أداة الترجمة

export default function SettingsScreen() {
  const { isDarkMode, toggleTheme } = useContext(ThemeContext);
  const [isReminderEnabled, setIsReminderEnabled] = useState(true);
  
  // استخدام أداة الترجمة
  const { t, i18n } = useTranslation();

  const colors = {
    bg: isDarkMode ? '#111827' : '#f3f4f6',
    card: isDarkMode ? '#1f2937' : '#ffffff',
    text: isDarkMode ? '#f9fafb' : '#1f2937',
    subText: isDarkMode ? '#9ca3af' : '#6b7280',
    primary: isDarkMode ? '#14b8a6' : '#0d9488',
  };

  // دالة تغيير اللغة
  const toggleLanguage = async () => {
    const newLang = i18n.language === 'ar' ? 'en' : 'ar';
    await i18n.changeLanguage(newLang); // تغيير اللغة فوراً
    await AsyncStorage.setItem('language', newLang); // حفظها للمرات القادمة
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* استخدمنا t('اسم_المفتاح_في_القاموس') بدلاً من النص الثابت */}
      <Text style={[styles.title, { color: colors.text }]}>{t('settings')}</Text>

      {/* الوضع الليلي */}
      <View style={[styles.settingItem, { backgroundColor: colors.card }]}>
        <View style={styles.leftSide}>
          <Switch 
            value={isDarkMode} 
            onValueChange={toggleTheme} 
            trackColor={{ false: '#767577', true: colors.primary }}
          />
        </View>
        <View style={styles.rightSide}>
          <Feather name="moon" size={22} color={colors.primary} />
          <Text style={[styles.settingText, { color: colors.text }]}>{t('darkMode')}</Text>
        </View>
      </View>

      {/* اللغة */}
      <TouchableOpacity 
        style={[styles.settingItem, { backgroundColor: colors.card }]}
        onPress={toggleLanguage} // ربط الزر بدالة تغيير اللغة
      >
        <Text style={styles.subText}>{i18n.language === 'ar' ? 'العربية' : 'English'}</Text>
        <View style={styles.rightSide}>
          <Feather name="globe" size={22} color={colors.primary} />
          <Text style={[styles.settingText, { color: colors.text }]}>{t('language')}</Text>
        </View>
      </TouchableOpacity>

      {/* التذكير */}
      <View style={[styles.settingItem, { backgroundColor: colors.card }]}>
        <Switch 
          value={isReminderEnabled} 
          onValueChange={setIsReminderEnabled} 
          trackColor={{ false: '#767577', true: colors.primary }}
        />
        <View style={styles.rightSide}>
          <Feather name="bell" size={22} color={colors.primary} />
          <Text style={[styles.settingText, { color: colors.text }]}>{t('reminder')}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60 },
  title: { fontSize: 28, fontWeight: 'bold', textAlign: 'right', marginBottom: 30 },
  settingItem: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 15, borderRadius: 12, marginBottom: 10,
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowOffset: { width: 0, height: 2 },
  },
  rightSide: { flexDirection: 'row', alignItems: 'center' },
  leftSide: { justifyContent: 'center' },
  settingText: { fontSize: 18, marginRight: 12, fontWeight: '500' },
  subText: { color: '#0d9488', fontWeight: 'bold', fontSize: 16 },
});