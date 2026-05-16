import React, { useEffect, useState, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, SafeAreaView, Dimensions, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { ThemeContext } from '../context/ThemeContext';
import { useFonts, Amiri_400Regular, Amiri_700Bold } from '@expo-google-fonts/amiri';
import { Feather } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SurahDetail() {
  const { id } = useLocalSearchParams();
  const { isDarkMode } = useContext(ThemeContext);
  
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  let [fontsLoaded] = useFonts({
    Amiri_400Regular,
    Amiri_700Bold,
  });

  const colors = {
    bg: isDarkMode ? '#111827' : '#f9fafb',
    pageBg: isDarkMode ? '#1f2937' : '#fffff8',
    text: isDarkMode ? '#e5e7eb' : '#111827',
    primary: isDarkMode ? '#14b8a6' : '#0d9488',
    headerBg: isDarkMode ? '#1f2937' : '#ffffff',
    border: isDarkMode ? '#374151' : '#bbf7d0',
    numberColor: isDarkMode ? '#fbbf24' : '#b45309',
  };

  useEffect(() => {
    fetch(`https://api.alquran.cloud/v1/surah/${id}/quran-uthmani`)
      .then(res => res.json())
      .then(json => { 
        setData(json.data); 
        setIsLoading(false); 
      });
  }, [id]);

  // دالة حفظ العلامة المرجعية
  const saveBookmark = async () => {
    try {
      const bookmarkData = { id: id, name: data?.name };
      await AsyncStorage.setItem('bookmark', JSON.stringify(bookmarkData));
      Alert.alert("تم الحفظ", `تم حفظ ${data?.name} للعودة إليها لاحقاً.`);
    } catch (error) {
      console.log("خطأ في حفظ العلامة المرجعية", error);
    }
  };

  if (isLoading || !fontsLoaded) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}><ActivityIndicator size="large" color={colors.primary} /></View>
    );
  }

  const renderAyahs = () => {
    return data?.ayahs.map((ayah: any, index: number) => {
      let text = ayah.text;
      if (id !== '1' && index === 0 && text.startsWith('بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ')) {
        text = text.replace('بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ', '').trim();
      }
      return (
        <Text key={ayah.number}>
          {text}{' '}
          <Text style={[styles.ayahNumber, { color: colors.numberColor }]}>﴿{ayah.numberInSurah}﴾</Text>{' '}
        </Text>
      );
    });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      <Stack.Screen 
        options={{ 
          title: `سورة ${data?.name.replace('سُورَةُ ', '')}`, 
          headerStyle: { backgroundColor: colors.headerBg },
          headerTintColor: colors.primary,
          headerTitleStyle: { fontFamily: 'Amiri_700Bold', fontSize: 24 },
          // إضافة زر الحفظ في الشريط العلوي
          headerRight: () => (
            <TouchableOpacity onPress={saveBookmark} style={{ padding: 10 }}>
              <Feather name="bookmark" size={24} color={colors.primary} />
            </TouchableOpacity>
          )
        }} 
      />
      
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={[styles.mushafPage, { backgroundColor: colors.pageBg, borderColor: colors.border }]}>
          <View style={[styles.surahBanner, { borderColor: colors.primary }]}>
            <Text style={[styles.surahBannerText, { color: colors.primary }]}>سُورَةُ {data?.name.replace('سُورَةُ ', '')}</Text>
          </View>
          {id !== '9' && <Text style={[styles.bismillah, { color: colors.text }]}>بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</Text>}
          <View style={styles.textContainer}>
            <Text style={[styles.quranText, { color: colors.text }]}>{renderAyahs()}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: 15, paddingBottom: 40 },
  mushafPage: { minHeight: '100%', padding: 20, borderWidth: 8, borderRadius: 5, elevation: 3, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, shadowOffset: { width: 0, height: 2 } },
  surahBanner: { borderWidth: 2, paddingVertical: 10, marginBottom: 25, alignItems: 'center', borderRadius: 10, borderStyle: 'dashed' },
  surahBannerText: { fontFamily: 'Amiri_700Bold', fontSize: 26 },
  bismillah: { fontFamily: 'Amiri_700Bold', fontSize: 28, textAlign: 'center', marginBottom: 25 },
  textContainer: { paddingHorizontal: 2 },
  quranText: { fontFamily: 'Amiri_400Regular', fontSize: 26, lineHeight: 55, textAlign: 'justify', writingDirection: 'rtl' },
  ayahNumber: { fontFamily: 'Amiri_400Regular', fontSize: 22 }
});