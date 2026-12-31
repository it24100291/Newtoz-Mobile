import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useEffect } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAuth } from '../auth/AuthProvider';
import { sampleDashboardData } from './sampleDashboardData';

const palette = {
  teal: '#2CCFB2',
  darkTeal: '#003D42',
  ink: '#18383A',
  muted: '#526C6D',
  cream: '#FFF9EF',
  white: '#FCFDFB',
  paleTeal: '#C5F0ED',
  yellow: '#FFD46D',
  coral: '#FF7D68',
  line: '#B8D9D5',
};

const unavailableMessages = {
  notifications: 'Notifications are not available in the mobile app yet.',
  class: 'A live class link is not available yet.',
  learning: 'Learning content is not connected in the mobile app yet.',
  tasks: 'The Tasks section is not available in the mobile app yet.',
  messages: 'Messages are not available in the mobile app yet.',
  profile: 'The student profile section is not available in the mobile app yet.',
};

function showUnavailable(title, message) {
  Alert.alert(title, message);
}

function StudentDashboardContent() {
  const { isReady, isAuthenticated, portal, user } = useAuth();

  useEffect(() => {
    if (isReady && (!isAuthenticated || portal !== 'student')) {
      router.replace('/portal/student');
    }
  }, [isAuthenticated, isReady, portal]);

  if (!isReady || !isAuthenticated || portal !== 'student') {
    return (
      <SafeAreaView style={styles.loadingScreen} edges={['top', 'bottom']}>
        <ActivityIndicator size="small" color={palette.darkTeal} />
      </SafeAreaView>
    );
  }

  const studentName = user?.firstName?.trim() || 'Nethmi';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.screen}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          bounces
        >
          <View style={styles.hero}>
            <View style={styles.greetingRow}>
              <View style={styles.greetingCopy}>
                <Text style={styles.greeting}>Good evening, {studentName}</Text>
                <Text style={styles.sampleTag}>SAMPLE DASHBOARD DATA</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Notifications"
                onPress={() => showUnavailable('Notifications', unavailableMessages.notifications)}
                style={styles.notificationButton}
              >
                <MaterialCommunityIcons name="bell-outline" size={29} color={palette.darkTeal} />
                <View style={styles.notificationDot} />
              </Pressable>
            </View>

            <Text style={styles.classHeading}>{sampleDashboardData.class.startMessage}</Text>

            <View style={styles.classDetails}>
              <Text style={styles.classTopic}>{sampleDashboardData.class.topic}</Text>
              <Text style={styles.classMeta}>with {sampleDashboardData.class.tutor}</Text>
              <Text style={styles.classMeta}>{sampleDashboardData.class.time}</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => showUnavailable('Class unavailable', unavailableMessages.class)}
                style={({ pressed }) => [styles.joinButton, pressed && styles.pressed]}
              >
                <Text style={styles.joinText}>Join class</Text>
              </Pressable>
            </View>

            <View pointerEvents="none" style={styles.illustrationCircle} />
            <Image
              source={require('../../../assets/images/tozy-mascot.avif')}
              style={styles.tozy}
              contentFit="contain"
              accessibilityLabel="Tozy the NEWTOZ elephant mascot"
            />
            <View pointerEvents="none" style={[styles.cloud, styles.cloudLeft]} />
            <View pointerEvents="none" style={[styles.cloud, styles.cloudCenter]} />
            <View pointerEvents="none" style={[styles.cloud, styles.cloudRight]} />
          </View>

          <View style={styles.dashboardContent}>
            <View style={styles.homeworkRow}>
              <View style={styles.homeworkCopy}>
                <Text style={styles.homeworkTitle}>{sampleDashboardData.homework.title}</Text>
                <Text style={styles.homeworkSubtitle}>{sampleDashboardData.homework.subtitle}</Text>
              </View>
              <View style={styles.deadlineBadge}>
                <Text style={styles.deadlineText}>{sampleDashboardData.homework.deadline}</Text>
              </View>
            </View>

            <View style={styles.learningRow}>
              <View style={styles.learningCopy}>
                <Text style={styles.learningTitle}>{sampleDashboardData.learning.title}</Text>
                <Text style={styles.learningSubtitle}>{sampleDashboardData.learning.subtitle}</Text>
                <View
                  accessibilityRole="progressbar"
                  accessibilityLabel="Learning progress"
                  accessibilityValue={{ min: 0, max: 100, now: Math.round(sampleDashboardData.learning.progress * 100) }}
                  style={styles.progressTrack}
                >
                  <View style={[styles.progressFill, { width: `${sampleDashboardData.learning.progress * 100}%` }]} />
                </View>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Continue learning"
                onPress={() => showUnavailable('Learning unavailable', unavailableMessages.learning)}
                style={({ pressed }) => [styles.playButton, pressed && styles.pressed]}
              >
                <MaterialCommunityIcons name="play" size={32} color={palette.darkTeal} />
              </Pressable>
            </View>

            <View style={styles.announcement}>
              <View style={styles.announcementDot} />
              <Text style={styles.announcementTitle}>{sampleDashboardData.announcement.title}</Text>
              <Text style={styles.announcementSubtitle}>{sampleDashboardData.announcement.subtitle}</Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Competitions. Open competition registration."
              onPress={() => router.push('/competitions')}
              style={({ pressed }) => [styles.competitionsCard, pressed && styles.pressed]}
            >
              <View style={styles.competitionsIcon}>
                <MaterialCommunityIcons name="trophy-outline" size={25} color={palette.darkTeal} />
              </View>
              <View style={styles.competitionsCopy}>
                <Text style={styles.competitionsTitle}>Competitions</Text>
                <Text style={styles.competitionsSubtitle}>Explore individual and team registration</Text>
              </View>
              <MaterialCommunityIcons name="arrow-right" size={21} color={palette.darkTeal} />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Past Papers. Open past papers and marking schemes."
              onPress={() => router.push('/student/past-papers')}
              style={({ pressed }) => [styles.competitionsCard, pressed && styles.pressed]}
            >
              <View style={styles.competitionsIcon}>
                <MaterialCommunityIcons name="file-document-multiple-outline" size={25} color={palette.darkTeal} />
              </View>
              <View style={styles.competitionsCopy}>
                <Text style={styles.competitionsTitle}>Past Papers</Text>
                <Text style={styles.competitionsSubtitle}>Find and download study papers</Text>
              </View>
              <MaterialCommunityIcons name="arrow-right" size={21} color={palette.darkTeal} />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Marking Schemes. Open marking schemes."
              onPress={() => router.push('/student/marking-schemes')}
              style={({ pressed }) => [styles.competitionsCard, pressed && styles.pressed]}
            >
              <View style={styles.competitionsIcon}>
                <MaterialCommunityIcons name="clipboard-text-search-outline" size={25} color={palette.darkTeal} />
              </View>
              <View style={styles.competitionsCopy}>
                <Text style={styles.competitionsTitle}>Marking Schemes</Text>
                <Text style={styles.competitionsSubtitle}>Review answer guide PDFs</Text>
              </View>
              <MaterialCommunityIcons name="arrow-right" size={21} color={palette.darkTeal} />
            </Pressable>
          </View>
        </ScrollView>

        <SafeAreaView style={styles.navigationSafe} edges={['bottom']}>
          <View style={styles.bottomNavigation}>
            <NavigationItem label="Today" icon="home-outline" selected onPress={() => {}} />
            <NavigationItem label="Learn" icon="book-open-variant" onPress={() => router.push('/student/courses')} />
            <NavigationItem label="Tasks" icon="checkbox-marked-outline" onPress={() => showUnavailable('Tasks', unavailableMessages.tasks)} />
            <NavigationItem label="Messages" icon="message-text-outline" onPress={() => showUnavailable('Messages', unavailableMessages.messages)} />
            <NavigationItem label="Me" icon="account-outline" onPress={() => showUnavailable('Profile', unavailableMessages.profile)} />
          </View>
        </SafeAreaView>
      </View>
    </SafeAreaView>
  );
}

function NavigationItem({ label, icon, selected = false, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={styles.navigationItem}
    >
      <View style={[styles.navigationIconWrap, selected && styles.navigationIconSelected]}>
        <MaterialCommunityIcons name={icon} size={29} color={selected ? palette.darkTeal : palette.muted} />
      </View>
      <Text style={[styles.navigationLabel, selected && styles.navigationLabelSelected]}>{label}</Text>
    </Pressable>
  );
}

export default function StudentDashboardScreen() {
  return <StudentDashboardContent />;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.white },
  screen: { flex: 1, backgroundColor: palette.white },
  flex: { flex: 1 },
  loadingScreen: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.white },
  scrollContent: { flexGrow: 1, paddingBottom: 12 },
  hero: {
    minHeight: 412,
    paddingHorizontal: 24,
    paddingTop: 9,
    paddingBottom: 50,
    overflow: 'hidden',
    backgroundColor: palette.teal,
  },
  greetingRow: { minHeight: 43, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', zIndex: 2 },
  greetingCopy: { flex: 1, paddingRight: 10 },
  greeting: { color: palette.darkTeal, fontSize: 18, lineHeight: 24, fontWeight: '700' },
  sampleTag: { color: palette.darkTeal, opacity: 0.72, fontSize: 8, lineHeight: 12, letterSpacing: 0.9, fontWeight: '800', marginTop: 1 },
  notificationButton: { width: 44, height: 40, alignItems: 'center', justifyContent: 'center', marginTop: -1 },
  notificationDot: { position: 'absolute', width: 12, height: 12, borderRadius: 6, right: 3, top: 0, backgroundColor: palette.coral },
  classHeading: { maxWidth: 330, marginTop: 22, color: palette.darkTeal, fontSize: 45, lineHeight: 49, letterSpacing: -1.4, fontWeight: '900' },
  classDetails: { width: '63%', marginTop: 18, zIndex: 2 },
  classTopic: { color: palette.darkTeal, fontSize: 18, lineHeight: 24, fontWeight: '500' },
  classMeta: { color: palette.darkTeal, fontSize: 16, lineHeight: 22, fontWeight: '400' },
  joinButton: { minWidth: 126, height: 54, alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start', marginTop: 18, paddingHorizontal: 25, borderRadius: 32, backgroundColor: palette.darkTeal },
  joinText: { color: palette.cream, fontSize: 19, fontWeight: '800' },
  illustrationCircle: { position: 'absolute', width: 232, height: 232, right: -75, bottom: 12, borderRadius: 116, backgroundColor: palette.cream },
  tozy: { position: 'absolute', width: 204, height: 238, right: -9, bottom: 12, zIndex: 1 },
  cloud: { position: 'absolute', backgroundColor: palette.white },
  cloudLeft: { width: 164, height: 60, left: -55, bottom: -31, borderRadius: 50 },
  cloudCenter: { width: 220, height: 74, left: '28%', bottom: -43, borderRadius: 100 },
  cloudRight: { width: 164, height: 64, right: -48, bottom: -35, borderRadius: 60 },
  dashboardContent: { paddingHorizontal: 24, paddingBottom: 8, backgroundColor: palette.white },
  homeworkRow: { minHeight: 77, flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: 2, borderBottomWidth: 2, borderColor: palette.line, paddingVertical: 12 },
  homeworkCopy: { flex: 1, minWidth: 0 },
  homeworkTitle: { color: palette.ink, fontSize: 18, lineHeight: 23, fontWeight: '800' },
  homeworkSubtitle: { color: palette.muted, fontSize: 14, lineHeight: 19, marginTop: 1 },
  deadlineBadge: { minHeight: 43, maxWidth: '42%', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 11, paddingVertical: 7, borderRadius: 18, backgroundColor: palette.coral },
  deadlineText: { color: palette.darkTeal, fontSize: 14, lineHeight: 18, textAlign: 'center', fontWeight: '800' },
  learningRow: { minHeight: 112, flexDirection: 'row', alignItems: 'center', gap: 15, paddingTop: 14, paddingBottom: 16 },
  learningCopy: { flex: 1, minWidth: 0 },
  learningTitle: { color: palette.ink, fontSize: 20, lineHeight: 26, fontWeight: '800' },
  learningSubtitle: { color: palette.muted, fontSize: 15, lineHeight: 20, marginTop: 1 },
  progressTrack: { width: '100%', height: 11, overflow: 'hidden', marginTop: 12, borderRadius: 6, backgroundColor: palette.paleTeal },
  progressFill: { height: '100%', borderRadius: 6, backgroundColor: palette.teal },
  playButton: { width: 64, height: 64, alignItems: 'center', justifyContent: 'center', borderRadius: 32, backgroundColor: palette.yellow },
  announcement: { minHeight: 94, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 13, borderRadius: 13, backgroundColor: palette.yellow },
  announcementDot: { position: 'absolute', top: 8, width: 15, height: 15, borderRadius: 8, backgroundColor: palette.darkTeal },
  announcementTitle: { color: palette.darkTeal, fontSize: 18, lineHeight: 23, fontWeight: '900', textAlign: 'center' },
  announcementSubtitle: { color: palette.darkTeal, fontSize: 15, lineHeight: 20, marginTop: 2, textAlign: 'center' },
  competitionsCard: { minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1.5, borderColor: palette.line, borderRadius: 14, backgroundColor: '#F4FBFA' },
  competitionsIcon: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 15, backgroundColor: palette.yellow },
  competitionsCopy: { flex: 1, minWidth: 0, gap: 3 },
  competitionsTitle: { color: palette.darkTeal, fontSize: 17, lineHeight: 21, fontWeight: '800' },
  competitionsSubtitle: { color: palette.muted, fontSize: 12, lineHeight: 17 },
  navigationSafe: { backgroundColor: palette.white },
  bottomNavigation: { minHeight: 73, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: 5, borderTopWidth: 2, borderColor: palette.line, backgroundColor: palette.white },
  navigationItem: { flex: 1, minWidth: 0, minHeight: 66, alignItems: 'center', justifyContent: 'center', paddingTop: 5 },
  navigationIconWrap: { width: 58, height: 39, alignItems: 'center', justifyContent: 'center', borderRadius: 24 },
  navigationIconSelected: { backgroundColor: palette.yellow },
  navigationLabel: { color: palette.muted, fontSize: 14, lineHeight: 20, fontWeight: '600', textAlign: 'center' },
  navigationLabelSelected: { color: palette.darkTeal, fontWeight: '800' },
  pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
});
