import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandMark } from '../../components/BrandMark';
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
  const role = roleConfig[roleKey] ?? roleConfig.student;
  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  function submit() {
    if (!email.trim() || !password) {
      Alert.alert('A little more to go', 'Enter your email and password to continue.');
      return;
    }
    Alert.alert('You’re all set', 'Account access will be connected in a later step.');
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
            <Text style={styles.heading}>{mode === 'login' ? 'Welcome back!' : 'Let’s get started'}</Text>
            <Text style={styles.supporting}>{mode === 'login' ? 'Sign in to continue your learning journey.' : 'Create your account and find your next step.'}</Text>
          </View>

          <View style={styles.formCard}>
            <View style={styles.modeTabs}>
              <Pressable onPress={() => setMode('login')} style={[styles.modeTab, mode === 'login' && styles.modeTabActive]}>
                <Text style={[styles.modeText, mode === 'login' && styles.modeTextActive]}>Sign in</Text>
              </Pressable>
              <Pressable onPress={() => setMode('signup')} style={[styles.modeTab, mode === 'signup' && styles.modeTabActive]}>
                <Text style={[styles.modeText, mode === 'signup' && styles.modeTextActive]}>Create account</Text>
              </Pressable>
            </View>
            {mode === 'signup' && <Field label="Your name" icon="account-outline" placeholder="Enter your name" autoCapitalize="words" />}
            <Field label="Email address" icon="email-outline" placeholder="you@example.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
            <Field label="Password" icon="lock-outline" placeholder="Enter your password" value={password} onChangeText={setPassword} secureTextEntry={!showPassword} autoCapitalize="none" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
            <Pressable onPress={() => setShowPassword((visible) => !visible)} accessibilityRole="button" style={styles.passwordToggle}>
              <MaterialCommunityIcons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={17} color={colors.muted} />
              <Text style={styles.passwordToggleText}>{showPassword ? 'Hide password' : 'Show password'}</Text>
            </Pressable>
            {mode === 'login' && <Pressable accessibilityRole="button" onPress={() => Alert.alert('Forgot password', 'Password recovery will be available when account services are connected.')} style={styles.forgot}><Text style={styles.forgotText}>Forgot password?</Text></Pressable>}
            <Pressable accessibilityRole="button" onPress={submit} style={({ pressed }) => [styles.submit, { backgroundColor: role.accent }, pressed && styles.pressed]}>
              <Text style={styles.submitText}>{mode === 'login' ? 'Sign in' : 'Create account'}</Text>
              <MaterialCommunityIcons name="arrow-right" size={20} color={colors.paper} />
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
  submit: { minHeight: 52, borderRadius: 15, marginTop: 9, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 11 },
  submitText: { color: colors.paper, fontSize: 15, fontWeight: '800' },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  terms: { marginTop: 17, color: colors.muted, textAlign: 'center', fontSize: 10, lineHeight: 16 },
  termsLink: { color: colors.navy, fontWeight: '700' },
});
