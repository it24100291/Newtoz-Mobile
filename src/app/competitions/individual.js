import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton, AppCard, AppInput, AppToast } from '../../components/ui';
import { BrandMark } from '../../components/BrandMark';
import { hasValidationErrors, validateIndividualRegistration } from '../../features/competitions/validation';
import { ThemeProvider, useAppTheme } from '../../theme/ThemeProvider';

const EMPTY_FORM = {
  firstName: '',
  lastName: '',
  email: '',
  contactNumber: '',
  competition: '',
  institution: '',
};

function IndividualRegistrationContent() {
  const { theme } = useAppTheme();
  const { colors, typography } = theme;
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [preview, setPreview] = useState(null);
  const [notice, setNotice] = useState(null);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
    setPreview(null);
    setNotice(null);
  }

  function createPreview() {
    const nextErrors = validateIndividualRegistration(form);
    setErrors(nextErrors);
    if (hasValidationErrors(nextErrors)) {
      setNotice({ variant: 'error', message: 'Please review the highlighted fields.' });
      setPreview(null);
      return;
    }
    setPreview({ ...form, email: form.email.trim().toLowerCase() });
    setNotice({ variant: 'information', message: 'Preview ready. No registration was submitted or saved.' });
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.back}>
              <MaterialCommunityIcons name="arrow-left" size={20} color={colors.primary} />
              <Text style={[styles.backText, { color: colors.primary }]}>Competition registration</Text>
            </Pressable>
            <BrandMark />
            <Text style={[styles.title, { color: colors.text, fontSize: typography.display }]}>Individual registration</Text>
            <Text style={[styles.copy, { color: colors.textMuted, fontSize: typography.body }]}>Add participant details to prepare a local preview.</Text>

            <AppCard title="Participant details">
              <AppInput label="First name" placeholder="Enter first name" value={form.firstName} onChangeText={(value) => updateField('firstName', value)} autoCapitalize="words" errorMessage={errors.firstName} />
              <AppInput label="Last name" placeholder="Enter last name" value={form.lastName} onChangeText={(value) => updateField('lastName', value)} autoCapitalize="words" errorMessage={errors.lastName} />
              <AppInput label="Email" placeholder="name@example.com" value={form.email} onChangeText={(value) => updateField('email', value)} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} errorMessage={errors.email} />
              <AppInput label="Contact number" placeholder="Enter contact number" value={form.contactNumber} onChangeText={(value) => updateField('contactNumber', value)} keyboardType="phone-pad" errorMessage={errors.contactNumber} />
            </AppCard>

            <AppCard title="Competition details">
              <AppInput label="Competition name" placeholder="Enter competition name" value={form.competition} onChangeText={(value) => updateField('competition', value)} errorMessage={errors.competition} />
              <Text style={[styles.helper, { color: colors.textMuted }]}>No competition catalogue is connected yet, so enter the name manually.</Text>
              <AppInput label="Institution or school" placeholder="Enter institution or school" value={form.institution} onChangeText={(value) => updateField('institution', value)} errorMessage={errors.institution} />
            </AppCard>

            {notice && <AppToast variant={notice.variant} message={notice.message} autoDismissMs={0} onDismiss={() => setNotice(null)} />}
            <AppButton title="Prepare registration preview" onPress={createPreview} fullWidth />

            {preview && (
              <>
                <AppCard variant="information" title="Individual registration preview" description="Preview only. The backend is not connected, so this is not a submitted registration.">
                  <PreviewRow label="Participant" value={`${preview.firstName.trim()} ${preview.lastName.trim()}`} colors={colors} />
                  <PreviewRow label="Email" value={preview.email} colors={colors} />
                  <PreviewRow label="Contact" value={preview.contactNumber.trim()} colors={colors} />
                  <PreviewRow label="Competition" value={preview.competition.trim()} colors={colors} />
                  <PreviewRow label="Institution" value={preview.institution.trim()} colors={colors} />
                </AppCard>
                <AppCard variant="information" title="Payment screen previews" description="These screens use sample payment values. No payment will be processed.">
                  <AppButton title="Preview payment success" onPress={() => router.push({ pathname: '/competitions/payment-success', params: { eventName: preview.competition.trim(), registrationType: 'Individual', participantName: `${preview.firstName.trim()} ${preview.lastName.trim()}`, participantEmail: preview.email, participantPhone: preview.contactNumber.trim() } })} fullWidth />
                  <AppButton title="Preview payment failure" variant="outline" onPress={() => router.push({ pathname: '/competitions/payment-failure', params: { eventName: preview.competition.trim(), registrationType: 'Individual', participantName: `${preview.firstName.trim()} ${preview.lastName.trim()}`, participantEmail: preview.email, participantPhone: preview.contactNumber.trim() } })} fullWidth />
                </AppCard>
              </>
            )}
            <AppButton title="Back to competition choices" variant="outline" onPress={() => router.replace('/competitions')} fullWidth />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function PreviewRow({ label, value, colors }) {
  return <Text style={[styles.previewRow, { color: colors.text }]}><Text style={styles.previewLabel}>{label}: </Text>{value}</Text>;
}

export default function IndividualRegistrationScreen() {
  return <ThemeProvider initialMode="light"><IndividualRegistrationContent /></ThemeProvider>;
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  page: { flexGrow: 1, padding: 20, paddingBottom: 32 },
  content: { width: '100%', maxWidth: 560, alignSelf: 'center', gap: 15 },
  back: { minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: 7 },
  backText: { fontSize: 13, fontWeight: '700' },
  title: { fontWeight: '800', letterSpacing: -0.5 },
  copy: { lineHeight: 21, marginTop: -8 },
  helper: { fontSize: 12, lineHeight: 17 },
  previewRow: { fontSize: 14, lineHeight: 20 },
  previewLabel: { fontWeight: '700' },
});
