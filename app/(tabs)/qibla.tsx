import React, { useState, useEffect, useContext } from 'react';
import { Text, View, StyleSheet, SafeAreaView, StatusBar, ImageBackground, ActivityIndicator } from 'react-native';
import * as Location from 'expo-location';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '../context/ThemeContext'; // تأكد من المسار
import { useTranslation } from 'react-i18next';

// إحداثيات الكعبة المشرفة الدقيقة
const KAABA_LAT = 21.422487;
const KAABA_LNG = 39.826206;

export default function Qibla() {
  const { isDarkMode } = useContext(ThemeContext);
  const { t } = useTranslation();

  const [heading, setHeading] = useState<number>(0);
  const [qiblaDirection, setQiblaDirection] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const bgImage = require('../../assets/images/bgimage.png'); // نفس خلفية التطبيق

  // دالة حساب زاوية القبلة رياضياً
  const calculateQibla = (lat: number, lng: number) => {
    const PI = Math.PI;
    const latK = KAABA_LAT * (PI / 180);
    const lngK = KAABA_LNG * (PI / 180);
    const latU = lat * (PI / 180);
    const lngU = lng * (PI / 180);

    const y = Math.sin(lngK - lngU);
    const x = Math.cos(latU) * Math.tan(latK) - Math.sin(latU) * Math.cos(lngK - lngU);

    let qibla = Math.atan2(y, x) * (180 / PI);
    return (qibla + 360) % 360;
  };

  useEffect(() => {
    let locationSubscription: Location.LocationSubscription;

    const setupCompass = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('نحتاج صلاحية الموقع لتحديد القبلة');
        setIsLoading(false);
        return;
      }

      // جلب الموقع الحالي لحساب القبلة
      let location = await Location.getCurrentPositionAsync({});
      const calculatedQibla = calculateQibla(location.coords.latitude, location.coords.longitude);
      setQiblaDirection(calculatedQibla);
      setIsLoading(false);

      // تشغيل البوصلة (قراءة اتجاه الهاتف)
      locationSubscription = await Location.watchHeadingAsync((headingObj) => {
        // نستخدم trueHeading إذا توفر، وإلا نستخدم magHeading
        setHeading(headingObj.trueHeading >= 0 ? headingObj.trueHeading : headingObj.magHeading);
      });
    };

    setupCompass();

    return () => {
      if (locationSubscription) {
        locationSubscription.remove();
      }
    };
  }, []);

  // حساب درجة دوران إبرة البوصلة
  const compassRotation = qiblaDirection - heading;
  
  // التحقق مما إذا كان الهاتف متجهاً للقبلة بدقة (هامش خطأ 5 درجات)
  const isFacingQibla = Math.abs(compassRotation) < 5 || Math.abs(compassRotation) > 355;

  return (
    <ImageBackground source={bgImage} style={styles.bgImage} resizeMode="cover">
      <View style={styles.overlay}>
        <SafeAreaView style={styles.safeArea}>
          <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
          
          <View style={styles.topHeader}>
            <Text style={styles.appName}>اتجاه القبلة</Text>
            <MaterialCommunityIcons name="compass-outline" size={30} color="#ffffff" style={{marginLeft: 10}} />
          </View>

          <View style={styles.mainContent}>
            {isLoading ? (
              <ActivityIndicator size="large" color="#14b8a6" />
            ) : errorMsg ? (
              <Text style={styles.errorText}>{errorMsg}</Text>
            ) : (
              <View style={[styles.glassCard, isFacingQibla && styles.glassCardActive]}>
                
                <Text style={styles.statusText}>
                  {isFacingQibla ? 'أنت متجه نحو القبلة' : 'حرّك الهاتف ليتطابق السهم'}
                </Text>

                <View style={styles.compassContainer}>
                  {/* دائرة البوصلة الخارجية (لا تتحرك) */}
                  <View style={styles.compassCircle}>
                    <Text style={styles.directionN}>N</Text>
                    
                    {/* السهم الذي يشير للقبلة (يتحرك مع الهاتف) */}
                    <View style={{ transform: [{ rotate: `${compassRotation}deg` }] }}>
                      <Ionicons 
                        name="navigate" 
                        size={120} 
                        color={isFacingQibla ? "#34d399" : "#ffffff"} 
                        style={styles.needle} 
                      />
                    </View>
                  </View>
                </View>

                {/* عرض زاوية القبلة رقمياً كمعلومة إضافية */}
                <View style={styles.infoBox}>
                  <Text style={styles.infoText}>زاوية القبلة: {Math.round(qiblaDirection)}°</Text>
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
  safeArea: { flex: 1, paddingTop: 60, paddingBottom: 20, paddingHorizontal: 20 },
  topHeader: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 40, marginTop: 10 },
  appName: { fontSize: 28, fontFamily: 'Amiri_700Bold', color: '#ffffff', textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: {width: 1, height: 1}, textShadowRadius: 5 },
  mainContent: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  glassCard: { 
    width: '90%', 
    backgroundColor: 'rgba(30, 41, 59, 0.65)', 
    borderRadius: 30, 
    padding: 30, 
    alignItems: 'center',
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.1)', 
  },
  glassCardActive: {
    borderColor: 'rgba(52, 211, 153, 0.5)', // يتوهج بالأخضر عند إصابة القبلة
    backgroundColor: 'rgba(30, 41, 59, 0.8)',
  },
  statusText: { fontSize: 18, color: '#f8fafc', fontWeight: 'bold', marginBottom: 40, textAlign: 'center' },
  compassContainer: { justifyContent: 'center', alignItems: 'center', height: 250, width: 250 },
  compassCircle: {
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  directionN: { position: 'absolute', top: -30, color: '#cbd5e1', fontSize: 20, fontWeight: 'bold' },
  needle: {
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5,
  },
  infoBox: { marginTop: 40, padding: 10, backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 15 },
  infoText: { color: '#cbd5e1', fontSize: 16, fontWeight: '500' },
  errorText: { color: '#ef4444', fontSize: 16, textAlign: 'center' }
});