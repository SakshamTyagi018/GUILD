import { describe, expect, it } from 'vitest';
import { makeFriendInvitationMessage, makeInvitationReference } from '../src/lib/invitation';

describe('friend invitation message', () => {
  it('creates a unique local conversation reference without an account ID', () => {
    expect(makeInvitationReference(1000)).not.toBe(makeInvitationReference(1001));
  });

  it('explains that an invite is not account linking or acceptance', () => {
    const message = makeFriendInvitationMessage('Arun', 'GLD-SAMPLE');
    expect(message).toContain('Arun');
    expect(message).toContain('does not create an account');
    expect(message).toContain('does not have account linking');
    expect(message).toContain('GLD-SAMPLE');
    expect(message).not.toContain('upi://');
  });
});
