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
