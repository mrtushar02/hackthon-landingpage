"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, SkipForward } from "lucide-react";
import styles from "./welcome-drive.module.css";
import { Burnout } from "./burnout";

// A hand-drawn sunset edition mark shared by the opening and the skyline.
function Edition({id}:{id:string}) {
  const shape = "M86 11C36 2 6 31 6 69C6 95 22 108 48 108C75 108 91 92 91 69C91 45 69 35 41 44Q49 28 83 33ZM36 73C36 58 62 56 62 71C62 88 36 90 36 73ZM175 7C144 7 128 28 128 58S144 108 175 108S222 88 222 58S206 7 175 7ZM175 29C202 29 202 86 175 86S148 29 175 29ZM109 80A14 14 0 1 0 109 108A14 14 0 1 0 109 80Z";
  return <svg x="0" y="0" width="246" height="134" viewBox="-8 -6 246 134" className={styles.edition} role="img" aria-label="6.0">
    <defs>
      <linearGradient id={id} x2="0" y2="1">
        <stop stopColor="#fffbd7"/><stop offset=".28" stopColor="#ffb14e"/>
        <stop offset=".56" stopColor="#ff5297"/><stop offset=".85" stopColor="#d24cff"/>
        <stop offset="1" stopColor="#814aff"/>
      </linearGradient>
      <clipPath id={id+"-mask"}><path d={shape} clipRule="evenodd"/></clipPath>
    </defs>
    <g strokeLinejoin="round" fillRule="evenodd">
      <path d={shape} stroke="#250c34" strokeWidth="13" transform="translate(0 5)"/>
      <path d={shape} stroke="#fff5fb" strokeWidth="8"/>
      <path d={shape} stroke="#4b123e" strokeWidth="3" fill={"url(#"+id+")"}/>
    </g>
    <g clipPath={"url(#"+id+"-mask)"} fill="#301036">
      <path d="M0 70H230M0 77H230M0 85H230M0 94H230" stroke="#671765" strokeWidth="2" opacity=".55"/>
      <path d="M223 113Q196 89 204 53Q182 53 178 73Q178 54 193 49Q181 44 170 51Q182 35 200 44Q195 32 181 26Q202 26 207 42Q220 25 237 36Q221 35 214 46Q233 42 238 59Q219 48 212 52Q226 58 223 76Q220 65 208 56Q205 86 236 108Z"/>
      <path className={styles.glint} d="M-90 0H-65L-112 120H-137ZM-59 0H-54L-101 120H-106Z" fill="white" opacity=".88"/>
    </g>
    <path d="M76 -6L79 7L95 10L79 13L76 29L73 13L57 10L73 7Z" fill="white"/>
  </svg>;
}

function NeonOpening() {
  const lens = useRef<SVGSVGElement>(null);
  useEffect(()=>{
    const svg = lens.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // The zero is at (175,57.5) in the edition's -8,-6 viewBox.
    const cx = 620 + 183, cy = 260 + 63.5;
    const start = performance.now();
    let frame = 0;
    function fly(now:number) {
      const t = Math.min(1, Math.max(0,(now-start-5300)/2800));
      // Pan first, then accelerate through the aperture. Updating the viewBox
      // keeps the outline vector-sharp even at more than 100x magnification.
      const u = Math.min(1,t*1.6);
      const pan = u*u*(3-2*u);
      const width = 1000 * Math.exp(-5.6*t*t);
      const x = 500 + (cx-500)*pan, y = 250 + (cy-250)*pan;
      svg.setAttribute("viewBox",[x-width/2,y-width/4,width,width/2].join(" "));
      if(t<1) frame=requestAnimationFrame(fly);
      else svg.style.visibility="hidden";
    }
    const timer=setTimeout(()=>{frame=requestAnimationFrame(fly)},5300);
    return ()=>{clearTimeout(timer);cancelAnimationFrame(frame)};
  },[]);
  return <svg ref={lens} viewBox="0 0 1000 500" className={styles.opening} aria-hidden="true">
    <defs>
      <linearGradient id="ix-chrome" x2="0" y2="1">
        <stop stopColor="white"/><stop offset=".48" stopColor="#ff9eda"/>
        <stop offset=".5" stopColor="white"/><stop offset="1" stopColor="#ff4081"/>
      </linearGradient>
      <clipPath id="ix-left"><rect className={styles.left} x="120" y="80" width="315" height="220"/></clipPath>
      <clipPath id="ix-right"><rect className={styles.right} x="540" y="80" width="288" height="220"/></clipPath>
    </defs>
    <g transform="translate(628 266)">
      <path fill="black" fillRule="evenodd" d="M-10000 -10000H10000V10000H-10000Z M175 29C202 29 202 86 175 86S148 29 175 29Z"/>
      <circle className={styles.shutter} cx="175" cy="58" r="34" fill="black"/>
    </g>
    <g className={styles.word} transform="rotate(-4 500 200) skewX(-6) translate(20 0)">
      <text x="79" y="269">I</text>
      <text x="132" y="269" textLength="302" lengthAdjust="spacingAndGlyphs" clipPath="url(#ix-left)">NNO</text>
      <text x="436" y="269" textLength="106" lengthAdjust="spacingAndGlyphs">V</text>
      <text x="543" y="269" textLength="270" lengthAdjust="spacingAndGlyphs" clipPath="url(#ix-right)">ATE</text>
      <text x="818" y="269" textLength="111" lengthAdjust="spacingAndGlyphs">X</text>
    </g>
    <g transform="translate(620 260)">
      <g className={styles.badge}><Edition id="ix-neon"/></g>
    </g>
  </svg>;
}

function Bay() {
  return <div className={styles.city} aria-hidden="true">
    <div className={styles.water}/>
    <div className={styles.sun}/>
    <svg viewBox="0 0 140 56" className={styles.flock}>
      {[0,1,2,3,4].map((i)=><g key={i} transform={`translate(${i*24+12} ${[16,27,39,23,13][i]}) scale(${1-i*.09})`}>
        <path d="M-12 -4Q-4 -4 0 1Q4 -5 12 -4Q5 -3 0 4Q-5 -3 -12 -4" style={{animationDelay:-i*.27+"s"}}/>
      </g>)}
    </svg>
  </div>;
}

function CoastalGT() {
  return <svg className={styles.car} viewBox="0 0 600 245" aria-hidden="true">
    <defs>
      <linearGradient id="ix-body" x2="0" y2="1">
        <stop stopColor="#ffc2af"/><stop offset=".05" stopColor="#834271"/>
        <stop offset=".32" stopColor="#151433"/><stop offset=".43" stopColor="#72476c"/>
        <stop offset=".47" stopColor="#151127"/><stop offset=".8" stopColor="#090819"/>
        <stop offset=".84" stopColor="#472347"/><stop offset="1" stopColor="#090616"/>
      </linearGradient>
      <linearGradient id="ix-glass" x2="0" y2="1">
        <stop stopColor="#261643"/><stop offset=".72" stopColor="#82355e"/><stop offset="1" stopColor="#ff7977"/>
      </linearGradient>
      <g id="ix-side">
        <rect x="52" y="138" width="72" height="97" rx="12" fill="#060512"/>
        <path d="M99 98 25 85Q12 59 59 69L84 89" fill="#151028" stroke="#e67d99" strokeWidth="2"/>
        <path d="M48 119 218 128 231 154 61 151Z" fill="#ff164d" stroke="#ff6477" strokeWidth="3"/>
        <path d="M54 125 211 133 219 147 70 143Z" fill="#770c3a" stroke="#ffdad4" strokeWidth="4"/>
        <path d="M105 128 112 145M152 130 159 146" stroke="#ff6371" strokeWidth="5"/>
        <path d="M68 194 167 199 181 217 84 212Z" stroke="#723a61" strokeWidth="3" fill="#080718"/>
        <ellipse cx="108" cy="205" rx="17" ry="7" stroke="#ba7a96" strokeWidth="2"/>
      </g>
    </defs>
    <ellipse cx="300" cy="229" rx="279" ry="13" fill="#050416"/>
    <path d="M42 200 31 118Q32 99 80 88L155 26Q179 10 300 10T445 26L520 88Q568 99 569 118L558 200 492 219H108Z" fill="url(#ix-body)" stroke="#ff92a8" strokeWidth="2"/>
    <path d="M121 83 172 32Q196 21 300 21T428 32L479 83Z" fill="url(#ix-glass)" stroke="#140d26" strokeWidth="5"/>
    {[40,51,63,76].map(y=><path key={y} d={`M${200-y} ${y}H${400+y}`} stroke="#160d28" strokeWidth="5"/>)}
    <path d="M55 103Q300 89 545 103L529 112H71Z" fill="#0a091e" stroke="#cf6897" strokeWidth="2"/>
    <use href="#ix-side"/><use href="#ix-side" transform="translate(600 0) scale(-1 1)"/>
    <path d="M77 163H523M200 196H400" stroke="#703452" strokeWidth="2"/>
    <rect x="250" y="153" width="100" height="34" rx="4" fill="#ffdeb0" stroke="#10091b" strokeWidth="6"/>
    <text x="300" y="176" textAnchor="middle" fill="#231233" fontFamily="monospace" fontWeight="900" fontSize="19">IX • 06</text>
  </svg>;
}

export function WelcomeDrive({onEnter}:{onEnter:()=>void}) {
  const root=useRef<HTMLDivElement>(null);
  const [leaving,setLeaving]=useState(false);
  const [launch,setLaunch]=useState(false);
  const finish=useCallback(()=>setLeaving(true),[]);
  const enter=()=>{
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches) finish();
    else setLaunch(true);
  };
  useEffect(()=>{
    const el=root.current!;
    const previous=document.documentElement.style.overflow;
    document.documentElement.style.overflow="hidden";
    el.focus({preventScroll:true});
    const key=(e:KeyboardEvent)=>{
      if(e.key==="Escape" || (e.key==="Enter" && e.target===el)) setLeaving(true);
    };
    window.addEventListener("keydown",key);
    return ()=>{document.documentElement.style.overflow=previous;window.removeEventListener("keydown",key);};
  },[]);
  useEffect(()=>{
    if(!leaving)return;
    const timeout=setTimeout(onEnter,window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:500);
    return ()=>clearTimeout(timeout);
  },[leaving,onEnter]);
  return <div ref={root} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Welcome to InnovateX 6.0" className={styles.intro}
    data-leaving={leaving} onPointerMove={e=>{
      const style=e.currentTarget.style;
      style.setProperty("--mx",String(e.clientX/window.innerWidth-.5));
      style.setProperty("--my",String(e.clientY/window.innerHeight-.5));
    }}>
    <Bay/>
    <div className={styles.road} aria-hidden="true">
      <div className={styles.asphalt}/>
      {Array.from({length:12},(_,i)=><div key={i} className={styles.lights} style={{"--delay":`-${i*.25}s`} as CSSProperties}/>)}
    </div>
    <div className={styles.vehicle}><CoastalGT/></div>
    <NeonOpening/>
    <header><span><img src="/brand/butterfly-x.png" alt="" width="44" height="44"/> GIET · ODISHA</span>
      <button onClick={()=>setLeaving(true)}>Skip intro <SkipForward size={15}/></button>
    </header>
    <div className={styles.title}>
      <p>Welcome to</p>
      <h1>INNOVATEX</h1><strong><Edition id="ix-coast"/></strong>
    </div>
    {!launch && <footer>
      <button onClick={enter}>Enter the hackathon <ArrowRight size={19}/></button>
      <div className={styles.timer} onAnimationEnd={()=>setLaunch(true)}/>
    </footer>}
    {launch && <Burnout onCovered={finish}/>}
  </div>;
}
