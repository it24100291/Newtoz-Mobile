import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton, AppCard } from '../../components/ui';
import { BrandMark } from '../../components/BrandMark';
import { ThemeProvider, useAppTheme } from '../../theme/ThemeProvider';

function CompetitionHomeContent() {
  const { theme } = useAppTheme();
  const { colors, typography } = theme;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <BrandMark />
          <View style={styles.intro}>
            <Text style={[styles.title, { color: colors.text, fontSize: typography.display }]}>Competition registration</Text>
            <Text style={[styles.description, { color: colors.textMuted, fontSize: typography.body }]}>
              Choose how you would like to prepare your registration preview.
            </Text>
          </View>

          <AppCard title="Individual Registration" description="Enter participant and competition details.">
            <View style={styles.cardIcon}><MaterialCommunityIcons name="account-outline" size={27} color={colors.primary} /></View>
            <AppButton title="Register as an individual" onPress={() => router.push('/competitions/individual')} fullWidth />
          </AppCard>

          <AppCard title="Team Registration" description="Enter team leader details and add team members.">
            <View style={styles.cardIcon}><MaterialCommunityIcons name="account-group-outline" size={27} color={colors.primary} /></View>
            <AppButton title="Register a team" onPress={() => router.push('/competitions/team')} fullWidth />
          </AppCard>

          <AppCard variant="information" title="Preview only" description="Competition registration is not connected to a backend yet. These forms will not submit or save registrations." />
          <AppButton title="Back to welcome" variant="outline" onPress={() => router.replace('/')} fullWidth />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function CompetitionHomeScreen() {
  return <ThemeProvider initialMode="light"><CompetitionHomeContent /></ThemeProvider>;
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  page: { flexGrow: 1, padding: 22, paddingBottom: 32 },
  content: { width: '100%', maxWidth: 520, alignSelf: 'center', gap: 16 },
  intro: { gap: 7, marginTop: 12, marginBottom: 4 },
  title: { fontWeight: '800', letterSpacing: -0.5 },
  description: { lineHeight: 21 },
  cardIcon: { width: 46, height: 46, borderRadius: 15, backgroundColor: '#E6EFF8', alignItems: 'center', justifyContent: 'center', marginVertical: 3 },
});
