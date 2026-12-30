import type { PayState } from '../types';
export type VerificationResult = { verified: boolean; providerReference?: string };
export interface PaymentVerifier {
  verify(sessionReference: string, friendId: string, amount: number): Promise<VerificationResult>;
}
export class UnavailablePaymentVerifier implements PaymentVerifier {
  async verify(): Promise<VerificationResult> {
    throw new Error('Payment verification is unavailable until an eligible provider is integrated.');
  }
}
export function paymentTransition(current: PayState, action: 'report' | 'verify' | 'reset'): PayState {
  if (action === 'report') return current === 'verified' ? current : 'reported';
  if (action === 'reset') return current === 'verified' ? current : 'pending';
  if (current !== 'reported') throw new Error('Only a reported payment can be verified.');
  return 'verified';
}
