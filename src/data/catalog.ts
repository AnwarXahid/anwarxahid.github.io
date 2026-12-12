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
