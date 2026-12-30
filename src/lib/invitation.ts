export function makeInvitationReference(now = Date.now()): string {
  return `GLD-${Math.trunc(now).toString(36).toUpperCase()}`;
}

export function makeFriendInvitationMessage(inviterName: string, reference: string): string {
  const name = inviterName.trim() || 'A friend';
  return [
    `Hi! ${name} is using GUILD to coordinate shared expenses and would like to add you to their local circle.`,
    '',
    'Reply with the name you would like them to use. Sharing a UPI ID is optional and can be done later if you want payment requests prepared for you.',
    '',
    'GUILD does not have account linking or online invitations yet. This message does not create an account or add you automatically; the organiser will add your details on their device.',
    '',
    `Message reference: ${reference}`,
  ].join('\n');
}
