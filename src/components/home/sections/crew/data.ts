import { coreTeam } from '@/lib/content/event-data';
import type { SiteCrewMember } from '@/lib/live/site-content';
import alignment from './alignment.json';

export type SocialLink = { kind: 'instagram' | 'linkedin' | 'github' | 'email' | 'website'; url: string };
export type CrewMember = { id: string; name: string; role: string; image: string; biography?: string; socials: SocialLink[]; alignment: (typeof alignment)['Subhankar Gaen'] };
const scenes = [
  ['Chief Organizers','Leadership','#E83D83','The minds behind InnovateX 6.0, bringing vision, leadership and execution together.'],
  ['Operations','Coordination','#648CF4','Coordinating logistics, resources and the operational backbone of InnovateX.'],
  ['PR & Outreach','Connections','#F279A5','Building connections, expanding outreach and communicating the vision of InnovateX.'],
  ['Event Management','Execution','#A970ED','Transforming plans into a coordinated, seamless event experience.'],
  ['Technical','Infrastructure','#54D89F','Supporting technical infrastructure, digital experiences and the technology behind InnovateX.'],
  ['Creative Design','Visual identity','#F36BAE','Shaping the visual identity, creative direction and artistic experience of InnovateX.'],
  ['Security & Discipline','Event safety','#E65762','Supporting a safe, organized and disciplined event environment.'],
  ['Hospitality & Accommodation','Guest experience','#E8BF80','Creating a welcoming and comfortable experience for participants and guests.'],
  ['Event Experience','Engagement','#FF9C9C','Crafting engaging and memorable experiences throughout InnovateX.'],
  ['Media & Production','Storytelling','#62CDE7','Capturing the moments, stories and energy of InnovateX through media and production.'],
] as const;

export const CREW_DEPARTMENTS_META = coreTeam.map((group, index) => ({
  id: group.id,
  title: scenes[index][0],
  category: scenes[index][1],
  accent: scenes[index][2],
  description: scenes[index][3],
  defaultRole: group.role,
}));

const CREW_LINKEDIN: Record<string, string> = {
  "Subhankar Gaen": "https://www.linkedin.com/in/subhankar-gaen-067829326",
  "Chandan Dash": "https://www.linkedin.com/in/chandan-dash-966207362",
  "Subham Pradhan": "https://www.linkedin.com/in/subham2006",
  "Dibya Prasad Mohanty": "https://www.linkedin.com/in/dibyaprasad-mohanty-9aa82b326",
  "Durga Prasad Behera": "https://www.linkedin.com/in/durgaprasad-behera-244669326",
  "Smruti Ranjan Behera": "https://www.linkedin.com/in/smrutiranjan-behera",
  "Amit Kumar Sahoo": "https://www.linkedin.com/in/amit-kumar-sahu-aa68a5378",
  "Asmit Kumar Pattnayak": "https://www.linkedin.com/in/asmit-kumar-pattanayak-3b4829326",
  "Lipika Jena": "https://www.linkedin.com/in/lipika-jena-128511320",
  "Bibhu Prasad Panda": "https://www.linkedin.com/in/bibhu-prasad-panda-b33313378",
};

const FALLBACK_ALIGNMENT = alignment['Subhankar Gaen'];

export function buildCrewDepartments(customMembers?: SiteCrewMember[]) {
  if (!customMembers || customMembers.length === 0) {
    return departments;
  }
  return CREW_DEPARTMENTS_META.map((meta) => {
    const matched = customMembers.filter((m) => m.departmentId === meta.id);
    return {
      id: meta.id,
      title: meta.title,
      category: meta.category,
      accent: meta.accent,
      description: meta.description,
      members: matched.map((m): CrewMember => {
        const filename = m.name === 'Tushar Ranjan Biswal' ? 'Tushar Ranjan biswal' : m.name;
        const align = alignment[filename as keyof typeof alignment] ?? FALLBACK_ALIGNMENT;
        const socials: SocialLink[] = [];
        if (m.linkedinUrl) socials.push({ kind: 'linkedin', url: m.linkedinUrl });
        if (m.instagramUrl) socials.push({ kind: 'instagram', url: m.instagramUrl });
        if (m.githubUrl) socials.push({ kind: 'github', url: m.githubUrl });
        return {
          id: m.id,
          name: m.name,
          role: m.role,
          image: m.image,
          biography: m.biography,
          alignment: align,
          socials,
        };
      }),
    };
  }).filter((d) => d.members.length > 0);
}

let memberNumber = 0;
export const departments = coreTeam.map((group, index) => ({
  id:group.id, title:scenes[index][0], category:scenes[index][1], accent:scenes[index][2], description:scenes[index][3],
  members:group.members.map((name): CrewMember => {
    const filename = name === 'Tushar Ranjan Biswal' ? 'Tushar Ranjan biswal' : name;
    const linkedin = CREW_LINKEDIN[name];
    return {
      id:`IX-${String(++memberNumber).padStart(3,'0')}`,
      name,
      role:group.role,
      image:`/assets/crew/characters/${filename}.webp`,
      alignment:alignment[filename as keyof typeof alignment],
      socials: linkedin ? [{ kind: 'linkedin', url: linkedin }] : [],
    };
  }),
}));
export type CrewDepartment = (typeof departments)[number];
