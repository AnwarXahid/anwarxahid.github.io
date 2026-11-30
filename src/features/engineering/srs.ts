// Small Leitner-style spaced-repetition scheduler for Core Recap.
// Each card climbs a box ladder; a higher box means a longer gap before the next recall.

export type Rating = 'again' | 'hard' | 'good' | 'easy';
export type Card = { box: number; due: string; reps: number; lapses: number };

/** Days until the next review for each box. */
export const INTERVALS = [0, 1, 3, 7, 14, 30, 60] as const;
export const MAX_BOX = INTERVALS.length - 1;

export function dayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(key: string, days: number): string {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + days));
}

export function nextBox(card: Card | undefined, rating: Rating): number {
  const box = card?.box ?? 0;
  if (rating === 'again') return 0;
  if (rating === 'hard') return Math.max(1, box);
  if (rating === 'good') return Math.min(MAX_BOX, box + 1);
  return Math.min(MAX_BOX, box + 2);
}

export function gapDays(card: Card | undefined, rating: Rating): number {
  if (rating === 'again') return 0;
  const box = nextBox(card, rating);
  // "Hard" repeats the current gap (at least a day) instead of growing it.
  return rating === 'hard' ? Math.max(1, Math.round(INTERVALS[box] / 2)) : INTERVALS[box];
}

export function schedule(card: Card | undefined, rating: Rating, today = dayKey()): Card {
  return {
    box: nextBox(card, rating),
    due: addDays(today, gapDays(card, rating)),
    reps: (card?.reps ?? 0) + 1,
    lapses: (card?.lapses ?? 0) + (rating === 'again' && card ? 1 : 0),
  };
}

/** A fresh card that is first due tomorrow, after the reader has studied the note. */
export function enroll(today = dayKey()): Card {
  return { box: 0, due: addDays(today, 1), reps: 0, lapses: 0 };
}

export function isDue(card: Card | undefined, today = dayKey()): boolean {
  return Boolean(card && card.due <= today);
}

export function statusFor(card: Card | undefined): 'Learning' | 'Review' | 'Mastered' {
  if (!card || card.box < 2) return 'Learning';
  return card.box >= 5 ? 'Mastered' : 'Review';
}

export function formatGap(days: number): string {
  if (days <= 0) return 'now';
  if (days === 1) return '1 day';
  if (days < 30) return `${days} days`;
  const months = Math.round(days / 30);
  return months === 1 ? '1 month' : `${months} months`;
}

/** Consecutive days with at least one review, ending today (or yesterday if today is still empty). */
export function streak(log: Record<string, number>, today = dayKey()): number {
  let day = log[today] ? today : addDays(today, -1);
  let count = 0;
  while (log[day]) {
    count += 1;
    day = addDays(day, -1);
  }
  return count;
}
