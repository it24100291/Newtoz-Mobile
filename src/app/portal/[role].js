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
        {icon ? <MaterialCommunityIcons name={icon} size={19} color={colors.muted} /> : null}
        <TextInput {...inputProps} style={styles.input} placeholderTextColor="#8A9BB0" />
      </View>
    </View>
  );
}

export default function PortalAccessScreen() {
  const { role: roleParam, intent: intentParam } = useLocalSearchParams();
  const roleKey = Array.isArray(roleParam) ? roleParam[0] : roleParam;
  const intent = Array.isArray(intentParam) ? intentParam[0] : intentParam;
  return <PortalAccessContent key={`${roleKey || ''}:${intent || ''}`} roleKey={roleKey} intent={intent} />;
}

function PortalAccessContent({ roleKey, intent }) {
  const forceSignIn = intent === 'signin';
  const forceSignUp = intent === 'signup';
  const role = roleConfig[roleKey];
  const { isReady, isAuthenticated, login, logout, portal, user } = useAuth();
  const [mode, setMode] = useState(() => forceSignUp ? 'signup' : 'login');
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
    if (!isReady || !isAuthenticated || !portal || forceSignIn || forceSignUp) return;
    if (portal === 'student') {
      router.replace('/student');
    } else if (roleKey && portal !== roleKey) {
      router.replace(`/portal/${portal}`);
    }
  }, [forceSignIn, forceSignUp, isAuthenticated, isReady, portal, roleKey]);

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
        setFormError('Use 8â€“128 characters with an uppercase letter, a lowercase letter, and a number.');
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
      const session = await login(normalizedEmail, password);
      if (session.portal === 'student') {
        router.replace('/student');
      } else {
        router.replace(`/portal/${session.portal}`);
      }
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

  if (isAuthenticated && user && portal === roleKey && !forceSignIn && !forceSignUp) {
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
            <Text style={styles.supporting}>You&apos;re signed in. Your portal dashboard will be available here.</Text>
            {portal === 'student' && (
              <Pressable accessibilityRole="button" onPress={() => router.push('/student/courses')} style={[styles.submit, { backgroundColor: role.accent }]}>
                <Text style={styles.submitText}>My Courses</Text>
              </Pressable>
            )}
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
          <View style={styles.loginHero}>
            <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={styles.backButton}>
              <MaterialCommunityIcons name="chevron-left" size={29} color="#003D42" />
            </Pressable>
            <View style={styles.loginHalo} />
            <Image source={require('../../../assets/images/tozy-mascot.avif')} style={styles.loginMascot} contentFit="contain" accessibilityLabel="Tozy, the NEWTOZ elephant mascot" />
          </View>
          <View style={styles.loginContent}>
            <View style={styles.intro}>
              <Text style={styles.heading}>{mode === 'login' ? 'Welcome back' : 'Let\'s get started'}</Text>
              <Text style={styles.supporting}>{mode === 'login' ? 'Sign in to continue your learning journey.' : `Create your ${role.label} account.`}</Text>
            </View>
            <Pressable accessibilityRole="button" onPress={() => {
              setFormError('');
              setFormSuccess('');
              setSignupStep('details');
              setChallengeToken('');
              setMode((current) => current === 'login' ? 'signup' : 'login');
            }} style={styles.modeSwitch}>
              <Text style={styles.modeSwitchText}>{mode === 'login' ? 'New to Newtoz? ' : 'Already have an account? '}</Text>
              <Text style={styles.modeSwitchAction}>{mode === 'login' ? 'Create account' : 'Sign in'}</Text>
            </Pressable>
            <View style={styles.formCard}>
              {mode === 'signup' && signupStep === 'details' && <Field label="First name" placeholder="Enter your first name" value={firstName} onChangeText={setFirstName} autoCapitalize="words" maxLength={80} />}
              {mode === 'signup' && signupStep === 'details' && <Field label="Last name" placeholder="Enter your last name" value={lastName} onChangeText={setLastName} autoCapitalize="words" maxLength={80} />}
              <Field label="Email" placeholder="you@example.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" editable={mode !== 'signup' || signupStep === 'details'} />
              {mode !== 'signup' || signupStep === 'details' ? <Field label="Password" placeholder="Enter your password" value={password} onChangeText={setPassword} secureTextEntry={!showPassword} autoCapitalize="none" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /> : null}
              {mode === 'signup' && roleKey === 'student' && signupStep === 'verify' && <Field label="6-digit verification code" placeholder="Enter the code sent to your email" value={challengeToken} onChangeText={(value) => setChallengeToken(value.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" autoComplete="one-time-code" maxLength={6} />}
              {mode !== 'signup' || signupStep === 'details' ? <Pressable onPress={() => setShowPassword((visible) => !visible)} accessibilityRole="button" style={styles.passwordToggle}>
                <MaterialCommunityIcons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={17} color={colors.muted} />
                <Text style={styles.passwordToggleText}>{showPassword ? 'Hide password' : 'Show password'}</Text>
              </Pressable> : null}
              {mode === 'signup' && roleKey !== 'student' && <Text style={styles.supporting}>{role.label} signup preview only. Registration is not connected, and these details will not be submitted.</Text>}
              {formSuccess ? <Text accessibilityRole="alert" style={styles.formSuccess}>{formSuccess}</Text> : null}
              {formError ? <Text accessibilityRole="alert" style={styles.formError}>{formError}</Text> : null}
              <Pressable accessibilityRole="button" disabled={submitting || (mode === 'signup' && roleKey !== 'student')} onPress={submit} style={({ pressed }) => [styles.submit, pressed && !submitting && styles.pressed, (submitting || (mode === 'signup' && roleKey !== 'student')) && styles.submitDisabled]}>
                {submitting ? <ActivityIndicator color="#FFF9EF" /> : <><Text style={styles.submitText}>{mode === 'login' ? 'Sign in' : roleKey !== 'student' ? 'Registration unavailable' : signupStep === 'details' ? 'Send verification code' : 'Create account'}</Text>{mode === 'signup' && roleKey !== 'student' ? null : <MaterialCommunityIcons name="arrow-right" size={20} color="#FFF9EF" />}</>}
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityState={{ disabled: true }} disabled style={styles.googleButton}>
                <MaterialCommunityIcons name="google" size={20} color="#87949B" />
                <Text style={styles.googleButtonText}>Continue with Google</Text>
                <View style={styles.comingSoonBadge}>
                  <Text style={styles.comingSoonText}>Coming Soon</Text>
                </View>
              </Pressable>
              {mode === 'login' && <Pressable accessibilityRole="button" disabled={submitting} onPress={() => router.push({ pathname: '/forgot-password', params: { role: roleKey } })} style={styles.forgot}><Text style={styles.forgotText}>Forgotten your password?</Text></Pressable>}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FCFDFB' },
  flex: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  invalidRole: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 14 },
  signedIn: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 },
  page: { flexGrow: 1, paddingBottom: 24, backgroundColor: '#FCFDFB' },
  loginHero: { height: 288, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative', backgroundColor: '#2CCFB2' },
  backButton: { position: 'absolute', top: 8, left: 20, zIndex: 3, width: 42, height: 45, justifyContent: 'center' },
  loginHalo: { position: 'absolute', width: 242, height: 242, borderRadius: 121, backgroundColor: '#FFF9EF' },
  loginMascot: { width: 225, height: 242, zIndex: 1 },
  loginContent: { width: '100%', maxWidth: 520, alignSelf: 'center', paddingHorizontal: 24, paddingBottom: 30 },
  intro: { marginTop: 19, marginBottom: 12 },
  heading: { color: '#00585D', fontSize: 39, lineHeight: 45, fontWeight: '900', letterSpacing: -0.9 },
  supporting: { color: '#526C6D', fontSize: 14, lineHeight: 20, marginTop: 4 },
  modeSwitch: { minHeight: 30, flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', marginBottom: 12 },
  modeSwitchText: { color: '#526C6D', fontSize: 13 },
  modeSwitchAction: { color: '#003D42', fontSize: 13, fontWeight: '800' },
  formCard: { backgroundColor: 'transparent' },
  fieldWrap: { gap: 7, marginBottom: 14 },
  label: { color: '#18383A', fontSize: 18, lineHeight: 24, fontWeight: '800' },
  inputRow: { minHeight: 55, borderRadius: 28, borderWidth: 2, borderColor: '#83A9A5', paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#FFFFFF' },
  input: { flex: 1, minWidth: 0, color: '#18383A', fontSize: 17, paddingVertical: 10 },
  passwordToggle: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 6, marginTop: -7, marginBottom: 2, paddingVertical: 5 },
  passwordToggleText: { color: '#526C6D', fontSize: 12, fontWeight: '600' },
  forgot: { alignSelf: 'center', paddingVertical: 13, borderBottomWidth: 3, borderColor: '#FF7D68' },
  forgotText: { color: '#18383A', fontSize: 16, fontWeight: '800' },
  formError: { color: '#B6424B', fontSize: 12, lineHeight: 17, marginBottom: 5 },
  formSuccess: { color: '#248361', fontSize: 12, lineHeight: 17, marginBottom: 5 },
  submit: { minHeight: 60, borderRadius: 34, marginTop: 9, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 11, backgroundColor: '#003D42' },
  submitText: { color: '#FFF9EF', fontSize: 18, fontWeight: '800' },
  submitDisabled: { opacity: 0.72 },
  googleButton: { minHeight: 52, borderRadius: 28, borderWidth: 1, borderColor: '#CBD5D7', marginTop: 12, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, backgroundColor: '#F1F4F4', opacity: 0.72 },
  googleButtonText: { color: '#68777D', fontSize: 15, fontWeight: '700' },
  comingSoonBadge: { borderRadius: 10, paddingHorizontal: 7, paddingVertical: 3, backgroundColor: '#DDE5E6' },
  comingSoonText: { color: '#5F6D72', fontSize: 9, fontWeight: '800' },
  rolePill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 20, paddingHorizontal: 11, paddingVertical: 6 },
  rolePillText: { fontSize: 11, fontWeight: '800' },
  pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
});
