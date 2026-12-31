export const SAMPLE_PAYMENT = Object.freeze({
  eventName: 'NEWTOZ Innovation Challenge 2026',
  registrationType: 'Individual',
  participantName: 'Sample Participant',
  participantEmail: 'participant@example.com',
  participantPhone: '',
  teamName: '',
  amount: 2500,
  currency: 'LKR',
  transactionReference: 'SAMPLE-TXN-EVT030-001',
  paymentDate: '30 Dec 2026',
  registrationReference: 'SAMPLE-REG-EVT030-001',
});

function paramValue(params, key, fallback) {
  const value = params?.[key];
  const text = Array.isArray(value) ? value[0] : value;
  return typeof text === 'string' && text.trim() ? text.trim() : fallback;
}

export function getPaymentPreview(params, status = 'success') {
  return {
    eventName: paramValue(params, 'eventName', SAMPLE_PAYMENT.eventName),
    registrationType: paramValue(params, 'registrationType', SAMPLE_PAYMENT.registrationType),
    participantName: paramValue(params, 'participantName', SAMPLE_PAYMENT.participantName),
    participantEmail: paramValue(params, 'participantEmail', SAMPLE_PAYMENT.participantEmail),
    participantPhone: paramValue(params, 'participantPhone', SAMPLE_PAYMENT.participantPhone),
    teamName: paramValue(params, 'teamName', SAMPLE_PAYMENT.teamName),
    amount: SAMPLE_PAYMENT.amount,
    currency: SAMPLE_PAYMENT.currency,
    transactionReference: SAMPLE_PAYMENT.transactionReference,
    paymentDate: SAMPLE_PAYMENT.paymentDate,
    registrationReference: SAMPLE_PAYMENT.registrationReference,
    status,
  };
}

export function paymentRouteParams(payment) {
  return {
    eventName: payment.eventName,
    registrationType: payment.registrationType,
    participantName: payment.participantName,
    participantEmail: payment.participantEmail,
    participantPhone: payment.participantPhone || '',
    teamName: payment.teamName || '',
  };
}

export function formatPaymentAmount(payment) {
  return `${payment.currency} ${Number(payment.amount).toFixed(2)}`;
}

export function createEmailReceiptTemplate(payment) {
  const status = payment.status === 'success' ? 'Paid (sample)' : 'Failed (sample)';
  return {
    subject: `Sample payment receipt — ${payment.eventName}`,
    body: [
      `Hello ${payment.participantName},`,
      '',
      `This is a sample receipt preview for ${payment.eventName}.`,
      `Payment status: ${status}`,
      `Amount: ${formatPaymentAmount(payment)}`,
      `Transaction reference: ${payment.transactionReference}`,
      `Payment date: ${payment.paymentDate}`,
      `Registration reference: ${payment.registrationReference}`,
      '',
      'This preview was not sent and does not represent a real payment.',
    ].join('\n'),
  };
}

export function createSmsReceiptTemplate(payment) {
  const status = payment.status === 'success' ? 'PAID (sample)' : 'FAILED (sample)';
  return `NEWTOZ sample: ${payment.participantName}, ${payment.eventName}. ${status}; ${formatPaymentAmount(payment)}. Txn ${payment.transactionReference}; Reg ${payment.registrationReference}.`;
}
