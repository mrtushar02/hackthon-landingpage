import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const names = ['Subhankar Gaen','Chandan Dash','Bibhudutta Mohanty','Subham Pradhan','Dibya Prasad Mohanty','Durga Prasad Behera','Tushar Ranjan biswal','Smruti Ranjan Behera','Amit Kumar Sahoo','Asmit Kumar Pattnayak','Harapriya Behera','Lipika Jena','Bibhu Prasad Panda'];
const source = process.argv[2] || 'C:/Users/91814/Downloads';
const target = 'public/assets/crew';
await mkdir(`${target}/characters`, { recursive: true });
await mkdir(`${target}/podium`, { recursive: true });
const manifest = {};
for (const name of names) {
  const file = path.join(source, `${name}.png`);
  const {data, info} = await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  let left=info.width, top=info.height, right=0, bottom=0, transparent=0;
  for(let y=0;y<info.height;y++) for(let x=0;x<info.width;x++) {
    const alpha=data[(y*info.width+x)*4+3];
    if(alpha<10) transparent++;
    if(alpha>8) { left=Math.min(left,x); top=Math.min(top,y); right=Math.max(right,x); bottom=Math.max(bottom,y); }
  }
  if(transparent/(info.width*info.height)<0.15) throw new Error(`No usable transparency: ${name}`);
  const width=right-left+1, height=bottom-top+1;
  const feet=[0,1].map(side=>{
    let soleY=0, soleX=0, count=0;
    for(let y=top+Math.floor(height*.88);y<=bottom;y++) for(let x=left+Math.floor(width*side/2);x<left+Math.floor(width*(side+1)/2);x++) {
      if(data[(y*info.width+x)*4+3]>128) {
        if(y>soleY){soleY=y;soleX=x;count=1;} else if(y===soleY){soleX+=x;count++;}
      }
    }
    return {x:(soleX/Math.max(count,1)-left)/width,y:(soleY-top)/height};
  });
  await sharp(file).extract({left,top,width,height}).resize({height:1000}).webp({quality:88,alphaQuality:100}).toFile(`${target}/characters/${name}.webp`);
  manifest[name]={width,height,visibleBounds:{left,top,right,bottom},footAnchorX:(feet[0].x+feet[1].x)/2,footAnchorY:Math.max(...feet.map(f=>f.y)),feet,visualHeight:height,scaleCorrection:1,verticalOffset:0};
}
await sharp(path.join(source,'Futuristic Neon Hexagonal Podium.png')).webp({quality:90,alphaQuality:100}).toFile(`${target}/podium/Futuristic Neon Hexagonal Podium.webp`);
await writeFile('src/components/home/sections/crew/alignment.json',JSON.stringify(manifest,null,2)+'\n');
console.log(`Prepared ${names.length} transparent portraits and the podium; calibrated bounds and shoe anchors.`);
