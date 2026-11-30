import { useEffect, useMemo, useState } from 'react';
import './engineering.css';

type Item = {
  id:string; section:string; title:string; level:string; why:string; idea:string; example?:string; trap?:string;
  question:string; answer:string; links:string[]; diagram?:string; complexity?:string; variant?:string;
  function?:string; cases?:unknown[]; language?:string; code?:string; imports?:string;
  requirements?:string; scale?:string; architecture?:string; flow?:string; failures?:string; expected?:unknown;
};
type Library = { version:string; sections:string[]; items:Item[]; paths:{title:string;ids:string[]}[]; references:{title:string;url:string}[] };
type State = { progress:Record<string,string>; bookmarks:string[]; notes:Record<string,string>; last:string };
const STORE='engineering-field-guide-v1';
const nav=[
  {label:'Overview',icon:'✳',filter:'overview'},
  {label:'System design',icon:'⌘',filter:'System design'},
  {label:'Architecture cases',icon:'⌂',filter:'Design cases'},
  {label:'Algorithms',icon:'⌁',filter:'algorithms'},
  {label:'Data structures',icon:'▤',filter:'data-structures'},
  {label:'Databases',icon:'◉',filter:'Databases'},
  {label:'Coding problems',icon:'⌨',filter:'Coding problems'},
  {label:'SQL practice',icon:'▧',filter:'SQL practice'},
  {label:'Interview prep',icon:'↗',filter:'interview'},
  {label:'Coding & engineering',icon:'⚙',filter:'Coding & engineering'},
  {label:'Saved & review',icon:'☆',filter:'saved'},
];
const structureIds=new Set(['arrays','hashmap','heap','stack','graph','union','bloom','btree','lsm','trie']);
const empty:State={progress:{},bookmarks:[],notes:{},last:''};

export default function EngineeringApp({data}:{data:Library}) {
  const [state,setState]=useState<State>(empty),[loaded,setLoaded]=useState(false),[section,setSection]=useState('overview');
  const [query,setQuery]=useState(''),[level,setLevel]=useState('All levels'),[status,setStatus]=useState('All progress');
  const [selected,setSelected]=useState(''),[showAnswer,setShowAnswer]=useState(false),[showCode,setShowCode]=useState(false),[mobileNav,setMobileNav]=useState(false),[notice,setNotice]=useState('');
  const itemMap=useMemo(()=>new Map(data.items.map(i=>[i.id,i])),[data.items]);
  useEffect(()=>{try{const saved=localStorage.getItem(STORE);if(saved){const parsed=JSON.parse(saved);setState({...empty,...parsed});if(parsed.last)setSelected(parsed.last)}const theme=localStorage.getItem('engineering-theme')||'auto';document.documentElement.dataset.engineeringTheme=theme;setLoaded(true)}catch{setLoaded(true)}},[]);
  useEffect(()=>{if(loaded)try{localStorage.setItem(STORE,JSON.stringify(state))}catch{}},[state,loaded]);
  useEffect(()=>{const shortcut=(event:KeyboardEvent)=>{if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();document.querySelector<HTMLInputElement>('.eg-search input')?.focus()}};window.addEventListener('keydown',shortcut);return()=>window.removeEventListener('keydown',shortcut)},[]);
  const current=selected?itemMap.get(selected):undefined;
  const filtered=useMemo(()=>data.items.filter(item=>{
    const q=query.trim().toLowerCase();
    const text=[item.title,item.section,item.why,item.idea,item.example,item.trap,item.question,item.answer,item.variant,item.architecture,item.flow,...item.links.map(id=>itemMap.get(id)?.title||id)].join(' ').toLowerCase();
    const matchesQuery=!q||text.includes(q);
    const matchesSection=section==='overview'||(section==='algorithms'?item.section==='Algorithms':section==='data-structures'?structureIds.has(item.id):section==='interview'?['Behavioral & leadership','Design cases','Portfolio projects'].includes(item.section):section==='saved'?state.bookmarks.includes(item.id)||Boolean(state.notes[item.id])||state.progress[item.id]==='Review':item.section===section);
    return matchesQuery&&matchesSection&&(level==='All levels'||item.level===level)&&(status==='All progress'||(status==='Not started'?!state.progress[item.id]:state.progress[item.id]===status));
  }),[data.items,itemMap,query,section,level,status,state]);
  function openItem(id:string){if(!itemMap.has(id))return;setSelected(id);setShowAnswer(false);setShowCode(false);setState(s=>({...s,last:id}));history.replaceState(null,'',`/engineering/#${encodeURIComponent(id)}`);setMobileNav(false);window.scrollTo({top:0,behavior:'smooth'})}
  useEffect(()=>{const id=decodeURIComponent(location.hash.slice(1));if(itemMap.has(id)){setSelected(id);setState(s=>({...s,last:id}))}},[itemMap]);
  function updateProgress(id:string,value:string){setState(s=>({...s,progress:{...s.progress,[id]:value}}))}
  function toggleBookmark(id:string){setState(s=>({...s,bookmarks:s.bookmarks.includes(id)?s.bookmarks.filter(x=>x!==id):[...s.bookmarks,id]}))}
  function exportData(){const blob=new Blob([JSON.stringify({format:'engineering-field-guide-progress',version:1,...state},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='engineering-field-guide-progress.json';a.click();URL.revokeObjectURL(a.href)}
  function importData(file?:File){if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const v=JSON.parse(String(reader.result));if(v.format!=='engineering-field-guide-progress'||typeof v.progress!=='object'||!Array.isArray(v.bookmarks)||typeof v.notes!=='object')throw Error();setState({progress:v.progress,bookmarks:v.bookmarks.filter((id:string)=>itemMap.has(id)),notes:v.notes,last:itemMap.has(v.last)?v.last:''});setNotice('Your progress was imported.')}catch{setNotice('That file is not a valid field guide export.')}};reader.readAsText(file)}
  function changeSection(value:string){setSection(value);setQuery('');setSelected('');history.replaceState(null,'','/engineering/');setMobileNav(false)}
  function closeLesson(){setSelected('');setSection('overview');setQuery('');history.replaceState(null,'','/engineering/')}
  const completed=data.items.filter(i=>state.progress[i.id]==='Mastered').length;
  const title=nav.find(n=>n.filter===section)?.label||section;
  return <div className="eg-shell">
    <aside className={`eg-sidebar ${mobileNav?'is-open':''}`} aria-label="Guide navigation">
      <a className="eg-brand" href="/"><span className="eg-brand-mark">A<span>.</span></span><span><b>Field Guide</b><small>ENGINEERING / 2026</small></span></a>
      <div className="eg-side-caption">YOUR WORKSPACE</div>
      <nav>{nav.map((n,index)=><button key={n.filter} className={`eg-nav-item ${section===n.filter?'active':''} ${index===1||index===5||index===8?'nav-gap':''}`} onClick={()=>changeSection(n.filter)}><span className="eg-nav-icon">{n.icon}</span><span>{n.label}</span>{n.filter==='saved'&&state.bookmarks.length>0&&<i>{state.bookmarks.length}</i>}</button>)}</nav>
      <div className="eg-sidebar-bottom"><div className="eg-progress-mini"><div><span>YOUR MASTERY</span><b>{completed}<small> / {data.items.length}</small></b></div><div className="eg-progress-track"><span style={{width:`${completed/data.items.length*100}%`}}/></div><small>{Math.round(completed/data.items.length*100)}% complete</small></div><a href="/" className="eg-back-home">← <span>Back to portfolio</span></a></div>
    </aside>
    {mobileNav&&<button className="eg-scrim" aria-label="Close navigation" onClick={()=>setMobileNav(false)}/>}
    <main className="eg-main">
      <header className="eg-topbar"><button className="eg-menu" onClick={()=>setMobileNav(!mobileNav)} aria-label="Toggle navigation">☰</button><div className="eg-breadcrumb"><span>FIELD GUIDE</span><b>/</b>{current?<><button onClick={closeLesson}>{title}</button><b>/</b><strong>{current.title}</strong></>:<strong>{title}</strong>}</div><div className="eg-top-actions"><span className="eg-local-badge"><i/> Saved on this device</span><button className="eg-theme" aria-label="Toggle dark mode" onClick={()=>{const t=document.documentElement.dataset.engineeringTheme==='dark'?'light':'dark';document.documentElement.dataset.engineeringTheme=t;localStorage.setItem('engineering-theme',t)}}>◐</button></div></header>
      <div className="eg-content">
        {current?<Lesson item={current} map={itemMap} state={state} answer={showAnswer} code={showCode} setAnswer={setShowAnswer} setCode={setShowCode} progress={updateProgress} bookmark={toggleBookmark} open={openItem} note={(id,v)=>setState(s=>({...s,notes:{...s.notes,[id]:v}}))}/>:<>
          {section==='overview'?<><div className="eg-hero"><div className="eg-hero-copy"><div className="eg-kicker"><span/> A PRACTICAL KNOWLEDGE SYSTEM</div><h1>Build the instincts<br/>behind <em>great software.</em></h1><p>A field guide for the decisions, patterns and fundamentals that shape dependable systems—and strong engineers.</p><div className="eg-hero-cta"><button onClick={()=>openItem(state.last||data.items[0].id)} className="eg-primary">{state.last?'Continue reading':'Start exploring'} <span>↗</span></button><span>{data.items.length} field notes <i>·</i> 40 coding drills <i>·</i> 12 case studies</span></div></div><div className="eg-hero-art" aria-hidden="true"><div className="eg-orbit orbit-one"/><div className="eg-orbit orbit-two"/><div className="eg-art-core"><span>ENGINEERING</span><b>∞</b><small>THINK IN SYSTEMS</small></div><span className="eg-art-node node-a">01 / DESIGN</span><span className="eg-art-node node-b">02 / BUILD</span><span className="eg-art-node node-c">03 / LEARN</span><div className="eg-art-dot"/></div></div>
          <div className="eg-section-heading"><div><span className="eg-kicker">THE LIBRARY</span><h2>Choose a direction</h2></div><span className="eg-muted">A map, not a checklist.</span></div><div className="eg-category-grid">{[
            {filter:'System design',num:'01',name:'System design',desc:'Build services that stay useful at scale.',count:'30 concepts',className:'coral',glyph:'↗'},
            {filter:'algorithms',num:'02',name:'Algorithms',desc:'Recognize patterns. Reason about trade-offs.',count:'23 lessons',className:'blue',glyph:'⌁'},
            {filter:'data-structures',num:'03',name:'Data structures',desc:'Choose the right shape for your data.',count:'Explore concepts',className:'mint',glyph:'▤'},
            {filter:'Databases',num:'04',name:'Databases',desc:'Understand indexes, transactions and storage.',count:'15 lessons',className:'violet',glyph:'◉'},
            {filter:'Coding problems',num:'05',name:'Coding problems',desc:'Practice with annotated Python solutions.',count:'40 problems',className:'gold',glyph:'⌨'},
            {filter:'SQL practice',num:'06',name:'SQL practice',desc:'Write queries, inspect results, discuss edge cases.',count:'8 exercises',className:'pink',glyph:'▧'},
            {filter:'interview',num:'07',name:'Interview preparation',desc:'Architecture cases, leadership and project prompts.',count:'23 prompts',className:'dark',glyph:'↗'},
            {filter:'Coding & engineering',num:'08',name:'Engineering practice',desc:'Testing, performance, debugging and operations.',count:'13 lessons',className:'sand',glyph:'⚙'},
          ].map(c=><button className={`eg-category-card ${c.className}`} key={c.filter} onClick={()=>changeSection(c.filter)}><div className="eg-card-top"><span>{c.num} / GUIDE</span><b>{c.glyph}</b></div><div><h3>{c.name}</h3><p>{c.desc}</p></div><div className="eg-card-bottom"><span>{c.count}</span><b>↗</b></div></button>)}</div>
          <div className="eg-bottom-strip"><div><span className="eg-strip-icon">◷</span><span><b>{state.last?`Pick up where you left off`:'Build a personal review loop'}</b><small>{state.last?itemMap.get(state.last)?.title:'Save concepts, keep private notes, and track your progress locally.'}</small></span></div><button onClick={()=>state.last?openItem(state.last):changeSection('saved')}>{state.last?'Continue →':'Open saved & review →'}</button></div>
          <References references={data.references}/><LocalTools exportData={exportData} importData={importData} notice={notice}/>
          </>:<>
            <div className="eg-library-head"><div><div className="eg-kicker">FIELD GUIDE / {String(nav.findIndex(n=>n.filter===section)).padStart(2,'0')}</div><h1>{title}<span className="eg-count-pill">{filtered.length}</span></h1><p>{section==='saved'?'Your personal reading list and review queue.':section==='interview'?'Practice system design, leadership stories and credible project conversations.':`A focused collection of ${filtered.length} notes. Follow links to move between related ideas and practice.`}</p></div><div className="eg-head-mark">{nav.find(n=>n.filter===section)?.icon||'✳'}</div></div>
            <div className="eg-tools-row"><label className="eg-search"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search concepts, cues, examples…" aria-label="Search guide"/><kbd>⌘ K</kbd></label><label className="eg-filter"><span>LEVEL</span><select value={level} onChange={e=>setLevel(e.target.value)}><option>All levels</option><option>Core</option><option>Advanced</option></select></label><label className="eg-filter"><span>PROGRESS</span><select value={status} onChange={e=>setStatus(e.target.value)}><option>All progress</option><option>Not started</option><option>Learning</option><option>Review</option><option>Mastered</option></select></label></div>
            <div className="eg-results-top"><span>{filtered.length} NOTES <i>·</i> SELECT A CARD TO OPEN</span><button onClick={()=>{setQuery('');setLevel('All levels');setStatus('All progress')}}>Reset filters ↺</button></div>
            {filtered.length?<div className="eg-lesson-grid">{filtered.map(item=><button className="eg-lesson-card" key={item.id} onClick={()=>openItem(item.id)}><div className="eg-lesson-meta"><span>{item.section.toUpperCase()}</span><span>{item.level==='Advanced'?'ADVANCED':'CORE'} <i className={item.level==='Advanced'?'advanced':''}/></span></div><h3>{item.title}</h3><p>{item.why}</p><div className="eg-lesson-foot"><span>{state.progress[item.id]||'Not started'}{state.bookmarks.includes(item.id)&&<b className="eg-bookmark-mark">☆</b>}</span><b>↗</b></div></button>)}</div>:<div className="eg-empty"><span>⌕</span><h2>No notes found</h2><p>Try another search or clear the filters.</p></div>}
            <References references={data.references}/><LocalTools exportData={exportData} importData={importData} notice={notice}/>
          </>}
        </>}
        <footer className="eg-footer"><span>ENGINEERING FIELD GUIDE <i>·</i> MADE FOR THE LONG GAME</span><a href="/">ANWAR ZAHID ↗</a></footer>
      </div>
    </main>
  </div>;
}

function Lesson({item,map,state,answer,code,setAnswer,setCode,progress,bookmark,open,note}:{item:Item;map:Map<string,Item>;state:State;answer:boolean;code:boolean;setAnswer:(b:boolean)=>void;setCode:(b:boolean)=>void;progress:(id:string,v:string)=>void;bookmark:(id:string)=>void;open:(id:string)=>void;note:(id:string,v:string)=>void}){
  const relatedIds=new Set([...item.links,...Array.from(map.values()).filter(candidate=>candidate.links.includes(item.id)).map(candidate=>candidate.id)]);
  const related=Array.from(relatedIds).map(id=>map.get(id)).filter((i):i is Item=>Boolean(i));
  return <article className="eg-lesson-detail"><div className="eg-detail-back"><button onClick={()=>history.back()} className="eg-back-arrow">←</button><span>{item.section.toUpperCase()}</span><i>/</i><b>{item.level.toUpperCase()}</b><button className={`eg-save-button ${state.bookmarks.includes(item.id)?'saved':''}`} onClick={()=>bookmark(item.id)}>{state.bookmarks.includes(item.id)?'★ Saved':'☆ Save note'}</button></div><div className="eg-detail-title"><span className="eg-kicker">FIELD NOTE / {item.id.toUpperCase()}</span><h1>{item.title}</h1><p>{item.why}</p></div>
    <div className="eg-detail-layout"><div className="eg-detail-main"><section className="eg-concept-box"><span className="eg-block-label"><i>01</i> THE IDEA</span><p>{item.idea}</p></section>{item.example&&<section className="eg-detail-block"><span className="eg-block-label"><i>02</i> IN PRACTICE</span><p>{item.example}</p></section>}{(item.requirements||item.scale||item.architecture||item.flow||item.failures)&&<section className="eg-detail-block eg-case-block"><span className="eg-block-label"><i>02</i> CASE STUDY</span>{item.requirements&&<p><b>Requirements</b>{item.requirements}</p>}{item.scale&&<p><b>Scale</b>{item.scale}</p>}{item.architecture&&<p><b>Architecture</b>{item.architecture}</p>}{item.flow&&<p><b>Request flow</b>{item.flow}</p>}{item.failures&&<p><b>Failure modes</b>{item.failures}</p>}</section>}{item.diagram&&<section className="eg-diagram"><div className="eg-block-label"><i>↳</i> SYSTEM SKETCH</div><pre>{item.diagram}</pre></section>}{item.trap&&<section className="eg-trap"><span>⚑</span><div><b>WATCH FOR</b><p>{item.trap}</p></div></section>}
      <section className="eg-recall"><span className="eg-block-label"><i>↻</i> RETRIEVAL PRACTICE</span><h2>{item.question}</h2>{answer?<div className="eg-answer"><span>THINK IT THROUGH</span><p>{item.answer}</p></div>:<button onClick={()=>setAnswer(true)}>Reveal answer <span>⌄</span></button>}{answer&&<button className="eg-hide-answer" onClick={()=>setAnswer(false)}>Hide answer ↑</button>}</section>
      {(item.code||item.language==='sql')&&<section className="eg-code-section"><div className="eg-code-heading"><span className="eg-block-label"><i>⌘</i> {item.language==='sql'?'SQL SOLUTION':'PYTHON SOLUTION'}</span><button onClick={()=>setCode(!code)}>{code?'Hide solution':'Reveal solution'} {code?'↑':'↓'}</button></div>{item.complexity&&<p className="eg-complexity"><b>COMPLEXITY</b> {item.complexity}</p>}{item.variant&&<p className="eg-variant"><b>ALTERNATIVE</b> {item.variant}</p>}{code&&<pre className="eg-code"><code>{item.code||item.answer}</code></pre>}{item.cases&&<p className="eg-samples">{item.cases.length} sample cases included in the source tests.</p>}{item.language==='sql'&&item.expected!==undefined&&<details className="eg-expected"><summary>Expected result</summary><pre>{JSON.stringify(item.expected,null,2)}</pre></details>}</section>}
      {related.length>0&&<section className="eg-related"><span className="eg-block-label"><i>↔</i> CONNECTED IDEAS & PRACTICE</span><div>{related.map(r=><button onClick={()=>open(r.id)} key={r.id}><span>{r.section}</span><b>{r.title}</b><i>↗</i></button>)}</div></section>}
      <section className="eg-note"><label htmlFor={`note-${item.id}`}><span className="eg-block-label"><i>✎</i> YOUR PRIVATE NOTE</span><span>Only stored in this browser</span></label><textarea id={`note-${item.id}`} value={state.notes[item.id]||''} onChange={e=>note(item.id,e.target.value)} placeholder="Capture a question, a useful analogy, or what you want to revisit…"/></section></div>
      <aside className="eg-detail-aside"><div className="eg-aside-card"><span className="eg-block-label">READING STATUS</span><select aria-label="Progress status" value={state.progress[item.id]||''} onChange={e=>progress(item.id,e.target.value)}><option value="">Not started</option><option>Learning</option><option>Review</option><option>Mastered</option></select><div className="eg-status-hint">Mark this note as you build confidence.</div></div><div className="eg-aside-card"><span className="eg-block-label">AT A GLANCE</span><dl><dt>SECTION</dt><dd>{item.section}</dd><dt>LEVEL</dt><dd>{item.level}</dd><dt>LINKED NOTES</dt><dd>{related.length}</dd></dl></div><div className="eg-aside-quote"><b>“</b><p>Understanding a system means understanding the constraints it lives within.</p><span>FIELD GUIDE PRINCIPLE</span></div></aside>
    </div></article>
}
function References({references}:{references:Library['references']}){return <details className="eg-references"><summary>Reference shelf <span>Primary sources for further reading</span></summary><div>{references.map(r=><a href={r.url} target="_blank" rel="noreferrer" key={r.url}>{r.title}<span>↗</span></a>)}</div></details>}
function LocalTools({exportData,importData,notice}:{exportData:()=>void;importData:(f?:File)=>void;notice:string}){return <details className="eg-data-tools"><summary>Progress portability <span>Export or import your local study data</span></summary><div><p>Bookmarks, progress, notes and your last lesson stay in this browser. They are not sent to a server.</p><button onClick={exportData}>Export JSON</button><label>Import JSON<input type="file" accept="application/json,.json" onChange={e=>importData(e.target.files?.[0])}/></label>{notice&&<small role="status">{notice}</small>}</div></details>}
