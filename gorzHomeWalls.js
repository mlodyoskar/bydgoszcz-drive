import {face} from './shell.js'
import {spans} from './villaEnvelope.js'
import {glass} from './villaWindows.js'
import {windowOpening,garageOpening} from './gorzHomeWindows.js'
import {door,grade} from './gorzHomePorches.js'
import {streetRelief,urbanBays} from './gorzHomeUrban.js'
import {shopBays,shopPane,display} from './gorzHomeStores.js'
import {plaque} from './gorzHomeNumber.js'
import {clamp,rng,hash} from './util.js'
const brick=0xab5e45,quartz=0xd4d3ca,iron=0x343936
function fit(w,x,y,b,h){
 if(h<.29||b<.274||y<.018)return false
 return spans(w.local,y-.012,y+h+.035).some(([a,c])=>a<x-b*.5-.122&&c>x+b*.5+.122)
}
function garage(ctx,w){
 const items=[],{width,F}=w
 let n=ctx.form===-2||width>5.841?Math.max(1,Math.round(width/3.225)):1
 const slot=width/n
 const openings=slot>2.376
 for(let j=0;j<n;j++){
  const x=(j+.5-n*.5)*slot
  let y=clamp(grade(ctx,F,x,.313)+.069,.037,.637),h=Math.min(2.337,w.eave-y-.213)
  let W=Math.min(slot-.283,2.822)
  if(h<1.468)continue
  if(!openings)W=Math.min(1.134,slot-.349)
  if(!fit(w,x,y,W,h))continue
  items.push({x,y,w:W,h,slot,rank:0,seed:hash(ctx.seed,j+876)>>>0,what:openings?'shutter':'door'})
 }
 return items
}
function layout(ctx,w){
 const {width,eave,high,F,entry,hidden,blocked,local}=w
 const {primary,service,contemporary,urban,b,storey,floor,levels,form}=ctx
 let out=[]
 if(width<1.149||high<1.422||!local)return out
 if(blocked){
  if(width<4)return out
  let open=false
  for(let t of [-1,1]){
   const [u,,v]=F.P(width*t*.371,0,.49)
   if(!ctx.d.blocking(u,v))open=true
  }
  if(!open)return out
 }
 const store=shopBays(ctx,w)
 if(store)return store
 const spec=urban&&urbanBays(ctx,w)
 if(spec){
  for(let [x,y,W,h,what='light'] of spec){
   if(!fit(w,x,y,W,h))continue
   const rank=y>3?1:0,seed=hash(ctx.b.index,215+out.length)>>>0
   out.push({x,y,w:W,h,slot:ctx.bay,rank,what,seed,terrace:0,free:eave-y-h})
  }
  return out.sort((a,b)=>a.x-b.x)
 }
 if(entry&&(form===-1||form===-2))return garage(ctx,w)
 if(form===-2||form===-1&&width<4.2)return out
 const side=w.u*primary.u+w.v*primary.v,street=w.street
 const next=entry||street&&side>.884
 let first=floor,pitch=storey
 if(!entry&&eave<floor+2.331)first=clamp(grade(ctx,F,0,.2)+.18,.094,.556)
 if(service&&eave>3.957)pitch=Math.min(pitch,eave-.126)
 const inset=urban?.318:.414
 const mid=hash(ctx.seed,74)
 const arm=ctx.sides||ctx.prefer||ctx.shift
 const veryNarrow=width<3.968
 for(let rank=0;rank<(ctx.hut?levels:service?1:levels+1);rank++){
  const y=first+rank*pitch
  if(y>high-1.304)break
  let head=Math.min(y+(urban?2.492:2.268),y+pitch-.187)
  if(head>high-.231)head=high-.231
  let gable=rank>=levels||y>eave-.601
  if(gable)head=Math.min(head,y+1.949)
  const lower=y+Math.min(.797,(head-y)*.51)
  for(let [a,c] of spans(local,lower-.049,head+.049)){
   const wide=c-a
   if(wide<1.122)continue
   let count=Math.max(1,Math.round((wide-.142)/(ctx.bay+(service?.664:0))))
   if(entry&&!rank&&wide>4.211)count=Math.max(service?1:2,count)
   if(wide>4.211&&wide<6.04&&!service)count=2
   const slot=wide/count
   const k=arm>0?count-1:0
   let doorIndex=entry&&!rank&&!out.some(o=>o.what==='door')?k:-1
   let garageIndex=-1
   if(entry&&!rank&&!service&&count>=3&&slot>2.98&&ctx.depth>4.048&&
    (contemporary&&width>8.34&&mid%5!==0||form===0&&high>7.72&&mid%4===0))garageIndex=arm<0?count-1:0
   if(b.index===5886&&entry&&!rank&&wide>4)garageIndex=-1
   for(let j=0;j<count;j++){
    const seed=hash(ctx.seed*19+(arm>0?j:count-j-1),rank+303)>>>0
    const light=rng(seed),point=a+(j+.5)*slot
    let x=point,W=Math.min(slot-inset*2,urban?1.279:service?1.031:contemporary?1.898:1.55)
    let L=y+(urban?.781:contemporary?.724:.818),H=head
    let terrace=0,what='light'
    if(gable){W=Math.min(W,1.08);L=y+.681}
    if(j===garageIndex){
     what='shutter'
     L=clamp(grade(ctx,F,x,.29)+.056,.073,.572)
     W=Math.min(slot-.291,2.756);H=Math.min(head,L+2.347)
    }else if(j===doorIndex){
     what='door'
     W=Math.min(slot-.399,service?.97:urban?1.292:contemporary&&slot>2.79?1.421:1.111)
     L=y
     H=Math.min(head,L+Math.max(2.086,urban?2.426:2.164))
    }else if(rank===0&&entry&&!service&&count>1&&j!==doorIndex){
     W=Math.min(slot-.611,contemporary?2.314:urban?1.39:1.933)
    }else if(service){L=H-Math.min(ctx.hut?1.174:.882,H-y-.647)}
    else if(!gable&&rank>0&&!hidden&&(next||side<-.795)&&!service){
     let sideBay=arm>0?0:count-1
     if(urban)sideBay=(count/2)|0
     let put=urban?mid%4===0:contemporary?mid%4!==2:mid%3!==0
     if(j===sideBay&&put&&slot>2.205&&(!entry||ctx.depth>1.591)){
      terrace=urban||!contemporary||light()>.492?2:1
      W=Math.min(slot-.689,urban?1.245:2.04)
      L=y+.056
     }
    }else if(!entry&&!rank&&!hidden&&side<-.723&&contemporary&&wide>5.9&&j===0){
     W=Math.min(2.761,slot-.488);L=y+.104
    }else if(!street&&light()<.236){
     W=Math.min(W,.881);L=H-.952
    }
    if(what==='light'&&!terrace&&W>1.29&&!urban&&light()<.26)W=Math.max(.798,W*.743)
    let h=H-L
    if(h<.448||W<.379||what==='door'&&(W<.737||h<1.713)||what==='shutter'&&h<1.726)continue
    if(!fit(w,x,L,W,h))continue
    if(blocked||hidden){
     const [u,,v]=F.P(x,0,.813)
     if(ctx.d.blocking(u,v))continue
    }
    out.push({x,y:L,w:W,h,slot,rank,what,seed,terrace,free:Math.max(0,Math.min(eave,high)-H)})
    if(!rank&&!service&&L>1.824&&what==='light'&&!terrace&&grade(ctx,F,x,.237)<.471&&ctx.floor>.99){
     const ww=Math.min(W*.748,1.104),b=.359
     if(fit(w,x,b,ww,.423))out.push({x,y:b,w:ww,h:.423,slot,rank:-1,what:'light',seed:seed+67})
    }
   }
  }
 }
 for(let q of out)if(q.what==='door'){
  let above=out.find(a=>a.rank===1&&Math.abs(a.x-q.x)<a.w*.5+q.w*.5+.331)
  if(above){
   q.free=Math.min(q.free,above.y-(q.y+q.h)-(above.terrace?.259:.097))
   if(above.terrace===2)q.free=0
  }
 }
 return out.sort((a,b)=>a.x-b.x)
}
function trim(ctx,w,items){
 let {g,baseColor,tone,urban,service,contemporary,metal,frameColor}=ctx
 const {width,F,local,entry,street,eave,hidden}=w
 let {box,panel,tube}=F
 let line=service?.234:Math.min(.937,Math.max(.397,ctx.floor-.122))
 let span=spans(local,.027,line)
 let tile=urban||ctx.form===1?-34:53,color=tile===-34?0xb7ac9a:baseColor
 for(let [a,c] of span){
  panel((a+c)*.5,-1.24,-.071,c-a,1.293,0x92867a)
  if(!ctx.detail)continue
  let x=a
  for(let q of [...items,{x:c,w:0,y:-1}]){
   if(q.y>=line+.047)continue
   if(q.x+q.w*.5<=a||q.x-q.w*.5>c)continue
   let end=Math.max(a,q.x-q.w*.5)
   if(end-x>.032){
    panel((end+x)*.5,-1.238,.023,end-x,line+1.238,color,tile,(end-x)/2.554,.772)
    if(!hidden&&!service)box((end+x)*.5,line,.038,end-x,.041,.093,ctx.sill)
   }
   if(q.w&&q.y>.072){
    panel(q.x,-1.238,.023,q.w,q.y+1.173,color,tile,q.w/2.554,.772*(1.173+q.y)/(1.238+line))
    let top=q.y+q.h+.017
    if(top<line){
     panel(q.x,top,.023,q.w,line-top,color,tile,q.w/2.554,.772*(line-top)/(1.238+line))
     if(!hidden&&!service)box(q.x,line,.038,q.w,.041,.093,ctx.sill)
    }
   }
   x=Math.min(c,q.x+q.w*.5)
  }
 }
 if(!ctx.detail||hidden||!items.length||service)return
 if(w.street&&width>3.643){
  const front=entry||!w.hidden
  const own=entry&&urban&&[4,5,6].includes(ctx.profile)
  if(urban&&!own||!contemporary&&ctx.form===1){
   for(let [a,c] of spans(local,eave-.256,eave-.061)){
    if(c-a<.256)continue
    if(items.some(q=>q.y+q.h>eave-.33&&q.y<eave+.041))continue
    box((a+c)*.5,eave-.206,.086,c-a+.079,.109,.232,frameColor)
    box((a+c)*.5,eave-.279,.047,c-a+.042,.076,.134,tone)
   }
   if(urban&&ctx.levels>1){
    const y=ctx.floor+ctx.storey-.191
    if(!items.some(q=>q.y<y+.136&&q.y+q.h>y-.159))box(0,y,.051,width+.097,.119,.162,frameColor)
   }
  }
  if(contemporary||ctx.form===1){
   for(let q of items)if(q.what==='door'&&q.slot>q.w+.802){
    const trim=Math.min(.412,(q.slot-q.w)*.34)
    for(let k of [-1,1]){
     const x=q.x+k*(q.w+trim)*.5
     panel(x,q.y,.019,trim,q.h+.201,contemporary?0xb88e6d:tone,contemporary?-33:-37,trim/1.82,q.h/2.144)
    }
    panel(q.x,q.y+q.h,.019,q.w,.198,contemporary?0xb88e6d:tone,contemporary?-33:-37,q.w/1.82,.094)
   }
  }
  if(entry&&ctx.no&&!ctx.tagged&&!own&&!ctx.shop){
   const edge=items.filter(q=>q.y<2.2&&q.y+q.h>1.36)
   for(let x of [-width*.5+.536,width*.5-.523]){
    if(edge.some(q=>Math.abs(q.x-x)<q.w*.5+.34))continue
    plaque(ctx,F,x,1.731,.057,true)
    break
   }
  }
 }
}
export function elevation(ctx,w){
 let {g,detail,plaster,form,b}=ctx
 const items=layout(ctx,w)
 w.openings=items
 const holes=[]
 let mask=-37,tone=plaster
 const rich=w.entry||w.street
 if(form===-4&&ctx.seed%7<2||form===-3&&ctx.seed%4===1){mask=-33;tone=ctx.seed%2?0xa28770:0xc2b098}
 if(ctx.profile===7&&w.street){mask=-31;tone=0xe6d7cd}
 if(form===-2){mask=53;tone=0xb6b6aa}
 if(b.index===5957||b.index===5886&&w.entry){mask=-30;tone=0xebddd6}
 if(w.local&&w.width<3.832&&ctx.contemporary&&form>=0&&!w.blocked){
  mask=ctx.shift>0?-33:-37;tone=ctx.shift>0?0xae8761:ctx.tone
 }
 for(let q of items){
  if(!detail){
   if(q.what==='light')glass(g,w.F,q.x,q.y,.106,q.w,q.h,0x344452,q.seed,-22)
   else w.F.panel(q.x,q.y,.113,q.w,q.h,ctx.metal)
   continue
  }
  const R=rng(q.seed)
  if(q.what==='door')holes.push(door(ctx,w,q,R))
  else if(q.what==='view'||q.what==='leaf')holes.push(shopPane(ctx,w,q))
  else if(q.what==='shutter')holes.push(garageOpening(ctx,w,q,R))
  else holes.push(windowOpening(ctx,w,q,R))
 }
 const repeat=mask===53?3.5:mask===-33?2.442:3.244
 const ux=w.local?Math.floor((w.x*w.u+w.z*w.v)/repeat):0
 const weather={v(p,u,v,c,k){g.v(p,u-ux+257+(ctx.contemporary?0:128),v,c,k)}}
 face(weather,[...w.rings,...holes],mask,tone,repeat)
 if(w.local){trim(ctx,w,items);streetRelief(ctx,w,items);display(ctx,w)}
}
