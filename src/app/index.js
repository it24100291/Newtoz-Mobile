import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Link, router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandMark } from '../components/BrandMark';
import { RoleCard } from '../components/RoleCard';
import { colors, roleConfig } from '../theme/colors';

export default function WelcomeScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <BrandMark />
          <View style={styles.headerActions}>
            {__DEV__ && <Link href="/components-preview" style={styles.previewLink}>UI kit</Link>}
            <View style={styles.sparkle}><MaterialCommunityIcons name="white-balance-sunny" size={18} color="#E9A92F" /></View>
          </View>
        </View>
        <View style={styles.hero}>
          <View style={styles.heroGlow} />
          <Image source={require('../../assets/images/tozy-mascot.avif')} style={styles.mascot} contentFit="contain" accessibilityLabel="Tozy, your learning guide" />
          <View style={styles.eyebrow}><MaterialCommunityIcons name="star-four-points" size={14} color="#EBA83D" /><Text style={styles.eyebrowText}>A brighter way to learn</Text></View>
          <Text style={styles.heading}>Welcome to{'\n'}Newtoz!</Text>
          <Text style={styles.tagline}>Shape your future</Text>
          <Text style={styles.description}>Your friendly learning journey, guided by Tozy.</Text>
        </View>
        <View style={styles.sectionHeader}>
          <View><Text style={styles.sectionTitle}>Choose your portal</Text><Text style={styles.sectionHint}>Let’s get you to the right place.</Text></View>
          <MaterialCommunityIcons name="arrow-down" size={21} color={colors.muted} />
        </View>
        <View style={styles.cards}>
          {Object.entries(roleConfig).map(([key, role]) => (
            <RoleCard key={key} role={role} onPress={() => router.push(`/portal/${key}`)} />
          ))}
        </View>
        <View style={styles.footer}><MaterialCommunityIcons name="heart" size={14} color="#60BCA9" /><Text style={styles.footerText}>Made for every step of your learning journey</Text></View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  page: { paddingHorizontal: 22, paddingBottom: 30 },
  header: { height: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  previewLink: { color: colors.navy, backgroundColor: '#FFFFFF', borderColor: colors.line, borderWidth: 1, borderRadius: 12, overflow: 'hidden', paddingHorizontal: 12, paddingVertical: 10, fontSize: 12, fontWeight: '800' },
  sparkle: { width: 42, height: 42, borderRadius: 15, backgroundColor: colors.paper, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line },
  hero: { alignItems: 'center', paddingTop: 13, paddingBottom: 25, position: 'relative' },
  heroGlow: { position: 'absolute', top: 24, width: 190, height: 190, borderRadius: 100, backgroundColor: '#D9F5F0' },
  mascot: { width: 175, height: 175, marginBottom: 7 },
  eyebrow: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: colors.paper, borderRadius: 20, borderColor: '#DCEBF3', borderWidth: 1, paddingHorizontal: 13, paddingVertical: 7 },
  eyebrowText: { color: colors.navy, fontSize: 12, fontWeight: '700', letterSpacing: 0.2 },
  heading: { marginTop: 14, textAlign: 'center', color: colors.navy, fontWeight: '900', fontSize: 36, lineHeight: 41, letterSpacing: -1.2 },
  tagline: { marginTop: 5, color: colors.navy, textTransform: 'uppercase', fontSize: 13, fontWeight: '800', letterSpacing: 1.7 },
  description: { marginTop: 8, color: colors.muted, fontSize: 13, textAlign: 'center' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 13 },
  sectionTitle: { color: colors.ink, fontSize: 20, fontWeight: '800', letterSpacing: -0.4 },
  sectionHint: { marginTop: 4, color: colors.muted, fontSize: 12 },
  cards: { gap: 12 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, marginTop: 23 },
  footerText: { color: colors.muted, fontSize: 11, fontWeight: '600' },
});
