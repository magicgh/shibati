import { M, rng } from '../math.js'
import { biro } from '../provisionHand.js'
import { card, ink } from './print.js'

// March 2009 Chongqing retail survey: local soy sauce and vinegar per
// 500 ml, iodised salt and sugar per 500 g. Remaining prices are estimates
// for these pack sizes, including a few older stickers on the shelf lips.
const featured=[
  ['fava','怪味胡豆','3元'],
  ['weiyi','豆奶','2.5元'],
  ['tianyou','天友牛奶','2元'],
  ['cow','酸奶','2.50'],
  ['soda','汽水','1元'],
  ['pickles','涪陵榨菜','1元'],
  ['salt','井盐','1.4元'],
  ['huanghuayuan','黄花园','4.3元'],
  ['huashengyuan','面包','1.5元'],
  ['pastry','桃片','5元'],
  ['rice','米花糖','4元'],
  ['vinegar','保宁醋','3.9元']
]
const loose=['3角','5角','1元','1.5元','2元','2.5元','3元','3.5元','4元','5元',
  '6元','8元','10元','12元','15元','18元','22元']

// All slips, including the seasonally displayed ones, share a single sheet.
// Leave a paper-coloured inset so the folds don't sample the neighbouring row.
const W=504,H=400,gutter=3
const slips=new Map()
function slip(id,name,value,x,y,w,h,seed){
  slips.set(id,{name,value,x,y,w,h,seed,
    u:(x+gutter)/(W-1),v:(H-y-h+gutter)/(H-1),
    du:(w-2*gutter-1)/(W-1),dv:(h-2*gutter-1)/(H-1)})
}
featured.forEach(([key,name,value],i)=>slip(key,name,value,(i%3)*168,Math.floor(i/3)*64,168,64,273+i*541))
loose.forEach((value,i)=>slip(i,'',value,(i%6)*84,256+Math.floor(i/6)*48,84,48,131+i*331))
slip('whiteSugar','白糖','4元',420,352,84,48,818)

function drawSlip(ctx,cell){
  const {x,y,w,h,name,value,seed}=cell
  const random=rng(seed)
  ctx.save()
  ctx.translate(x,y)
  ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
  ctx.fillStyle=['#e9dda8','#e1d5b8','#e8e1c4','#ded5b3','#e3c582','#dedfc8'][seed%6]
  ctx.fillRect(0,0,w,h)
  // Paper cut from a duplicate order book, a ruled notebook or an old
  // printed price roll. Do not put the same coloured frame on everything.
  const line=(x0,y0,x1,y1,t,c)=>{
    ctx.strokeStyle=c;ctx.lineWidth=t;ctx.beginPath()
    ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke()
  }
  const type=seed%5
  if(type===1||type===2){
    const c=type===1?'#45687453':'#9a493348'
    const step=h*random(.263,.387)
    for(let i=random(3,11);i<h;i+=step)line(0,i,w,i-1,.7,c)
    if(type===1)line(w*.115,0,w*.106,h,.9,'#ab583c5a')
  }else if(type===0){
    ctx.strokeStyle='#a7422c94';ctx.lineWidth=1.25
    ctx.strokeRect(7,7,w-14,h-14)
    ctx.lineWidth=.56;ctx.strokeRect(9,9,w-18,h-18)
  }else if(type===3){
    line(0,h-8,w,h-6,1.55,'#a1302470')
    line(0,7,w,8,.95,'#a1302455')
  }
  const blue='#112d53',red='#8b2016',black='#282521'
  const code=seed%7,priceInk=code===2?blue:code===4?black:red
  const words=(str,X,Y,A,B,colour,n,angle)=>{
    ctx.save()
    ctx.translate(X,Y)
    ctx.rotate(angle)
    biro(ctx,str,0,0,A,B,colour,n)
    ctx.restore()
  }
  // Brush the numbers on with more room than the product name. An
  // occasional underline belongs to the handwriting, not the forms.
  const itemInk=type===2?black:blue
  if(!name){
    const a=Math.min(56,45+(value.length-2)*8)
    words(value,(w-a)*.5,9,a,29,priceInk,seed,random(-.065,.017))
  }else if(w<100){
    words(name,8,14,32,17,blue,seed,-.052)
    words(value,43,9,33,29,red,seed+3,.018)
  }else{
    const wide=value.length>2
    const split=name==='涪陵榨菜'?85:wide?83:96
    if(name==='涪陵榨菜'){
      words(name.slice(0,2),15,9,45,20,itemInk,seed,-.025)
      words(name.slice(2),26,30,48,24,itemInk,seed+67,-.058)
    }else{
      const a=name.length===2?54:split-22
      words(name,12+(split-a-16)*.5,18,a,name.length===4?26:31,
        itemInk,seed,random(-.082,.007))
    }
    const x0=split+random(-.7,1.8)
    words(value,x0,14,154-x0,38,priceInk,seed+38,random(-.061,.011))
    if(code===1||code===5){
      line(x0+3,54,151,51,1.56,priceInk)
      line(x0+12,55,133,53,.85,priceInk)
    }
    if(type===1||type===3)line(split-4,11,split-6,h-11,.85,'#9f402b69')
  }
  if(name==='黄花园'||name==='陈醋'){
    // Seepage at the bottoms of the two much handled sauce labels.
    const spot=name==='黄花园'?13:144
    const bleed=ctx.createRadialGradient(spot,64,1,spot,64,22)
    bleed.addColorStop(0,'#71301765');bleed.addColorStop(.78,'#82432032')
    bleed.addColorStop(.86,'#6020184c');bleed.addColorStop(1,'#66311400')
    ctx.fillStyle=bleed;ctx.fillRect(spot-22,42,44,22)
    for(let i=0;i<13;i++){
      ctx.beginPath();ctx.fillStyle='#511f1250'
      ctx.arc(spot+random(-16,21),random(38,62),random(.32,1.34),0,Math.PI*2)
      ctx.fill()
    }
  }
  // Creases, fibres and handling at the edges, drawn after the ink.
  const fold=random(.12,.83),v=ctx.createLinearGradient(0,0,w,4)
  for(const [d,c] of [[0,'#6545265a'],[.055,'#ae825722'],[fold-.026,'#ffefc400'],
    [fold,'#56321f28'],[fold+.013,'#ffffee48'],[fold+.063,'#ffefc400'],[1,'#6b4e3934']]){
    v.addColorStop(d,c)
  }
  ctx.fillStyle=v;ctx.fillRect(0,0,w,h)
  for(let i=0;i<(name?143:52);i++){
    const u=random(0,w),t=random(0,h)
    ctx.fillStyle=i%3?'#7c593026':'#ffffdf75'
    ctx.fillRect(u,t,random(.3,2.3),random(.18,.97))
  }
  for(let i=0;i<16;i++){
    const u=i%2?random(w-7,w):random(0,8)
    const t=random(3,h-3)
    ctx.fillStyle='#74321125'
    ctx.fillRect(u,t,random(.7,2.3),random(.5,3.3))
  }
  ctx.restore()
}

const sheet=card('prices/roll','副食品手写价签',W,H,ctx=>{
  for(const entry of slips.values())drawSlip(ctx,entry)
})

// Pressed against the ledge along its middle. Both edges curl separately,
// and a short face under the bottom edge gives thin paper a visible depth.
export function price(f,x,y,z,key,width=.114){
  const s=slips.get(key)
  if(!s)return
  f.w.detail(2,()=>mount(f.child(x,y,z),s,width,
    s.seed^Math.round(x*7917+y*5107+z*3389),
    ['tianyou','cow','soda','weiyi'].includes(key)||y<.01||z<-.32))
}

function mount(q,s,width,seed,metal){
  const r=rng(seed)
  const large=s.w===168
  const wide=large||s.name
  if(!wide)width*=r(.72,.956)
  const h=width*(large?r(.307,.378):r(.387,.454))
  const tilt=r(-.041,.042),dip=r(-.0018,.0017),curl=r(.0008,.0059)
  const left=r()<.43
  const bend=r(.118,.217),crease=r(.227,.294)
  const edge=left?bend:1-bend
  const fray=r(.00036,.00174)
  function point(u,v){
    const loose=Math.max(0,1-v/crease)
    const fold=Math.max(0,1-(left?u:1-u)/bend)
    const tip=fold*loose
    const right=u-.5
    return [right*width+dip*(v-.5)+tip*fray*(left?1:-1),
      (v-.5)*h+width*tilt*right+tip*curl*.63+Math.abs(right)*fray*.79,
      -loose*(.00039+curl*fold)]
  }
  const part=(a,b,c,d,light)=>{
    const [m,col,uv]=ink(q,sheet,s.u+s.du*a,s.v+s.dv*b,s.du*(c-a),s.dv*(d-b))
    q.face(point(a,b),point(c,b),point(c,d),point(a,d),m,col,light,uv)
  }
  part(0,crease,edge,1,[.929,.966,.992,.98])
  part(edge,crease,1,1,[.966,.952,.976,.992])
  part(0,0,edge,crease,[left?.759:.904,.917,.966,.929])
  part(edge,0,1,crease,[.917,left?.924:.75,.952,.966])
  for(const [u,v] of [[0,edge],[edge,1]]){
    const a=point(u,0),b=point(v,0)
    const back=t=>[t[0],t[1]-.00037,t[2]+.00034]
    q.face(back(a),back(b),b,a,M.cloth,0x907d58,.809)
  }

  // Ageing cellulose tape takes on some of the colour beneath it. The
  // short bridge rises over the cut edge and the torn end lands on the wood.
  function tape(end,offset){
    const base=point(end,offset)
    const dir=end?1:-1,angle=r(-.236,.18)
    const half=r(.00234,.00495)
    const pos=(dx,dy,dz)=>[base[0]+dx*dir,base[1]+dy+angle*dx,dz]
    function strip(a,b,za,zb,c,torn=0){
      const l=pos(a,-half,za),m=pos(b-torn,-half,zb)
      const n=pos(b,half,zb),p=pos(a,half,za)
      if(dir>0)q.face(l,m,n,p,M.cloth,c,[.837,.949,.962,.875])
      else q.face(m,l,p,n,M.cloth,c,[.949,.837,.875,.962])
    }
    const length=r(.0044,.0097),start=-width*r(.03,.053)
    strip(start,0,-.00033,-.00043,0xd8c595)
    strip(0,.00061,-.00043,.000264,0xb09a63)
    strip(.00061,length,.000264,.00032,0x988356,r(-.0017,.0014))
    if(large){
      const p=pos(dir>0?start:0,half,-.00047),t=pos(dir>0?0:start,half,-.00053)
      q.face([p[0],p[1]-.00038,p[2]],[t[0],t[1]-.00038,t[2]],
        t,p,M.glass,0xb3a377,.92)
    }
  }
  function staple(end,offset){
    const [cx,cy]=point(end,offset)
    const xx=cx+(end?-1:1)*.0033
    const dy=r(-.001,.0012)
    q.face([xx-.00057,cy-.0028,-.00031],[xx+.00048,cy-.00268,-.00031],
      [xx+.00048+dy,cy+.0028,-.00046],[xx-.00057+dy,cy+.0028,-.00046],
      M.metal,0x5b4b35)
    q.face([xx-.00038,cy-.00267,-.00047],[xx+.00013,cy-.00267,-.00047],
      [xx+.00013+dy,cy+.00261,-.00063],[xx-.00038+dy,cy+.00261,-.00063],
      M.metal,0xdbd2af)
  }
  // The fridge is metal; slips on it and on the drinks crates use tape.
  for(let side=0;side<2;side++){
    if(!metal&&r()<(wide?.36:.43))staple(side,r(.441,.567))
    else if(wide||side===0||r()>.33)tape(side,r(.42,.611))
  }
}

export function brandPrice(f,x,y,z,key,width=.128){
  price(f,x,y,z,key,width)
}
