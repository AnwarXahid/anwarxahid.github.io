/* Teaching diagrams for Core Recap lessons. Plain SVG, themed through CSS variables, one per lesson id. */
import { createContext, useContext, useId, type ReactNode } from 'react';

type Tone = 'plain' | 'accent' | 'warn' | 'muted';
const Mark = createContext('fg');

function Frame({ h, label, children }: { h: number; label: string; children: ReactNode }) {
  const id = `fg${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const head = (name: string, cls: string) => (
    <marker id={`${id}-${name}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" className={cls} />
    </marker>
  );
  return (
    <svg className="fg" viewBox={`0 0 640 ${h}`} role="img" aria-label={label}>
      <defs>{head('h', 'fg-head')}{head('ha', 'fg-head-accent')}{head('hw', 'fg-head-warn')}</defs>
      <Mark.Provider value={id}>{children}</Mark.Provider>
    </svg>
  );
}

function B({ x, y, w, h = 40, t, s, tone = 'plain', dash }: { x: number; y: number; w: number; h?: number; t?: ReactNode; s?: ReactNode; tone?: Tone; dash?: boolean }) {
  const cy = y + h / 2;
  return (
    <g className={`fg-b fg-${tone}`}>
      <rect x={x} y={y} width={w} height={h} rx={8} strokeDasharray={dash ? '5 4' : undefined} />
      {t !== undefined && <text x={x + w / 2} y={s ? cy - 3 : cy + 4.5} textAnchor="middle">{t}</text>}
      {s && <text className="fg-s" x={x + w / 2} y={cy + 13} textAnchor="middle">{s}</text>}
    </g>
  );
}

function C({ cx, cy, r = 20, t, s, tone = 'plain', ring }: { cx: number; cy: number; r?: number; t: ReactNode; s?: ReactNode; tone?: Tone; ring?: boolean }) {
  return (
    <g className={`fg-b fg-${tone}`}>
      <circle cx={cx} cy={cy} r={r} />
      {ring && <circle cx={cx} cy={cy} r={r - 4} className="fg-ring" />}
      <text x={cx} y={s ? cy - 2 : cy + 4.5} textAnchor="middle">{t}</text>
      {s && <text className="fg-s" x={cx} y={cy + 13} textAnchor="middle">{s}</text>}
    </g>
  );
}

function A({ d, x1 = 0, y1 = 0, x2 = 0, y2 = 0, tone = 'plain', dash, head = true }: { d?: string; x1?: number; y1?: number; x2?: number; y2?: number; tone?: Tone; dash?: boolean; head?: boolean }) {
  const id = useContext(Mark);
  const m = tone === 'accent' ? 'ha' : tone === 'warn' ? 'hw' : 'h';
  return <path d={d ?? `M${x1} ${y1}L${x2} ${y2}`} className={`fg-a fg-a-${tone}`} strokeDasharray={dash ? '5 4' : undefined} markerEnd={head ? `url(#${id}-${m})` : undefined} />;
}

function T({ x, y, children, a = 'middle', tone, size }: { x: number; y: number; children: ReactNode; a?: 'start' | 'middle' | 'end'; tone?: Tone; size?: 'sm' | 'lg' }) {
  return <text className={[tone && `fg-t-${tone}`, size && `fg-t-${size}`].filter(Boolean).join(' ') || undefined} x={x} y={y} textAnchor={a}>{children}</text>;
}

function L({ x1, y1, x2, y2, dash }: { x1: number; y1: number; x2: number; y2: number; dash?: boolean }) {
  return <line className="fg-line" x1={x1} y1={y1} x2={x2} y2={y2} strokeDasharray={dash ? '4 4' : undefined} />;
}

function Cells({ x, y, vals, w = 48, h = 36, gap = 4, tone, idx, idxY }: { x: number; y: number; vals: ReactNode[]; w?: number; h?: number; gap?: number; tone?: (i: number) => Tone; idx?: (i: number) => ReactNode; idxY?: number }) {
  return (
    <g>
      {vals.map((v, i) => <B key={i} x={x + i * (w + gap)} y={y} w={w} h={h} t={v} tone={tone?.(i) ?? 'plain'} />)}
      {idx && vals.map((_, i) => <T key={`i${i}`} x={x + i * (w + gap) + w / 2} y={idxY ?? y + h + 16} tone="muted" size="sm">{idx(i)}</T>)}
    </g>
  );
}

const polar = (cx: number, cy: number, r: number, deg: number) => [cx + r * Math.sin((deg * Math.PI) / 180), cy - r * Math.cos((deg * Math.PI) / 180)] as const;
const path = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');

type Figure = { caption: string; h: number; body: () => ReactNode };

export const FIGURES: Record<string, Figure> = {
  little: {
    caption: 'Little’s Law: whatever flows in at rate λ and stays W seconds builds up to L = λ × W items inside.', h: 190,
    body: () => <>
      <T x={97} y={86} tone="accent">λ = 2,000 / s</T><A x1={20} y1={100} x2={176} y2={100} tone="accent" />
      <B x={180} y={36} w={280} h={128} />
      <T x={320} y={64}>In flight: L = λ × W</T>
      {Array.from({ length: 11 }, (_, i) => <circle key={i} className="fg-dot" cx={220 + i * 20} cy={100} r={6} />)}
      <T x={320} y={140} tone="muted" size="sm">≈ 2,000 × 0.025 = 50 requests at once</T>
      <A x1={460} y1={100} x2={620} y2={100} /><T x={540} y={86}>leave after</T><T x={540} y={124} tone="muted">W = 25 ms</T>
    </>,
  },
  queues: {
    caption: 'Average wait for one server (1 ms per request) as it gets busier: almost flat, then a wall near 100%.', h: 270,
    body: () => {
      const x = (r: number) => 70 + 540 * r, y = (w: number) => 230 - 2 * Math.min(w, 100);
      const pts: [number, number][] = []; for (let r = 0; r <= 0.99001; r += 0.005) pts.push([x(r), y(1 / (1 - r))]);
      return <>
        <rect className="fg-band" x={x(0.6)} y={30} width={x(0.8) - x(0.6)} height={200} /><T x={x(0.7)} y={48} tone="accent" size="sm">plan here</T>
        <L x1={70} y1={230} x2={615} y2={230} /><L x1={70} y1={30} x2={70} y2={230} /><L x1={x(1)} y1={30} x2={x(1)} y2={230} dash />
        <path className="fg-a fg-a-accent" d={path(pts)} />
        {[[0.5, 2, '50% busy → 2 ms', 212], [0.9, 10, '90% → 10 ms', 196], [0.99, 100, '99% → 100 ms', 44]].map(([r, w, t, ty]) => (
          <g key={String(t)}><circle className="fg-dot-accent" cx={x(r as number)} cy={y(w as number)} r={5} /><T x={x(r as number) - 10} y={ty as number} a="end" size="sm">{t}</T></g>))}
        {[0, 0.5, 0.8, 1].map((r) => <T key={r} x={x(r)} y={248} tone="muted" size="sm">{r * 100}%</T>)}
        {[0, 50, 100].map((w) => <T key={w} x={62} y={y(w) + 4} a="end" tone="muted" size="sm">{w}</T>)}
        <T x={78} y={22} a="start" tone="muted" size="sm">wait (ms)</T><T x={340} y={266} tone="muted" size="sm">utilization (how busy the server is)</T>
      </>;
    },
  },
  amdahl: {
    caption: 'Speed-up versus number of workers. The serial part sets a ceiling no amount of hardware can break.', h: 270,
    body: () => {
      const x = (n: number) => 70 + 43 * Math.log2(n), y = (s: number) => 230 - 10 * s;
      const curve = (p: number) => { const pts: [number, number][] = []; for (let k = 0; k <= 10; k += 0.25) { const n = 2 ** k; pts.push([x(n), y(1 / ((1 - p) + p / n))]); } return path(pts); };
      return <>
        <L x1={70} y1={230} x2={505} y2={230} /><L x1={70} y1={30} x2={70} y2={230} />
        {[2, 10, 20].map((s) => <L key={s} x1={70} y1={y(s)} x2={500} y2={y(s)} dash />)}
        {[[0.95, 'accent', '95% parallel: max 20×'], [0.9, 'plain', '90% parallel: max 10×'], [0.5, 'muted', '50% parallel: max 2×']].map(([p, tone, t]) => (
          <g key={String(p)}><path className={`fg-a fg-a-${tone}`} d={curve(p as number)} /><T x={508} y={y(1 / (1 - (p as number))) + 4} a="start" size="sm" tone={tone as Tone}>{t}</T></g>))}
        {[1, 4, 16, 64, 256, 1024].map((n) => <T key={n} x={x(n)} y={248} tone="muted" size="sm">{n}</T>)}
        {[0, 10, 20].map((s) => <T key={s} x={62} y={y(s) + 4} a="end" tone="muted" size="sm">{s}×</T>)}
        <T x={290} y={266} tone="muted" size="sm">number of workers (N)</T>
      </>;
    },
  },
  latency: {
    caption: 'One page waits for every backend. Each is slow only 1% of the time, but the page is slow far more often.', h: 250,
    body: () => <>
      <B x={20} y={105} w={120} h={40} t="1 page request" />
      {Array.from({ length: 8 }, (_, i) => <g key={i}><A x1={140} y1={125} x2={196} y2={30 + i * 28} head={false} /><B x={200} y={20 + i * 28} w={74} h={20} t="" tone={i === 5 ? 'warn' : 'plain'} /><T x={237} y={34 + i * 28} size="sm" tone={i === 5 ? 'warn' : 'muted'}>{i === 5 ? 'slow!' : 'backend'}</T></g>)}
      <T x={330} y={40} a="start">P(page is slow) = 1 − 0.99ⁿ</T>
      {[['n = 1', 1, '1%'], ['n = 10', 9.6, '9.6%'], ['n = 100', 63, '63%']].map(([l, v, t], i) => (
        <g key={String(l)}><T x={392} y={88 + i * 50} a="end" size="sm">{l}</T><rect className={i === 2 ? 'fg-bar-warn' : 'fg-bar'} x={400} y={70 + i * 50} width={Math.max(3, (v as number) * 2.5)} height={26} rx={4} /><T x={408 + (v as number) * 2.5} y={88 + i * 50} a="start" size="sm">{t}</T></g>))}
    </>,
  },
  slo: {
    caption: 'A 99.9% SLO leaves a 0.1% error budget. A bad deploy on day 2 spent half of it.', h: 170,
    body: () => <>
      <T x={20} y={30} a="start">SLO 99.9% over 30 days → error budget = 0.1% = 43.2 minutes or 10,000 failed requests</T>
      <rect className="fg-bar-track" x={20} y={60} width={600} height={40} rx={8} />
      <rect className="fg-bar-warn" x={20} y={60} width={300} height={40} rx={8} />
      <T x={170} y={85}>used: day-2 bad deploy (5,000)</T><T x={470} y={85} tone="muted">remaining (5,000)</T>
      <T x={20} y={135} a="start" size="sm" tone="muted">Budget left → ship features. Budget burning fast → freeze risky releases and fix reliability first.</T>
    </>,
  },
  cache: {
    caption: 'Cache-aside: check the cache, and only on a miss read the database and fill the cache for next time.', h: 240,
    body: () => <>
      <B x={40} y={100} w={120} h={44} t="App" />
      <B x={440} y={26} w={170} h={44} t="Cache (Redis)" tone="accent" />
      <B x={440} y={170} w={170} h={44} t="Database" />
      <A x1={160} y1={108} x2={438} y2={44} /><T x={300} y={62} size="sm">1. get product:42</T>
      <A x1={438} y1={60} x2={162} y2={120} dash /><T x={290} y={110} size="sm" tone="warn">2. miss</T>
      <A x1={160} y1={134} x2={438} y2={188} /><T x={300} y={178} size="sm">3. read row (20 ms)</T>
      <A x1={525} y1={168} x2={525} y2={72} tone="accent" /><T x={515} y={126} a="end" size="sm" tone="accent">4. store with TTL</T>
      <T x={320} y={234} tone="muted" size="sm">The next 10,000 reads are cache hits: under 1 ms each, and the database sees nothing.</T>
    </>,
  },
  stampede: {
    caption: 'When a hot key expires, every request rebuilds it at once (left). Coalescing lets one rebuild while the rest wait (right).', h: 240,
    body: () => <>
      <T x={160} y={22}>Without protection</T><T x={480} y={22}>With request coalescing</T>
      <L x1={320} y1={10} x2={320} y2={230} dash />
      {Array.from({ length: 6 }, (_, i) => <g key={i}>
        <B x={20} y={40 + i * 28} w={50} h={22} t="" /><T x={45} y={55 + i * 28} size="sm">req</T><A x1={70} y1={51 + i * 28} x2={198} y2={122} tone="warn" />
        <B x={340} y={40 + i * 28} w={50} h={22} t="" /><T x={365} y={55 + i * 28} size="sm">req</T><A x1={390} y1={51 + i * 28} x2={428} y2={122} />
      </g>)}
      <B x={200} y={100} w={100} h={44} t="Database" tone="warn" />
      <B x={430} y={100} w={90} h={44} t="1 rebuilds" s="others wait" tone="accent" />
      <A x1={520} y1={122} x2={538} y2={122} tone="accent" /><B x={540} y={100} w={90} h={44} t="Database" />
      <T x={160} y={222} tone="warn" size="sm">~500 identical queries</T><T x={480} y={222} tone="accent" size="sm">1 query, everyone reuses the result</T>
    </>,
  },
  'hash-ring': {
    caption: 'Keys walk clockwise to the next server. Adding server E moves only the keys between B and E.', h: 300,
    body: () => {
      const cx = 170, cy = 150, r = 110;
      const [ax, ay] = polar(cx, cy, r, 110), [ex, ey] = polar(cx, cy, r, 160);
      const servers: [string, number, Tone][] = [['A', 20, 'plain'], ['B', 110, 'plain'], ['C', 210, 'plain'], ['D', 290, 'plain'], ['E', 160, 'accent']];
      const keys: [string, number, Tone][] = [['k1', 60, 'plain'], ['k2', 135, 'accent'], ['k3', 185, 'plain'], ['k4', 250, 'plain'], ['k5', 340, 'plain']];
      return <>
        <circle className="fg-ring-track" cx={cx} cy={cy} r={r} />
        <path className="fg-a fg-a-accent fg-thick" d={`M${ax} ${ay}A${r} ${r} 0 0 1 ${ex} ${ey}`} />
        {keys.map(([k, deg, tone]) => { const [x, y] = polar(cx, cy, r, deg), [lx, ly] = polar(cx, cy, r - 24, deg); return <g key={k}><circle className={tone === 'accent' ? 'fg-dot-accent' : 'fg-dot'} cx={x} cy={y} r={5} /><T x={lx} y={ly + 4} size="sm" tone={tone}>{k}</T></g>; })}
        {servers.map(([s, deg, tone]) => { const [x, y] = polar(cx, cy, r, deg); return <C key={s} cx={x} cy={y} r={15} t={s} tone={tone} />; })}
        <T x={330} y={60} a="start">Each key belongs to the first server</T>
        <T x={330} y={80} a="start">found going clockwise.</T>
        <T x={330} y={120} a="start" tone="accent">New server E lands between B and C.</T>
        <T x={330} y={140} a="start" tone="accent">Only k2 (in the arc B → E) moves: C → E.</T>
        <T x={330} y={180} a="start" tone="muted">Every other key stays where it was.</T>
        <T x={330} y={200} a="start" tone="muted">hash mod N would have moved ~80%.</T>
      </>;
    },
  },
  sharding: {
    caption: 'A router sends each user to one shard. Even user counts don’t guarantee even traffic.', h: 230,
    body: () => <>
      <B x={190} y={20} w={260} h={44} t="router: hash(user_id) mod 4" tone="accent" />
      {[0, 1, 2, 3].map((i) => <g key={i}><A x1={320} y1={64} x2={80 + i * 155} y2={148} /><B x={20 + i * 155} y={150} w={125} h={50} t={`shard ${i}`} s={i === 2 ? 'celebrity: hot!' : '¼ of users'} tone={i === 2 ? 'warn' : 'plain'} /></g>)}
    </>,
  },
  replication: {
    caption: 'Writes go to the leader and stream to followers. A lagging follower serves an old value.', h: 240,
    body: () => <>
      <B x={20} y={98} w={100} h={44} t="Client" />
      <B x={250} y={26} w={150} h={50} t="Leader" s="name = “Ali”" tone="accent" />
      <B x={470} y={26} w={150} h={50} t="Follower 1" s="up to date" />
      <B x={470} y={164} w={150} h={50} t="Follower 2" s="2 s behind: old name" tone="warn" />
      <A x1={120} y1={110} x2={248} y2={56} tone="accent" /><T x={170} y={70} size="sm" tone="accent">1. write</T>
      <A x1={400} y1={51} x2={468} y2={51} /><T x={434} y={42} size="sm" tone="muted">log</T>
      <A x1={380} y1={76} x2={480} y2={162} dash /><T x={452} y={112} size="sm" tone="muted" a="start">log (lagging)</T>
      <A x1={120} y1={132} x2={468} y2={190} tone="warn" /><T x={270} y={182} size="sm" tone="warn">2. read → stale!</T>
    </>,
  },
  cap: {
    caption: 'During a partition, replica B must choose: refuse (consistent) or answer with possibly old data (available).', h: 270,
    body: () => <>
      <B x={40} y={60} w={180} h={50} t="Replica A" s="New York" />
      <B x={420} y={60} w={180} h={50} t="Replica B" s="London" />
      <L x1={220} y1={85} x2={295} y2={85} /><L x1={345} y1={85} x2={420} y2={85} />
      <T x={320} y={90} tone="warn" size="lg">✕</T><T x={320} y={56} tone="warn" size="sm">network partition</T>
      <T x={130} y={136} size="sm">withdraw $80 ✓</T><T x={130} y={154} size="sm" tone="muted">balance $100 → $20</T>
      <T x={510} y={136} size="sm">withdraw $80?</T><T x={510} y={154} size="sm" tone="muted">B still sees $100</T>
      <A x1={470} y1={162} x2={400} y2={196} /><A x1={550} y1={162} x2={560} y2={196} />
      <B x={300} y={198} w={170} h={50} t="CP: refuse (error)" s="never double-spends" tone="accent" />
      <B x={480} y={198} w={150} h={50} t="AP: allow it" s="balance may hit −$60" tone="warn" />
    </>,
  },
  quorum: {
    caption: 'N = 3, W = 2, R = 2. Any two copies written and any two copies read must share at least one copy.', h: 230,
    body: () => <>
      <rect className="fg-group-accent" x={75} y={60} width={300} height={104} rx={16} />
      <rect className="fg-group" x={255} y={48} width={310} height={128} rx={16} />
      <T x={150} y={182} size="sm" tone="accent">write set (W = 2)</T><T x={500} y={194} size="sm" tone="muted">read set (R = 2)</T>
      <B x={90} y={90} w={110} h={50} t="Copy A" s="x = 2 (v2)" />
      <B x={270} y={90} w={110} h={50} t="Copy B" s="x = 2 (v2)" tone="accent" />
      <B x={445} y={90} w={110} h={50} t="Copy C" s="x = 1 (v1) stale" tone="warn" />
      <T x={320} y={220}>2 + 2 &gt; 3, so the reader always reaches a copy with v2 and returns the newest.</T>
    </>,
  },
  consensus: {
    caption: 'Raft: an entry is committed once a majority (3 of 5) has stored it. It survives any minority failing.', h: 260,
    body: () => <>
      <C cx={150} cy={125} r={40} t="S1" s="leader" tone="accent" />
      {[['S2', 'stored ✓', 'accent'], ['S3', 'stored ✓', 'accent'], ['S4', 'behind', 'muted'], ['S5', 'behind', 'muted']].map(([n, s, tone], i) => (
        <g key={n}><A x1={190} y1={125} x2={410} y2={35 + i * 60} tone={tone === 'accent' ? 'accent' : 'plain'} dash={tone !== 'accent'} /><C cx={435} cy={35 + i * 60} r={22} t={n} tone={tone as Tone} /><T x={468} y={40 + i * 60} a="start" size="sm" tone={tone as Tone}>{s}</T></g>))}
      <T x={290} y={68} size="sm" tone="accent">append entry 17</T>
      <T x={20} y={250} a="start">S1 + S2 + S3 = 3 of 5 → majority → entry 17 is committed.</T>
    </>,
  },
  fencing: {
    caption: 'The paused worker comes back with an old token. Storage has already seen a newer one, so it refuses.', h: 250,
    body: () => <>
      {[['Worker A', 60], ['Worker B', 130], ['Storage', 210]].map(([l, y]) => <g key={String(l)}><T x={20} y={(y as number) + 4} a="start" tone="muted">{l}</T><L x1={100} y1={y as number} x2={630} y2={y as number} dash /></g>)}
      <B x={105} y={46} w={90} h={28} t="lease #33" tone="accent" />
      <rect className="fg-bar-warn" x={200} y={50} width={230} height={20} rx={4} /><T x={315} y={64} size="sm">pause (GC) 30 s: lease expires</T>
      <B x={440} y={46} w={95} h={28} t="write #33" tone="warn" /><T x={545} y={64} a="start" tone="warn" size="sm">✕ rejected</T>
      <B x={250} y={116} w={90} h={28} t="lease #34" tone="accent" /><B x={350} y={116} w={95} h={28} t="write #34" tone="accent" />
      <A x1={398} y1={144} x2={398} y2={198} tone="accent" /><T x={404} y={180} a="start" size="sm" tone="accent">accepted</T>
      <A x1={488} y1={74} x2={488} y2={198} tone="warn" dash />
      <T x={330} y={236} size="sm">Storage keeps the highest token seen (34) and rejects anything lower.</T>
    </>,
  },
  idempotency: {
    caption: 'The reply is lost, so the client retries with the same key. The server returns the saved result instead of charging again.', h: 262,
    body: () => <>
      <T x={120} y={24}>Client</T><T x={520} y={24}>Server</T>
      <L x1={120} y1={34} x2={120} y2={240} /><L x1={520} y1={34} x2={520} y2={240} />
      <A x1={120} y1={50} x2={518} y2={80} /><T x={320} y={56} size="sm">charge $40, key k-81f3</T>
      <T x={530} y={96} a="start" size="sm" tone="accent">charge #991,</T><T x={530} y={112} a="start" size="sm" tone="accent">save key</T>
      <A x1={520} y1={110} x2={330} y2={128} tone="warn" dash head={false} /><T x={310} y={134} tone="warn">✕</T><T x={320} y={154} size="sm" tone="warn">reply lost</T>
      <A x1={120} y1={170} x2={518} y2={196} /><T x={320} y={176} size="sm">retry: same key k-81f3</T>
      <A x1={518} y1={210} x2={122} y2={234} tone="accent" /><T x={320} y={252} size="sm" tone="accent">“success, charge #991” (no second charge)</T>
    </>,
  },
  outbox: {
    caption: 'The event is saved in the same transaction as the order, then relayed. Consumers drop duplicates.', h: 200,
    body: () => <>
      <rect className="fg-group" x={20} y={30} width={210} height={145} rx={14} /><T x={125} y={22} size="sm" tone="muted">one database transaction</T>
      <B x={40} y={50} w={170} h={44} t="orders row" />
      <B x={40} y={112} w={170} h={44} t="outbox row" s="OrderPlaced 501" tone="accent" />
      <A x1={210} y1={134} x2={268} y2={134} /><B x={270} y={112} w={100} h={44} t="Relay" s="poll or CDC" />
      <A x1={370} y1={134} x2={398} y2={134} /><B x={400} y={112} w={100} h={44} t="Broker" />
      <A x1={500} y1={134} x2={528} y2={134} /><B x={530} y={112} w={100} h={44} t="Consumer" s="skips seen IDs" tone="accent" />
    </>,
  },
  saga: {
    caption: 'Each step commits on its own. When a later step fails, earlier steps are undone by compensating actions, in reverse.', h: 220,
    body: () => <>
      <B x={20} y={40} w={170} h={50} t="1. Reserve stock" s="committed ✓" tone="accent" />
      <A x1={190} y1={65} x2={238} y2={65} /><B x={240} y={40} w={170} h={50} t="2. Charge card" s="declined ✕" tone="warn" />
      <A x1={410} y1={65} x2={458} y2={65} dash /><B x={460} y={40} w={160} h={50} t="3. Ship order" s="never runs" tone="muted" dash />
      <A d="M325 92C325 150 260 168 222 168" tone="warn" /><T x={335} y={140} a="start" size="sm" tone="warn">compensate in reverse</T>
      <B x={20} y={146} w={200} h={44} t="Release the stock" tone="warn" />
    </>,
  },
  cdc: {
    caption: 'CDC reads the database’s own ordered change log and feeds every derived system, resuming from a saved position.', h: 200,
    body: () => <>
      <B x={20} y={70} w={120} h={50} t="Database" s="writes as usual" />
      <A x1={140} y1={95} x2={178} y2={95} />
      <Cells x={180} y={78} vals={['1040', '1041', '1042']} w={50} h={34} tone={(i) => (i === 2 ? 'accent' : 'plain')} />
      <T x={256} y={64} size="sm" tone="muted">change log (positions)</T>
      <A x1={340} y1={95} x2={378} y2={95} /><B x={380} y={70} w={100} h={50} t="CDC reader" s="saved: 1042" tone="accent" />
      {['search index', 'cache', 'warehouse'].map((t, i) => <g key={t}><A x1={480} y1={95} x2={518} y2={40 + i * 55} /><B x={520} y={22 + i * 55} w={110} h={36} t={t} /></g>)}
    </>,
  },
  retry: {
    caption: 'Exponential backoff with jitter: each wait is longer and random, attempts are capped, and everything fits the deadline.', h: 210,
    body: () => <>
      <L x1={30} y1={150} x2={600} y2={150} /><L x1={600} y1={60} x2={600} y2={160} dash /><T x={600} y={52} size="sm" tone="muted">2 s deadline</T>
      <B x={30} y={100} w={100} h={36} t="try 1" s="timeout" tone="warn" />
      <T x={162} y={92} size="sm" tone="muted">wait</T><T x={162} y={108} size="sm" tone="muted">0–100 ms</T>
      <B x={195} y={100} w={70} h={36} t="try 2" s="503" tone="warn" />
      <T x={320} y={92} size="sm" tone="muted">wait</T><T x={320} y={108} size="sm" tone="muted">0–200 ms</T>
      <B x={375} y={100} w={100} h={36} t="try 3" s="fails" tone="warn" />
      <T x={540} y={122} size="sm">stop (cap = 3)</T>
      <T x={320} y={190} size="sm" tone="warn">Retry at ONE layer: if 3 layers each try 3 times, one click = 27 backend calls.</T>
    </>,
  },
  breaker: {
    caption: 'A circuit breaker’s three states. A failed test call in half-open sends it back to open.', h: 260,
    body: () => <>
      <C cx={120} cy={100} r={52} t="Closed" s="calls pass" tone="accent" />
      <C cx={520} cy={100} r={52} t="Open" s="fail fast" tone="warn" />
      <C cx={320} cy={200} r={50} t="Half-open" s="a few test calls" />
      <A d="M168 80Q320 10 470 80" tone="warn" /><T x={320} y={40} size="sm" tone="warn">too many failures</T>
      <A d="M505 150Q470 210 372 205" /><T x={500} y={222} size="sm">after cool-down</T>
      <A d="M270 205Q170 205 128 154" tone="accent" /><T x={150} y={222} size="sm" tone="accent">tests succeed</T>
    </>,
  },
  'load-shed': {
    caption: 'More arrives than can be served. A bounded queue rejects the excess quickly instead of letting everyone wait.', h: 220,
    body: () => <>
      <T x={85} y={92} size="sm">1,800 req/s</T><A x1={20} y1={102} x2={168} y2={102} tone="warn" />
      <B x={170} y={80} w={180} h={44} t="bounded queue" s="max 200 waiting" />
      <A x1={350} y1={102} x2={398} y2={102} /><B x={400} y={80} w={140} h={44} t="server" s="1,000 / s" tone="accent" />
      <A x1={540} y1={102} x2={628} y2={102} tone="accent" /><T x={585} y={92} size="sm" tone="accent">fast ✓</T>
      <A x1={260} y1={124} x2={260} y2={166} tone="warn" /><T x={268} y={150} a="start" size="sm" tone="warn">when full</T>
      <B x={170} y={168} w={180} h={40} t="503 + Retry-After" tone="warn" />
    </>,
  },
  hedge: {
    caption: 'After waiting the usual p95 (10 ms), send a backup request. Use whichever answer arrives first.', h: 200,
    body: () => <>
      <T x={20} y={64} a="start" tone="muted">Replica A</T><T x={20} y={124} a="start" tone="muted">Replica B</T>
      <rect className="fg-bar-warn" x={110} y={50} width={170} height={20} rx={4} /><rect className="fg-bar-track" x={280} y={50} width={330} height={20} rx={4} />
      <T x={445} y={64} size="sm" tone="muted">would have taken 200 ms → cancelled</T>
      <rect className="fg-bar" x={210} y={110} width={70} height={20} rx={4} /><T x={245} y={124} size="sm">5 ms</T>
      <L x1={210} y1={40} x2={210} y2={150} dash /><T x={210} y={168} size="sm" tone="muted">10 ms: send backup</T>
      <L x1={280} y1={40} x2={280} y2={150} dash /><T x={290} y={190} size="sm" tone="accent">user gets an answer at ~15 ms</T>
    </>,
  },
  'rate-limit': {
    caption: 'Token bucket: tokens drip in at a fixed rate up to a cap. Each request spends one, so bursts are allowed but the average is limited.', h: 240,
    body: () => <>
      <A x1={310} y1={8} x2={310} y2={58} tone="accent" /><T x={320} y={36} a="start" size="sm" tone="accent">+1 token per second</T>
      <path className="fg-bucket" d="M220 66L240 206L380 206L400 66" />
      {Array.from({ length: 7 }, (_, i) => <circle key={i} className="fg-dot-accent" cx={262 + (i % 5) * 24} cy={190 - Math.floor(i / 5) * 24} r={9} />)}
      <T x={205} y={130} a="end" size="sm" tone="muted">capacity 10</T>
      <A x1={380} y1={186} x2={510} y2={186} /><T x={445} y={176} size="sm">1 token each</T>
      <B x={512} y={166} w={110} h={40} t="request ✓" tone="accent" />
      <T x={567} y={228} size="sm" tone="warn">empty → 429</T>
    </>,
  },
  'queue-stream': {
    caption: 'A queue gives each message to one worker and deletes it. A stream keeps an ordered log that many readers replay at their own pace.', h: 280,
    body: () => <>
      <T x={20} y={20} a="start" tone="accent">Queue</T>
      <B x={20} y={34} w={90} h={36} t="producer" /><A x1={110} y1={52} x2={148} y2={52} />
      <Cells x={150} y={36} vals={['m3', 'm2', 'm1']} w={40} h={32} />
      <A x1={278} y1={52} x2={330} y2={34} /><A x1={278} y1={52} x2={330} y2={74} />
      <B x={332} y={18} w={90} h={30} t="worker 1" /><B x={332} y={60} w={90} h={30} t="worker 2" />
      <T x={440} y={48} a="start" size="sm" tone="muted">each message → one worker,</T><T x={440} y={64} a="start" size="sm" tone="muted">then deleted</T>
      <T x={20} y={130} a="start" tone="accent">Stream (log)</T>
      <Cells x={40} y={146} vals={['#0', '#1', '#2', '#3', '#4', '#5', '#6', '#7']} w={56} h={32} />
      {[['shipping', 3], ['billing', 6], ['analytics', 7]].map(([n, i]) => <g key={String(n)}><A x1={68 + (i as number) * 60} y1={222} x2={68 + (i as number) * 60} y2={182} tone="accent" /><T x={68 + (i as number) * 60} y={238} size="sm" tone="accent">{n}</T></g>)}
      <T x={320} y={268} size="sm" tone="muted">Each reader keeps its own position (offset) and can replay from any point.</T>
    </>,
  },
  ordering: {
    caption: 'Lamport clocks: a receive is always numbered above its send, so cause comes before effect.', h: 230,
    body: () => <>
      <T x={20} y={74} a="start">P</T><T x={20} y={174} a="start">Q</T>
      <L x1={50} y1={70} x2={620} y2={70} /><L x1={50} y1={170} x2={620} y2={170} />
      {[[120, 70, '1', 'local'], [220, 70, '2', 'send'], [430, 70, '3', 'unrelated'], [320, 170, '3', 'receive: max(0,2)+1'], [470, 170, '4', 'local']].map(([x, y, n, l]) => (
        <g key={`${x}${y}`}><circle className="fg-dot-accent" cx={x as number} cy={y as number} r={7} /><T x={x as number} y={(y as number) - 14}>{n}</T><T x={x as number} y={(y as number) + 24} size="sm" tone="muted">{l}</T></g>))}
      <A x1={224} y1={76} x2={315} y2={163} tone="accent" /><T x={292} y={118} a="start" size="sm" tone="accent">message carries 2</T>
      <T x={320} y={222} size="sm" tone="muted">P’s 3 and Q’s 3 are concurrent: neither caused the other.</T>
    </>,
  },
  geo: {
    caption: 'RPO is how much recent data you can lose; RTO is how long you can be down.', h: 170,
    body: () => <>
      <L x1={30} y1={90} x2={610} y2={90} />
      <C cx={200} cy={90} r={7} t="" tone="accent" /><T x={200} y={70} size="sm">last copy reached standby</T>
      <C cx={330} cy={90} r={7} t="" tone="warn" /><T x={330} y={70} size="sm" tone="warn">region fails</T>
      <C cx={540} cy={90} r={7} t="" tone="accent" /><T x={540} y={70} size="sm">serving again</T>
      <path className="fg-a fg-a-warn" d="M200 118L330 118" /><T x={265} y={140} size="sm" tone="warn">RPO: data that may be lost</T>
      <path className="fg-a fg-a-accent" d="M330 118L540 118" /><T x={435} y={140} size="sm" tone="accent">RTO: time to recover</T>
    </>,
  },
  migration: {
    caption: 'Expand → migrate → contract. Every step before the last can be rolled back safely.', h: 200,
    body: () => <>
      {[['Expand', 'add new column'], ['Dual write', 'write old + new'], ['Backfill', 'copy & verify'], ['Switch reads', 'read new column'], ['Contract', 'drop old column']].map(([t, s], i) => (
        <g key={t}><B x={10 + i * 124} y={60} w={112} h={56} t={t} s={s} tone={i === 4 ? 'warn' : 'accent'} />{i < 4 && <A x1={122 + i * 124} y1={88} x2={132 + i * 124} y2={88} />}</g>))}
      <T x={256} y={44} size="sm" tone="accent">safe to roll back at every step</T><L x1={10} y1={50} x2={490} y2={50} dash />
      <T x={562} y={44} size="sm" tone="warn">no way back</T>
      <T x={320} y={160} size="sm" tone="muted">Old and new code run side by side during a deploy, so each step must work with both.</T>
    </>,
  },
  btree: {
    caption: 'A B+ tree: separators in the root steer the search, data sits in leaves, and leaves link sideways for range scans.', h: 230,
    body: () => <>
      <B x={240} y={20} w={160} h={44} t="30   |   60" s="separators" />
      <A x1={262} y1={64} x2={100} y2={146} /><A x1={320} y1={64} x2={320} y2={146} tone="accent" /><A x1={378} y1={64} x2={540} y2={146} />
      <B x={40} y={148} w={120} h={40} t="10 · 20" /><B x={260} y={148} w={120} h={40} t="30 · 45" tone="accent" /><B x={480} y={148} w={120} h={40} t="60 · 75" />
      <A x1={160} y1={168} x2={258} y2={168} dash /><A x1={380} y1={168} x2={478} y2={168} dash />
      <T x={320} y={218} size="sm">Find 45: 45 is between 30 and 60 → middle leaf. Two page reads.</T>
    </>,
  },
  lsm: {
    caption: 'LSM tree: writes go to a log and a sorted in-memory table, which is flushed into immutable files and merged later.', h: 290,
    body: () => <>
      <B x={20} y={58} w={80} h={40} t="write" /><A x1={100} y1={70} x2={158} y2={42} /><A x1={100} y1={86} x2={158} y2={110} tone="accent" />
      <B x={160} y={20} w={170} h={44} t="WAL (disk)" s="for crash recovery" />
      <B x={160} y={88} w={170} h={44} t="Memtable (RAM)" s="sorted, newest data" tone="accent" />
      <A x1={245} y1={132} x2={245} y2={166} /><T x={252} y={154} a="start" size="sm" tone="muted">flush when full</T>
      <B x={40} y={168} w={170} h={40} t="SSTable 3 (newest)" tone="accent" /><B x={225} y={168} w={130} h={40} t="SSTable 2" /><B x={370} y={168} w={130} h={40} t="SSTable 1 (oldest)" />
      <A x1={125} y1={208} x2={240} y2={236} /><A x1={290} y1={208} x2={290} y2={236} /><A x1={435} y1={208} x2={340} y2={236} />
      <B x={160} y={238} w={260} h={40} t="compaction: keep newest, drop deleted" />
      <T x={370} y={40} a="start" size="sm">Read: memtable → newest file → oldest.</T>
      <T x={370} y={60} a="start" size="sm" tone="muted">Bloom filters skip files without the key.</T>
    </>,
  },
  bloom: {
    caption: 'A Bloom filter sets k bits per item. If any bit for a query is 0, the item was definitely never added.', h: 240,
    body: () => {
      const cx = (i: number) => 70 + i * 50 + 23;
      return <>
        <Cells x={70} y={100} vals={[0, 1, 0, 1, 0, 0, 1, 0, 0, 0]} w={46} h={40} tone={(i) => ([1, 3, 6].includes(i) ? 'accent' : i === 2 ? 'warn' : 'plain')} idx={(i) => i} idxY={160} />
        <B x={120} y={20} w={70} h={32} t="“cat”" /><B x={300} y={20} w={70} h={32} t="“dog”" />
        <A x1={150} y1={52} x2={cx(1)} y2={98} tone="accent" /><A x1={170} y1={52} x2={cx(6)} y2={98} tone="accent" />
        <A x1={320} y1={52} x2={cx(3)} y2={98} tone="accent" /><A x1={345} y1={52} x2={cx(6) + 4} y2={98} tone="accent" />
        <B x={200} y={190} w={80} h={32} t="“cow”?" tone="warn" />
        <A x1={225} y1={190} x2={cx(2)} y2={144} tone="warn" /><A x1={262} y1={190} x2={cx(6)} y2={144} />
        <T x={296} y={211} a="start" size="sm" tone="warn">bit 2 is 0 → “cow” is definitely not in the set</T>
      </>;
    },
  },
  index: {
    caption: 'A composite index on (customer_id, created_at) keeps each customer’s rows together, already sorted by date.', h: 274,
    body: () => <>
      <T x={40} y={22} a="start" tone="muted" size="sm">index entries, in order</T>
      {[['41', '2026-03-02'], ['42', '2026-01-05'], ['42', '2026-02-11'], ['42', '2026-03-01'], ['42', '2026-03-20'], ['43', '2026-01-09'], ['44', '2026-02-02']].map(([c, d], i) => (
        <B key={i} x={40} y={34 + i * 30} w={250} h={26} t={`${c}  |  ${d}  → row`} tone={c === '42' ? 'accent' : 'plain'} />))}
      <path className="fg-a fg-a-accent" d="M300 66L312 66L312 176L300 176" /><T x={324} y={108} a="start" tone="accent">WHERE customer_id = 42:</T>
      <T x={324} y={128} a="start" size="sm">one contiguous run, already date-sorted</T>
      <T x={324} y={146} a="start" size="sm">→ seek once, read in order, no sort step</T>
      <T x={40} y={266} a="start" size="sm" tone="warn">WHERE created_at = … alone: matches are scattered through the index → no help.</T>
    </>,
  },
  mvcc: {
    caption: 'MVCC keeps old versions. Each transaction reads the newest version that was committed in its snapshot.', h: 230,
    body: () => <>
      <B x={60} y={30} w={190} h={44} t="$100" s="written by T10" />
      <A x1={250} y1={52} x2={338} y2={52} dash /><B x={340} y={30} w={190} h={44} t="$300" s="written by T21" tone="accent" />
      <L x1={30} y1={190} x2={620} y2={190} />
      {[[100, 'T10 commits'], [220, 'T20 starts'], [340, 'T21 commits'], [520, 'T22 starts']].map(([x, l]) => <g key={String(l)}><circle className="fg-dot" cx={x as number} cy={190} r={5} /><T x={x as number} y={212} size="sm" tone="muted">{l}</T></g>)}
      <B x={360} y={118} w={110} h={34} t="T20 reads" /><A x1={370} y1={118} x2={170} y2={78} dash /><T x={250} y={112} size="sm">sees $100</T>
      <B x={500} y={118} w={110} h={34} t="T22 reads" tone="accent" /><A x1={545} y1={118} x2={470} y2={78} tone="accent" /><T x={530} y={102} a="start" size="sm" tone="accent">sees $300</T>
    </>,
  },
  isolation: {
    caption: 'Write skew: each transaction’s check was true when it ran, they changed different rows, and together they broke the rule.', h: 270,
    body: () => <>
      <T x={165} y={22}>Transaction A (Alice)</T><T x={475} y={22}>Transaction B (Bob)</T>
      {[['count on call → 2', 'plain'], ['set Alice = off', 'plain'], ['commit ✓', 'accent']].map(([t, tone], i) => <g key={t}><B x={40} y={36 + i * 52} w={250} h={38} t={t} tone={tone as Tone} />{i < 2 && <A x1={165} y1={74 + i * 52} x2={165} y2={86 + i * 52} />}</g>)}
      {[['count on call → 2', 'plain'], ['set Bob = off', 'plain'], ['commit ✓', 'accent']].map(([t, tone], i) => <g key={t}><B x={350} y={36 + i * 52} w={250} h={38} t={t} tone={tone as Tone} />{i < 2 && <A x1={475} y1={74 + i * 52} x2={475} y2={86 + i * 52} />}</g>)}
      <A x1={165} y1={178} x2={250} y2={206} tone="warn" /><A x1={475} y1={178} x2={390} y2={206} tone="warn" />
      <B x={170} y={208} w={300} h={44} t="On call now: 0 doctors" s="rule “at least one” broken" tone="warn" />
    </>,
  },
  wal: {
    caption: 'Write-ahead logging: append to the log and flush it before saying “committed”. Data pages can be written later.', h: 230,
    body: () => <>
      <B x={20} y={86} w={110} h={44} t="COMMIT" />
      <A x1={130} y1={96} x2={198} y2={62} tone="accent" /><B x={200} y={36} w={200} h={50} t="1. append to WAL + fsync" s="fast, sequential" tone="accent" />
      <A x1={400} y1={61} x2={448} y2={61} /><B x={450} y={36} w={170} h={50} t="2. reply “committed”" />
      <A x1={130} y1={120} x2={198} y2={170} dash /><B x={200} y={150} w={200} h={50} t="3. data pages" s="written later, at checkpoint" />
      <A x1={300} y1={86} x2={300} y2={148} tone="warn" /><T x={310} y={124} a="start" size="sm" tone="warn">after a crash: replay the log</T>
    </>,
  },
  joins: {
    caption: 'Hash join: build a hash table from the smaller table, then stream the larger table through it.', h: 220,
    body: () => <>
      <B x={20} y={36} w={160} h={44} t="customers" s="small: build side" />
      <A x1={180} y1={58} x2={238} y2={70} tone="accent" /><T x={208} y={52} size="sm" tone="accent">1. build</T>
      <B x={240} y={40} w={180} h={84} t="hash table" s="key: customer_id" tone="accent" />
      <B x={20} y={150} w={160} h={44} t="orders" s="large: probe side" />
      <A x1={180} y1={170} x2={238} y2={110} /><T x={198} y={150} a="start" size="sm">2. probe each row</T>
      <A x1={420} y1={82} x2={478} y2={82} /><B x={480} y={60} w={140} h={44} t="matched rows" />
      <T x={330} y={160} a="start" size="sm" tone="muted">Equality only: a hash can’t</T><T x={330} y={176} a="start" size="sm" tone="muted">answer “greater than”.</T>
    </>,
  },
  pagination: {
    caption: 'OFFSET reads and throws away every earlier row. A keyset cursor jumps straight to where the last page ended.', h: 220,
    body: () => <>
      <T x={20} y={36} a="start" size="sm">OFFSET 100000 LIMIT 20</T>
      <rect className="fg-bar-warn" x={20} y={46} width={490} height={34} rx={6} /><T x={265} y={68} size="sm">100,000 rows read and discarded</T>
      <B x={520} y={46} w={100} h={34} t="20 rows" tone="accent" />
      <T x={20} y={130} a="start" size="sm">WHERE (created_at, id) &lt; cursor LIMIT 20</T>
      <rect className="fg-bar-track" x={20} y={140} width={490} height={34} rx={6} /><T x={265} y={162} size="sm" tone="muted">skipped by one index seek</T>
      <A x1={420} y1={196} x2={516} y2={176} tone="accent" /><T x={410} y={204} a="end" size="sm" tone="accent">cursor (10:00, #981)</T>
      <B x={520} y={140} w={100} h={34} t="20 rows" tone="accent" />
    </>,
  },
  backup: {
    caption: 'Point-in-time recovery: restore last night’s base backup, then replay the archived log up to one second before the mistake.', h: 190,
    body: () => <>
      <L x1={30} y1={110} x2={610} y2={110} />
      <B x={20} y={40} w={150} h={40} t="base backup 02:00" tone="accent" /><A x1={60} y1={80} x2={60} y2={104} tone="accent" />
      <rect className="fg-bar" x={60} y={104} width={470} height={12} rx={4} /><T x={300} y={136} size="sm" tone="accent">archived WAL: every change since 02:00</T>
      <A x1={530} y1={60} x2={530} y2={102} tone="accent" /><T x={530} y={50} size="sm" tone="accent">restore to 14:32:09</T>
      <circle className="fg-dot-warn" cx={560} cy={110} r={7} /><T x={575} y={160} size="sm" tone="warn">DELETE 14:32:10</T>
    </>,
  },
  arrays: {
    caption: 'Prefix sums: subtract two running totals to get any range sum in one step.', h: 230,
    body: () => <>
      <T x={100} y={64} a="end">a</T>
      <Cells x={120} y={40} vals={[3, 2, 4, 1, 5]} w={56} h={40} tone={(i) => (i >= 1 && i <= 3 ? 'accent' : 'plain')} idx={(i) => i} idxY={32} />
      <T x={70} y={164} a="end">P</T>
      <Cells x={90} y={140} vals={[0, 3, 5, 9, 10, 15]} w={56} h={40} tone={(i) => (i === 1 ? 'warn' : i === 4 ? 'accent' : 'plain')} idx={(i) => `P[${i}]`} idxY={132} />
      <T x={320} y={214}>sum of a[1..3] = P[4] − P[1] = 10 − 3 = 7</T>
    </>,
  },
  window: {
    caption: 'A sliding window over “abcabcbb”. The right edge grows it; when a letter repeats, the left edge moves past the old copy.', h: 180,
    body: () => <>
      <T x={320} y={24}>window “bca”: no repeats, length 3</T>
      <Cells x={64} y={56} vals={['a', 'b', 'c', 'a', 'b', 'c', 'b', 'b']} w={58} h={44} gap={6} tone={(i) => (i >= 1 && i <= 3 ? 'accent' : 'plain')} />
      <rect className="fg-window" x={124} y={48} width={196} height={60} rx={10} />
      <T x={157} y={134} tone="accent">↑ left</T><T x={285} y={134} tone="accent">↑ right</T>
      <T x={320} y={168} size="sm" tone="muted">Each letter enters once and leaves once → O(n).</T>
    </>,
  },
  pointers: {
    caption: 'Two pointers on a sorted array. Too small → move left forward; too big → move right back.', h: 190,
    body: () => <>
      <Cells x={110} y={50} vals={[1, 3, 4, 6, 9]} w={76} h={44} gap={8} tone={(i) => (i === 0 || i === 4 ? 'accent' : 'plain')} />
      <T x={148} y={122} tone="accent">↑ left</T><T x={484} y={122} tone="accent">↑ right</T>
      <T x={320} y={156} size="sm">sum too small → no partner of the left value can work → left moves right</T>
      <T x={320} y={176} size="sm">sum too big → no partner of the right value can work → right moves left</T>
    </>,
  },
  binary: {
    caption: 'Binary search on the answer: “can capacity c ship it in 3 days?” is ✕ then ✓. Find where it switches.', h: 200,
    body: () => <>
      <Cells x={21} y={70} vals={Array.from({ length: 13 }, (_, i) => i + 4)} w={42} h={40} gap={4} tone={(i) => (i < 2 ? 'warn' : i === 2 ? 'accent' : 'plain')} />
      {Array.from({ length: 13 }, (_, i) => <T key={i} x={42 + i * 46} y={132} tone={i < 2 ? 'warn' : 'accent'}>{i < 2 ? '✕' : '✓'}</T>)}
      {[[10, '1st'], [7, '2nd'], [5, '3rd'], [6, '4th']].map(([c, n]) => <T key={String(c)} x={42 + ((c as number) - 4) * 46} y={56} size="sm" tone="muted">{n}</T>)}
      <T x={42 + 2 * 46} y={36} size="sm" tone="muted">tries</T>
      <L x1={113} y1={62} x2={113} y2={142} dash /><T x={320} y={176} tone="accent">first ✓ = smallest capacity that works = 6</T>
    </>,
  },
  heap: {
    caption: 'A min-heap is a tree stored in an array: the children of index i are at 2i + 1 and 2i + 2, and the root is the minimum.', h: 240,
    body: () => <>
      {[[200, 40, 120, 110], [200, 40, 280, 110], [120, 110, 80, 180], [120, 110, 160, 180], [280, 110, 240, 180]].map(([a, b, c, d], i) => <L key={i} x1={a} y1={b} x2={c} y2={d} />)}
      {[[200, 40, 2], [120, 110, 5], [280, 110, 3], [80, 180, 8], [160, 180, 7], [240, 180, 9]].map(([x, y, v]) => <C key={v} cx={x} cy={y} r={20} t={v} tone={v === 2 ? 'accent' : 'plain'} />)}
      <Cells x={360} y={110} vals={[2, 5, 3, 8, 7, 9]} w={40} h={36} gap={4} tone={(i) => (i === 0 ? 'accent' : 'plain')} idx={(i) => i} />
      <A d="M380 108Q402 82 424 108" tone="accent" /><A d="M380 108Q424 64 468 108" tone="accent" />
      <T x={360} y={52} a="start" size="sm">children of index 0 → 1 and 2</T><T x={360} y={196} a="start" size="sm" tone="muted">peek O(1) · push/pop O(log n)</T>
    </>,
  },
  selection: {
    caption: 'Quickselect partitions around a pivot, then continues only in the side that holds the answer.', h: 180,
    body: () => <>
      <Cells x={170} y={20} vals={[7, 2, 9, 4, 1]} w={56} h={40} tone={(i) => (i === 3 ? 'accent' : 'plain')} />
      <T x={480} y={45} a="start" size="sm" tone="accent">pivot 4</T>
      <A x1={320} y1={62} x2={320} y2={92} />
      <Cells x={110} y={96} vals={[2, 1]} w={56} h={40} /><B x={250} y={96} w={56} h={40} t={4} tone="accent" /><Cells x={340} y={96} vals={[7, 9]} w={56} h={40} tone={() => 'muted'} />
      <T x={165} y={160} size="sm">smaller</T><T x={278} y={160} size="sm" tone="accent">index 2 ✓</T><T x={395} y={160} size="sm" tone="muted">skipped entirely</T>
    </>,
  },
  stack: {
    caption: 'Next warmer day. Each arrow is resolved when a warmer day pops the waiting days off the stack.', h: 250,
    body: () => {
      const t = [73, 74, 75, 71, 69, 72, 76], ans = [1, 2, 6, 5, 5, 6, -1];
      const x = (i: number) => 60 + i * 82 + 25, top = (v: number) => 220 - (v - 60) * 9;
      return <>
        {t.map((v, i) => <g key={i}><rect className={i === 6 ? 'fg-bar' : 'fg-bar-soft'} x={x(i) - 25} y={top(v)} width={50} height={220 - top(v)} rx={4} /><T x={x(i)} y={top(v) + 18} size="sm">{v}</T><T x={x(i)} y={238} size="sm" tone="muted">day {i}</T></g>)}
        {ans.map((j, i) => j > 0 && <A key={i} d={`M${x(i)} ${top(t[i]) - 4}Q${(x(i) + x(j)) / 2} ${Math.min(top(t[i]), top(t[j])) - 26 - (j - i) * 4} ${x(j)} ${top(t[j]) - 4}`} tone="accent" />)}
      </>;
    },
  },
  intervals: {
    caption: 'Sweep line: +1 at each start, −1 at each end. The highest running count is the number of rooms needed.', h: 250,
    body: () => {
      const x = (v: number) => 60 + v * 18;
      return <>
        <B x={x(0)} y={30} w={x(30) - x(0)} h={28} t="[0, 30)" />
        <B x={x(5)} y={70} w={x(10) - x(5)} h={28} t="[5,10)" tone="accent" /><B x={x(10)} y={70} w={x(15) - x(10)} h={28} t="[10,15)" tone="accent" /><B x={x(15)} y={70} w={x(20) - x(15)} h={28} t="[15,20)" tone="accent" />
        <L x1={x(0)} y1={210} x2={x(30)} y2={210} />
        <path className="fg-a fg-a-accent" d={`M${x(0)} 180L${x(5)} 180L${x(5)} 150L${x(20)} 150L${x(20)} 180L${x(30)} 180L${x(30)} 210`} />
        <T x={x(12.5)} y={142} size="sm" tone="accent">peak = 2 rooms</T><T x={x(25)} y={172} size="sm" tone="muted">1</T>
        {[0, 5, 10, 15, 20, 30].map((v) => <T key={v} x={x(v)} y={228} size="sm" tone="muted">{v}</T>)}
        <T x={30} y={170} a="start" size="sm" tone="muted">in use</T>
      </>;
    },
  },
  graph: {
    caption: 'BFS visits nodes layer by layer, so the first time it reaches E is along a path with the fewest edges.', h: 230,
    body: () => {
      const n: Record<string, [number, number]> = { A: [80, 115], B: [230, 60], C: [230, 170], D: [380, 115], E: [530, 115] };
      const e: [string, string, boolean][] = [['A', 'B', true], ['A', 'C', false], ['B', 'D', true], ['C', 'D', false], ['D', 'E', true]];
      return <>
        {[0, 1, 2, 3].map((d) => <T key={d} x={80 + d * 150} y={22} size="sm" tone="muted">distance {d}</T>)}
        {e.map(([a, b]) => <L key={a + b} x1={n[a][0]} y1={n[a][1]} x2={n[b][0]} y2={n[b][1]} />)}
        {e.filter(([, , on]) => on).map(([a, b]) => <path key={`p${a}${b}`} className="fg-a fg-a-accent fg-thick" d={`M${n[a][0]} ${n[a][1]}L${n[b][0]} ${n[b][1]}`} />)}
        {Object.entries(n).map(([k, [x, y]]) => <C key={k} cx={x} cy={y} r={22} t={k} tone={k === 'C' ? 'plain' : 'accent'} />)}
        <T x={320} y={222} size="sm">Shortest path A → B → D → E: 3 hops.</T>
      </>;
    },
  },
  topo: {
    caption: 'Topological order: repeatedly take a task with no unfinished prerequisites (in-degree 0).', h: 220,
    body: () => <>
      <A x1={102} y1={102} x2={228} y2={58} /><A x1={102} y1={118} x2={228} y2={162} /><A x1={272} y1={58} x2={398} y2={102} /><A x1={272} y1={162} x2={398} y2={118} />
      {[['A', 80, 110, 'in 0'], ['B', 250, 50, 'in 1'], ['C', 250, 170, 'in 1'], ['D', 420, 110, 'in 2']].map(([k, x, y, s]) => <g key={String(k)}><C cx={x as number} cy={y as number} r={22} t={k} tone={k === 'A' ? 'accent' : 'plain'} /><T x={x as number} y={(y as number) + 40} size="sm" tone="muted">{s}</T></g>)}
      <T x={490} y={90} a="start" tone="muted">order:</T><T x={490} y={114} a="start" tone="accent">A, B, C, D</T>
    </>,
  },
  shortest: {
    caption: 'Dijkstra: the direct road A→B costs 4, but A→C→B costs 3. Final distances are shown under each node.', h: 240,
    body: () => {
      const n: Record<string, [number, number, number]> = { A: [70, 120, 0], B: [260, 45, 3], C: [260, 195, 1], D: [460, 120, 4] };
      const e: [string, string, number, boolean][] = [['A', 'B', 4, false], ['A', 'C', 1, true], ['C', 'B', 2, true], ['B', 'D', 1, true], ['C', 'D', 5, false]];
      return <>
        {e.map(([a, b, w, on]) => { const [x1, y1] = n[a], [x2, y2] = n[b]; return <g key={a + b}><path className={on ? 'fg-a fg-a-accent fg-thick' : 'fg-a'} d={`M${x1} ${y1}L${x2} ${y2}`} /><rect className="fg-chip" x={(x1 + x2) / 2 - 11} y={(y1 + y2) / 2 - 11} width={22} height={20} rx={5} /><T x={(x1 + x2) / 2} y={(y1 + y2) / 2 + 4} size="sm">{w}</T></g>; })}
        {Object.entries(n).map(([k, [x, y, d]]) => <C key={k} cx={x} cy={y} r={22} t={k} s={`d=${d}`} tone="accent" />)}
        <T x={520} y={100} a="start" size="sm">cheapest A → D:</T><T x={520} y={120} a="start" size="sm" tone="accent">A → C → B → D</T><T x={520} y={140} a="start" size="sm" tone="accent">1 + 2 + 1 = 4</T>
      </>;
    },
  },
  union: {
    caption: 'Union–Find: each group is a tree, identified by its root. union(1, 3) hangs one root under the other.', h: 220,
    body: () => <>
      <T x={150} y={20} tone="muted">before</T><T x={470} y={20} tone="muted">after union(1, 3)</T><L x1={320} y1={10} x2={320} y2={210} dash />
      <A x1={60} y1={122} x2={60} y2={82} /><A x1={150} y1={122} x2={150} y2={82} />
      {[[60, 60, 0], [60, 140, 1], [150, 60, 3], [150, 140, 4], [240, 60, 2]].map(([x, y, v]) => <C key={`b${v}`} cx={x} cy={y} r={18} t={v} />)}
      <A x1={366} y1={106} x2={392} y2={68} /><A x1={444} y1={104} x2={418} y2={68} tone="accent" /><A x1={450} y1={165} x2={450} y2={140} />
      {[[405, 52, 0, 'accent'], [360, 122, 1, 'plain'], [450, 122, 3, 'plain'], [450, 182, 4, 'plain'], [560, 52, 2, 'plain']].map(([x, y, v, tone]) => <C key={`a${v}`} cx={x as number} cy={y as number} r={18} t={v} tone={tone as Tone} />)}
      <T x={470} y={212} size="sm" tone="muted">find(4) → 3 → 0: same root as 1 → connected</T>
    </>,
  },
  dp: {
    caption: 'Coin change with coins {1, 3, 4}. Each cell is built from smaller cells: dp[6] = 1 + dp[3].', h: 200,
    body: () => <>
      <Cells x={50} y={80} vals={[0, 1, 2, 1, 1, 2, 2]} w={70} h={44} gap={12} tone={(i) => (i === 6 ? 'accent' : i === 3 ? 'warn' : 'plain')} idx={(i) => `dp[${i}]`} idxY={70} />
      <A d={`M${50 + 3 * 82 + 35} 126Q${50 + 4.5 * 82 + 35} 170 ${50 + 6 * 82 + 35} 126`} tone="accent" />
      <T x={50 + 4.5 * 82 + 35} y={168} size="sm" tone="accent">+ one 3-coin</T>
      <T x={320} y={26}>dp[x] = 1 + min(dp[x − 1], dp[x − 3], dp[x − 4])</T>
    </>,
  },
  greedy: {
    caption: 'Sorted by end time. Take a meeting whenever it starts after the last one taken ended: 3 meetings.', h: 230,
    body: () => {
      const x = (v: number) => 70 + v * 54, ms: [number, number, boolean][] = [[1, 4, true], [3, 5, false], [0, 6, false], [5, 7, true], [5, 9, false], [8, 9, true]];
      return <>
        {ms.map(([s, e, on], i) => <B key={i} x={x(s)} y={20 + i * 30} w={x(e) - x(s)} h={24} t={`[${s},${e}]`} tone={on ? 'accent' : 'muted'} />)}
        <L x1={x(0)} y1={206} x2={x(10)} y2={206} />
        {Array.from({ length: 11 }, (_, v) => <T key={v} x={x(v)} y={222} size="sm" tone="muted">{v}</T>)}
      </>;
    },
  },
  backtrack: {
    caption: 'Backtracking walks a tree of choices: choose, explore, then un-choose and try the next branch.', h: 230,
    body: () => <>
      <C cx={320} cy={30} r={22} t="·" />
      {[[140, '1', 'accent'], [320, '2', 'plain'], [500, '3', 'plain']].map(([x, t, tone]) => <g key={String(t)}><L x1={320} y1={52} x2={x as number} y2={80} /><C cx={x as number} cy={100} r={22} t={t} tone={tone as Tone} /></g>)}
      <L x1={140} y1={122} x2={90} y2={150} /><L x1={140} y1={122} x2={190} y2={150} />
      <B x={50} y={150} w={80} h={32} t="1,2" tone="accent" /><B x={150} y={150} w={80} h={32} t="1,3" />
      <T x={90} y={204} size="sm" tone="accent">[1,2,3]</T><T x={190} y={204} size="sm">[1,3,2]</T>
      <T x={320} y={150} size="sm" tone="muted">…</T><T x={500} y={150} size="sm" tone="muted">…</T>
      <A d="M232 160Q290 150 300 120" dash /><T x={300} y={180} a="start" size="sm" tone="muted">un-choose, try the next branch</T>
    </>,
  },
  trie: {
    caption: 'A trie: “car”, “cart” and “cat” share the path c → a. Double rings mark where a word ends.', h: 240,
    body: () => <>
      {[[40, 120, 140, 120], [140, 120, 240, 120], [240, 120, 340, 70], [240, 120, 340, 180], [340, 70, 440, 70]].map(([a, b, c, d], i) => <L key={i} x1={a} y1={b} x2={c} y2={d} />)}
      <C cx={40} cy={120} r={18} t="·" /><C cx={140} cy={120} r={20} t="c" tone="accent" /><C cx={240} cy={120} r={20} t="a" tone="accent" />
      <C cx={340} cy={70} r={22} t="r" ring /><C cx={440} cy={70} r={22} t="t" ring /><C cx={340} cy={180} r={22} t="t" ring />
      <T x={340} y={38} size="sm" tone="muted">car</T><T x={440} y={38} size="sm" tone="muted">cart</T><T x={376} y={184} a="start" size="sm" tone="muted">cat</T>
      <T x={320} y={232} size="sm">Autocomplete “ca”: walk 2 steps, then list every word below → car, cart, cat.</T>
    </>,
  },
  'range-tree': {
    caption: 'A segment tree of sums over [3, 2, 4, 1]. Updating index 2 touches only its leaf and its ancestors.', h: 230,
    body: () => <>
      {[[320, 34, 180, 104], [320, 34, 460, 104], [180, 104, 110, 174], [180, 104, 250, 174], [460, 104, 390, 174], [460, 104, 530, 174]].map(([a, b, c, d], i) => <L key={i} x1={a} y1={b} x2={c} y2={d} />)}
      <B x={250} y={14} w={140} h={40} t="10" s="sum [0..3]" tone="accent" />
      <B x={120} y={84} w={120} h={40} t="5" s="sum [0..1]" /><B x={400} y={84} w={120} h={40} t="5" s="sum [2..3]" tone="accent" />
      {[[3, 0], [2, 1], [4, 2], [1, 3]].map(([v, i]) => <B key={i} x={[80, 220, 360, 500][i] } y={156} w={60} h={40} t={v} s={`a[${i}]`} tone={i === 2 ? 'accent' : 'plain'} />)}
      <T x={320} y={222} size="sm">update a[2]: 3 nodes change · query [1..3]: combine a[1] + node [2..3]</T>
    </>,
  },
  amortized: {
    caption: 'Cost of each append when the array doubles: rare spikes, but the average stays under 2 copies + 1 write.', h: 230,
    body: () => {
      const cost = (k: number) => 1 + (k > 1 && ((k - 1) & (k - 2)) === 0 ? k - 1 : 0);
      return <>
        <L x1={40} y1={190} x2={610} y2={190} />
        {Array.from({ length: 16 }, (_, i) => { const k = i + 1, c = cost(k); return <g key={k}><rect className={c > 1 ? 'fg-bar-warn' : 'fg-bar'} x={48 + i * 35} y={190 - c * 16} width={26} height={c * 16} rx={3} /><T x={61 + i * 35} y={206} size="sm" tone="muted">{k}</T></g>; })}
        <L x1={40} y1={190 - 1.94 * 16} x2={610} y2={190 - 1.94 * 16} dash /><T x={606} y={190 - 1.94 * 16 - 6} a="end" size="sm" tone="accent">average ≈ 1.9</T>
        <T x={320} y={224} size="sm" tone="muted">append number · spikes at 2, 3, 5, 9 copy the whole array</T>
      </>;
    },
  },
  bit: {
    caption: 'XOR cancels equal pairs. Running XOR of [4, 1, 2, 1, 2] leaves the number that appears once.', h: 220,
    body: () => <>
      <T x={150} y={26} tone="muted">value</T><T x={310} y={26} tone="muted">binary</T><T x={470} y={26} tone="muted">running XOR</T>
      {[[4, '100', '100'], [1, '001', '101'], [2, '010', '111'], [1, '001', '110'], [2, '010', '100']].map(([v, b, r], i) => (
        <g key={i}><T x={150} y={56 + i * 30}>{v}</T><T x={310} y={56 + i * 30}>{b}</T><T x={470} y={56 + i * 30} tone={i === 4 ? 'accent' : undefined}>{r}{i === 4 ? '  = 4' : ''}</T></g>))}
    </>,
  },
  linked: {
    caption: 'Reversing a linked list: save next, point current back at prev, then step forward.', h: 200,
    body: () => <>
      <T x={20} y={56} a="start" tone="muted">before</T><T x={20} y={146} a="start" tone="muted">after</T>
      {[1, 2, 3].map((v, i) => <g key={v}><B x={90 + i * 120} y={36} w={60} h={36} t={v} /><A x1={150 + i * 120} y1={54} x2={208 + i * 120} y2={54} /></g>)}
      <T x={476} y={58} tone="muted">null</T>
      <T x={120} y={148} tone="muted">null</T>
      {[1, 2, 3].map((v, i) => <g key={v}><B x={210 + i * 120} y={126} w={60} h={36} t={v} tone="accent" /><A x1={210 + i * 120} y1={144} x2={152 + i * 120} y2={144} tone="accent" /></g>)}
      <T x={480} y={118} size="sm" tone="accent">new head</T>
    </>,
  },
  trees: {
    caption: 'Every parent–child pair looks fine, but 4 sits in 5’s right subtree, so it must be greater than 5. Pass ranges down.', h: 240,
    body: () => <>
      {[[300, 40, 180, 120], [300, 40, 420, 120], [420, 120, 360, 200]].map(([a, b, c, d], i) => <L key={i} x1={a} y1={b} x2={c} y2={d} />)}
      <C cx={300} cy={40} r={22} t={5} /><C cx={180} cy={120} r={22} t={1} /><C cx={420} cy={120} r={22} t={7} /><C cx={360} cy={200} r={22} t={4} tone="warn" />
      <T x={334} y={44} a="start" size="sm" tone="muted">allowed (−∞, ∞)</T><T x={150} y={124} a="end" size="sm" tone="muted">(−∞, 5)</T>
      <T x={452} y={124} a="start" size="sm" tone="muted">(5, ∞)</T><T x={392} y={205} a="start" size="sm" tone="warn">allowed (5, 7), but 4 &lt; 5 ✕</T>
    </>,
  },
  median: {
    caption: 'Two heaps split the numbers into halves. The median sits at their tops.', h: 220,
    body: () => <>
      <B x={50} y={40} w={240} h={120} /><T x={170} y={64}>lower half (max-heap)</T>
      <C cx={130} cy={115} r={22} t={1} /><C cx={210} cy={115} r={24} t={2} s="" tone="accent" /><T x={210} y={152} size="sm" tone="accent">top = 2</T>
      <B x={350} y={40} w={240} h={120} /><T x={470} y={64}>upper half (min-heap)</T>
      <C cx={430} cy={115} r={24} t={4} tone="accent" /><C cx={510} cy={115} r={22} t={5} /><T x={430} y={152} size="sm" tone="accent">top = 4</T>
      <T x={320} y={200} tone="accent">median = (2 + 4) / 2 = 3</T>
    </>,
  },
  locality: {
    caption: 'An array fills whole 64-byte cache lines with useful neighbours. A linked list jumps to a new place in memory at every step.', h: 256,
    body: () => <>
      <T x={20} y={22} a="start">array: one memory fetch brings 8 neighbours</T>
      <Cells x={20} y={34} vals={Array.from({ length: 16 }, (_, i) => i)} w={34} h={30} gap={3} tone={(i) => (i < 8 ? 'accent' : 'plain')} />
      <path className="fg-a fg-a-accent" d="M20 72L20 80L312 80L312 72" /><T x={166} y={96} size="sm" tone="accent">one cache line</T>
      <T x={20} y={130} a="start">linked list: every node is somewhere else</T>
      <Cells x={20} y={166} vals={Array.from({ length: 16 }, () => '')} w={34} h={30} gap={3} tone={(i) => ([2, 5, 11, 14].includes(i) ? 'warn' : 'muted')} />
      <A d="M111 164Q278 136 444 164" tone="warn" /><A d="M444 198Q333 236 222 198" tone="warn" /><A d="M222 164Q389 136 555 164" tone="warn" />
      <T x={320} y={248} size="sm" tone="muted">each jump can be a cache miss (~100 ns instead of ~1 ns)</T>
    </>,
  },
  locks: {
    caption: 'Deadlock: each thread holds one lock and waits for the other’s. The wait forms a circle.', h: 244,
    body: () => <>
      <B x={80} y={30} w={140} h={44} t="Thread 1" /><B x={420} y={30} w={140} h={44} t="Thread 2" />
      <B x={80} y={160} w={140} h={44} t="Lock A" tone="accent" /><B x={420} y={160} w={140} h={44} t="Lock B" tone="accent" />
      <A x1={150} y1={158} x2={150} y2={76} tone="accent" /><T x={142} y={122} a="end" size="sm" tone="accent">holds</T>
      <A x1={490} y1={158} x2={490} y2={76} tone="accent" /><T x={498} y={122} a="start" size="sm" tone="accent">holds</T>
      <A x1={220} y1={62} x2={420} y2={170} tone="warn" dash /><A x1={420} y1={62} x2={220} y2={170} tone="warn" dash />
      <T x={320} y={232} size="sm" tone="warn">each thread waits for a lock the other holds → nobody moves</T>
    </>,
  },
  network: {
    caption: 'A brand-new HTTPS connection costs extra round trips before the request. A reused connection skips them.', h: 270,
    body: () => <>
      <T x={180} y={24}>Client</T><T x={540} y={24}>Server</T>
      <L x1={180} y1={34} x2={180} y2={230} /><L x1={540} y1={34} x2={540} y2={230} />
      {[[50, 'SYN', true, 'plain'], [78, 'SYN-ACK', false, 'plain'], [110, 'TLS ClientHello', true, 'muted'], [138, 'TLS ServerHello, Finished', false, 'muted'], [170, 'GET /orders', true, 'accent'], [198, '200 OK', false, 'accent']].map(([y, t, right, tone]) => (
        <g key={String(t)}><A x1={right ? 180 : 540} y1={y as number} x2={right ? 538 : 182} y2={(y as number) + 18} tone={tone === 'accent' ? 'accent' : 'plain'} /><T x={360} y={(y as number) + 4} size="sm" tone={tone as Tone}>{t}</T></g>))}
      <T x={170} y={72} a="end" size="sm" tone="muted">TCP: 1 round trip</T><T x={170} y={132} a="end" size="sm" tone="muted">TLS 1.3: 1 round trip</T><T x={170} y={192} a="end" size="sm" tone="accent">request: 1 round trip</T>
      <T x={360} y={256} size="sm">New connection ≈ 3 round trips. Reused connection ≈ 1.</T>
    </>,
  },
  os: {
    caption: 'Each process sees its own virtual pages. The page table maps them to physical RAM, or marks them as on disk.', h: 230,
    body: () => <>
      <T x={90} y={22} tone="muted">virtual pages</T><T x={320} y={22} tone="muted">physical RAM</T><T x={540} y={22} tone="muted">disk</T>
      {[0, 1, 2, 3].map((i) => <B key={i} x={40} y={36 + i * 44} w={100} h={34} t={`page ${i}`} />)}
      {[0, 1, 2, 3, 4].map((i) => <B key={i} x={270} y={36 + i * 36} w={100} h={28} t={`frame ${i}`} tone={[1, 3, 4].includes(i) ? 'accent' : 'muted'} />)}
      <A x1={140} y1={53} x2={268} y2={122} tone="accent" /><A x1={140} y1={97} x2={268} y2={50} tone="accent" /><A x1={140} y1={141} x2={268} y2={194} tone="accent" />
      <B x={490} y={160} w={110} h={34} t="swapped out" tone="warn" /><A x1={140} y1={185} x2={488} y2={178} tone="warn" dash />
      <T x={545} y={216} size="sm" tone="warn">touch it → major fault</T>
    </>,
  },
};

/** One lesson diagram with its caption, or nothing when the lesson has none. */
export function LessonFigure({ id }: { id: string }) {
  const f = FIGURES[id];
  if (!f) return null;
  return (
    <figure className="rc-figure">
      <Frame h={f.h} label={f.caption}>{f.body()}</Frame>
      <figcaption>{f.caption}</figcaption>
    </figure>
  );
}
