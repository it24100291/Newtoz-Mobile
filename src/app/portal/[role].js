import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandMark } from '../../components/BrandMark';
import { useAuth } from '../../features/auth/AuthProvider';
import { registerStudent, requestStudentRegistrationChallenge } from '../../features/auth/authService';
import { colors, roleConfig } from '../../theme/colors';

function Field({ label, icon, ...inputProps }) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputRow}>
        <MaterialCommunityIcons name={icon} size={19} color={colors.muted} />
        <TextInput {...inputProps} style={styles.input} placeholderTextColor="#8A9BB0" />
      </View>
    </View>
  );
}

export default function PortalAccessScreen() {
  const { role: roleParam } = useLocalSearchParams();
  const roleKey = Array.isArray(roleParam) ? roleParam[0] : roleParam;
  const role = roleConfig[roleKey];
  const { isReady, isAuthenticated, login, logout, portal, user } = useAuth();
  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [challengeToken, setChallengeToken] = useState('');
  const [signupStep, setSignupStep] = useState('details');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  useEffect(() => {
    if (isReady && isAuthenticated && portal && roleKey && portal !== roleKey) {
      router.replace(`/portal/${portal}`);
    }
  }, [isAuthenticated, isReady, portal, roleKey]);

  async function submit() {
    if (submitting) return;
    setFormError('');
    setFormSuccess('');
    if (mode === 'signup') {
      if (roleKey !== 'student') {
        setFormError('Student registration is available from the Student portal.');
        return;
      }
      const normalizedEmail = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        setFormError('Enter a valid email address.');
        return;
      }
      if (!firstName.trim() || firstName.trim().length > 80) {
        setFormError('Enter a first name up to 80 characters.');
        return;
      }
      if (!lastName.trim() || lastName.trim().length > 80) {
        setFormError('Enter a last name up to 80 characters.');
        return;
      }
      if (password.length < 8 || password.length > 128 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
        setFormError('Use 8–128 characters with an uppercase letter, a lowercase letter, and a number.');
        return;
      }

      setSubmitting(true);
      try {
        if (signupStep === 'details') {
          const result = await requestStudentRegistrationChallenge(normalizedEmail);
          setSignupStep('verify');
          setFormSuccess(result.message);
          return;
        }
        if (!/^\d{6}$/.test(challengeToken)) {
          setFormError('Enter the 6-digit verification code sent to your email.');
          return;
        }
        const result = await registerStudent({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          password,
          challengeToken: challengeToken.trim(),
        });
        setPassword('');
        setChallengeToken('');
        setSignupStep('details');
        setMode('login');
        setFormSuccess(result.message || 'Account created. Sign in to continue.');
      } catch (error) {
        setFormError(error instanceof Error ? error.message : 'Registration could not be completed. Please try again.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setFormError('Enter a valid email address.');
      return;
    }
    if (!password) {
      setFormError('Enter your password to continue.');
      return;
    }

    setSubmitting(true);
    try {
      await login(normalizedEmail, password);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Sign in failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (!role) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.invalidRole}>
          <Text style={styles.heading}>Portal unavailable</Text>
          <Text style={styles.supporting}>Choose Student, Tutor, or Parent from the welcome screen.</Text>
          <Pressable accessibilityRole="button" onPress={() => router.replace('/')} style={styles.submit}>
            <Text style={styles.submitText}>Back to welcome</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (!isReady) {
    return <SafeAreaView style={styles.safe} edges={['top', 'bottom']}><View style={styles.loading}><ActivityIndicator color={role.accent} /></View></SafeAreaView>;
  }

  if (isAuthenticated && user && portal === roleKey) {
    const displayName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email || 'there';
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.signedIn}>
          <BrandMark />
          <View style={[styles.rolePill, { backgroundColor: role.tint }]}>
            <MaterialCommunityIcons name={role.icon} size={15} color={role.accent} />
            <Text style={[styles.rolePillText, { color: role.accent }]}>{role.label} portal</Text>
          </View>
          <Text style={styles.heading}>Welcome, {displayName}</Text>
          <Text style={styles.supporting}>You’re signed in. Your portal dashboard will be available here.</Text>
          <Pressable accessibilityRole="button" onPress={logout} style={[styles.submit, { backgroundColor: role.accent }]}>
            <Text style={styles.submitText}>Sign out</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.topBar}>
            <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={styles.backButton}>
              <MaterialCommunityIcons name="arrow-left" size={21} color={colors.navy} />
            </Pressable>
            <BrandMark />
            <View style={styles.topSpacer} />
          </View>

          <View style={[styles.artPanel, { backgroundColor: role.tint }]}>
            <View style={styles.artHalo} />
            <Image source={role.image} style={styles.art} contentFit="contain" accessibilityLabel={`${role.label} portal`} />
          </View>

          <View style={styles.intro}>
            <View style={[styles.rolePill, { backgroundColor: role.tint }]}>
              <MaterialCommunityIcons name={role.icon} size={15} color={role.accent} />
              <Text style={[styles.rolePillText, { color: role.accent }]}>{role.label} portal</Text>
            </View>
            <Text style={styles.heading}>{mode === 'login' ? 'Welcome back!' : 'Letâ€™s get started'}</Text>
            <Text style={styles.supporting}>{mode === 'login' ? 'Sign in to continue your learning journey.' : 'Create your account and find your next step.'}</Text>
          </View>

          <View style={styles.formCard}>
            <View style={styles.modeTabs}>
              <Pressable onPress={() => { setFormError(''); setFormSuccess(''); setSignupStep('details'); setChallengeToken(''); setMode('login'); }} style={[styles.modeTab, mode === 'login' && styles.modeTabActive]}>
                <Text style={[styles.modeText, mode === 'login' && styles.modeTextActive]}>Sign in</Text>
              </Pressable>
              <Pressable onPress={() => {
                if (roleKey !== 'student') {
                  setFormError('Student registration is available from the Student portal.');
                  return;
                }
                setFormError('');
                setFormSuccess('');
                setSignupStep('details');
                setChallengeToken('');
                setMode('signup');
              }} style={[styles.modeTab, mode === 'signup' && styles.modeTabActive]}>
                <Text style={[styles.modeText, mode === 'signup' && styles.modeTextActive]}>Create account</Text>
              </Pressable>
            </View>
            {mode === 'signup' && signupStep === 'details' && <Field label="First name" icon="account-outline" placeholder="Enter your first name" value={firstName} onChangeText={setFirstName} autoCapitalize="words" maxLength={80} />}
            {mode === 'signup' && signupStep === 'details' && <Field label="Last name" icon="account-outline" placeholder="Enter your last name" value={lastName} onChangeText={setLastName} autoCapitalize="words" maxLength={80} />}
            <Field label="Email address" icon="email-outline" placeholder="you@example.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" editable={mode !== 'signup' || signupStep === 'details'} />
            {mode !== 'signup' || signupStep === 'details' ? <Field label="Password" icon="lock-outline" placeholder="Enter your password" value={password} onChangeText={setPassword} secureTextEntry={!showPassword} autoCapitalize="none" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /> : null}
            {mode === 'signup' && signupStep === 'verify' && <Field label="6-digit verification code" icon="shield-check-outline" placeholder="Enter the code sent to your email" value={challengeToken} onChangeText={(value) => setChallengeToken(value.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" autoComplete="one-time-code" maxLength={6} />}
            {mode !== 'signup' || signupStep === 'details' ? <Pressable onPress={() => setShowPassword((visible) => !visible)} accessibilityRole="button" style={styles.passwordToggle}>
              <MaterialCommunityIcons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={17} color={colors.muted} />
              <Text style={styles.passwordToggleText}>{showPassword ? 'Hide password' : 'Show password'}</Text>
            </Pressable> : null}
            {formSuccess ? <Text accessibilityRole="alert" style={styles.formSuccess}>{formSuccess}</Text> : null}
            {formError ? <Text accessibilityRole="alert" style={styles.formError}>{formError}</Text> : null}
            {mode === 'login' && <Pressable accessibilityRole="button" disabled={submitting} onPress={() => router.push({ pathname: '/forgot-password', params: { role: roleKey } })} style={styles.forgot}><Text style={styles.forgotText}>Forgot password?</Text></Pressable>}
            <Pressable accessibilityRole="button" disabled={submitting} onPress={submit} style={({ pressed }) => [styles.submit, { backgroundColor: role.accent }, pressed && !submitting && styles.pressed, submitting && styles.submitDisabled]}>
              {submitting ? <ActivityIndicator color={colors.paper} /> : <><Text style={styles.submitText}>{mode === 'login' ? 'Sign in' : signupStep === 'details' ? 'Send verification code' : 'Create account'}</Text><MaterialCommunityIcons name="arrow-right" size={20} color={colors.paper} /></>}
            </Pressable>
          </View>
          <Text style={styles.terms}>By continuing, you agree to our <Text style={styles.termsLink}>Terms</Text> and <Text style={styles.termsLink}>Privacy Policy</Text>.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  flex: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  invalidRole: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 14 },
  signedIn: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 },
  page: { paddingHorizontal: 22, paddingBottom: 28 },
  topBar: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backButton: { width: 40, height: 40, borderRadius: 14, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  topSpacer: { width: 40 },
  artPanel: { height: 176, borderRadius: 25, marginTop: 14, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  artHalo: { position: 'absolute', width: 135, height: 135, borderRadius: 70, backgroundColor: '#FFFFFFA8' },
  art: { width: 155, height: 160 },
  intro: { alignItems: 'center', marginTop: 19, marginBottom: 17 },
  rolePill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 20, paddingHorizontal: 11, paddingVertical: 6 },
  rolePillText: { fontSize: 11, fontWeight: '800' },
  heading: { color: colors.navy, fontSize: 28, fontWeight: '900', letterSpacing: -0.8, marginTop: 9 },
  supporting: { color: colors.muted, fontSize: 13, marginTop: 5, textAlign: 'center' },
  formCard: { backgroundColor: colors.paper, borderRadius: 24, padding: 18, borderWidth: 1, borderColor: colors.line },
  modeTabs: { flexDirection: 'row', borderRadius: 14, backgroundColor: '#F1F6FA', padding: 4, marginBottom: 18 },
  modeTab: { flex: 1, minHeight: 39, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  modeTabActive: { backgroundColor: colors.paper },
  modeText: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  modeTextActive: { color: colors.navy },
  fieldWrap: { gap: 7, marginBottom: 13 },
  label: { color: colors.ink, fontSize: 12, fontWeight: '700' },
  inputRow: { minHeight: 49, borderRadius: 13, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', gap: 10 },
  input: { flex: 1, color: colors.ink, fontSize: 14, paddingVertical: 10 },
  passwordToggle: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 6, marginTop: -3, paddingVertical: 5 },
  passwordToggleText: { color: colors.muted, fontSize: 11, fontWeight: '600' },
  forgot: { alignSelf: 'flex-end', paddingVertical: 9 },
  forgotText: { color: colors.navy, fontSize: 12, fontWeight: '700' },
  formError: { color: '#B6424B', fontSize: 12, lineHeight: 17, marginBottom: 5 },
  formSuccess: { color: '#248361', fontSize: 12, lineHeight: 17, marginBottom: 5 },
  submit: { minHeight: 52, borderRadius: 15, marginTop: 9, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 11 },
  submitText: { color: colors.paper, fontSize: 15, fontWeight: '800' },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  submitDisabled: { opacity: 0.72 },
  terms: { marginTop: 17, color: colors.muted, textAlign: 'center', fontSize: 10, lineHeight: 16 },
  termsLink: { color: colors.navy, fontWeight: '700' },
});
