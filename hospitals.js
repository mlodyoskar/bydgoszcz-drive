import {frame} from "./masonry.js"
import {juraszEmergency} from "./hospitals-jurasz.js"
import {wards} from "./hospitals-clinics.js"
import {garden,attachGarden} from "./hospitals-garden.js"
import {oldBiziel} from "./hospitals-biziel.js"
import {expansion} from "./hospitals-build.js"
import {attachBiziel,undercroft} from "./hospitals-biziel-drive.js"
import {attachLink,link,dentistry} from "./hospitals-dental.js"
import {attachRamp} from "./hospitals-ramp.js"
export const juraszFrame=g=>frame(g,2162,-281,-.255)
export const bizielFrame=g=>frame(g,1831,1080,.217)
const blocks=new Set([67892,1394,67890,67891]),south=new Set([277,61168,69000,67388])
export function hospitals(g,shade,d,b,detail,f){
 if(south.has(b.index)){
    let F=bizielFrame(g),h=g.base
    g.base=68.72
    if(b.index===277){oldBiziel(g,F,d,detail);undercroft(g,F,d,detail)}
    if(b.index===61168)expansion(g,F,d,detail)
    if(b.index===69000)link(g,F,detail)
    if(b.index===67388)dentistry(g,F,d,detail)
    g.base=h
    return true
 }
 if(!blocks.has(b.index))return false
 let h=g.base,saved=g.panes?.base,F=juraszFrame(g)
 g.base=43.72
 if(g.panes)g.panes.base=g.base
 if(b.index===67892){
    juraszEmergency(g,F,d,detail)
    if(detail)garden(g,F,d,f)
 }else wards(g,F,b,detail)
 g.base=h
 if(g.panes)g.panes.base=saved
 return true
}
export function attachHospitals(d){
 attachRamp(d)
 attachGarden(d,juraszFrame(null))
 attachBiziel(d,bizielFrame(null))
 attachLink(d,bizielFrame(null))
}
export function hospitalsLabels(d,rows){
 d.hospitalNames={}
 let panels={
    bizielAddress:["1c","#eef5ff","#275295"],
    hearing:["↓    aparaty słuchowe    ↓","#f4f4f4","#345260"],
    medic:["↓    SKLEP MEDYCZNY    ↓","#ffffff","#0b779f"],
    height:["3,8 m","#ffffff","#a61e24"],
    site:["TEREN BUDOWY","#231f21","#f0bf33"],
    dentist:["STOMATOLOGIA","#ffffff","#3b454d"],
    jname:["SZPITAL UNIWERSYTECKI NR 1","#f4f4ef","#294265"],
    jentry:["WEJŚCIE DO SOR","#f8fbff","#374d62"],
    reception:["REJESTRACJA","#f4fafb","#2c3b57"],
    emergencyRoom:["SOR","#ffffff","#b1202d"],
    emergency:["P","#c9162c","#253546"],
    ambulance:["AMBULANS","#164991","#f2da56"],
    ambulanceRear:["AMBULANS","#ba1e29","#f4dc5d"],
    plate:["CB 3E47","#1c1c27","#e5e5dd"],
    entry:["PORTIERNIA","#eaf8ff","#243a5d"],
    sor:["←  SOR","#ffffff","#ad2530"],
    lobby:["WEJŚCIE GŁÓWNE","#e8eefa","#294265"],
    parking:["P    PARKING","#f3f5ff","#1d4882"]
 }
 for(let key in panels){
   d.hospitalNames[key]=rows.length+64
   rows.push(panels[key])
 }
}
