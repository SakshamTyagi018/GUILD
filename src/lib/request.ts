import { makeUpiLink } from './upi';

export type PaymentRequestDetails = {
  sessionRef: string;
  sessionName: string;
  memberName: string;
  organiserName: string;
  organiserVpa?: string;
  originalAmount: number;
  amountRequested: number;
  remainingAmount: number;
};

export function makeGuildRequestLink(details: PaymentRequestDetails): string {
  const params = new URLSearchParams({
    ref: details.sessionRef,
    session: details.sessionName,
    member: details.memberName,
    organiser: details.organiserName,
    original: details.originalAmount.toFixed(2),
    amount: details.amountRequested.toFixed(2),
    remaining: details.remainingAmount.toFixed(2),
  });
  if (details.organiserVpa) params.set('vpa', details.organiserVpa);
  return `guild:///request?${params.toString()}`;
}

export function makeRequestMessage(details: PaymentRequestDetails): string {
  const requestLink = makeGuildRequestLink(details);
  return [
    `Hi ${details.memberName},`,
    `Your share for ${details.sessionName} is ₹${details.originalAmount.toFixed(2)}.`,
    `Amount requested now: ₹${details.amountRequested.toFixed(2)}.`,
    `Remaining after this request: ₹${details.remainingAmount.toFixed(2)}.`,
    `Organiser: ${details.organiserName}.`,
    `Reference: ${details.sessionRef}.`,
    details.organiserVpa ? `UPI ID: ${details.organiserVpa}. Open GUILD to review, then use the separate UPI action.` : 'Open GUILD to review the request and ask the organiser for payment instructions.',
    `GUILD request: ${requestLink}`,
    'Please authorise any payment yourself and let the organiser know after paying. This message does not confirm settlement.',
  ].join('\n\n');
}

export function makeRequestUpiUri(details: PaymentRequestDetails): string {
  if (!details.organiserVpa) throw new Error('The organiser has not added a UPI ID.');
  if (!Number.isFinite(details.amountRequested) || details.amountRequested <= 0) throw new Error('Payment amount must be greater than zero.');
  return makeUpiLink({ vpa: details.organiserVpa, name: details.organiserName, amount: details.amountRequested, note: `GUILD ${details.sessionRef}` });
}
