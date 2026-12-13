"use client";

import dynamic from 'next/dynamic';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Pause, Play } from 'lucide-react';
import { DEFAULT_SITE_CONTENT } from '@/lib/live/site-content';
import { useSiteState } from '@/lib/live/site-state-context';
import { buildCrewDepartments } from './data';
import type { HeatwaveCastMember, HeatwaveScenery } from './heatwave';
import styles from './crews.module.css';

const Heatwave = dynamic(() => import('./heatwave'), { ssr: false });
const scenery: HeatwaveScenery = {
  skyline: { src: '/assets/crew/scenery/skyline.svg', width: 1200, height: 260 },
  palmTall: { src: '/assets/crew/scenery/palm.svg', width: 360, height: 660 },
  palms: { src: '/assets/crew/scenery/palm.svg', width: 360, height: 660 },
  palmSmall: { src: '/assets/crew/scenery/palm.svg', width: 360, height: 660 },
  helicopter: { src: '/assets/crew/scenery/helicopter.svg', width: 600, height: 240 },
};

function CrewPoster({ castMembers }: { castMembers: { id: string; image: string }[] }) {
  return <div className={styles.poster} aria-hidden="true">
    <div className={styles.posterSun}/>
    <div className={styles.posterTitle}>INNOVATEX</div>
    <div className={styles.posterCast}>{castMembers.map(member => <img key={member.id} src={member.image} alt="" loading="lazy" />)}</div>
  </div>;
}

export function Crews({onMeetCrew}:{onMeetCrew:()=>void}) {
  const { state } = useSiteState();
  const cs = state?.config.siteContent?.crewsSection ?? DEFAULT_SITE_CONTENT.crewsSection;
  const members = useMemo(() => {
    const depts = buildCrewDepartments(cs.members);
    return depts.flatMap(department => department.members.map(member => ({ ...member, department: department.title, description: department.description })));
  }, [cs.members]);
  const cast: HeatwaveCastMember[] = useMemo(() => members.map((member, index) => ({
    id: member.id,
    name: member.name,
    picture: { src: member.image, width: member.alignment.width, height: member.alignment.height },
    feet: member.alignment.feet,
    footAnchorY: member.alignment.footAnchorY,
    place: {
      wide: { x: (index - 6) * 2.35, z: -5 - (index % 2) * 2.6, height: 8.2 },
      tall: index < 7
        ? { x: (index - 3) * 1.55, z: -15, height: 5.3 }
        : { x: (index - 9.5) * 1.4, z: -4.8, height: 4.6 },
    },
  })), [members]);

  const labels = useMemo(
    () => ({
      missionKicker: cs.collectiveLabel,
      wantedLevel: (level: number) => `Scene stars: ${level} of 5`,
    }),
    [cs.collectiveLabel]
  );

  const sectionRef = useRef<HTMLElement>(null);
  const rosterRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [paused, setPaused] = useState(false);
  const [selected, setSelected] = useState(0);
  const member = members[selected] ?? members[0];

  useEffect(() => {
    const element = sectionRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setNear(true); observer.disconnect(); }
    }, { rootMargin: '400px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const meetCrew = () => {
    rosterRef.current?.scrollIntoView({ behavior: 'instant', block: 'start' });
    rosterRef.current?.focus({ preventScroll: true });
  };

  return <section id="crews" ref={sectionRef} className={styles.section} aria-labelledby="crews-title">
    <header className={styles.header}>
      <div><p className={styles.eyebrow}>{cs.eyebrow}</p><h2 id="crews-title">{cs.headingLine1} <em>{cs.headingEm}</em></h2></div>
      <p style={{ whiteSpace: 'pre-line' }}>{cs.subtitle}</p>
      <a href="#crews-roster" onClick={event => { event.preventDefault(); meetCrew(); }} aria-label="Explore the crew roster"><ArrowDown aria-hidden="true"/></a>
    </header>

    <div className={styles.scene}>
      {near ? <Heatwave
        title="INNOVATEX" numeral="VI"
        cast={cast} scenery={scenery} showNavbar={false}
        mission="Assemble the minds." cash={members.length}
        labels={labels}
        playLabel="Meet the crew" playHref="#team" onPlay={onMeetCrew}
        release={cs.releaseLine}
        hint="Tap the chrome letters to light up the stars."
        paused={paused}
        height="clamp(520px, 76svh, 840px)"
        fallback={<CrewPoster castMembers={members} />}
      /> : <CrewPoster castMembers={members} />}
      <button type="button" className={styles.motion} onClick={() => setPaused(value => !value)} aria-pressed={paused}>
        {paused ? <Play size={13} aria-hidden="true"/> : <Pause size={13} aria-hidden="true"/>}
        {paused ? 'Resume scene' : 'Pause motion'}
      </button>
    </div>

    <div id="crews-roster" ref={rosterRef} tabIndex={-1} className={styles.roster}>
      <div className={styles.rosterHeading}><span>THE LINEUP</span><span>SELECT A CREW MEMBER <ArrowUpRight size={14} aria-hidden="true"/></span></div>
      <div className={styles.selector} role="group" aria-label="Crew members">
        {members.map((person, index) => <button key={person.id} type="button" aria-pressed={selected === index} aria-label={`${person.name}, ${person.department}`} onClick={() => setSelected(index)}>
          <span className={styles.number}>{String(index + 1).padStart(2, '0')}</span>
          <img src={person.image} alt="" loading="lazy" decoding="async"/>
          <span className={styles.shortName}>{person.name.split(' ')[0]}</span>
        </button>)}
      </div>
      {member ? (
        <div className={styles.identity} aria-live="polite" aria-atomic="true">
          <div className={styles.portrait}><img src={member.image} alt={member.name} loading="lazy"/></div>
          <div className={styles.identityName}><span>{member.id} / {member.department}</span><h3>{member.name}</h3><p>{member.role}</p></div>
          <p className={styles.description}>{member.description}</p>
          <span className={styles.edition} aria-hidden="true">VI<span>INNOVATEX</span></span>
        </div>
      ) : null}
    </div>
  </section>;
}
