(()=>{
const $=s=>document.querySelector(s),calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
const hero=$(".hero"),bar=$("#readProgress");

/* Progreso de lectura y desplazamiento de profundidad del hero */
let st=false;
function onScroll(){if(st)return;st=true;requestAnimationFrame(()=>{st=false;
 const max=document.documentElement.scrollHeight-innerHeight;
 bar&&bar.style.setProperty("--p",max>0?(scrollY/max).toFixed(4):0);
 if(hero&&!calm)hero.style.setProperty("--sy",Math.min(1,Math.max(0,scrollY/hero.offsetHeight)).toFixed(3));
})}
addEventListener("scroll",onScroll,{passive:true});onScroll();

/* Foco de luz y paralaje con el puntero (solo con ratón) */
let lit=null,mt=false,ev=null;
const ROOMS=".hero,.journey-section,.timeline-section,.expedition-section,.cinema-section";
document.addEventListener("pointermove",e=>{
 if(e.pointerType==="touch")return;ev=e;if(mt)return;mt=true;
 requestAnimationFrame(()=>{mt=false;
  const s=ev.target.closest?ev.target.closest(ROOMS):null;
  if(s!==lit){lit&&lit.classList.remove("spot-on");lit=s;s&&s.classList.add("spot-on")}
  if(!s)return;
  const r=s.getBoundingClientRect(),x=ev.clientX-r.left,y=ev.clientY-r.top;
  s.style.setProperty("--mx",x+"px");s.style.setProperty("--my",y+"px");
  if(s===hero&&!calm){hero.style.setProperty("--px",(x/r.width*2-1).toFixed(3));hero.style.setProperty("--py",(y/r.height*2-1).toFixed(3))}
 })});
document.documentElement.addEventListener("pointerleave",()=>{lit&&lit.classList.remove("spot-on");lit=null});

/* Cronología: índice para dibujar la línea en secuencia (se rehace al cambiar de idioma) */
const track=$("#timelineTrack");
if(track){const idx=()=>[...track.children].forEach((c,i)=>c.style.setProperty("--i",i));idx();new MutationObserver(idx).observe(track,{childList:true})}

/* Menú móvil con estado real */
const top=$(".topbar"),mb=$("#menuBtn");
mb.onclick=()=>{const o=top.classList.toggle("nav-open");mb.setAttribute("aria-expanded",String(o))};
$(".desktop-nav").addEventListener("click",e=>{if(e.target.closest("a")){top.classList.remove("nav-open");mb.setAttribute("aria-expanded","false")}});
$("#readingBtn").addEventListener("click",e=>e.currentTarget.setAttribute("aria-pressed",String(document.body.classList.contains("reading"))));

/* Tarjetas accesibles con teclado */
$("#wonderGrid").addEventListener("keydown",e=>{
 if((e.key==="Enter"||e.key===" ")&&e.target.classList.contains("wonder-card")){e.preventDefault();openDetail(+e.target.dataset.id)}
});

/* Expediente como sala: navegación entre maravillas, foco y Escape */
const panel=$(".detail-panel");
const nav=document.createElement("div");nav.className="sala-nav";
nav.innerHTML='<button type="button" data-sala="-1" aria-label="Sala anterior">←</button><span id="salaLabel"></span><button type="button" data-sala="1" aria-label="Sala siguiente">→</button>';
panel.append(nav);
let salaId=null,lastFocus=null;
const isOpen=()=>$("#detailModal").classList.contains("open");
const go=step=>{const i=wonders.findIndex(w=>w.id===salaId);openDetail(wonders[(i+step+wonders.length)%wonders.length].id)};
nav.addEventListener("click",e=>{const b=e.target.closest("[data-sala]");if(b)go(+b.dataset.sala)});

const _open=window.openDetail,_close=window.closeModal;
window.openDetail=function(id){
 const was=isOpen(),same=was&&salaId===id;
 if(!was)lastFocus=document.activeElement;
 _open(id);salaId=id;
 const i=wonders.findIndex(w=>w.id===id);
 $("#salaLabel").textContent=(lang==="es"?"Sala ":"Room ")+String(i+1).padStart(2,"0")+" / "+wonders.length;
 if(!same){panel.scrollTop=0;panel.classList.remove("turn");void panel.offsetWidth;panel.classList.add("turn")}
 if(!was)panel.querySelector(".modal-close").focus({preventScroll:true});
};
window.closeModal=function(id){
 _close(id);
 if(!document.querySelector(".modal.open")&&lastFocus&&lastFocus.focus){lastFocus.focus({preventScroll:true});lastFocus=null}
};

document.addEventListener("keydown",e=>{
 const m=$(".modal.open");if(!m)return;
 if(e.key==="Escape"){closeModal(m.id);return}
 if(m.id==="detailModal"&&(e.key==="ArrowRight"||e.key==="ArrowLeft")){e.preventDefault();go(e.key==="ArrowRight"?1:-1);return}
 if(e.key==="Tab"){
  const f=[...m.querySelectorAll("button:not([disabled]),a[href],select,input")].filter(x=>x.offsetParent!==null);
  if(!f.length)return;
  const a=f[0],z=f[f.length-1];
  if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}
  else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
 }
});
})();
