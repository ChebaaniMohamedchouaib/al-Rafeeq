import React, { useEffect, useState, useContext, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, SafeAreaView, TouchableOpacity } from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router'; 
import { ThemeContext } from '../context/ThemeContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next'; // استدعاء الترجمة

export default function QuranScreen() {
  const { isDarkMode } = useContext(ThemeContext);
  const router = useRouter();
  const { t } = useTranslation(); // تهيئة الترجمة

  const [surahs, setSurahs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [bookmark, setBookmark] = useState<{id: string, name: string} | null>(null); // حالة العلامة المرجعية

  const colors = {
    bg: isDarkMode ? '#111827' : '#f3f4f6',
    cardBg: isDarkMode ? '#1f2937' : '#ffffff',
    text: isDarkMode ? '#f9fafb' : '#1f2937',
    subText: isDarkMode ? '#9ca3af' : '#6b7280',
    primary: isDarkMode ? '#14b8a6' : '#0d9488',
    badgeBg: isDarkMode ? '#374151' : '#f0fdfa',
    headerBorder: isDarkMode ? '#374151' : '#e5e7eb',
    bookmarkBg: isDarkMode ? '#0f766e' : '#0d9488', // لون خاص لبطاقة القراءة
  };

  // جلب السور من الإنترنت
  useEffect(() => {
    fetch('https://api.alquran.cloud/v1/surah')
      .then(res => res.json())
      .then(data => { setSurahs(data.data); setIsLoading(false); });
  }, []);

  // جلب العلامة المرجعية كلما تم فتح هذه الشاشة
  useFocusEffect(
    useCallback(() => {
      const fetchBookmark = async () => {
        try {
          const saved = await AsyncStorage.getItem('bookmark');
          if (saved) {
            setBookmark(JSON.parse(saved));
          }
        } catch (error) {
          console.error("خطأ في جلب العلامة المرجعية:", error);
        }
      };
      fetchBookmark();
    }, [])
  );

  const renderSurah = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={[styles.card, { backgroundColor: colors.cardBg }]}
      onPress={() => router.push(`/surah/${item.number}`)} 
    >
      <View style={styles.rightSection}>
        <View style={[styles.numberBadge, { backgroundColor: colors.badgeBg }]}>
          <Text style={[styles.numberText, { color: colors.primary }]}>{item.number}</Text>
        </View>
        <View>
          <Text style={[styles.surahName, { color: colors.text }]}>{item.name}</Text>
          {/* تطبيق الترجمة على نوع السورة وكلمة "آية" */}
          <Text style={[styles.surahDetails, { color: colors.subText }]}>
            {item.revelationType === 'Meccan' ? t('meccan') : t('medinan')} • {item.numberOfAyahs} {t('ayahs')}
          </Text>
        </View>
      </View>
      <Feather name="book-open" size={24} color={colors.primary} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { backgroundColor: colors.cardBg, borderBottomColor: colors.headerBorder }]}>
        <Text style={[styles.headerTitle, { color: colors.primary }]}>{t('quran')}</Text>
      </View>
      
      {isLoading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>
      ) : (
        <FlatList
          data={surahs}
          keyExtractor={(item) => item.number.toString()}
          renderItem={renderSurah}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          // بطاقة متابعة القراءة تظهر فقط إذا كان هناك سورة محفوظة
          ListHeaderComponent={
            bookmark ? (
              <TouchableOpacity 
                style={[styles.bookmarkBanner, { backgroundColor: colors.bookmarkBg }]}
                onPress={() => router.push(`/surah/${bookmark.id}`)}
              >
                <View style={styles.bookmarkTextContainer}>
                  <Text style={styles.bookmarkTitle}>{t('continueReading')}</Text>
                  <Text style={styles.bookmarkSurah}>{t('surah')} {bookmark.name}</Text>
                </View>
                <Ionicons name="bookmarks" size={40} color="rgba(255,255,255,0.8)" />
              </TouchableOpacity>
            ) : null
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { paddingVertical: 20, alignItems: 'center', borderBottomWidth: 1 },
  headerTitle: { fontSize: 24, fontWeight: 'bold' },
  listContainer: { padding: 20, paddingTop: 10 },
  
  // تنسيقات بطاقة العلامة المرجعية
  bookmarkBanner: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 5,
  },
  bookmarkTextContainer: { alignItems: 'flex-end' },
  bookmarkTitle: { color: '#e0f2fe', fontSize: 16, marginBottom: 5 },
  bookmarkSurah: { color: '#ffffff', fontSize: 22, fontWeight: 'bold' },

  card: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', padding: 15, marginBottom: 10, borderRadius: 12 },
  rightSection: { flexDirection: 'row-reverse', alignItems: 'center' },
  numberBadge: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginLeft: 15 },
  numberText: { fontSize: 16, fontWeight: 'bold' },
  surahName: { fontSize: 20, fontWeight: 'bold', textAlign: 'right' },
  surahDetails: { fontSize: 14, textAlign: 'right', marginTop: 4 },
});