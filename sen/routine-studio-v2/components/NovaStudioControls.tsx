"use client";
import { useEffect, useState } from "react";
export default function NovaStudioControls(){
 const [focus,setFocus]=useState(false);
 useEffect(()=>{try{setFocus(sessionStorage.getItem("nova:studio-focus")==="1")}catch{}},[]);
 useEffect(()=>{document.body.dataset.novaRoutineFocus=focus?"on":"off";return()=>{delete document.body.dataset.novaRoutineFocus}},[focus]);
 function toggle(){const next=!focus;setFocus(next);try{sessionStorage.setItem("nova:studio-focus",next?"1":"0")}catch{}}
 return <div className="nova-studio-controls" style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,flexWrap:"wrap",padding:"12px clamp(16px,4vw,48px)",borderBottom:"1px solid currentColor",fontSize:14}}>
 <style>{`body[data-nova-routine-focus="on"] .studio-foot nav,body[data-nova-routine-focus="on"] .studio-top .logo{display:none!important}@media print{.nova-studio-controls{display:none!important}} .nova-studio-controls a,.nova-studio-controls button{min-height:44px;display:inline-flex;align-items:center;padding:8px 12px;border:1px solid currentColor;border-radius:10px;color:inherit;background:transparent;font:inherit;text-decoration:none;cursor:pointer}.nova-studio-controls a:focus-visible,.nova-studio-controls button:focus-visible{outline:3px solid #b89543;outline-offset:3px}`}</style>
 {focus?<span>Routine focus · return link hidden</span>:<a href="/my-day">← Back to My Day</a>}
 <span style={{fontWeight:700}}>NOVA Golden Steps · Routine Studio</span>
 <button type="button" aria-pressed={focus} onClick={toggle}>{focus?"Unlock navigation":"Lock routine view"}</button>
 </div>;
}
