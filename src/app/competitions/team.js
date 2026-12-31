import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton, AppCard, AppInput, AppToast } from '../../components/ui';
import { BrandMark } from '../../components/BrandMark';
import { hasValidationErrors, validateTeamRegistration } from '../../features/competitions/validation';
import { ThemeProvider, useAppTheme } from '../../theme/ThemeProvider';

const EMPTY_FORM = {
  teamName: '', competition: '', institution: '', leaderFirstName: '', leaderLastName: '',
  leaderEmail: '', leaderContactNumber: '', members: [],
};

function TeamRegistrationContent() {
  const { theme } = useAppTheme();
  const { colors, typography } = theme;
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({ members: {} });
  const [preview, setPreview] = useState(null);
  const [notice, setNotice] = useState(null);
  const nextMemberId = useRef(1);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '', members: current.members || {} }));
    setPreview(null);
    setNotice(null);
  }

  function addMember() {
    const id = `member-${nextMemberId.current++}`;
    setForm((current) => ({ ...current, members: [...current.members, { id, firstName: '', lastName: '', email: '', contactNumber: '' }] }));
    setErrors((current) => ({ ...current, members: { ...(current.members || {}), [id]: {} } }));
    setPreview(null);
    setNotice(null);
  }

  function updateMember(id, field, value) {
    setForm((current) => ({ ...current, members: current.members.map((member) => member.id === id ? { ...member, [field]: value } : member) }));
    setErrors((current) => ({ ...current, members: { ...(current.members || {}), [id]: { ...((current.members || {})[id] || {}), [field]: '' } } }));
    setPreview(null);
    setNotice(null);
  }

  function removeMember(id) {
    setForm((current) => ({ ...current, members: current.members.filter((member) => member.id !== id) }));
    setErrors((current) => {
      const members = { ...(current.members || {}) };
      delete members[id];
      return { ...current, members };
    });
    setPreview(null);
    setNotice(null);
  }

  function createPreview() {
    const nextErrors = validateTeamRegistration(form);
    setErrors(nextErrors);
    if (hasValidationErrors(nextErrors)) {
      setNotice({ variant: 'error', message: 'Please review the highlighted fields.' });
      setPreview(null);
      return;
    }
    setPreview({ ...form, leaderEmail: form.leaderEmail.trim().toLowerCase(), members: form.members.map((member) => ({ ...member, email: member.email.trim().toLowerCase() })) });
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
            <Text style={[styles.title, { color: colors.text, fontSize: typography.display }]}>Team registration</Text>
            <Text style={[styles.copy, { color: colors.textMuted, fontSize: typography.body }]}>Add team details and prepare a local preview.</Text>

            <AppCard title="Team details">
              <AppInput label="Team name" placeholder="Enter team name" value={form.teamName} onChangeText={(value) => updateField('teamName', value)} errorMessage={errors.teamName} />
              <AppInput label="Competition name" placeholder="Enter competition name" value={form.competition} onChangeText={(value) => updateField('competition', value)} errorMessage={errors.competition} />
              <Text style={[styles.helper, { color: colors.textMuted }]}>No competition catalogue is connected yet, so enter the name manually.</Text>
              <AppInput label="Institution or school" placeholder="Enter institution or school" value={form.institution} onChangeText={(value) => updateField('institution', value)} errorMessage={errors.institution} />
            </AppCard>

            <AppCard title="Team leader">
              <AppInput label="First name" placeholder="Enter first name" value={form.leaderFirstName} onChangeText={(value) => updateField('leaderFirstName', value)} autoCapitalize="words" errorMessage={errors.leaderFirstName} />
              <AppInput label="Last name" placeholder="Enter last name" value={form.leaderLastName} onChangeText={(value) => updateField('leaderLastName', value)} autoCapitalize="words" errorMessage={errors.leaderLastName} />
              <AppInput label="Email" placeholder="name@example.com" value={form.leaderEmail} onChangeText={(value) => updateField('leaderEmail', value)} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} errorMessage={errors.leaderEmail} />
              <AppInput label="Contact number" placeholder="Enter contact number" value={form.leaderContactNumber} onChangeText={(value) => updateField('leaderContactNumber', value)} keyboardType="phone-pad" errorMessage={errors.leaderContactNumber} />
            </AppCard>

            <AppCard title="Team members" description="Add member details if you have them. No team size limit is applied here.">
              {form.members.map((member, index) => (
                <View key={member.id} style={styles.member}>
                  <View style={styles.memberHeading}>
                    <Text style={[styles.memberTitle, { color: colors.text }]}>Member {index + 1}</Text>
                    <Pressable accessibilityRole="button" accessibilityLabel={`Remove member ${index + 1}`} onPress={() => removeMember(member.id)} style={styles.remove}>
                      <MaterialCommunityIcons name="delete-outline" size={19} color={colors.error} />
                      <Text style={[styles.removeText, { color: colors.error }]}>Remove</Text>
                    </Pressable>
                  </View>
                  <AppInput label="First name" placeholder="Enter first name" value={member.firstName} onChangeText={(value) => updateMember(member.id, 'firstName', value)} autoCapitalize="words" errorMessage={errors.members?.[member.id]?.firstName} />
                  <AppInput label="Last name" placeholder="Enter last name" value={member.lastName} onChangeText={(value) => updateMember(member.id, 'lastName', value)} autoCapitalize="words" errorMessage={errors.members?.[member.id]?.lastName} />
                  <AppInput label="Email" placeholder="name@example.com" value={member.email} onChangeText={(value) => updateMember(member.id, 'email', value)} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} errorMessage={errors.members?.[member.id]?.email} />
                  <AppInput label="Contact number (optional)" placeholder="Enter contact number" value={member.contactNumber} onChangeText={(value) => updateMember(member.id, 'contactNumber', value)} keyboardType="phone-pad" errorMessage={errors.members?.[member.id]?.contactNumber} />
                </View>
              ))}
              <AppButton title="Add team member" variant="outline" onPress={addMember} fullWidth />
            </AppCard>

            {notice && <AppToast variant={notice.variant} message={notice.message} autoDismissMs={0} onDismiss={() => setNotice(null)} />}
            <AppButton title="Prepare team preview" onPress={createPreview} fullWidth />

            {preview && (
              <AppCard variant="information" title="Team registration preview" description="Preview only. The backend is not connected, so this is not a submitted registration.">
                <PreviewRow label="Team" value={preview.teamName.trim()} colors={colors} />
                <PreviewRow label="Competition" value={preview.competition.trim()} colors={colors} />
                <PreviewRow label="Institution" value={preview.institution.trim()} colors={colors} />
                <PreviewRow label="Leader" value={`${preview.leaderFirstName.trim()} ${preview.leaderLastName.trim()} · ${preview.leaderEmail}`} colors={colors} />
                <PreviewRow label="Additional members" value={String(preview.members.length)} colors={colors} />
                {preview.members.map((member, index) => <PreviewRow key={member.id} label={`Member ${index + 1}`} value={`${member.firstName.trim()} ${member.lastName.trim()} · ${member.email}`} colors={colors} />)}
              </AppCard>
            )}
            {preview && (
              <AppCard variant="information" title="Payment screen previews" description="These screens use sample payment values. No payment will be processed.">
                <AppButton title="Preview payment success" onPress={() => router.push({ pathname: '/competitions/payment-success', params: { eventName: preview.competition.trim(), registrationType: 'Team', participantName: `${preview.leaderFirstName.trim()} ${preview.leaderLastName.trim()}`, participantEmail: preview.leaderEmail, participantPhone: preview.leaderContactNumber.trim(), teamName: preview.teamName.trim() } })} fullWidth />
                <AppButton title="Preview payment failure" variant="outline" onPress={() => router.push({ pathname: '/competitions/payment-failure', params: { eventName: preview.competition.trim(), registrationType: 'Team', participantName: `${preview.leaderFirstName.trim()} ${preview.leaderLastName.trim()}`, participantEmail: preview.leaderEmail, participantPhone: preview.leaderContactNumber.trim(), teamName: preview.teamName.trim() } })} fullWidth />
              </AppCard>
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

export default function TeamRegistrationScreen() {
  return <ThemeProvider initialMode="light"><TeamRegistrationContent /></ThemeProvider>;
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
  member: { borderTopWidth: 1, borderTopColor: '#E7EDF2', paddingTop: 12, gap: 8 },
  memberHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  memberTitle: { fontSize: 14, fontWeight: '800' },
  remove: { minHeight: 38, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8 },
  removeText: { fontSize: 12, fontWeight: '700' },
  previewRow: { fontSize: 14, lineHeight: 20 },
  previewLabel: { fontWeight: '700' },
});
