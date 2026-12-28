import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton, AppCard, AppInput, AppToast } from '../components/ui';
import { BrandMark } from '../components/BrandMark';
import { requestForgotPassword } from '../features/auth/authService';
import { ThemeProvider, useAppTheme } from '../theme/ThemeProvider';

const VALID_PORTALS = new Set(['student', 'tutor', 'parent']);

function ForgotPasswordContent() {
  const { role: roleParam } = useLocalSearchParams();
  const roleValue = Array.isArray(roleParam) ? roleParam[0] : roleParam;
  const loginPath = VALID_PORTALS.has(roleValue) ? `/portal/${roleValue}` : '/';
  const { theme } = useAppTheme();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState(null);

  async function submit() {
    if (submitting) return;
    setEmailError('');
    setNotice(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setEmailError('Enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await requestForgotPassword(normalizedEmail);
      setNotice({
        variant: 'success',
        message: result.message,
      });
    } catch (error) {
      setNotice({
        variant: 'error',
        message: error?.kind === 'network'
          ? 'Could not connect. Check your internet connection and try again.'
          : 'We could not submit the request. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <View style={styles.brand}><BrandMark /></View>
            <AppCard
              title="Forgot your password?"
              description="Enter your registered email address. If an account exists, we’ll send a password reset request."
            >
              <AppInput
                label="Email address"
                placeholder="you@example.com"
                value={email}
                onChangeText={(value) => {
                  setEmail(value);
                  setEmailError('');
                  setNotice(null);
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                errorMessage={emailError}
                disabled={submitting}
              />
              {notice && (
                <AppToast
                  variant={notice.variant}
                  message={notice.message}
                  autoDismissMs={0}
                  onDismiss={() => setNotice(null)}
                />
              )}
              <AppButton
                title="Send reset instructions"
                onPress={submit}
                loading={submitting}
                disabled={submitting}
                fullWidth
              />
            </AppCard>
            <AppButton
              title="Back to login"
              variant="outline"
              onPress={() => router.replace(loginPath)}
              fullWidth
            />
            <Text style={[styles.privacyNote, { color: theme.colors.textMuted }]}>
              For your privacy, this screen won’t indicate whether an email address is registered.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default function ForgotPasswordScreen() {
  return (
    <ThemeProvider initialMode="light">
      <ForgotPasswordContent />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  page: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 22, paddingVertical: 28 },
  content: { width: '100%', maxWidth: 460, alignSelf: 'center', gap: 16 },
  brand: { alignItems: 'center', marginBottom: 8 },
  privacyNote: { textAlign: 'center', fontSize: 12, lineHeight: 18, paddingHorizontal: 10 },
});
