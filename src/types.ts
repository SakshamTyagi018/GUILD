export type Friend = { id: string; name: string; upiId?: string; initials: string; color: string; phoneNumber?: string; contactId?: string };
export type ContributionState = 'reported' | 'verified';
export type Contribution = { id: string; reference: string; amount: number; createdAt: string; state: ContributionState };
export type SplitMode = 'equal' | 'custom' | 'percentage' | 'items';
export type BillItem = { id: string; name: string; unitAmount: number; quantity: number; friendIds: string[] };
export type GuildGroup = { id: string; name: string; memberIds: string[]; emoji: string };
export type PayState = 'pending' | 'reported' | 'verified';
export type SplitLine = { friendId: string; amount: number; state: PayState; contributions?: Contribution[] };
export type Session = {
  id: string; ref: string; merchant: string; payeeVpa?: string; total: number; createdAt: string;
  lines: SplitLine[]; closed?: boolean; groupId?: string; splitMode?: SplitMode; items?: BillItem[]; tax?: number;
  organiserName?: string; organiserVpa?: string;
};
export type Profile = { name: string; upiId: string };
export type GuildData = { friends: Friend[]; groups: GuildGroup[]; sessions: Session[]; profile: Profile };
