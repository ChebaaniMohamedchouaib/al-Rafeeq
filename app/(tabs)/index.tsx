import { Text, View, ActivityIndicator, StyleSheet, SafeAreaView, StatusBar, ImageBackground, Platform } from "react-native";
import * as Location from "expo-location";
import { useEffect, useState, useContext } from "react";
import dayjs from "dayjs";
import { Coordinates, CalculationMethod, PrayerTimes } from "adhan";
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { ThemeContext } from "../context/ThemeContext";
import { useTranslation } from 'react-i18next';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function Index() {
  const { isDarkMode } = useContext(ThemeContext);
  const { t } = useTranslation();

  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locationCity, setLocationCity] = useState<string>("Locating...");
  const [locationCountry, setLocationCountry] = useState<string>("");
  const [prayerTimes, setPrayerTimes] = useState<any>(null);
  const [rawTimes, setRawTimes] = useState<PrayerTimes | null>(null);
  
  const [timeLeftAr, setTimeLeftAr] = useState<string>("جاري الحساب...");
  const [timeLeftEn, setTimeLeftEn] = useState<string>("CALCULATING...");

  const bgImage = require('../../assets/images/bgimage.png');

  // طلب الإذن وإنشاء قناة مخصصة للأذان (خطوة ضرورية للأندرويد)
  useEffect(() => {
    const setupNotifications = async () => {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        alert('يرجى تفعيل الإشعارات لتنبيهك بوقت الصلاة');
      }

      // إعداد قناة الصوت المخصص للأندرويد
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('adhan_channel', {
          name: 'تنبيهات الأذان',
          importance: Notifications.AndroidImportance.MAX, // أهمية قصوى لضمان ظهور الإشعار والصوت
          vibrationPattern: [0, 250, 250, 250],
          sound: 'adhan.wav', // اسم ملف الصوت الذي أضفناه
        });
      }
    };
    setupNotifications();
  }, []);

  useEffect(() => {
    const getLocation = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;
      try {
        let location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        setLatitude(location.coords.latitude);
        setLongitude(location.coords.longitude);
        const geocode = await Location.reverseGeocodeAsync(location.coords);
        if (geocode.length > 0) {
          const place = geocode[0];
          setLocationCity(place.city || place.region || "Unknown");
          setLocationCountry(place.country || "");
        }
      } catch (e) { setLocationCity("Unknown"); }
    };
    getLocation();
  }, []);

  useEffect(() => {
    if (latitude && longitude) {
      const coords = new Coordinates(latitude, longitude);
      const params = CalculationMethod.MuslimWorldLeague();
      
      params.fajrAngle = 18;
      params.ishaAngle = 17;

      params.adjustments.fajr = 3;
      params.adjustments.dhuhr = 4;
      params.adjustments.asr = 5;
      params.adjustments.maghrib = 5;
      params.adjustments.isha = -9;

      const times = new PrayerTimes(coords, new Date(), params);
      
      setRawTimes(times);
      setPrayerTimes({
        fajr: dayjs(times.fajr).format("HH:mm"),
        dhuhr: dayjs(times.dhuhr).format("HH:mm"),
        asr: dayjs(times.asr).format("HH:mm"),
        maghrib: dayjs(times.maghrib).format("HH:mm"),
        isha: dayjs(times.isha).format("HH:mm"),
      });
    }
  }, [latitude, longitude]);

  useEffect(() => {
    if (rawTimes) {
      schedulePrayerNotifications();
    }
  }, [rawTimes]);

  const schedulePrayerNotifications = async () => {
    await Notifications.cancelAllScheduledNotificationsAsync(); 

    const prayers = [
      { id: 'fajr', time: rawTimes!.fajr, name: t('fajr') },
      { id: 'dhuhr', time: rawTimes!.dhuhr, name: t('dhuhr') },
      { id: 'asr', time: rawTimes!.asr, name: t('asr') },
      { id: 'maghrib', time: rawTimes!.maghrib, name: t('maghrib') },
      { id: 'isha', time: rawTimes!.isha, name: t('isha') },
    ];

    for (const prayer of prayers) {
      const prayerTime = dayjs(prayer.time);
      
      if (prayerTime.isAfter(dayjs())) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: `حان الآن موعد صلاة ${prayer.name}`,
            body: `الله أكبر، حان وقت صلاة ${prayer.name} في ${locationCity}`,
            sound: 'adhan.wav', // تعيين الصوت هنا للآيفون
            data: { prayerId: prayer.id },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: prayer.time,
            channelId: 'adhan_channel', // تعيين القناة هنا للأندرويد
          },
        });
      }
    }
  };

  useEffect(() => {
    if (!rawTimes) return;
    const interval = setInterval(() => {
      const now = dayjs();
      const prayers = [
        { id: 'fajr', time: dayjs(rawTimes.fajr), enName: 'FAJR' },
        { id: 'dhuhr', time: dayjs(rawTimes.dhuhr), enName: 'DHUHR' },
        { id: 'asr', time: dayjs(rawTimes.asr), enName: 'ASR' },
        { id: 'maghrib', time: dayjs(rawTimes.maghrib), enName: 'MAGHRIB' },
        { id: 'isha', time: dayjs(rawTimes.isha), enName: 'ISHA' },
      ];
      let next = prayers.find(p => p.time.isAfter(now));
      if (!next) next = { id: 'fajr', time: dayjs(rawTimes.fajr).add(1, 'day'), enName: 'FAJR' };
      
      const diff = next.time.diff(now, 'minute');
      const h = Math.floor(diff / 60);
      const m = diff % 60;
      
      setTimeLeftAr(`بقي على أذان ${t(next.id)}: ${h > 0 ? h + ' س ' : ''}${m} د`);
      setTimeLeftEn(`TIME TO ADHAN ${next.enName}: ${h > 0 ? '0' + h : '00'} H ${m > 9 ? m : '0' + m} M`);
    }, 1000); 
    return () => clearInterval(interval);
  }, [rawTimes, t]);

  const prayersList = [
    { id: 'fajr', icon: 'sunrise' as const },
    { id: 'dhuhr', icon: 'sun' as const },
    { id: 'asr', icon: 'clock' as const },
    { id: 'maghrib', icon: 'sunset' as const },
    { id: 'isha', icon: 'moon' as const },
  ];

  return (
    <ImageBackground source={bgImage} style={styles.bgImage} resizeMode="cover">
      <View style={styles.overlay}>
        <SafeAreaView style={styles.safeArea}>
          <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
          
          <View style={styles.topHeader}>
            <Text style={styles.appName}>الرفيق Al-Rafeeq</Text>
            <MaterialCommunityIcons name="mosque" size={26} color="#ffffff" style={{marginLeft: 10}} />
          </View>

          <View style={styles.dateLocationRow}>
            <View>
              <Text style={styles.todayText}>Today</Text>
              <Text style={styles.dateText}>{dayjs().format('dddd, MMM DD, YYYY')}</Text>
            </View>
            <View style={{alignItems: 'flex-end'}}>
              <View style={styles.locBox}>
                <Text style={styles.locationCityText}>{locationCity}, {locationCountry}</Text>
                <Ionicons name="location-outline" size={18} color="#e2e8f0" style={{marginLeft: 5}} />
              </View>
              <Text style={styles.locationSubText}>تحديد الموقع</Text>
            </View>
          </View>

          <View style={styles.mainContent}>
            {!prayerTimes ? (
              <ActivityIndicator size="large" color="#14b8a6" />
            ) : (
              <View style={styles.glassCard}>
                
                <View style={styles.prayersContainer}>
                  {prayersList.map((prayer) => (
                    <View key={prayer.id} style={styles.prayerRow}>
                      <Text style={styles.prayerTime}>{prayerTimes[prayer.id]}</Text>
                      <View style={styles.prayerInfo}>
                        <Text style={styles.prayerName}>{t(prayer.id)}</Text>
                        <Feather name={prayer.icon} size={20} color="#e2e8f0" style={{marginLeft: 15}} />
                      </View>
                    </View>
                  ))}
                </View>

                <View style={styles.timerBox}>
                  <Text style={styles.timerArabic}>{timeLeftAr}</Text>
                  <Text style={styles.timerEnglish}>{timeLeftEn}</Text>
                </View>
                
              </View>
            )}
          </View>
        </SafeAreaView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bgImage: { flex: 1, width: '100%', height: '100%' },
  overlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.4)' },
  safeArea: { 
    flex: 1, 
    paddingTop: 60,       
    paddingBottom: 20,    
    paddingHorizontal: 20 
  },
  topHeader: { 
    flexDirection: 'row', 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 30,
    marginTop: 10 
  },
  appName: { fontSize: 28, fontFamily: 'Amiri_700Bold', color: '#ffffff', textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: {width: 1, height: 1}, textShadowRadius: 5 },
  dateLocationRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, paddingHorizontal: 10 },
  todayText: { fontSize: 16, color: '#f8fafc', fontWeight: 'bold' },
  dateText: { fontSize: 14, color: '#cbd5e1', marginTop: 4 },
  locBox: { flexDirection: 'row', alignItems: 'center' },
  locationCityText: { fontSize: 16, color: '#f8fafc', fontWeight: '500' },
  locationSubText: { fontSize: 12, color: '#cbd5e1', marginTop: 4, fontFamily: 'Amiri_400Regular' },
  mainContent: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  glassCard: { 
    width: '90%', 
    backgroundColor: 'rgba(30, 41, 59, 0.65)', 
    borderRadius: 30, 
    padding: 25, 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.1)', 
  },
  prayersContainer: { width: '100%', marginBottom: 30 },
  prayerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14 },
  prayerTime: { fontSize: 18, color: '#cbd5e1', fontWeight: '500', letterSpacing: 1 },
  prayerInfo: { flexDirection: 'row', alignItems: 'center' },
  prayerName: { fontSize: 18, color: '#f8fafc', fontWeight: '600' },
  timerBox: { alignItems: 'center', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)', paddingTop: 20 },
  timerArabic: { fontSize: 20, color: '#34d399', fontFamily: 'Amiri_700Bold', marginBottom: 5 },
  timerEnglish: { fontSize: 14, color: '#cbd5e1', letterSpacing: 1, fontWeight: '500' },
});