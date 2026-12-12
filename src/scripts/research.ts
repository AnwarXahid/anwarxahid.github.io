const root = document.documentElement;
const theme = document.querySelector<HTMLButtonElement>('.theme-button')!;
function syncTheme() {
  theme.setAttribute('aria-label',root.dataset.theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
}
syncTheme();
theme.onclick = () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try {localStorage.theme = root.dataset.theme;} catch {}
  syncTheme();
};
const menu = document.querySelector<HTMLButtonElement>('.menu-toggle')!;
const closeMenu = () => menu.setAttribute('aria-expanded','false');
menu.onclick = () => menu.setAttribute('aria-expanded',String(menu.getAttribute('aria-expanded') !== 'true'));
document.querySelector('#primary-nav')?.addEventListener('click',closeMenu);
document.addEventListener('keydown', e => {if(e.key === 'Escape' && menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus();}});
const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-spy]'));
const sections = links.map(link => document.getElementById(link.dataset.spy!));
let queued = false;
function updateNav() {
  const active = sections.reduce((id,section) => section && section.getBoundingClientRect().top <= innerHeight*.42 ? section.id : id,'');
  for (const link of links) if(link.dataset.spy === active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
  queued=false;
}
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(updateNav);}},{passive:true});
updateNav();
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
if(motion.matches) {
  Promise.all([import('gsap'),import('gsap/ScrollTrigger')]).then(([{gsap},{ScrollTrigger}])=>{
    gsap.registerPlugin(ScrollTrigger);
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)',()=>{
      for(const el of document.querySelectorAll('.section h2')) gsap.from(el,{y:18,duration:.6,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 96%',once:true}});
      if(document.querySelector('.hero-art')) gsap.to('.hero-art',{yPercent:6,ease:'none',scrollTrigger:{trigger:'.intro',start:'top top',end:'bottom top',scrub:1}});
    });
  });
}
