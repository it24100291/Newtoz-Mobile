import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const roleOptions = [
  {
    key: 'student',
    title: 'Student',
    description: 'Classes, homework\nand quizzes',
    color: '#2CCFB2',
    textColor: '#003D42',
    image: require('../../assets/images/student-portal.avif'),
  },
  {
    key: 'parent',
    title: 'Parent',
    description: 'Follow your child\nand pay fees',
    color: '#FF7D68',
    textColor: '#003D42',
    image: require('../../assets/images/parent-portal.avif'),
  },
  {
    key: 'tutor',
    title: 'Tutor',
    description: 'Teach, set work\nand mark it',
    color: '#00585D',
    textColor: '#FFF9EF',
    image: require('../../assets/images/tutor-portal.avif'),
  },
];

export default function RoleSelectionScreen() {
  const { intent } = useLocalSearchParams();
  const isSignIn = intent === 'signin';
  const roleIntent = isSignIn ? 'signin' : 'signup';

  function selectRole(role) {
    router.push({
      pathname: '/portal/[role]',
      params: { role: role.key, intent: roleIntent },
    });
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
        <View style={styles.headingRow}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back to welcome" onPress={() => router.back()} style={styles.backButton}>
            <MaterialCommunityIcons name="chevron-left" size={29} color="#00585D" />
          </Pressable>
          <Text style={styles.heading}>Who is using{ '\n' }Newtoz?</Text>
        </View>
        <Text style={styles.hint}>{isSignIn ? 'Choose your portal to sign in.' : 'Choose your portal to create an account.'}</Text>

        <View style={styles.cards}>
          {roleOptions.map((role) => (
            <Pressable
              key={role.key}
              accessibilityRole="button"
              accessibilityLabel={`${role.title}. ${role.description.replace('\n', ' ')}`}
              onPress={() => selectRole(role)}
              style={({ pressed }) => [styles.card, { backgroundColor: role.color }, pressed && styles.pressed]}
            >
              <View style={styles.cardText}>
                <Text style={[styles.cardTitle, { color: role.textColor }]}>{role.title}</Text>
                <Text style={[styles.cardDescription, { color: role.textColor }]}>{role.description}</Text>
              </View>
              <Image source={role.image} style={styles.mascot} contentFit="contain" accessibilityLabel={`${role.title} portal mascot`} />
              <MaterialCommunityIcons name="arrow-right" size={22} color={role.textColor} style={styles.arrow} />
            </Pressable>
          ))}
        </View>
        {!isSignIn && (
          <Pressable accessibilityRole="button" onPress={() => router.push('/student/onboarding')} style={styles.onboardingLink}>
            <Text style={styles.onboardingHint}>New Student? </Text>
            <Text style={styles.onboardingAction}>Choose your grade and medium</Text>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FCFDFB' },
  page: { flexGrow: 1, paddingBottom: 24, backgroundColor: '#FCFDFB' },
  headingRow: { minHeight: 122, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 22, paddingTop: 10 },
  backButton: { width: 42, height: 48, alignItems: 'flex-start', justifyContent: 'center' },
  heading: { flex: 1, color: '#00585D', fontSize: 38, lineHeight: 42, fontWeight: '900', letterSpacing: -1 },
  hint: { color: '#526C6D', fontSize: 14, marginHorizontal: 24, marginBottom: 14 },
  cards: { gap: 12 },
  onboardingLink: { minHeight: 44, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', marginTop: 3 },
  onboardingHint: { color: '#526C6D', fontSize: 13 },
  onboardingAction: { color: '#00585D', fontSize: 13, fontWeight: '800', textDecorationLine: 'underline' },
  card: { minHeight: 205, overflow: 'hidden', flexDirection: 'row', alignItems: 'center', paddingLeft: 24, paddingRight: 10, position: 'relative' },
  cardText: { width: '56%', zIndex: 2 },
  cardTitle: { fontSize: 35, lineHeight: 41, fontWeight: '900', letterSpacing: -0.8 },
  cardDescription: { fontSize: 17, lineHeight: 23, marginTop: 8 },
  mascot: { position: 'absolute', width: '56%', height: '100%', right: 0, bottom: -8 },
  arrow: { position: 'absolute', right: 17, top: 15, zIndex: 3 },
  pressed: { opacity: 0.88 },
});
