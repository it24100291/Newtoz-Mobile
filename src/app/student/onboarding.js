import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const grades = Array.from({ length: 13 }, (_, index) => index + 1);
const languages = [
  { key: 'English', label: 'English' },
  { key: 'Sinhala', label: '\u0DC3\u0DD2\u0D82\u0DC4\u0DBD' },
  { key: 'Tamil', label: '\u0BA4\u0BAE\u0BBF\u0BB4\u0BCD' },
];

export default function StudentOnboardingScreen() {
  const [grade, setGrade] = useState(null);
  const [language, setLanguage] = useState('English');

  function continueToLogin() {
    if (!grade) {
      Alert.alert('Choose your grade', 'Select a grade from 1 to 13 to continue.');
      return;
    }
    router.push('/portal/student');
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.screen}>
        <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back to role selection" onPress={() => router.back()} style={styles.back}>
            <MaterialCommunityIcons name="chevron-left" size={29} color="#003D42" />
          </Pressable>
          <View style={styles.progressRow}>
            <View style={styles.progressTrack}><View style={styles.progressFill} /></View>
            <Text style={styles.progressLabel}>1 of 3</Text>
          </View>

          <View style={styles.intro}>
            <Text style={styles.title}>Which grade{ '\n' }are you in?</Text>
            <Image source={require('../../../assets/images/tozy-mascot.avif')} style={styles.mascot} contentFit="contain" accessibilityLabel="Tozy holding a book" />
          </View>

          <View style={styles.gradeGrid}>
            {grades.map((value) => (
              <Pressable
                key={value}
                accessibilityRole="button"
                accessibilityState={{ selected: grade === value }}
                accessibilityLabel={`Grade ${value}`}
                onPress={() => setGrade(value)}
                style={[styles.grade, grade === value && styles.gradeSelected]}
              >
                <Text style={[styles.gradeText, grade === value && styles.gradeTextSelected]}>{value}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.languageHeading}>Medium</Text>
          <View style={styles.languageRow}>
            {languages.map((item) => (
              <Pressable
                key={item.key}
                accessibilityRole="button"
                accessibilityState={{ selected: language === item.key }}
                onPress={() => setLanguage(item.key)}
                style={[styles.languageButton, language === item.key && styles.languageSelected]}
              >
                <Text style={[styles.languageText, language === item.key && styles.languageTextSelected]}>{item.label}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>

        <View style={styles.nextArea}>
          <Pressable accessibilityRole="button" onPress={continueToLogin} style={({ pressed }) => [styles.nextButton, pressed && styles.pressed]}>
            <Text style={styles.nextText}>Continue to sign in</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FCFDFB' },
  screen: { flex: 1, backgroundColor: '#FCFDFB' },
  page: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 4, paddingBottom: 20 },
  back: { width: 42, height: 39, justifyContent: 'center', marginLeft: -4 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 7 },
  progressTrack: { height: 11, flex: 1, overflow: 'hidden', borderRadius: 7, backgroundColor: '#C5F0ED' },
  progressFill: { width: '34%', height: '100%', borderRadius: 7, backgroundColor: '#2CCFB2' },
  progressLabel: { color: '#526C6D', fontSize: 14, fontWeight: '700' },
  intro: { minHeight: 176, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { flex: 1, color: '#00585D', fontSize: 38, lineHeight: 43, fontWeight: '900', letterSpacing: -0.9 },
  mascot: { width: 130, height: 155, marginRight: -9 },
  gradeGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 11, marginTop: 6 },
  grade: { width: '18.3%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 999, backgroundColor: '#C5F0ED' },
  gradeSelected: { backgroundColor: '#FFD46D' },
  gradeText: { color: '#003D42', fontSize: 24, fontWeight: '800' },
  gradeTextSelected: { color: '#003D42' },
  languageHeading: { color: '#00585D', fontSize: 26, fontWeight: '900', marginTop: 22, marginBottom: 12 },
  languageRow: { flexDirection: 'row', gap: 8 },
  languageButton: { flex: 1, minHeight: 51, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#8AAEAA', borderRadius: 28, paddingHorizontal: 4, backgroundColor: '#FCFDFB' },
  languageSelected: { borderWidth: 3, borderColor: '#003D42', backgroundColor: '#FFD46D' },
  languageText: { color: '#003D42', fontSize: 15, fontWeight: '700' },
  languageTextSelected: { fontWeight: '800' },
  nextArea: { paddingHorizontal: 24, paddingTop: 10, paddingBottom: 8, backgroundColor: '#FCFDFB' },
  nextButton: { minHeight: 62, alignItems: 'center', justifyContent: 'center', borderRadius: 36, backgroundColor: '#003D42' },
  nextText: { color: '#FFF9EF', fontSize: 19, fontWeight: '800' },
  pressed: { opacity: 0.84, transform: [{ scale: 0.99 }] },
});
