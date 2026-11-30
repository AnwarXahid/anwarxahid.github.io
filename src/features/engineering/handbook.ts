import MarkdownIt from 'markdown-it';

export type Handbook = { html: string; toc: { id: string; title: string }[] };

const slug = (text: string) =>
  text.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Renders the long-form handbook at build time. Raw HTML in the source is escaped, not trusted. */
export function renderHandbook(source: string): Handbook {
  const md = new MarkdownIt({ html: false, linkify: true, typographer: true });
  const toc: Handbook['toc'] = [];
  const html = md
    .render(source.replace(/^# .*\n/, ''))
    .replace(/<(h2|h3)>(.*?)<\/\1>/g, (_m, tag: string, inner: string) => {
      const id = `hb-${slug(inner)}`;
      if (tag === 'h2') toc.push({ id, title: inner.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/^\d+\.\s*/, '') });
      return `<${tag} id="${id}">${inner}</${tag}>`;
    })
    .replace(/<a href="http/g, '<a target="_blank" rel="noreferrer" href="http');
  return { html, toc };
}
