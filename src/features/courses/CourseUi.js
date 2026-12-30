import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton, AppCard } from '../../components/ui';
import { ThemeProvider, useAppTheme } from '../../theme/ThemeProvider';

export function CoursePage({ children }) {
  return (
    <ThemeProvider initialMode="light">
      <CoursePageContent>{children}</CoursePageContent>
    </ThemeProvider>
  );
}

function CoursePageContent({ children }) {
  const { theme } = useAppTheme();
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function CourseHeader({ title = 'My Courses' }) {
  const { theme } = useAppTheme();
  return (
    <View style={styles.header}>
      <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={styles.backButton}>
        <MaterialCommunityIcons name="arrow-left" size={22} color={theme.colors.text} />
      </Pressable>
      <Text style={[styles.headerTitle, { color: theme.colors.text }]}>{title}</Text>
    </View>
  );
}

export function SampleDataNotice() {
  return (
    <AppCard
      variant="information"
      title="Sample preview"
      description="Course data is not connected to a backend. This sample content is for preview only."
    />
  );
}

export function CourseEmptyState({ title = 'No courses to show', message = 'There are no sample courses available.' }) {
  const { theme } = useAppTheme();
  return (
    <AppCard title={title} description={message}>
      <MaterialCommunityIcons name="book-open-page-variant-outline" size={28} color={theme.colors.textMuted} />
    </AppCard>
  );
}

export function CourseNotFound({ message = 'This course item is not available in the local preview.' }) {
  return (
    <>
      <CourseEmptyState title="Content unavailable" message={message} />
      <AppButton title="Go back" variant="outline" onPress={() => router.back()} fullWidth />
    </>
  );
}

export function CourseHeading({ title, description }) {
  const { theme } = useAppTheme();
  return (
    <View style={styles.sectionHeading}>
      <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>{title}</Text>
      {description ? <Text style={[styles.sectionDescription, { color: theme.colors.textMuted }]}>{description}</Text> : null}
    </View>
  );
}

export function CourseCard({ title, description, icon = 'book-open-variant', accessory, children }) {
  const { theme } = useAppTheme();
  return (
    <AppCard
      title={title}
      description={description}
      accessory={accessory ?? <MaterialCommunityIcons name={icon} size={23} color={theme.colors.primary} />}
    >
      {children}
    </AppCard>
  );
}

export function ResourceUnavailable({ kind }) {
  const { theme } = useAppTheme();
  const isVideo = kind === 'video';
  return (
    <AppCard
      title={isVideo ? 'Lesson video unavailable' : 'Lesson PDF unavailable'}
      description={isVideo
        ? 'No video resource URL is available for this lesson. Video playback is not connected to a backend.'
        : 'No PDF resource URL is available for this lesson. There is no lesson document to display.'}
    >
      <View style={[styles.resourcePlaceholder, { backgroundColor: theme.colors.neutralSurface }]}>
        <MaterialCommunityIcons name={isVideo ? 'play-circle-outline' : 'file-pdf-box'} size={34} color={theme.colors.textMuted} />
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { flexGrow: 1, width: '100%', maxWidth: 620, alignSelf: 'center', gap: 16, padding: 20, paddingBottom: 32 },
  header: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12 },
  backButton: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: 25, fontWeight: '800' },
  sectionHeading: { gap: 4 },
  sectionTitle: { fontSize: 21, lineHeight: 27, fontWeight: '800' },
  sectionDescription: { fontSize: 14, lineHeight: 20 },
  resourcePlaceholder: { minHeight: 120, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
});
