import { coreTeam } from '@/lib/content/event-data';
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
let memberNumber = 0;
export const departments = coreTeam.map((group, index) => ({
  id:group.id, title:scenes[index][0], category:scenes[index][1], accent:scenes[index][2], description:scenes[index][3],
  members:group.members.map((name): CrewMember => {
    const filename = name === 'Tushar Ranjan Biswal' ? 'Tushar Ranjan biswal' : name;
    return {id:`IX-${String(++memberNumber).padStart(3,'0')}`,name,role:group.role,image:`/assets/crew/characters/${filename}.webp`,alignment:alignment[filename as keyof typeof alignment],socials:[]};
  }),
}));
export type CrewDepartment = (typeof departments)[number];
