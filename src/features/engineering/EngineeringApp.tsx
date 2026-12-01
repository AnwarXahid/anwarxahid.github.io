import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, BookOpenText, Boxes, Brain, CalendarCheck, Check, CodeXml,
  Database, GitBranch, House, Layers, Lightbulb, Menu, Moon, Network, Rocket, Search, Sun, Table2, Users, Wrench, X,
} from 'lucide-react';
import { dayKey, enroll, formatGap, gapDays, isDue, schedule, statusFor, type Card, type Rating } from './srs';
import { FIGURES, LessonFigure } from './figures';
import type { Handbook } from './handbook';
import './engineering.css';

type LessonText = {
  definition: string; origin: string; explain: string[]; analogy: string;
  example: { title: string; steps: string[]; code?: string }; mistakes: string[]; takeaways: string[];
};
type Item = {
  id: string; section: string; title: string; level: string; why: string; idea: string; example?: string; trap?: string;
  question: string; answer: string; links: string[]; diagram?: string; complexity?: string; variant?: string;
  function?: string; cases?: unknown[]; language?: string; code?: string; imports?: string;
  requirements?: string; scale?: string; architecture?: string; flow?: string; failures?: string; expected?: unknown;
  lesson?: LessonText;
};
type Library = { version: string; sections: string[]; items: Item[]; paths: { title: string; ids: string[] }[]; references: { title: string; url: string }[] };
type State = {
  progress: Record<string, string>; bookmarks: string[]; notes: Record<string, string>; last: string;
  srs: Record<string, Card>; log: Record<string, number>;
};
type Route = { view: 'home' } | { view: 'review' } | { view: 'handbook' } | { view: 'saved' } | { view: 'topic'; key: string } | { view: 'lesson'; id: string };
type Topic = { key: string; label: string; blurb: string; icon: ReactNode; group: 'Theory' | 'Practice'; match: (item: Item) => boolean };

const STORE = 'engineering-field-guide-v1';
const THEME = 'engineering-theme';
const LEARNED = 'Mastered';
const STRUCTURES = new Set(['arrays', 'hashmap', 'heap', 'stack', 'graph', 'union', 'bloom', 'btree', 'lsm', 'trie']);
const empty: State = { progress: {}, bookmarks: [], notes: {}, last: '', srs: {}, log: {} };
const bySection = (section: string) => (item: Item) => item.section === section;

const TOPICS: Topic[] = [
  { key: 'system-design', label: 'System design', group: 'Theory', icon: <Network />, match: bySection('System design'), blurb: 'How large services stay fast, correct and available — from sizing a system to surviving failures.' },
  { key: 'databases', label: 'Databases', group: 'Theory', icon: <Database />, match: bySection('Databases'), blurb: 'How databases store, find and protect data: indexes, transactions, isolation and recovery.' },
  { key: 'algorithms', label: 'Algorithms', group: 'Theory', icon: <GitBranch />, match: bySection('Algorithms'), blurb: 'The core patterns behind efficient programs, each with a worked example and code.' },
  { key: 'data-structures', label: 'Data structures', group: 'Theory', icon: <Boxes />, match: (i) => STRUCTURES.has(i.id), blurb: 'Picking the right shape for your data, and why it matters.' },
  { key: 'engineering', label: 'Engineering practice', group: 'Theory', icon: <Wrench />, match: bySection('Coding & engineering'), blurb: 'What happens inside the machine and the team: memory, concurrency, testing, debugging.' },
  { key: 'coding', label: 'Coding problems', group: 'Practice', icon: <CodeXml />, match: bySection('Coding problems'), blurb: 'Try each one first, then reveal a hint, the approach and the code.' },
  { key: 'design-cases', label: 'Design cases', group: 'Practice', icon: <Layers />, match: bySection('Design cases'), blurb: 'Sketch the system yourself, then compare architecture and failure modes.' },
  { key: 'sql', label: 'SQL practice', group: 'Practice', icon: <Table2 />, match: bySection('SQL practice'), blurb: 'Write the query, then check edge cases and the expected result.' },
  { key: 'behavioral', label: 'Behavioral & leadership', group: 'Practice', icon: <Users />, match: bySection('Behavioral & leadership'), blurb: 'Honest, structured stories about ownership, conflict and judgment.' },
  { key: 'projects', label: 'Portfolio projects', group: 'Practice', icon: <Rocket />, match: bySection('Portfolio projects'), blurb: 'Build things that prove the theory, with measurable results.' },
];
// The course outline on the home page: each lesson appears once, under its own section.
const COURSE = TOPICS.filter((t) => t.group === 'Theory' && t.key !== 'data-structures');
const topicByKey = new Map(TOPICS.map((t) => [t.key, t]));
// Section topics come first so an item's "home" topic is its own section, not the data-structures view.
const homeTopic = (item: Item) => TOPICS.find((t) => t.key !== 'data-structures' && t.match(item)) ?? TOPICS[0];
const kindOf = (item: Item) => (item.language === 'python' ? 'code' : item.language === 'sql' ? 'sql' : item.section === 'Design cases' ? 'case' : 'concept');
const plain = (s: string) => s.replace(/\*\*|`/g, '');
const firstSentence = (s: string) => plain(s).split(/(?<=[.!?])\s/)[0];
const summaryOf = (item: Item) => (item.lesson ? firstSentence(item.lesson.definition) : item.why);

function parseRoute(hash: string, has: (id: string) => boolean): Route {
  const h = decodeURIComponent(hash.replace(/^#/, ''));
  if (h === 'review') return { view: 'review' };
  if (h === 'handbook') return { view: 'handbook' };
  if (h === 'saved') return { view: 'saved' };
  if (h.startsWith('topic/') && topicByKey.has(h.slice(6))) return { view: 'topic', key: h.slice(6) };
  if (has(h)) return { view: 'lesson', id: h };
  return { view: 'home' };
}
const routeHash = (r: Route) => (r.view === 'home' ? '' : r.view === 'topic' ? `#topic/${r.key}` : r.view === 'lesson' ? `#${encodeURIComponent(r.id)}` : `#${r.view}`);

/** Renders **bold** and `code` inside lesson text; everything else stays plain text. */
function Rich({ text }: { text: string }) {
  return <>{text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((p, i) =>
    p.length > 4 && p.startsWith('**') && p.endsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong>
      : p.length > 2 && p.startsWith('`') && p.endsWith('`') ? <code key={i}>{p.slice(1, -1)}</code> : p)}</>;
}

export default function EngineeringApp({ data, handbook }: { data: Library; handbook: Handbook }) {
  const itemMap = useMemo(() => new Map(data.items.map((i) => [i.id, i])), [data.items]);
  const [state, setState] = useState<State>(empty);
  const [loaded, setLoaded] = useState(false);
  const [route, setRoute] = useState<Route>({ view: 'home' });
  const [query, setQuery] = useState('');
  const [navOpen, setNavOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  const today = dayKey();

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORE);
      if (saved) setState({ ...empty, ...JSON.parse(saved) });
    } catch { /* corrupt storage: start fresh */ }
    setRoute(parseRoute(location.hash, (id) => itemMap.has(id)));
    setLoaded(true);
    const onPop = () => setRoute(parseRoute(location.hash, (id) => itemMap.has(id)));
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); searchRef.current?.focus(); }
      if (e.key === '/' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement)) { e.preventDefault(); searchRef.current?.focus(); }
    };
    addEventListener('popstate', onPop);
    addEventListener('keydown', onKey);
    return () => { removeEventListener('popstate', onPop); removeEventListener('keydown', onKey); };
  }, [itemMap]);
  useEffect(() => { if (loaded) try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { /* storage full or blocked */ } }, [state, loaded]);

  const go = useCallback((next: Route) => {
    history.pushState(null, '', `/engineering/${routeHash(next)}`);
    setRoute(next); setQuery(''); setNavOpen(false);
    if (next.view === 'lesson') setState((s) => ({ ...s, last: next.id }));
    window.scrollTo({ top: 0 });
  }, []);
  const open = useCallback((id: string) => go({ view: 'lesson', id }), [go]);

  const isLearned = (id: string) => state.progress[id] === LEARNED;
  const toggleLearned = (id: string) => setState((s) => ({ ...s, progress: { ...s.progress, [id]: s.progress[id] === LEARNED ? '' : LEARNED } }));
  const toggleSave = (id: string) => setState((s) => ({ ...s, bookmarks: s.bookmarks.includes(id) ? s.bookmarks.filter((x) => x !== id) : [...s.bookmarks, id] }));
  const setNote = (id: string, v: string) => setState((s) => ({ ...s, notes: { ...s.notes, [id]: v } }));
  const addToReview = (id: string) => setState((s) => s.srs[id] ? s : ({ ...s, srs: { ...s.srs, [id]: enroll() }, progress: { ...s.progress, [id]: s.progress[id] || 'Learning' } }));
  const removeFromReview = (id: string) => setState((s) => { const srs = { ...s.srs }; delete srs[id]; return { ...s, srs }; });
  const rate = (id: string, rating: Rating) => setState((s) => {
    const card = schedule(s.srs[id], rating);
    return { ...s, srs: { ...s.srs, [id]: card }, progress: { ...s.progress, [id]: statusFor(card) }, log: { ...s.log, [today]: (s.log[today] || 0) + 1 } };
  });

  const dueIds = data.items.filter((i) => isDue(state.srs[i.id], today)).map((i) => i.id);
  const lessons = data.items.filter((i) => i.lesson);
  const learnedCount = lessons.filter((i) => isLearned(i.id)).length;

  function toggleTheme() {
    const root = document.documentElement;
    const dark = root.dataset.recapTheme ? root.dataset.recapTheme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.recapTheme = dark ? 'light' : 'dark';
    try { localStorage.setItem(THEME, root.dataset.recapTheme); } catch { /* ignore */ }
  }
  function exportData() {
    const blob = new Blob([JSON.stringify({ format: 'core-recap-progress', version: 2, ...state }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'core-recap-progress.json'; a.click(); URL.revokeObjectURL(a.href);
  }
  function importData(file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const v = JSON.parse(String(reader.result));
        if (!['core-recap-progress', 'engineering-field-guide-progress'].includes(v.format) || typeof v.progress !== 'object' || !Array.isArray(v.bookmarks) || typeof v.notes !== 'object') throw Error('bad format');
        const keep = <T,>(rec: Record<string, T> = {}) => Object.fromEntries(Object.entries(rec).filter(([id]) => itemMap.has(id)));
        setState({ progress: keep(v.progress), bookmarks: v.bookmarks.filter((id: string) => itemMap.has(id)), notes: keep(v.notes), last: itemMap.has(v.last) ? v.last : '', srs: keep(v.srs), log: typeof v.log === 'object' && v.log ? v.log : {} });
        setNotice('Your progress was imported.');
      } catch { setNotice('That file is not a valid Core Recap export.'); }
    };
    reader.readAsText(file);
  }

  const q = query.trim().toLowerCase();
  const results = q ? data.items.filter((i) => [i.title, i.section, i.why, i.idea, i.example, i.trap, i.question, i.answer, i.lesson?.definition, i.lesson?.explain.join(' ')].join(' ').toLowerCase().includes(q)) : [];
  const current = route.view === 'lesson' ? itemMap.get(route.id) : undefined;
  const activeKey = route.view === 'topic' ? route.key : current ? homeTopic(current).key : route.view;

  const navButton = (key: string, label: string, icon: ReactNode, target: Route, badge?: number) => (
    <button key={key} className="rc-nav-item" aria-current={activeKey === key ? 'page' : undefined} onClick={() => go(target)}>
      <span className="rc-nav-icon" aria-hidden="true">{icon}</span><span>{label}</span>{badge ? <i>{badge}</i> : null}
    </button>
  );

  return (
    <div className="rc-shell">
      <a className="rc-skip" href="#rc-main">Skip to content</a>
      <aside className={`rc-sidebar ${navOpen ? 'is-open' : ''}`}>
        <button className="rc-brand" onClick={() => go({ view: 'home' })}>
          <span className="rc-brand-mark" aria-hidden="true"><Brain /></span>
          <span><b>Core Recap</b><small>Engineering, explained</small></span>
        </button>
        <nav aria-label="Core Recap">
          {navButton('home', 'Course outline', <House />, { view: 'home' })}
          <p className="rc-nav-label">Learn</p>
          {TOPICS.filter((t) => t.group === 'Theory').map((t) => navButton(t.key, t.label, t.icon, { view: 'topic', key: t.key }))}
          <p className="rc-nav-label">Practice</p>
          {TOPICS.filter((t) => t.group === 'Practice').map((t) => navButton(t.key, t.label, t.icon, { view: 'topic', key: t.key }))}
          <p className="rc-nav-label">Remember</p>
          {navButton('review', 'Daily review', <CalendarCheck />, { view: 'review' }, dueIds.length)}
          {navButton('saved', 'Saved & notes', <Bookmark />, { view: 'saved' }, state.bookmarks.length)}
          {navButton('handbook', 'Handbook', <BookOpenText />, { view: 'handbook' })}
        </nav>
        <div className="rc-side-foot">
          <div className="rc-meter">
            <div><span>Lessons learned</span><b>{learnedCount} / {lessons.length}</b></div>
            <div className="rc-meter-track"><span style={{ width: `${(learnedCount / lessons.length) * 100}%` }} /></div>
          </div>
          <a href="/lab/" className="rc-back-home"><ArrowLeft aria-hidden="true" /> Back to the Lab</a>
        </div>
      </aside>
      {navOpen && <button className="rc-scrim" aria-label="Close navigation" onClick={() => setNavOpen(false)} />}

      <div className="rc-main">
        <header className="rc-topbar">
          <button className="rc-icon-btn rc-menu" onClick={() => setNavOpen(!navOpen)} aria-label="Toggle navigation" aria-expanded={navOpen}><Menu /></button>
          <label className="rc-search">
            <Search aria-hidden="true" />
            <input ref={searchRef} type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search lessons and practice…" aria-label="Search Core Recap" />
            {query ? <button onClick={() => setQuery('')} aria-label="Clear search"><X /></button> : <kbd>/</kbd>}
          </label>
          <button className="rc-icon-btn" aria-label="Toggle dark mode" onClick={toggleTheme}><Sun className="rc-sun" /><Moon className="rc-moon" /></button>
        </header>

        <main id="rc-main" className="rc-content" tabIndex={-1}>
          {q ? (
            <section>
              <PageHead eyebrow="Search" title={`${results.length} ${results.length === 1 ? 'match' : 'matches'} for “${query.trim()}”`} />
              <ItemList items={results} learned={isLearned} saved={state.bookmarks} open={open} />
            </section>
          ) : route.view === 'home' ? (
            <Home data={data} state={state} dueCount={dueIds.length} go={go} open={open} learned={isLearned} exportData={exportData} importData={importData} notice={notice} />
          ) : route.view === 'review' ? (
            <Review data={data} state={state} dueIds={dueIds} rate={rate} open={open} itemMap={itemMap} />
          ) : route.view === 'handbook' ? (
            <HandbookView handbook={handbook} />
          ) : route.view === 'saved' ? (
            <section>
              <PageHead eyebrow="Remember" title="Saved & notes" lead="Lessons you saved or wrote a note on. Everything stays in this browser." />
              <ItemList items={data.items.filter((i) => state.bookmarks.includes(i.id) || state.notes[i.id]?.trim())} learned={isLearned} saved={state.bookmarks} open={open}
                empty="Nothing saved yet. Use “Save” at the end of any lesson to keep it here." />
            </section>
          ) : route.view === 'topic' ? (
            <TopicView topic={topicByKey.get(route.key)!} items={data.items.filter(topicByKey.get(route.key)!.match)} learned={isLearned} open={open} />
          ) : current ? (
            <Lesson key={current.id} item={current} map={itemMap} items={data.items} state={state} go={go} open={open}
              toggleLearned={toggleLearned} toggleSave={toggleSave} setNote={setNote} addToReview={addToReview} removeFromReview={removeFromReview} />
          ) : null}
          <footer className="rc-footer"><span>Core Recap · progress and notes stay on this device</span><a href="/">Anwar Zahid</a></footer>
        </main>
      </div>
    </div>
  );
}

function PageHead({ eyebrow, title, lead, children }: { eyebrow: string; title: string; lead?: string; children?: ReactNode }) {
  return <div className="rc-page-head"><p className="rc-eyebrow">{eyebrow}</p><h1>{title}</h1>{lead && <p className="rc-lead">{lead}</p>}{children}</div>;
}

function ItemList({ items, learned, saved, open, empty }: { items: Item[]; learned: (id: string) => boolean; saved: string[]; open: (id: string) => void; empty?: string }) {
  if (!items.length) return <div className="rc-empty"><Search aria-hidden="true" /><p>{empty ?? 'Nothing matches. Try a different word.'}</p></div>;
  return (
    <ul className="rc-list" role="list">
      {items.map((item) => (
        <li key={item.id}>
          <button className="rc-row" onClick={() => open(item.id)}>
            <span className="rc-row-main">
              <span className="rc-row-meta">{item.section}</span>
              <b>{item.title}</b>
              <span className="rc-row-why">{summaryOf(item)}</span>
            </span>
            <span className="rc-row-side">{saved.includes(item.id) && <BookmarkCheck aria-label="Saved" />}{learned(item.id) && <Check aria-label="Learned" />}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function Syllabus({ items, learned, open }: { items: Item[]; learned: (id: string) => boolean; open: (id: string) => void }) {
  return (
    <ol className="rc-syllabus">
      {items.map((item, i) => (
        <li key={item.id}>
          <button className="rc-row" onClick={() => open(item.id)}>
            <span className={`rc-lesson-num ${learned(item.id) ? 'done' : ''}`} aria-hidden="true">{learned(item.id) ? <Check /> : i + 1}</span>
            <span className="rc-row-main"><b>{item.title}</b><span className="rc-row-why">{summaryOf(item)}</span></span>
            {learned(item.id) && <span className="rc-visually-hidden">Learned</span>}
          </button>
        </li>
      ))}
    </ol>
  );
}

function TopicView({ topic, items, learned, open }: { topic: Topic; items: Item[]; learned: (id: string) => boolean; open: (id: string) => void }) {
  const done = items.filter((i) => learned(i.id)).length;
  return (
    <section>
      <PageHead eyebrow={topic.group === 'Theory' ? 'Learn' : 'Practice'} title={topic.label} lead={topic.blurb}>
        <p className="rc-topic-progress">{items.length} {topic.group === 'Theory' ? 'lessons' : 'exercises'}{done ? ` · ${done} learned` : ''}</p>
      </PageHead>
      {topic.group === 'Theory' ? <Syllabus items={items} learned={learned} open={open} /> : <ItemList items={items} learned={learned} saved={[]} open={open} />}
    </section>
  );
}

function Home({ data, state, dueCount, go, open, learned, exportData, importData, notice }: {
  data: Library; state: State; dueCount: number; go: (r: Route) => void; open: (id: string) => void; learned: (id: string) => boolean;
  exportData: () => void; importData: (f?: File) => void; notice: string;
}) {
  const last = state.last ? data.items.find((i) => i.id === state.last) : undefined;
  const firstLesson = data.items.filter(COURSE[0].match)[0];
  const lessonCount = data.items.filter((i) => i.lesson).length;
  return (
    <>
      <section className="rc-hero">
        <p className="rc-eyebrow">Core Recap</p>
        <h1>Engineering fundamentals, explained from the start.</h1>
        <p className="rc-lead">{lessonCount} lessons on system design, databases, algorithms and engineering practice. Each one starts with a plain definition and where the idea came from, explains how it works, walks through a worked example with a picture, and ends with common mistakes and a quick self-check.</p>
        <div className="rc-hero-actions">
          {last
            ? <button className="rc-btn primary" onClick={() => open(last.id)}>Continue: {last.title} <ArrowRight aria-hidden="true" /></button>
            : <button className="rc-btn primary" onClick={() => open(firstLesson.id)}>Start with lesson 1: {firstLesson.title} <ArrowRight aria-hidden="true" /></button>}
          {dueCount > 0 && <button className="rc-btn" onClick={() => go({ view: 'review' })}><CalendarCheck aria-hidden="true" />{dueCount} review {dueCount === 1 ? 'card' : 'cards'} due</button>}
        </div>
      </section>

      {COURSE.map((t, n) => {
        const items = data.items.filter(t.match);
        const done = items.filter((i) => learned(i.id)).length;
        return (
          <section className="rc-block" key={t.key} aria-labelledby={`course-${t.key}`}>
            <div className="rc-block-head">
              <h2 id={`course-${t.key}`}><span className="rc-part-num">Part {n + 1}</span>{t.label}</h2>
              <p>{items.length} lessons{done ? ` · ${done} learned` : ''}</p>
            </div>
            <p className="rc-part-blurb">{t.blurb}</p>
            <Syllabus items={items} learned={learned} open={open} />
          </section>
        );
      })}

      <section className="rc-block" aria-labelledby="course-practice">
        <div className="rc-block-head"><h2 id="course-practice"><span className="rc-part-num">After the lessons</span>Practice</h2></div>
        <ul className="rc-practice-links">
          {TOPICS.filter((t) => t.group === 'Practice').map((t) => (
            <li key={t.key}><button className="rc-link-btn" onClick={() => go({ view: 'topic', key: t.key })}>{t.label} <ArrowRight aria-hidden="true" /></button><span>{t.blurb}</span></li>
          ))}
        </ul>
      </section>

      <details className="rc-details">
        <summary>Further reading</summary>
        <ul className="rc-refs">{data.references.map((r) => <li key={r.url}><a href={r.url} target="_blank" rel="noreferrer">{r.title}</a></li>)}</ul>
      </details>
      <details className="rc-details">
        <summary>Back up or move your progress</summary>
        <p>Progress, review schedule, bookmarks and notes stay in this browser and are never sent to a server. Export them as JSON to keep a copy or move to another device.</p>
        <div className="rc-row-actions">
          <button className="rc-btn small" onClick={exportData}>Export JSON</button>
          <label className="rc-btn small">Import JSON<input type="file" accept="application/json,.json" onChange={(e) => importData(e.target.files?.[0])} /></label>
        </div>
        {notice && <p role="status" className="rc-notice">{notice}</p>}
      </details>
    </>
  );
}

function Review({ data, state, dueIds, rate, open, itemMap }: { data: Library; state: State; dueIds: string[]; rate: (id: string, r: Rating) => void; open: (id: string) => void; itemMap: Map<string, Item> }) {
  const [scope, setScope] = useState('all');
  const [newLimit, setNewLimit] = useState(5);
  const [queue, setQueue] = useState<string[] | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [doneCount, setDoneCount] = useState(0);
  const inScope = (id: string) => scope === 'all' || topicByKey.get(scope)!.match(itemMap.get(id)!);
  const due = dueIds.filter(inScope);
  // New cards follow the learning-path order first, then the rest of the library.
  const order = [...new Set([...data.paths.flatMap((p) => p.ids), ...data.items.map((i) => i.id)])];
  const fresh = order.filter((id) => !state.srs[id] && inScope(id));
  const currentId = queue?.[0];
  const item = currentId ? itemMap.get(currentId) : undefined;

  function start() { setQueue([...due, ...fresh.slice(0, newLimit)]); setRevealed(false); setDoneCount(0); }
  function answer(r: Rating) {
    if (!currentId) return;
    rate(currentId, r);
    setQueue((qq) => (qq ? (r === 'again' ? [...qq.slice(1), currentId] : qq.slice(1)) : qq));
    setRevealed(false);
    if (r !== 'again') setDoneCount((n) => n + 1);
  }
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return;
      if (!revealed && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); setRevealed(true); }
      if (revealed && ['1', '2', '3', '4'].includes(e.key)) answer((['again', 'hard', 'good', 'easy'] as Rating[])[Number(e.key) - 1]);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  if (!queue) {
    const total = due.length + Math.min(newLimit, fresh.length);
    return (
      <section className="rc-review">
        <PageHead eyebrow="Daily review" title={due.length ? `${due.length} ${due.length === 1 ? 'card is' : 'cards are'} due` : 'You are all caught up'}
          lead="Once you have learned a lesson, review keeps it. Recall the answer before you reveal it, then rate how it went: cards you know come back later, cards you miss come back sooner." />
        <div className="rc-review-setup">
          <label>Topic
            <select value={scope} onChange={(e) => setScope(e.target.value)}>
              <option value="all">Everything</option>
              {TOPICS.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
            </select>
          </label>
          <label>New cards
            <select value={newLimit} onChange={(e) => setNewLimit(Number(e.target.value))}>
              {[0, 3, 5, 10, 20].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <button className="rc-btn primary" disabled={!total} onClick={start}>{total ? `Start · ${total} ${total === 1 ? 'card' : 'cards'}` : 'Nothing to review'}</button>
        </div>
        <p className="rc-muted">{fresh.length} new cards available in this topic · {Object.keys(state.srs).length} in your deck</p>
      </section>
    );
  }
  if (!item) {
    return (
      <section className="rc-review rc-review-done">
        <Check aria-hidden="true" />
        <h1>Session complete</h1>
        <p className="rc-lead">{doneCount} {doneCount === 1 ? 'card' : 'cards'} reviewed. Come back tomorrow; spacing is what makes it stick.</p>
        <button className="rc-btn" onClick={() => setQueue(null)}>Back to review</button>
      </section>
    );
  }
  const card = state.srs[item.id];
  const kind = kindOf(item);
  return (
    <section className="rc-review">
      <div className="rc-review-progress"><span>{doneCount} done · {queue.length} left</span><button className="rc-link-btn" onClick={() => setQueue(null)}>End session</button></div>
      <article className="rc-flash" aria-live="polite">
        <p className="rc-eyebrow">{item.section} · {item.title}{!card && <em className="rc-new">New</em>}</p>
        <h2>{item.question}</h2>
        {!revealed ? (
          <button className="rc-btn primary rc-reveal" onClick={() => setRevealed(true)}>Show answer <kbd>Space</kbd></button>
        ) : (
          <div className="rc-flash-back">
            <p className="rc-answer">{kind === 'code' ? item.idea : item.answer}</p>
            {kind === 'code' && item.complexity && <p className="rc-muted">{item.complexity}</p>}
            {item.lesson && <p className="rc-flash-recap"><b>Definition</b> {plain(item.lesson.definition)}</p>}
            {!item.lesson && kind !== 'code' && item.idea !== item.answer && <p className="rc-flash-recap"><b>Recap</b> {kind === 'case' ? item.architecture : item.idea}</p>}
            <button className="rc-link-btn" onClick={() => open(item.id)}>Open the full lesson <ArrowRight aria-hidden="true" /></button>
            <div className="rc-rate" role="group" aria-label="How well did you recall it?">
              {(['again', 'hard', 'good', 'easy'] as Rating[]).map((r, i) => (
                <button key={r} className={`r-${r}`} onClick={() => answer(r)}>
                  <b>{r[0].toUpperCase() + r.slice(1)}</b><small>{r === 'again' ? 'this session' : formatGap(gapDays(card, r))}</small><kbd>{i + 1}</kbd>
                </button>
              ))}
            </div>
          </div>
        )}
      </article>
    </section>
  );
}

function HandbookView({ handbook }: { handbook: Handbook }) {
  return (
    <section className="rc-handbook">
      <PageHead eyebrow="Handbook" title="The long-form recap" lead="The interview method and the deeper reasoning behind the lessons, in one readable page." />
      <nav className="rc-toc" aria-label="Handbook contents">
        <ol>{handbook.toc.map((t) => <li key={t.id}><a href={`#${t.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(t.id)?.scrollIntoView({ behavior: 'smooth' }); }}>{t.title}</a></li>)}</ol>
      </nav>
      <div className="rc-prose" dangerouslySetInnerHTML={{ __html: handbook.html }} />
    </section>
  );
}

function Reveal({ label, children, defaultOpen = false }: { label: string; children: ReactNode; defaultOpen?: boolean }) {
  const [shown, setShown] = useState(defaultOpen);
  return (
    <div className={`rc-reveal-block ${shown ? 'open' : ''}`}>
      <button className="rc-reveal-toggle" aria-expanded={shown} onClick={() => setShown(!shown)}>{shown ? `Hide ${label.toLowerCase()}` : `Reveal ${label.toLowerCase()}`}</button>
      {shown && <div className="rc-reveal-body">{children}</div>}
    </div>
  );
}

function Part({ n, title, children, id }: { n: number; title: string; children: ReactNode; id: string }) {
  return (
    <section className="rc-part" aria-labelledby={id}>
      <h2 id={id}><span className="rc-num" aria-hidden="true">{n}</span>{title}</h2>
      {children}
    </section>
  );
}

function ConceptLesson({ item, lesson }: { item: Item; lesson: LessonText }) {
  const parts: { title: string; body: ReactNode }[] = [
    { title: 'What it is', body: <p className="rc-definition"><Rich text={lesson.definition} /></p> },
    { title: 'Where it came from', body: <p>{lesson.origin}</p> },
    {
      title: 'How it works', body: <>
        {lesson.explain.map((p, i) => <p key={i}><Rich text={p} /></p>)}
        <aside className="rc-analogy"><h3><Lightbulb aria-hidden="true" /> Think of it like this</h3><p>{lesson.analogy}</p></aside>
      </>,
    },
  ];
  if (FIGURES[item.id]) parts.push({ title: 'See it', body: <LessonFigure id={item.id} /> });
  else if (item.diagram) parts.push({ title: 'See it', body: <pre className="rc-diagram">{item.diagram.replace(/\s+$/, '')}</pre> });
  parts.push(
    {
      title: `Worked example: ${lesson.example.title}`, body: <>
        <ol className="rc-walk">{lesson.example.steps.map((s, i) => <li key={i}><Rich text={s} /></li>)}</ol>
        {lesson.example.code && <pre className="rc-code"><code>{lesson.example.code}</code></pre>}
      </>,
    },
    { title: 'Common mistakes', body: <ul className="rc-mistakes">{lesson.mistakes.map((m, i) => <li key={i}><Rich text={m} /></li>)}</ul> },
    {
      title: 'Check yourself', body: <div className="rc-check">
        <p className="rc-question">{item.question}</p>
        <p className="rc-muted">Answer it out loud or on paper first, in your own words. Then compare.</p>
        <Reveal label="Answer"><p>{item.answer}</p></Reveal>
      </div>,
    },
    { title: 'Remember', body: <ul className="rc-takeaways">{lesson.takeaways.map((t, i) => <li key={i}><Rich text={t} /></li>)}</ul> },
  );
  return <>{parts.map((p, i) => <Part key={p.title} n={i + 1} title={p.title} id={`part-${i + 1}`}>{p.body}</Part>)}</>;
}

function Lesson({ item, map, items, state, go, open, toggleLearned, toggleSave, setNote, addToReview, removeFromReview }: {
  item: Item; map: Map<string, Item>; items: Item[]; state: State; go: (r: Route) => void; open: (id: string) => void;
  toggleLearned: (id: string) => void; toggleSave: (id: string) => void; setNote: (id: string, v: string) => void;
  addToReview: (id: string) => void; removeFromReview: (id: string) => void;
}) {
  const topic = homeTopic(item);
  const siblings = items.filter(topic.match);
  const index = siblings.findIndex((i) => i.id === item.id);
  const prev = siblings[index - 1], next = siblings[index + 1];
  const related = [...new Set([...item.links, ...items.filter((c) => c.links.includes(item.id)).map((c) => c.id)])].map((id) => map.get(id)).filter((i): i is Item => Boolean(i) && i!.id !== item.id);
  const kind = kindOf(item);
  const saved = state.bookmarks.includes(item.id);
  const learned = state.progress[item.id] === LEARNED;
  const card = state.srs[item.id];
  const today = dayKey();
  const noun = item.lesson ? 'Lesson' : 'Exercise';

  return (
    <article className="rc-lesson">
      <nav className="rc-crumbs" aria-label="Breadcrumb">
        <button onClick={() => go({ view: 'topic', key: topic.key })}><ArrowLeft aria-hidden="true" /> {topic.label}</button>
        <span>{noun} {index + 1} of {siblings.length}</span>
      </nav>
      <header className="rc-lesson-head">
        <p className="rc-eyebrow">{item.section}{item.level === 'Advanced' && <em>Advanced</em>}</p>
        <h1>{item.title}</h1>
        {!item.lesson && kind === 'concept' && <p className="rc-lead">{item.why}</p>}
      </header>

      <div className="rc-lesson-body">
        {item.lesson && <ConceptLesson item={item} lesson={item.lesson} />}

        {!item.lesson && kind === 'concept' && <>
          <section className="rc-part"><h2>The idea</h2><p>{item.idea}</p></section>
          {item.example && <section className="rc-part"><h2>Example</h2><p>{item.example}</p></section>}
          {item.diagram && <section className="rc-part"><h2>Sketch</h2><pre className="rc-diagram">{item.diagram.replace(/\s+$/, '')}</pre></section>}
          {item.trap && <aside className="rc-trap"><h2>Watch for</h2><p>{item.trap}</p></aside>}
          <section className="rc-part"><h2>Check yourself</h2><div className="rc-check"><p className="rc-question">{item.question}</p>
            <Reveal label="Answer"><p>{item.answer}</p></Reveal></div></section>
        </>}

        {kind === 'code' && <>
          <section className="rc-problem"><h2>Problem</h2><p>{item.question}</p>{item.example && <pre className="rc-example">{item.example}</pre>}</section>
          <p className="rc-muted">Give it 15 minutes on your own before you reveal anything. Each step below gives away a little more.</p>
          <Reveal label="Hint"><p>{item.why}</p></Reveal>
          <Reveal label="Approach"><p>{item.idea}</p>{item.complexity && <p className="rc-complexity"><b>Complexity</b> {item.complexity}</p>}</Reveal>
          <Reveal label="Solution">
            <pre className="rc-code"><code>{item.code}</code></pre>
            {item.variant && <p className="rc-complexity"><b>Variant</b> {item.variant}</p>}
            {item.cases && <p className="rc-muted">{item.cases.length} test cases for this function live in the repository.</p>}
          </Reveal>
        </>}

        {kind === 'sql' && <>
          <section className="rc-problem"><h2>Problem</h2><p>{item.question}</p></section>
          {item.trap && <aside className="rc-trap"><h2>Edge cases</h2><p>{item.trap}</p></aside>}
          <Reveal label="Approach"><p>{item.idea}</p></Reveal>
          <Reveal label="Query">
            <pre className="rc-code"><code>{item.code}</code></pre>
            {item.expected !== undefined && <><p className="rc-complexity"><b>Expected result on the fixture</b></p><pre className="rc-example">{JSON.stringify(item.expected)}</pre></>}
          </Reveal>
        </>}

        {kind === 'case' && <>
          <section className="rc-problem"><h2>Design brief</h2><p>{item.requirements ?? item.question}</p>
            {item.scale && <p className="rc-complexity"><b>Scale</b> {item.scale}</p>}</section>
          <p className="rc-muted">Sketch your own components, data model and request flow first. Then compare.</p>
          <Reveal label="Architecture">
            <pre className="rc-diagram">{(item.diagram ?? item.architecture ?? '').replace(/\s+$/, '')}</pre>
            {item.flow && <><h3>Request flow</h3><p>{item.flow}</p></>}
          </Reveal>
          <Reveal label="Failure modes">{item.failures && <p>{item.failures}</p>}<h3>Deep dive</h3><p>{item.answer}</p></Reveal>
        </>}

        {related.length > 0 && (
          <section className="rc-related-block"><h2>Related lessons</h2>
            <ul className="rc-related">{related.map((r) => <li key={r.id}><button className="rc-link-btn" onClick={() => open(r.id)}>{r.title}</button><small>{r.section}</small></li>)}</ul>
          </section>
        )}

        <section className="rc-finish" aria-label="When you are done">
          <div className="rc-finish-actions">
            <button className={`rc-btn ${learned ? 'is-saved' : 'primary'}`} aria-pressed={learned} onClick={() => toggleLearned(item.id)}>
              <Check aria-hidden="true" />{learned ? 'Learned' : 'Mark as learned'}
            </button>
            {card
              ? <span className="rc-muted">In daily review · {isDue(card, today) ? <button className="rc-link-btn" onClick={() => go({ view: 'review' })}>due now</button> : `next review in ${formatGap(Math.round((new Date(card.due).getTime() - new Date(today).getTime()) / 864e5))}`} · <button className="rc-link-btn" onClick={() => removeFromReview(item.id)}>remove</button></span>
              : <button className="rc-btn" onClick={() => addToReview(item.id)}><CalendarCheck aria-hidden="true" /> Add to daily review</button>}
            <button className={`rc-btn ${saved ? 'is-saved' : ''}`} aria-pressed={saved} onClick={() => toggleSave(item.id)}>
              {saved ? <BookmarkCheck aria-hidden="true" /> : <Bookmark aria-hidden="true" />}{saved ? 'Saved' : 'Save'}
            </button>
          </div>
          <details className="rc-note" open={Boolean(state.notes[item.id])}>
            <summary>Your notes</summary>
            <textarea aria-label="Your note" value={state.notes[item.id] || ''} onChange={(e) => setNote(item.id, e.target.value)} placeholder="Explain it in your own words, or write down the part you keep forgetting…" />
            <small>Only stored in this browser.</small>
          </details>
        </section>

        <nav className="rc-pager" aria-label="Next and previous lessons">
          {prev ? <button onClick={() => open(prev.id)}><small><ArrowLeft aria-hidden="true" /> Previous</small><b>{prev.title}</b></button> : <span />}
          {next ? <button className="next" onClick={() => open(next.id)}><small>Next <ArrowRight aria-hidden="true" /></small><b>{next.title}</b></button> : <span />}
        </nav>
      </div>
    </article>
  );
}
