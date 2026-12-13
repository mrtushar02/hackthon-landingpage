"use client";

import { useState, type CSSProperties } from "react";
import { ArrowLeft, Upload, Check } from "lucide-react";
import { navigate } from "@/lib/router";
import { WIZARD_STEPS } from "./registration-sidebar";
import s from "./check-in.module.css";

import { avatars, portrait } from "@/lib/crew-identity";
export function Badge({value}:{value:string}) {
  const custom = value.startsWith("data:image/webp;base64,");
  return <span role="img" aria-label={custom?"Team logo":"Team avatar"} className={s.badge}
    style={{backgroundImage: custom ? `url("${value}")` : portrait(Number(value.slice(-1))),backgroundPosition:custom?"center":"center 4%",backgroundSize:custom?"contain":"122%"}}/>;
}

export function BadgePicker({value,change,onBusy}:{value:string;change:(value:string)=>void;onBusy?:(busy:boolean)=>void}) {
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  async function upload(file:File) {
    setError("");
    setBusy(true);onBusy?.(true);
    try {
      if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>5*1024*1024) throw Error();
      const image=await createImageBitmap(file);
      const canvas=document.createElement("canvas");
      canvas.width=canvas.height=192;
      const scale=192/Math.max(image.width,image.height);
      const w=image.width*scale,h=image.height*scale;
      canvas.getContext("2d")!.drawImage(image,(192-w)/2,(192-h)/2,w,h);
      image.close();
      const data=canvas.toDataURL("image/webp",.85);
      if(!data.startsWith("data:image/webp;base64,")||data.length>48000) throw Error();
      change(data);
    } catch {setError("Choose a PNG, JPG or WebP up to 5 MB that your browser can convert to WebP.")}
    finally {setBusy(false);onBusy?.(false)}
  }
  return <fieldset className={s.picker}>
    <legend>Team badge</legend>
    <div>
      {avatars.map((label,i)=><button key={label} type="button" disabled={busy} aria-label={label+" avatar"}
        aria-pressed={value==="avatar-"+i} onClick={()=>{setError("");change("avatar-"+i)}}>
        <Badge value={"avatar-"+i}/>
      </button>)}
      <label><Upload size={16}/>{busy?"Preparing…":"Upload logo"}
        <input type="file" disabled={busy} accept="image/jpeg,image/png,image/webp" className="sr-only"
          onChange={e=>{const file=e.target.files?.[0];e.target.value="";if(file) void upload(file)}}/>
      </label>
      {value.startsWith("data:")&&<Badge value={value}/>}
    </div>
    <small>{error||"Choose an avatar or upload a PNG, JPG or WebP up to 5 MB."}</small>
  </fieldset>;
}

export function MemberArt({name,id}:{name:string;id:number}) {
  return name.trim()?<div className={s.member} aria-hidden="true">
    <span style={{backgroundImage:portrait(id)}}/>
    <b>{name}</b>
  </div>:null;
}

export function Desk({step,team,badge,names,leader,portraits}:{portraits:number[];step:number;team:string;badge:string;names:string[];leader:string}) {
  const people=step>=3?portraits.map((id,i)=>({name:names[i],id})).filter(person=>person.id>=0):[];
  const lineup=people.length?people.slice(-4):[{name:"",id:0},{name:"",id:1}];
  return <aside className={s.desk} aria-label="Registration desk" onPointerMove={e=>{
    const rect=e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--pan",String((e.clientX-rect.left)/rect.width-.5));
    e.currentTarget.style.setProperty("--tilt",String((e.clientY-rect.top)/rect.height-.5));
  }}>
    <div className={s.scene}/>
    <button className={s.home} onClick={()=>navigate("home")}><ArrowLeft size={17}/>Home</button>
    <div className={s.sign}>InnovateX <em>6.0</em><small>Registration desk</small></div>
    <div className={s.crew} aria-hidden="true">
      {lineup.map((person,i)=><div key={i+"-"+person.id+"-"+!!person.name} style={{"--actor":portrait(person.id),"--order":i} as CSSProperties}>
        <div/>{person.name&&<span title={person.name}>{person.name}</span>}
      </div>)}
    </div>
    <div className={s.counter}/>
    <div className={s.pass}>
      <Badge value={badge}/>
      <div><small>InnovateX 6.0 &nbsp; / &nbsp; Team pass</small>
        <strong>{team.trim()||leader.trim()||"Your crew"}</strong>
        <span>{team.trim()?leader.trim()+" · Leader":leader.trim()?"Team leader":"Awaiting check-in"}</span>
      </div>
      <i aria-hidden="true"/>
    </div>
  </aside>;
}

export function Progress({step,jump}:{step:number;jump:(step:number)=>void}) {
  return <nav className={s.rail} aria-label="Registration steps">
    {WIZARD_STEPS.map(({n,label})=><button key={n} disabled={n>=step} aria-current={n===step?"step":undefined}
      onClick={()=>jump(n)}><span>{n<step?<Check size={15}/>:n}</span>{n===4?"Track":label}</button>)}
  </nav>;
}

export function CharacterPicker({id,change,name}:{id:number;change:(id:number)=>void;name:string}) {
  return <fieldset className={s.picker}>
    <legend>Character for {name}</legend>
    <div>{avatars.map((label,i)=><button key={label} type="button" title={label}
      aria-label={label+" character"} aria-pressed={id===i} onClick={()=>change(i)}>
      <Badge value={"avatar-"+i}/>
    </button>)}</div>
  </fieldset>
}
