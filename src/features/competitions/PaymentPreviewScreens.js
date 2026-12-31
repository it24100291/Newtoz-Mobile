import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as SMS from 'expo-sms';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton, AppCard, AppToast } from '../../components/ui';
import { BrandMark } from '../../components/BrandMark';
import { ThemeProvider, useAppTheme } from '../../theme/ThemeProvider';
import {
  createEmailReceiptTemplate,
  createSmsReceiptTemplate,
  formatPaymentAmount,
  getPaymentPreview,
  paymentRouteParams,
} from './paymentPreview';

function PaymentPreviewPage({ children }) {
  const { theme } = useAppTheme();
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

function BackLink({ title = 'Competition registration' }) {
  const { theme } = useAppTheme();
  return (
    <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.back}>
      <MaterialCommunityIcons name="arrow-left" size={20} color={theme.colors.primary} />
      <Text style={[styles.backText, { color: theme.colors.primary }]}>{title}</Text>
    </Pressable>
  );
}

function DetailRow({ label, value }) {
  const { theme } = useAppTheme();
  return (
    <View style={[styles.detailRow, { borderBottomColor: theme.colors.border }]}>
      <Text style={[styles.detailLabel, { color: theme.colors.textMuted }]}>{label}</Text>
      <Text selectable style={[styles.detailValue, { color: theme.colors.text }]}>{value}</Text>
    </View>
  );
}

function PaymentSuccessContent() {
  const params = useLocalSearchParams();
  const payment = getPaymentPreview(params, 'success');
  const [opening, setOpening] = useState(false);

  function openRegistration() {
    if (opening) return;
    setOpening(true);
    router.push({ pathname: '/competitions/registration-preview', params: paymentRouteParams(payment) });
  }

  function openReceipts() {
    if (opening) return;
    setOpening(true);
    router.push({ pathname: '/competitions/receipt-preview', params: { ...paymentRouteParams(payment), status: payment.status } });
  }

  return (
    <PaymentPreviewPage>
      <BackLink />
      <BrandMark />
      <View style={styles.successHeading}>
        <MaterialCommunityIcons name="check-circle" size={42} color="#248361" />
        <Text style={[styles.title, { color: '#176344' }]}>Payment successful</Text>
      </View>
      <AppCard variant="information" title="Sample success preview" description="Sample payment details only. No real payment was processed." />
      <AppCard title="Event and participant">
        <DetailRow label="Event / competition" value={payment.eventName} />
        <DetailRow label="Registration type" value={payment.registrationType} />
        {payment.teamName ? <DetailRow label="Team" value={payment.teamName} /> : null}
        <DetailRow label="Participant" value={payment.participantName} />
        <DetailRow label="Email" value={payment.participantEmail} />
      </AppCard>
      <AppCard title="Payment and ticket references">
        <DetailRow label="Amount" value={formatPaymentAmount(payment)} />
        <DetailRow label="Transaction reference" value={payment.transactionReference} />
        <DetailRow label="Payment date" value={payment.paymentDate} />
        <DetailRow label="Registration / ticket reference" value={payment.registrationReference} />
      </AppCard>
      <AppButton title="View registration" onPress={openRegistration} loading={opening} fullWidth />
      <AppButton title="Preview email and SMS receipts" variant="outline" onPress={openReceipts} disabled={opening} fullWidth />
      <AppButton title="Return to previous screen" variant="outline" onPress={() => router.back()} disabled={opening} fullWidth />
    </PaymentPreviewPage>
  );
}

function PaymentFailureContent() {
  const params = useLocalSearchParams();
  const payment = getPaymentPreview(params, 'failed');
  const [retryHandled, setRetryHandled] = useState(false);
  const [notice, setNotice] = useState(null);
  const failureReason = typeof params.failureReason === 'string' && params.failureReason.trim()
    ? params.failureReason.trim()
    : 'Sample failure preview. No payment gateway request was made.';

  function retryPayment() {
    if (retryHandled) return;
    setRetryHandled(true);
    setNotice({
      variant: 'information',
      message: 'Payment retry is unavailable because no payment gateway is connected. No payment was attempted.',
    });
  }

  return (
    <PaymentPreviewPage>
      <BackLink />
      <BrandMark />
      <View style={styles.successHeading}>
        <MaterialCommunityIcons name="close-circle" size={42} color="#B6424B" />
        <Text style={[styles.title, { color: '#983742' }]}>Payment not completed</Text>
      </View>
      <AppCard variant="information" title="Sample failure preview" description="This is a UI preview, not a real payment failure." />
      <AppCard title="Payment details">
        <DetailRow label="Event / competition" value={payment.eventName} />
        <DetailRow label="Participant" value={payment.participantName} />
        <DetailRow label="Amount" value={formatPaymentAmount(payment)} />
        <DetailRow label="Failure reason" value={failureReason} />
        <DetailRow label="Transaction reference" value={payment.transactionReference} />
      </AppCard>
      {notice ? <AppToast variant={notice.variant} message={notice.message} autoDismissMs={0} onDismiss={() => setNotice(null)} /> : null}
      <AppButton title={retryHandled ? 'Retry unavailable' : 'Retry payment'} variant={retryHandled ? 'disabled' : 'primary'} disabled={retryHandled} onPress={retryPayment} fullWidth />
      <AppButton title="Preview failed email and SMS receipts" variant="outline" onPress={() => router.push({ pathname: '/competitions/receipt-preview', params: { ...paymentRouteParams(payment), status: payment.status } })} fullWidth />
      <AppButton title="Return to previous screen" variant="outline" onPress={() => router.back()} fullWidth />
    </PaymentPreviewPage>
  );
}

function RegistrationPreviewContent() {
  const params = useLocalSearchParams();
  const payment = getPaymentPreview(params, 'success');
  return (
    <PaymentPreviewPage>
      <BackLink />
      <BrandMark />
      <Text style={styles.title}>Registration preview</Text>
      <AppCard variant="information" title="Sample registration" description="This preview is not a submitted or saved registration." />
      <AppCard title="Registration details">
        <DetailRow label="Event / competition" value={payment.eventName} />
        <DetailRow label="Registration type" value={payment.registrationType} />
        {payment.teamName ? <DetailRow label="Team" value={payment.teamName} /> : null}
        <DetailRow label="Participant" value={payment.participantName} />
        <DetailRow label="Email" value={payment.participantEmail} />
        <DetailRow label="Registration / ticket reference" value={payment.registrationReference} />
      </AppCard>
      <AppButton title="Preview email and SMS receipts" onPress={() => router.push({ pathname: '/competitions/receipt-preview', params: { ...paymentRouteParams(payment), status: payment.status } })} fullWidth />
      <AppButton title="Return to previous screen" variant="outline" onPress={() => router.back()} fullWidth />
    </PaymentPreviewPage>
  );
}

function ReceiptPreviewContent() {
  const params = useLocalSearchParams();
  const status = params.status === 'failed' ? 'failed' : 'success';
  const payment = getPaymentPreview(params, status);
  const email = createEmailReceiptTemplate(payment);
  const sms = createSmsReceiptTemplate(payment);
  const actionLock = useRef(false);
  const [busyAction, setBusyAction] = useState(null);
  const [notice, setNotice] = useState(null);

  async function shareEmailReceipt() {
    if (actionLock.current) return;
    actionLock.current = true;
    setBusyAction('email');
    setNotice(null);
    try {
      const result = await Share.share({
        title: email.subject,
        subject: email.subject,
        message: `${email.subject}\n\n${email.body}`,
      }, { dialogTitle: 'Share email receipt' });
      setNotice(result.action === Share.dismissedAction
        ? { variant: 'information', message: 'The share sheet was cancelled. No email was sent.' }
        : { variant: 'information', message: 'Share handoff completed. Choose an email app to review and send the receipt; delivery is not confirmed.' });
    } catch {
      setNotice({ variant: 'error', message: 'Could not open the share sheet on this device.' });
    } finally {
      actionLock.current = false;
      setBusyAction(null);
    }
  }

  async function openSmsComposer() {
    if (actionLock.current) return;
    actionLock.current = true;
    setBusyAction('sms');
    setNotice(null);
    try {
      if (!(await SMS.isAvailableAsync())) {
        setNotice({ variant: 'error', message: 'SMS is not available on this device.' });
        return;
      }
      const addresses = payment.participantPhone ? [payment.participantPhone] : [];
      const result = await SMS.sendSMSAsync(addresses, sms);
      if (result.result === 'cancelled') {
        setNotice({ variant: 'information', message: 'The SMS composer was cancelled. No message was sent.' });
      } else if (result.result === 'sent') {
        setNotice({ variant: 'information', message: 'The SMS composer reported a send action. Carrier delivery is not confirmed.' });
      } else {
        setNotice({ variant: 'information', message: 'The SMS composer returned an unknown status. Message delivery is not confirmed.' });
      }
    } catch {
      setNotice({ variant: 'error', message: 'Could not open the SMS composer on this device.' });
    } finally {
      actionLock.current = false;
      setBusyAction(null);
    }
  }

  return (
    <PaymentPreviewPage>
      <BackLink />
      <BrandMark />
      <Text style={styles.title}>Receipt previews</Text>
      <AppCard variant="information" title="Preview only" description="These are local templates. No email or SMS was sent." />
      <AppCard title="Email receipt preview" description={`To: ${payment.participantEmail}`}>
        <Text style={styles.receiptSubject}>Subject: {email.subject}</Text>
        <Text selectable style={styles.receiptBody}>{email.body}</Text>
        <AppButton title="Open email/share handoff" onPress={shareEmailReceipt} loading={busyAction === 'email'} disabled={busyAction !== null} fullWidth />
      </AppCard>
      <AppCard title="SMS receipt preview" description="Concise sample message">
        <Text selectable style={styles.receiptBody}>{sms}</Text>
        <AppButton title="Open SMS composer" variant="outline" onPress={openSmsComposer} loading={busyAction === 'sms'} disabled={busyAction !== null} fullWidth />
      </AppCard>
      {notice ? <AppToast variant={notice.variant} message={notice.message} autoDismissMs={0} onDismiss={() => setNotice(null)} /> : null}
      <AppButton title="Return to previous screen" variant="outline" onPress={() => router.back()} fullWidth />
    </PaymentPreviewPage>
  );
}

export function PaymentSuccessScreen() {
  return <ThemeProvider initialMode="light"><PaymentSuccessContent /></ThemeProvider>;
}

export function PaymentFailureScreen() {
  return <ThemeProvider initialMode="light"><PaymentFailureContent /></ThemeProvider>;
}

export function RegistrationPreviewScreen() {
  return <ThemeProvider initialMode="light"><RegistrationPreviewContent /></ThemeProvider>;
}

export function ReceiptPreviewScreen() {
  return <ThemeProvider initialMode="light"><ReceiptPreviewContent /></ThemeProvider>;
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  page: { flexGrow: 1, padding: 20, paddingBottom: 32 },
  content: { width: '100%', maxWidth: 560, alignSelf: 'center', gap: 15 },
  back: { minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: 7 },
  backText: { fontSize: 13, fontWeight: '700' },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '800', letterSpacing: -0.5 },
  successHeading: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  detailRow: { gap: 3, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 7 },
  detailLabel: { fontSize: 12, fontWeight: '700' },
  detailValue: { fontSize: 14, lineHeight: 20 },
  receiptSubject: { fontSize: 14, lineHeight: 20, fontWeight: '700' },
  receiptBody: { color: '#344054', fontSize: 13, lineHeight: 20 },
});
