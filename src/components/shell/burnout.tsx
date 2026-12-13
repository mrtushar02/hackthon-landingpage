import { useEffect, useRef } from "react";
import styles from "./welcome-drive.module.css";

// Build a soft, uneven cloud once and reuse it for the two exhaust plumes.
function cloud(hue: number) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 192;
  const ctx = sprite.getContext("2d")!;
  for (let i = 0; i < 44; i++) {
    const angle = i * 2.4, offset = Math.sqrt(i / 44) * 55;
    const x = 96 + Math.cos(angle) * offset, y = 96 + Math.sin(angle) * offset;
    const glow = ctx.createRadialGradient(x,y,0,x,y,39);
    glow.addColorStop(0,`hsla(${hue},24%,${65+i%22}%,.45)`);
    glow.addColorStop(1,`hsla(${hue},24%,76%,0)`);
    ctx.fillStyle = glow;
    ctx.fillRect(x-39,y-39,78,78);
  }
  return sprite;
}

export function Burnout({onCovered}:{onCovered:()=>void}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) { onCovered(); return; }
    const car = canvas.parentElement!.querySelector(`.${styles.car}`)!.getBoundingClientRect();
    const ratio = Math.min(1, 1000 / Math.max(innerWidth,innerHeight));
    const w = canvas.width = Math.round(innerWidth*ratio);
    const h = canvas.height = Math.round(innerHeight*ratio);
    const sprites = [cloud(264),cloud(317),cloud(230)];
    const start = performance.now();
    let frame = 0;
    function draw(now:number) {
      const t = (now-start)/1000;
      ctx!.clearRect(0,0,w,h);
      for(let i=0;i<40;i++){
        const age = t - i*.023;
        if(age<=0) continue;
        const side = i%2 ? 1 : -1;
        const spread = age * (.14 + (i%7)*.052);
        const x = (car.left + car.width*(.5 + side*.32))*ratio + side*w*spread*.63;
        const y = (car.top + car.height*.84)*ratio - h*age*(.06 + (i%9)*.042);
        const size = Math.max(w,h)*(.032 + age*age*(.42+.06*(i%4)));
        ctx!.save();
        ctx!.translate(x,y);
        ctx!.rotate(side*age*.68+i);
        ctx!.globalAlpha = Math.min(.9,age*2.3);
        ctx!.drawImage(sprites[i%3],-size/2,-size/2,size,size);
        ctx!.restore();
      }
      if(t<1.9) frame=requestAnimationFrame(draw);
      else onCovered();
    }
    frame=requestAnimationFrame(draw);
    return ()=>cancelAnimationFrame(frame);
  },[onCovered]);
  return <canvas ref={ref} aria-hidden="true" className={styles.smoke}/>;
}
