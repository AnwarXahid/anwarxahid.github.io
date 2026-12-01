import { describe, expect, it } from 'vitest';
import library from '../engineering-field-guide/content/library.json';

describe('Engineering Field Guide curriculum', () => {
  it('preserves all 152 entries, including the required section counts', () => {
    expect(library.items.length).toBeGreaterThanOrEqual(152);
    expect(new Set(library.items.map((item) => item.id)).size).toBe(library.items.length);
    const counts = Object.fromEntries(library.sections.map((section) => [section, library.items.filter((item) => item.section === section).length]));
    for (const [section, minimum] of Object.entries({
      'System design': 30, Databases: 15, Algorithms: 23, 'Coding & engineering': 13,
      'Coding problems': 40, 'Design cases': 12, 'SQL practice': 8,
      'Behavioral & leadership': 5, 'Portfolio projects': 6,
    })) expect(counts[section]).toBeGreaterThanOrEqual(minimum);
  });

  it('keeps every concept link resolvable and both coding collections intact', () => {
    const ids = new Set(library.items.map((item) => item.id));
    for (const item of library.items) for (const link of item.links) expect(ids.has(link), `${item.id} → ${link}`).toBe(true);
    expect(library.items.filter((item) => item.section === 'Coding problems' && item.language === 'python' && item.code).length).toBeGreaterThanOrEqual(40);
    expect(library.items.filter((item) => item.section === 'SQL practice' && item.language === 'sql' && item.code).length).toBeGreaterThanOrEqual(8);
    expect(library.items.filter((item) => item.section === 'Design cases' && item.diagram).length).toBeGreaterThanOrEqual(12);
  });

  it('keeps study content as text and includes examples, recall and explanations', () => {
    for (const item of library.items) {
      expect(item.title).toBeTruthy(); expect(item.question).toBeTruthy(); expect(item.answer).toBeTruthy();
      expect(item.why).toBeTruthy(); expect(item.idea).toBeTruthy();
      for (const value of [item.title, item.why, item.idea, item.example, item.answer, item.code]) {
        if (value) expect(value).not.toMatch(/<script\b/i);
      }
    }
  });
});

describe('Core Recap lessons', () => {
  const theory = new Set(['System design', 'Databases', 'Algorithms', 'Coding & engineering']);
  it('gives every theory note a full lesson: definition, origin, explanation, analogy, worked example, mistakes, takeaways', () => {
    for (const item of library.items.filter((i) => theory.has(i.section))) {
      const lesson = (item as { lesson?: Record<string, unknown> }).lesson as
        | { definition: string; origin: string; explain: string[]; analogy: string; example: { title: string; steps: string[] }; mistakes: string[]; takeaways: string[] }
        | undefined;
      expect(lesson, item.id).toBeDefined();
      expect(lesson!.definition.length, item.id).toBeGreaterThan(60);
      expect(lesson!.origin.length, item.id).toBeGreaterThan(60);
      expect(lesson!.explain.length, item.id).toBeGreaterThanOrEqual(3);
      expect(lesson!.analogy, item.id).toBeTruthy();
      expect(lesson!.example.steps.length, item.id).toBeGreaterThanOrEqual(4);
      expect(lesson!.mistakes.length, item.id).toBeGreaterThanOrEqual(2);
      expect(lesson!.takeaways.length, item.id).toBeGreaterThanOrEqual(3);
      expect(JSON.stringify(lesson), item.id).not.toMatch(/<script\b/i);
    }
  });
});

describe('Core Recap review scheduler', () => {
  it('climbs the box ladder on success and resets on a lapse', async () => {
    const { schedule, enroll, isDue, statusFor, addDays } = await import('../src/features/engineering/srs');
    const day = '2026-11-30';
    const fresh = enroll(day);
    expect(fresh.due).toBe('2026-12-01');
    expect(isDue(fresh, day)).toBe(false);
    const good = schedule(fresh, 'good', day);
    expect(good).toMatchObject({ box: 1, due: '2026-12-01', reps: 1, lapses: 0 });
    const easy = schedule(good, 'easy', day);
    expect(easy).toMatchObject({ box: 3, due: addDays(day, 7) });
    expect(statusFor(easy)).toBe('Review');
    const again = schedule(easy, 'again', day);
    expect(again).toMatchObject({ box: 0, due: day, lapses: 1 });
    expect(isDue(again, day)).toBe(true);
    let card = fresh;
    for (let i = 0; i < 8; i++) card = schedule(card, 'good', day);
    expect(card.box).toBe(6);
    expect(statusFor(card)).toBe('Mastered');
  });

  it('counts a streak across consecutive days, including across month ends', async () => {
    const { streak } = await import('../src/features/engineering/srs');
    expect(streak({ '2026-11-29': 3, '2026-11-30': 1, '2026-12-01': 4 }, '2026-12-01')).toBe(3);
    expect(streak({ '2026-11-30': 2 }, '2026-12-01')).toBe(1);
    expect(streak({ '2026-11-28': 2 }, '2026-12-01')).toBe(0);
  });
});
