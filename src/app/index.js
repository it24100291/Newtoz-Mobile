import { Image } from 'expo-image';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const palette = {
  teal: '#2CCFB2',
  darkTeal: '#00585D',
  cream: '#FFF9EF',
  yellow: '#FFD46D',
  paleTeal: '#91E4DA',
};

export default function WelcomeScreen() {
  const [language, setLanguage] = useState('English');

  function chooseLanguage(value) {
    if (value !== 'English') {
      Alert.alert('Language unavailable', 'Sinhala and Tamil translations are not available yet.');
      return;
    }
    setLanguage(value);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.heroCircle} />
          <Image
            source={require('../../assets/images/tozy-mascot.avif')}
            style={styles.mascot}
            contentFit="contain"
            accessibilityLabel="Tozy, the NEWTOZ elephant mascot"
          />
          <View style={styles.heroCloudLeft} />
          <View style={styles.heroCloudRight} />
        </View>

        <View style={styles.panel}>
          <View style={styles.brand}>
            <Image source={require('../../assets/images/tozy-icon.avif')} style={styles.brandIcon} contentFit="contain" accessibilityLabel="NEWTOZ logo" />
            <Text style={styles.brandName}>Newtoz</Text>
          </View>
          <Text style={styles.heading}>Learn anytime{'\n'}and fly high.</Text>

          <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/roles', params: { intent: 'signup' } })} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
            <Text style={styles.primaryButtonText}>Get started</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/roles', params: { intent: 'signin' } })} style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
            <Text style={styles.secondaryButtonText}>I have an account</Text>
          </Pressable>

          <View style={styles.languages} accessibilityLabel="Language options">
            {[
              { key: 'English', label: 'English' },
              { key: 'Sinhala', label: '\u0DC3\u0DD2\u0D82\u0DC4\u0DBD' },
              { key: 'Tamil', label: '\u0BA4\u0BAE\u0BBF\u0BB4\u0BCD' },
            ].map((item) => (
              <Pressable
                key={item.key}
                accessibilityRole="button"
                accessibilityState={{ selected: language === item.key }}
                onPress={() => chooseLanguage(item.key)}
                style={styles.languageButton}
              >
                <Text style={[styles.languageText, language === item.key && styles.languageSelected]}>{item.label}</Text>
                {language === item.key && <View style={styles.languageUnderline} />}
              </Pressable>
            ))}
          </View>

          <View style={styles.utilityLinks}>
            <Link href="/tozy" style={styles.utilityLink}>Meet Tozy</Link>
            <Text style={styles.utilitySeparator}>·</Text>
            <Link href="/competitions" style={styles.utilityLink}>Competition registration</Link>
            {__DEV__ && <><Text style={styles.utilitySeparator}>·</Text><Link href="/components-preview" style={styles.utilityLink}>UI kit</Link></>}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.darkTeal },
  page: { flexGrow: 1, backgroundColor: palette.darkTeal },
  hero: { minHeight: 310, flexGrow: 0.95, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: palette.teal },
  heroCircle: { position: 'absolute', width: 305, height: 305, borderRadius: 153, backgroundColor: palette.cream },
  mascot: { width: 300, height: 315, zIndex: 1 },
  heroCloudLeft: { position: 'absolute', left: -60, bottom: 22, width: 190, height: 68, borderRadius: 50, backgroundColor: '#FFFFFF' },
  heroCloudRight: { position: 'absolute', right: -72, bottom: 38, width: 190, height: 68, borderRadius: 50, backgroundColor: '#FFFFFF' },
  panel: { minHeight: 454, flexGrow: 1.1, paddingHorizontal: 25, paddingTop: 24, paddingBottom: 14, backgroundColor: palette.darkTeal },
  brand: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandIcon: { width: 43, height: 43 },
  brandName: { color: palette.cream, fontSize: 26, fontWeight: '900', letterSpacing: -0.6 },
  heading: { color: palette.cream, fontSize: 42, lineHeight: 47, fontWeight: '900', letterSpacing: -1.1, marginTop: 14, marginBottom: 20 },
  primaryButton: { minHeight: 60, alignItems: 'center', justifyContent: 'center', borderRadius: 32, backgroundColor: palette.yellow },
  primaryButtonText: { color: palette.darkTeal, fontSize: 20, fontWeight: '800' },
  secondaryButton: { minHeight: 60, alignItems: 'center', justifyContent: 'center', borderRadius: 32, borderWidth: 2, borderColor: palette.cream, marginTop: 10 },
  secondaryButtonText: { color: palette.cream, fontSize: 19, fontWeight: '700' },
  languages: { minHeight: 55, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 22, marginTop: 13 },
  languageButton: { minHeight: 43, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2 },
  languageText: { color: palette.paleTeal, fontSize: 17, lineHeight: 24, fontWeight: '700' },
  languageSelected: { color: palette.yellow },
  languageUnderline: { width: '100%', height: 3, marginTop: 2, backgroundColor: palette.yellow },
  utilityLinks: { minHeight: 28, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 4 },
  utilityLink: { color: '#C5F0ED', fontSize: 11, fontWeight: '600' },
  utilitySeparator: { color: '#91E4DA', fontSize: 11 },
  pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
});
