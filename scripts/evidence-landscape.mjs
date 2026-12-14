// A deterministic topographic engraving. Heights are illustrative, not measurements.
import sharp from 'sharp';
const {sin,cos,exp,pow}=Math;
const bell=(x,width)=>exp(-pow(x/width,2));
let seed=675;
function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
const svg=['<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1080" viewBox="0 0 1600 720"><defs><linearGradient id="ink"><stop stop-color="#b5a58c"/><stop offset=".43" stop-color="#fff2db"/><stop offset=".61" stop-color="#ffae73"/><stop offset=".74" stop-color="#ff5426"/><stop offset="1" stop-color="#ff9950"/></linearGradient></defs>'];
for(let row=0;row<176;row++){
 const z=row/175;
 let path='';
 for(let x=-10;x<=1610;x+=2){
  const u=x/1600;
  const ridge=bell(u-.736-.065*sin(z*8),.105)*bell(z-.33,.32);
  const foothill=bell(u-.97+.09*cos(z*6),.16)*bell(z-.49,.32);
  const wave=bell(u-.36+.13*cos(z*5),.16)*bell(z-.57,.26);
  const base=490+z*240+33*sin(7*u+z*9)+16*cos(18*u-5*z);
  const t=x*.012+4*z;
  let noise=0;
  for(let i=1;i<=6;i++)noise+=sin(t*2**i+sin(11*z+i*3+t)*i+2*cos(i*4*z+t))*pow(.58,i);
  const y=base-ridge*(394+62*noise)-foothill*(181+41*noise)-wave*(55+10*noise)+noise*10;
  path+=(x===-10?'M':'L')+x+' '+y.toFixed(1);
 }
 svg.push('<path d="'+path+'V800H-10Z" fill="#101011" stroke="url(#ink)" stroke-opacity="'+(.38+.53*random())+'" stroke-width="'+(.55+random()*.65)+'"/>');
}
for(let i=0;i<5300;i++){
 const x=random()*1600,y=random()*710;
 if(y<420-320*bell(x-1220,330))continue;
 svg.push('<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(random()*.82).toFixed(2)+'" fill="'+(x>900?'#ff8145':'#ffffea')+'" opacity="'+(.6*random()).toFixed(2)+'"/>');
}
svg.push('</svg>');
const art=Buffer.from(svg.join(''));
await sharp(art).webp({quality:88}).toFile('public/media/research/terrain.webp');
await sharp(art).resize(1000).webp({quality:83}).toFile('public/media/research/terrain-mobile.webp');
