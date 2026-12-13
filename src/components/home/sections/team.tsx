"use client";

import { useLayoutEffect, useRef } from 'react';
import { GraduationCap } from 'lucide-react';
import { patrons } from '@/lib/content/event-data';
import { SectionContainer } from '../shared';
import { CrewShowcase } from './crew/showcase';

export function Team() {
  const section = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    section.current?.scrollIntoView({behavior:'instant',block:'start'});
    section.current?.focus({preventScroll:true});
  }, []);
  return <section ref={section} id="team" tabIndex={-1} aria-labelledby="team-title" className="outline-none">
    <CrewShowcase/>
    <div id="crew-patrons" tabIndex={-1} className="relative bg-[#130f21] py-14 text-ivory outline-none">
      <SectionContainer>
        <h3 className="font-hud text-xs font-semibold uppercase tracking-[0.3em] text-ivory/80">Faculty patrons</h3>
        <div className="mt-5 flex flex-wrap gap-2.5">
          {patrons.map(person=><div key={person.id} className="glass flex items-center gap-3 rounded-2xl px-4 py-3">
            <span className="glass-chip flex size-9 shrink-0 items-center justify-center rounded-full text-sunset-orange"><GraduationCap className="size-4" aria-hidden/></span>
            <div><p className="font-display text-[13px] font-bold leading-snug tracking-tight text-ivory">{person.name}</p><p className="font-hud text-[9px] font-semibold uppercase tracking-[0.2em] text-ivory/80">{person.title}</p></div>
          </div>)}
        </div>
      </SectionContainer>
    </div>
  </section>;
}
