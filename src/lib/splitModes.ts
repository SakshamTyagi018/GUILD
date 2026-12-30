import { toPaise } from './flexpay';
import type { BillItem } from '../types';
import type { Share } from './split';

function distributeByWeights(totalPaise: number, ids: string[], weights: number[]): Share[] {
  if (ids.length !== weights.length || weights.some(weight => !Number.isSafeInteger(weight) || weight < 0)) {
    throw new Error('Split weights are invalid.');
  }
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  if (totalWeight === 0) {
    if (totalPaise === 0) return ids.map(id => ({ id, cents: 0 }));
    throw new Error('A positive amount needs at least one assigned member.');
  }

  const exact = weights.map(weight => totalPaise * weight / totalWeight);
  const shares = exact.map(Math.floor);
  let remaining = totalPaise - shares.reduce((sum, share) => sum + share, 0);
  const order = exact.map((value, index) => ({ index, fraction: value - shares[index] }))
    .sort((a, b) => b.fraction - a.fraction || a.index - b.index);
  for (let i = 0; i < order.length && remaining > 0; i += 1, remaining -= 1) shares[order[i].index] += 1;
  return ids.map((id, index) => ({ id, cents: shares[index] }));
}

export function percentageSplit(totalRupees: number, allocations: Array<{ id: string; percentage: number }>): Share[] {
  const totalPaise = toPaise(totalRupees);
  if (allocations.length === 0 || new Set(allocations.map(item => item.id)).size !== allocations.length) {
    throw new Error('Choose at least one unique participant.');
  }
  const weights = allocations.map(item => {
    if (!Number.isFinite(item.percentage) || item.percentage < 0 || item.percentage > 100) throw new Error('Percentages must be from 0 to 100.');
    const basisPoints = Math.round(item.percentage * 100);
    if (Math.abs(item.percentage * 100 - basisPoints) > 1e-7) throw new Error('Use no more than two decimal places for percentages.');
    return basisPoints;
  });
  if (weights.reduce((sum, value) => sum + value, 0) !== 10000) throw new Error('Percentages must add up to exactly 100%.');
  return distributeByWeights(totalPaise, allocations.map(item => item.id), weights);
}

export function itemWiseSplit(totalRupees: number, items: BillItem[], taxRupees = 0, participantIds?: string[]): Share[] {
  const totalPaise = toPaise(totalRupees);
  const taxPaise = toPaise(taxRupees);
  if (items.length === 0) throw new Error('Add at least one bill item.');
  const ids = participantIds ?? [...new Set(items.flatMap(item => item.friendIds))];
  if (ids.length === 0 || new Set(ids).size !== ids.length) throw new Error('Choose unique participants for the item split.');
  const shares = new Map(ids.map(id => [id, 0]));
  let subtotalPaise = 0;

  for (const item of items) {
    if (!item.name.trim() || !Number.isSafeInteger(item.quantity) || item.quantity < 1) throw new Error('Each item needs a name and a whole-number quantity.');
    const itemTotal = toPaise(item.unitAmount) * item.quantity;
    if (!Number.isSafeInteger(itemTotal) || itemTotal <= 0) throw new Error('Item price must be greater than zero.');
    const assigned = [...new Set(item.friendIds)];
    if (assigned.length === 0 || assigned.some(id => !shares.has(id))) throw new Error('Assign each item to selected group members.');
    const itemShares = distributeByWeights(itemTotal, assigned, assigned.map(() => 1));
    for (const share of itemShares) shares.set(share.id, (shares.get(share.id) ?? 0) + share.cents);
    subtotalPaise += itemTotal;
  }

  if (subtotalPaise + taxPaise !== totalPaise) throw new Error('Items plus tax must equal the bill total exactly.');
  if (taxPaise > 0) {
    const taxShares = distributeByWeights(taxPaise, ids, ids.map(id => shares.get(id) ?? 0));
    for (const share of taxShares) shares.set(share.id, (shares.get(share.id) ?? 0) + share.cents);
  }
  return ids.map(id => ({ id, cents: shares.get(id) ?? 0 }));
}
