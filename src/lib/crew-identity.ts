import { z } from "zod";

export const avatars = ["Coral", "Reef", "Violet", "Sun", "Blaze", "Mint", "Indigo", "Amber"];
export const avatarId = z.number().int().min(0).max(avatars.length - 1);
export const teamBadge = z.string().max(48000).refine(value =>
  avatars.some((_, i) => value === "avatar-" + i) ||
  /^data:image\/webp;base64,UklGR[A-Za-z0-9+/]+={0,2}$/.test(value)
);
export const portrait = (id:number) => `url("/images/ix-host-${id}.webp")`;

// Preserve the original four-character assignments for teams without saved portraits.
export function castCrew(names:string[], choices:(number | null | undefined)[] = []) {
  const recent:number[]=[];
  return names.map((name,i)=>{
    if(!name.trim()) return -1;
    let id=(name.trim().toLowerCase().codePointAt(0)??0)%4;
    while(recent.includes(id)) id=(id+1)%4;
    recent.push(id);
    if(recent.length===4) recent.shift();
    return choices[i] ?? id;
  });
}
