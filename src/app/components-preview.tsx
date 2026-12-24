import { Link } from 'expo-router';
import { useCallback, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppAvatar,
  AppBadge,
  AppButton,
  AppCard,
  AppInput,
  AppToast,
  type AppToastVariant,
} from '../components/ui';
import { ThemeProvider, useAppTheme } from '../theme/ThemeProvider';
import { spacing, typography } from '../theme/tokens';

const toastVariants: AppToastVariant[] = ['success', 'error', 'warning', 'information'];

function Section({ title, children }: { title: string; children: ReactNode }) {
  const { theme } = useAppTheme();
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.colors.text, fontSize: typography.title }]}>{title}</Text>
      {children}
    </View>
  );
}

function ComponentsPreviewContent() {
  const { mode, setMode, theme } = useAppTheme();
  const [text, setText] = useState('Jamie Chen');
  const [password, setPassword] = useState('learn-with-tozy');
  const [search, setSearch] = useState('');
  const [examples, setExamples] = useState<Record<AppToastVariant, boolean>>({
    success: true,
    error: true,
    warning: true,
    information: true,
  });
  const [liveToast, setLiveToast] = useState<AppToastVariant | null>(null);
  const dismissLiveToast = useCallback(() => setLiveToast(null), []);
  const { colors } = theme;

  return (
    <>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
        <View style={styles.topRow}>
          <Link href="/" asChild>
            <Pressable accessibilityRole="link" style={StyleSheet.flatten([styles.backLink, { borderColor: colors.border, backgroundColor: colors.surface }])}>
              <Text style={[styles.backText, { color: colors.text }]}>‹  Home</Text>
            </Pressable>
          </Link>
          <AppBadge label="LT009-D03" variant="information" />
        </View>

        <Text style={[styles.title, { color: colors.text, fontSize: typography.display }]}>Component library</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted, fontSize: typography.body }]}>Reusable UI building blocks for Newtoz.</Text>
        <View style={[styles.provisionalNote, { backgroundColor: colors.warningSurface, borderColor: colors.warning }]}>
          <Text style={[styles.provisionalText, { color: colors.warning }]}>Provisional design tokens · LT012 values are pending and these values are not officially approved.</Text>
        </View>

        <Section title="Theme">
          <View style={styles.row}>
            {(['light', 'dark'] as const).map((option) => (
              <Pressable
                key={option}
                accessibilityRole="button"
                accessibilityState={{ selected: mode === option }}
                onPress={() => setMode(option)}
                style={[styles.themeChoice, { backgroundColor: mode === option ? colors.primary : colors.surface, borderColor: mode === option ? colors.primary : colors.border }]}
              >
                <Text style={{ color: mode === option ? colors.primaryText : colors.text, fontWeight: '700', textTransform: 'capitalize' }}>{option} theme</Text>
              </Pressable>
            ))}
          </View>
        </Section>

        <Section title="AppButton">
          <View style={styles.wrap}>
            <AppButton title="Primary" variant="primary" onPress={() => {}} />
            <AppButton title="Secondary" variant="secondary" onPress={() => {}} />
            <AppButton title="Outline" variant="outline" onPress={() => {}} />
            <AppButton title="Disabled" variant="disabled" onPress={() => {}} />
            <AppButton title="Loading" loading onPress={() => {}} />
          </View>
        </Section>

        <Section title="AppCard">
          <View style={styles.stack}>
            <AppCard title="Basic card" description="A simple container for grouped content." />
            <AppCard variant="information" title="Information card" description="Use this style for helpful context or a short tip." />
            <AppCard variant="summary" title="Lessons completed" value="12" footnote="2 more than last week" accessory={<AppBadge label="+20%" variant="success" />} />
          </View>
        </Section>

        <Section title="AppToast">
          <View style={styles.stack}>
            {toastVariants.map((variant) => (
              <AppToast
                key={variant}
                variant={variant}
                message={`This is a ${variant} notification.`}
                visible={examples[variant]}
                autoDismissMs={0}
                onDismiss={() => setExamples((current) => ({ ...current, [variant]: false }))}
              />
            ))}
            <AppButton title="Show 3-second toast" variant="secondary" onPress={() => setLiveToast('success')} />
            {liveToast && <AppToast key={liveToast} variant={liveToast} message="This toast dismisses automatically." autoDismissMs={3000} onDismiss={dismissLiveToast} />}
          </View>
        </Section>

        <Section title="AppInput">
          <View style={styles.stack}>
            <AppInput label="Text input" placeholder="Enter your name" value={text} onChangeText={setText} />
            <AppInput label="Password input" placeholder="Enter password" variant="password" value={password} onChangeText={setPassword} />
            <AppInput label="Search input" placeholder="Search lessons" variant="search" value={search} onChangeText={setSearch} />
            <AppInput label="Input with error" placeholder="name@example.com" value="not-an-email" errorMessage="Enter a valid email address." />
            <AppInput label="Disabled input" placeholder="Unavailable" value="Read only" disabled />
          </View>
        </Section>

        <Section title="AppBadge">
          <View style={styles.wrap}>
            <AppBadge label="Active" variant="success" />
            <AppBadge label="Pending" variant="warning" />
            <AppBadge label="Needs attention" variant="error" />
            <AppBadge label="Information" variant="information" />
            <AppBadge label="Draft" variant="neutral" />
          </View>
        </Section>

        <Section title="AppAvatar">
          <View style={[styles.row, styles.avatarRow]}>
            <View style={styles.avatarExample}>
              <AppAvatar name="Newtoz app icon" source={require('../../assets/icon.png')} size={56} />
              <Text style={[styles.avatarCaption, { color: colors.textMuted }]}>Image</Text>
            </View>
            <View style={styles.avatarExample}>
              <AppAvatar name="Jamie Chen" initials="JC" size={56} />
              <Text style={[styles.avatarCaption, { color: colors.textMuted }]}>Initials</Text>
            </View>
          </View>
        </Section>

        <Text style={[styles.footer, { color: colors.textMuted }]}>Colors, typography, spacing, and radii are centralized in the provisional token file.</Text>
        <View style={styles.bottomHome}><Link href="/" style={{ color: colors.primary, fontWeight: '700' }}>Return to Newtoz</Link></View>
      </ScrollView>
      </SafeAreaView>
    </>
  );
}

export default function ComponentsPreviewScreen() {
  return (
    <ThemeProvider>
      <ComponentsPreviewContent />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  page: { padding: spacing.xl, paddingBottom: spacing.xxxl, gap: spacing.md },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backLink: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
  backText: { fontSize: 13, fontWeight: '700' },
  title: { marginTop: spacing.sm, fontWeight: '900', letterSpacing: -0.5 },
  subtitle: { marginTop: -spacing.sm, lineHeight: 20 },
  provisionalNote: { borderRadius: 12, borderWidth: 1, padding: spacing.md },
  provisionalText: { fontSize: 12, fontWeight: '700', lineHeight: 18 },
  section: { gap: spacing.md, marginTop: spacing.lg },
  sectionTitle: { fontWeight: '800' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  stack: { gap: spacing.sm },
  themeChoice: { flex: 1, minHeight: 42, borderRadius: 11, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  avatarRow: { alignItems: 'flex-start' },
  avatarExample: { alignItems: 'center', gap: spacing.xs },
  avatarCaption: { fontSize: 12 },
  footer: { marginTop: spacing.xl, fontSize: 12, lineHeight: 18 },
  bottomHome: { alignItems: 'center', paddingVertical: spacing.md },
});
