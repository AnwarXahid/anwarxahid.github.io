import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

export const citationSnapshot = {
  count: 50,
  checkedOn: '2026-12-12',
  source: 'https://scholar.google.com/citations?user=_ze57HEAAAAJ&hl=en',
};

export interface Publication {
  title: string;
  authors: string;
  topic: string;
  year: number;
  venue: string;
  url: string;
  details: string;
  code?: string;
  slides?: string;
  thumbnail: string;
  thumbnailAlt: string;
}

const publicationDir = path.resolve('_publications');
export const papers: Publication[] = fs.readdirSync(publicationDir)
  .filter(name => name.endsWith('.md'))
  .map(name => {
    const { data } = matter(fs.readFileSync(path.join(publicationDir, name), 'utf8'));
    return {
      title: data.title,
      authors: data.authors,
      topic: data.topic ?? data.cover_label ?? 'Research',
      year: new Date(data.date).getUTCFullYear(),
      venue: data.venue,
      url: data.paperurl,
      details: data.permalink,
      code: data.code,
      slides: data.slides,
      thumbnail: data.thumbnail ?? '/media/catalog/guards.svg',
      thumbnailAlt: data.thumbnail_alt ?? '',
    };
  }).sort((a, b) => b.year - a.year || a.title.localeCompare(b.title));

interface Project {
  name: string;
  focus: string;
  summary: string;
  href: string;
  visual: string;
  alt: string;
}

export const projects: Project[] = [
  {
    name: 'Today’s AI',
    focus: 'AI literacy',
    summary: 'A searchable directory and learning platform for people finding their first AI tools.',
    href: 'https://todaysai.ai/',
    visual: 'discovery',
    alt: 'Layers of search results in a tool directory.',
  },
  {
    name: 'Soft Assertions',
    focus: 'ML testing',
    summary: 'A fuzzer that learns runtime checks and searches for inputs that make numerical errors surface.',
    href: 'https://github.com/ISU-PAAL/soft-assertion-fuzzer',
    visual: 'guards',
    alt: 'A numerical signal crosses its guard band.',
  },
  {
    name: 'Varity',
    focus: 'GPU portability',
    summary: 'HIP code generation for testing how the same floating-point program behaves on different GPUs.',
    href: 'https://github.com/LLNL/Varity/tree/feature-hip-generation',
    visual: 'gpu',
    alt: 'Two GPU chips connected by parallel test signals.',
  },
  {
    name: 'OpenMath Studio',
    focus: 'Math notebook',
    summary: 'Solve expressions, graph functions, and keep your math notes in a browser workspace.',
    href: '/math/',
    visual: 'math',
    alt: 'A mathematical surface traced by a set of plotted curves.',
  },
  {
    name: 'Text Compare',
    focus: 'Developer tool',
    summary: 'Inspect additions and deletions between two texts, with differences computed on your device.',
    href: '/services/text-compare/',
    visual: 'diff',
    alt: 'Matching lines connect two revisions of a document.',
  },
  {
    name: 'Unsupervised Lab',
    focus: 'Tool collection',
    summary: 'An open workbench of small utilities for images, text, and PDFs, alongside original browser games.',
    href: '/lab/',
    visual: 'lab',
    alt: 'Image, document, and graphics tools arranged on a workbench.',
  },
];
