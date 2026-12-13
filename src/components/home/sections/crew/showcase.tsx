"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Github, Globe, Instagram, Linkedin, Mail, Pause, Play } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import IDCardLanyard from '@/components/ui/id-card-lanyard';
import { eventConfig } from '@/lib/content/event-data';
import { DEFAULT_SITE_CONTENT } from '@/lib/live/site-content';
import { useSiteState } from '@/lib/live/site-state-context';
import { buildCrewDepartments, type CrewDepartment, type CrewMember } from './data';
import styles from './showcase.module.css';

const icons = {instagram:Instagram, linkedin:Linkedin, github:Github, email:Mail, website:Globe};

function poseScenes(element: HTMLElement, position: number, maxIndex = 9) {
  const denom = Math.max(1, maxIndex);
  element.style.setProperty('--journey', String(position / denom));
  element.querySelectorAll<HTMLElement>('[data-crew-layer]').forEach(layer => {
    const distance = Number(layer.dataset.crewLayer) - position;
    // Keep the active stage readable even if scrolling stops between scenes.
    const weight = Math.max(.82, 1 - Math.abs(distance) ** 2 * .72);
    layer.style.setProperty('--scene-x', `${distance * 12}%`);
    layer.style.setProperty('--scene-z', `${-Math.abs(distance) * 100}px`);
    layer.style.setProperty('--scene-turn', `${-distance * 10}deg`);
    layer.style.setProperty('--scene-alpha', String(weight));
    layer.style.setProperty('--scene-blur', `${Math.abs(distance) * 2}px`);
  });
}
function SocialLinks({member}:{member:CrewMember}) {
  return <div className={styles.socials}>{member.socials.map(link=>{
    const Icon=icons[link.kind];
    return <a key={link.kind} href={link.url} target={link.kind==='email'?undefined:'_blank'} rel="noopener noreferrer" aria-label={`${member.name} on ${link.kind}`} title={link.kind}><Icon size={17}/></a>;
  })}</div>;
}

export function StageAssembly({department, highlighted, highlight, open}:{department:CrewDepartment;highlighted:string|null;highlight:(id:string|null)=>void;open:(member:CrewMember)=>void}) {
  // Ground figures cleanly onto the podium surface while keeping generous top headroom
  // (~14%+) inside the 1000x930 stage so heads are never clipped at any zoom.
  const footY = 772;
  return <div className={styles.stage} aria-label={`${department.title} character stage`}>
    <div aria-hidden="true" className={styles.deptType}>{department.title}</div>
    <div className={styles.floorShadow}/>
    <img className={styles.podium} src="/assets/crew/podium/Futuristic Neon Hexagonal Podium.webp" alt="Ruby pink neon hexagonal podium" width={1254} height={1254} loading="lazy"/>
    <div key={department.id} className={styles.characters}>
      {department.members.map((member,index)=>{
        const a=member.alignment;
        const height=605*a.scaleCorrection, width=height*a.width/a.height;
        const x=department.members.length===1?500:index===0?338:662;
        const left=x-width*a.footAnchorX;
        const top=Math.max(118, footY-height*a.footAnchorY+a.verticalOffset);
        return <div key={member.id}>
          <div className={styles.castClip} aria-hidden="true"><div className={styles.castShadow} style={{left:`${left/10}%`,top:`${footY/9.3}%`,width:`${width/10}%`,height:`${height/9.3}%`,maskImage:`url("${member.image}")`}}/></div>
          {a.feet.map((foot,i)=><span key={i} aria-hidden="true" className={styles.contactShadow} style={{left:`${(left+foot.x*width)/10}%`,top:`${(top+foot.y*height)/9.3}%`}}/>)}
          <button type="button" className={styles.character} data-highlighted={highlighted===member.id} style={{left:`${left/10}%`,top:`${top/9.3}%`,width:`${width/10}%`,height:`${height/9.3}%`}} onPointerEnter={()=>highlight(member.id)} onPointerLeave={()=>highlight(null)} onFocus={()=>highlight(member.id)} onBlur={()=>highlight(null)} onClick={()=>open(member)} aria-label={`View ${member.name}, ${member.role}`}>
            <img src={member.image} alt={`${member.name}, full-body graphite illustration`} width={a.width} height={a.height} decoding="async" loading="lazy"/>
          </button>
        </div>;
      })}
    </div>
  </div>;
}

export function CrewShowcase() {
  const { state } = useSiteState();
  const cs = state?.config.siteContent?.crewsSection ?? DEFAULT_SITE_CONTENT.crewsSection;
  const departments = useMemo(() => buildCrewDepartments(cs.members), [cs.members]);

  const track=useRef<HTMLDivElement>(null), viewport=useRef<HTMLDivElement>(null), activeRef=useRef(0);
  const positionRef=useRef(0), pointerFrame=useRef(0);
  const opener=useRef<HTMLElement|null>(null);
  const [active,setActive]=useState(0), [pinned,setPinned]=useState(false);
  const [ambientPaused,setAmbientPaused]=useState(false), [visible,setVisible]=useState(false);
  const [highlighted,setHighlighted]=useState<string|null>(null), [profile,setProfile]=useState<CrewMember|null>(null);
  const safeActive = Math.min(active, Math.max(0, departments.length - 1));
  const department=departments[safeActive] ?? departments[0];
  const cardMember=department.members.find(m=>m.id===highlighted) ?? department.members[0];
  const maxIndex = Math.max(1, departments.length - 1);
  useEffect(()=>{
    const media=window.matchMedia('(min-width: 900px) and (min-height: 520px) and (prefers-reduced-motion: no-preference)');
    let raf=0;
    const update=()=>{
      raf=0;
      const el=track.current, stage=viewport.current;
      if(!el||!stage||!media.matches) return;
      const range = el.offsetHeight - stage.offsetHeight;
      if(range <= 0) return;
      const progress=Math.max(0,Math.min(1,-el.getBoundingClientRect().top/range));
      const target=progress*maxIndex;
      const position=Math.abs(target-positionRef.current)<.002?target:positionRef.current+(target-positionRef.current)*.18;
      const candidate=Math.round(position);
      positionRef.current=position;
      poseScenes(stage,position,maxIndex);
      if(candidate!==activeRef.current){activeRef.current=candidate;setActive(candidate);setHighlighted(null);}
      if(position!==target)raf=requestAnimationFrame(update);
    };
    const scroll=()=>{if(!raf) raf=requestAnimationFrame(update);};
    const mode=()=>{setPinned(media.matches);requestAnimationFrame(update);};
    media.addEventListener('change',mode);window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',scroll);
    mode();
    const resize=new ResizeObserver(scroll);if(track.current)resize.observe(track.current);
    return ()=>{media.removeEventListener('change',mode);window.removeEventListener('scroll',scroll);window.removeEventListener('resize',scroll);resize.disconnect();cancelAnimationFrame(raf);};
  },[maxIndex]);
  useEffect(()=>{
    if(viewport.current) poseScenes(viewport.current, pinned ? positionRef.current : safeActive, maxIndex);
  },[safeActive,pinned,maxIndex]);
  useEffect(()=>{
    const element=viewport.current;if(!element)return;
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting));
    observer.observe(element);
    return ()=>{observer.disconnect();cancelAnimationFrame(pointerFrame.current);};
  },[]);
  const aim=(event:React.PointerEvent<HTMLDivElement>)=>{
    if(ambientPaused||event.pointerType!=='mouse'||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const element=viewport.current;if(!element)return;
    const bounds=element.getBoundingClientRect();
    const x=(event.clientX-bounds.left)/bounds.width-.5, y=(event.clientY-bounds.top)/bounds.height-.5;
    cancelAnimationFrame(pointerFrame.current);
    pointerFrame.current=requestAnimationFrame(()=>{
      element.style.setProperty('--camera-x',`${x*10}deg`);element.style.setProperty('--camera-y',`${-y*6}deg`);
      element.style.setProperty('--sky-x',`${-x*28}px`);element.style.setProperty('--sky-y',`${-y*16}px`);
    });
  };
  const resetAim=()=>{const element=viewport.current;if(element){cancelAnimationFrame(pointerFrame.current);['--camera-x','--camera-y','--sky-x','--sky-y'].forEach(property=>element.style.removeProperty(property));}};
  // Decode only the active and neighboring departments. Rapid scrolling never queues scenes.
  useEffect(()=>{
    const images=departments.slice(Math.max(0,active-1),Math.min(10,active+2)).flatMap(d=>d.members).map(m=>{const image=new window.Image();image.src=m.image;void image.decode().catch(()=>{});return image;});
    return ()=>{images.length=0;};
  },[active]);
  const navigate=(index:number)=>{
    const i=Math.max(0,Math.min(maxIndex,index));
    if(pinned&&track.current&&viewport.current){
      const top=window.scrollY+track.current.getBoundingClientRect().top;
      // Direct jumps avoid cycling through unwanted departments on marker clicks.
      window.scrollTo({top:top+(i/maxIndex)*(track.current.offsetHeight-viewport.current.offsetHeight),behavior:'instant'});
    }
    positionRef.current=i;activeRef.current=i;setActive(i);setHighlighted(null);
    if(viewport.current)poseScenes(viewport.current,i,maxIndex);
  };
  const open=(member:CrewMember)=>{opener.current=document.activeElement as HTMLElement;setProfile(member);};
  const skip=()=>{const next=document.getElementById('crew-patrons');next?.scrollIntoView({behavior:'instant',block:'start'});next?.focus({preventScroll:true});};
  return <>
    <div ref={track} className={styles.track} data-pinned={pinned}>
      <div ref={viewport} className={styles.viewport} data-ambient={visible&&!ambientPaused} onPointerMove={aim} onPointerLeave={resetAim} style={{'--accent':department.accent} as CSSProperties}>
        <div className={styles.world} data-reversed={active%2===1} aria-hidden="true">
          <div className={styles.bay}/>
          <div className={styles.haze}/>
        </div>
        <header className={styles.header}>
          <div><p className={styles.eyebrow}>09 / THE PEOPLE BEHIND THE EVENT</p><h2 id="team-title">THE CREW.<span>BEHIND THE CHAOS.</span></h2></div>
          <button className={styles.motionToggle} type="button" aria-pressed={ambientPaused} onClick={()=>{setAmbientPaused(value=>!value);resetAim();}}>{ambientPaused?<Play size={13}/>:<Pause size={13}/>}<span>{ambientPaused?'Resume atmosphere':'Pause atmosphere'}</span></button>
        </header>
        <div className={styles.composition} data-reversed={active%2===1}>
          <div className={styles.stageRegion}>
            {departments.map((scene,index)=>index===active&&<div key={scene.id} data-crew-layer={index} className={styles.sceneLayer}>
              <StageAssembly department={scene} highlighted={highlighted} highlight={setHighlighted} open={open}/>
            </div>)}
          </div>
          <article key={department.id} className={styles.dossier} aria-label={`${department.title} personnel dossier`} onPointerMove={e=>{const r=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty('--shine',`${((e.clientX-r.left)/r.width)*100}%`);}}>
            <div className={styles.dossierMain}>
              <div className={styles.dossierMeta}><span>{String(active+1).padStart(2,'0')} / {department.category}</span></div>
              <h3>{department.title}</h3><p className={styles.intro}>{department.description}</p>
              <div className={styles.identities}>{department.members.map(member=><div key={member.id} className={styles.identity} data-highlighted={highlighted===member.id} onPointerEnter={()=>setHighlighted(member.id)} onPointerLeave={()=>setHighlighted(null)} onFocus={()=>setHighlighted(member.id)} onBlur={()=>setHighlighted(null)}>
                <button className={styles.identityButton} onClick={()=>open(member)} aria-label={`View profile: ${member.name}`}>
                  <img src={member.image} alt="" width={60} height={74}/><span><strong>{member.name}</strong><span>{member.role}</span></span><ArrowUpRight size={19}/>
                </button><SocialLinks member={member}/>
              </div>)}</div>
              <footer><button onClick={()=>open(department.members[0])}>View profiles <ArrowUpRight size={15}/></button></footer>
            </div>
            <div className={styles.idSlot}>
              <IDCardLanyard
                key={`${department.id}-${cardMember.id}`}
                inline
                name={cardMember.name}
                role={cardMember.role}
                brand="INNOVATEX 6.0"
                brandTagline="CREW ACCESS"
                pillars={[department.category, 'GIET', '6.0']}
                location="Baniatangi, Odisha"
                idNumber={cardMember.id}
                validThru="12/2027"
                site={eventConfig.socials.website}
                linkedinUrl={cardMember.socials.find((s) => s.kind === 'linkedin')?.url ?? eventConfig.socials.linkedin}
                instagramUrl={eventConfig.socials.instagram}
                photoUrl={cardMember.image}
                accent={department.accent}
              />
            </div>
          </article>
        </div>
        <nav className={styles.navigation} aria-label="Crew departments" onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();navigate(safeActive+(e.key==='ArrowRight'?1:-1));}if(e.key==='Home'){e.preventDefault();navigate(0);}if(e.key==='End'){e.preventDefault();navigate(maxIndex);}}}>
          <span className={styles.index} aria-live="polite">{String(safeActive+1).padStart(2,'0')} <small>/ {String(departments.length).padStart(2,'0')}</small></span>
          <button className={styles.arrow} disabled={safeActive===0} onClick={()=>navigate(safeActive-1)} aria-label="Previous department"><ChevronLeft size={18}/></button>
          <div className={styles.rail}>{departments.map((d,i)=><button key={d.id} onClick={()=>navigate(i)} aria-label={`Scene ${i+1}: ${d.title}`} aria-current={safeActive===i?'step':undefined} title={d.title}><span data-complete={i<=safeActive}/></button>)}</div>
          <button className={styles.arrow} disabled={safeActive===maxIndex} onClick={()=>navigate(safeActive+1)} aria-label="Next department"><ChevronRight size={18}/></button>
          <button className={styles.skip} onClick={skip}>SKIP SHOWCASE <ArrowUpRight size={15}/></button>
        </nav>
      </div>
    </div>
    <Dialog open={!!profile} onOpenChange={value=>{if(!value)setProfile(null);}}><DialogContent className={styles.profile} onCloseAutoFocus={event=>{event.preventDefault();if(opener.current?.isConnected)opener.current.focus();}}>
      {profile&&<><div className={styles.profilePortrait}>{ }<img src={profile.image} alt={profile.name}/></div><DialogTitle className={styles.profileName}>{profile.name}</DialogTitle><DialogDescription className={styles.profileRole}>{profile.role}</DialogDescription><p>{profile.biography??'Part of the organizing crew behind InnovateX 6.0 at GIET, Baniatangi.'}</p><SocialLinks member={profile}/></>}
    </DialogContent></Dialog>
  </>;
}
