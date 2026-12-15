import { World } from './world.js'
import { clearSite } from './live/sites.js'
import { identify } from './tenants.js'
import { doorstepPot } from './stoop.js'
import { wallWeather, wornPlaster } from './wallWeather.js'
import { billWall } from './handbills.js'
import { couplets } from './fortune.js'
import { storefront } from "./frontage.js"
import { walls, windowBay, gate, balcony, roof, air } from "./facade.js"
import { tint, M, scales, PI, floor, min, steel, rng, abs } from "./math.js"
import { wallCable } from './poleNetwork.js'
import { pot, creeper } from "./plants.js"
import { awning, lamp, utility } from "./props.js"
import { canteen, advertisement } from "./room.js"

// Only dress side walls that actually face a lane. Some neighbours sit a
// complete flight below this floor. In those cases the masonry plinth is
// exposed beside the street and the house proper begins above eye level.
function streetLevel(f) {
  const [x,y,z]=f.at(0,0,-.42),w=f.w
  const p=w.patches.find(a=>x>=a.x1&&x<=a.x2&&z>=a.z1&&z<=a.z2)
  if(!p||p.steps||w.interiors?.some(i=>x>i.x1&&x<i.x2&&z>i.z1&&z<i.z2))return
  return y-p.y
}

function home(f,width,depth,levels,kind,opt={}){
  if(clearSite(f,width,depth)){
    // The unseeded rows share a random stream. Consume exactly this house's
    // draws in isolation, so deleting it cannot repaint the rest of the lane.
    const w=f.w,shade=new World()
    shade.random=w.random
    shade.patches=w.patches.slice()
    shade.interiors=[]
    shade.timeProps=[]
    drawHome(shade.root.child(f.x,f.y,f.z,f.a),width,depth,levels,kind,opt)
    return false
  }
  drawHome(f,width,depth,levels,kind,opt)
  return true
}

function drawHome(f,width,depth,levels,kind,opt){
  const w=f.w,r=w.random,wall=walls[kind],shop=opt.shop??-1,commercial=shop>=0
  const open=!!opt.open
  const corner=f.at(-width/2,0,0),far=f.at(width/2,0,depth)
  ;(w.mapBlocks??=[]).push({x1:Math.min(corner[0],far[0]),z1:Math.min(corner[2],far[2]),
    x2:Math.max(corner[0],far[0]),z2:Math.max(corner[2],far[2]),trade:shop,room:opt.room,levels,door:[f.x,f.y,f.z,f.a]})
  const frame=kind===3||kind===11
  const levelH=frame?2.68:r(2.71,2.99)
  const h=levelH*(levels-1)+3.22
  const lower=opt.drop||0
  const material=wall[0],base=tint(wall[1],r(.92,1.06)),trim=frame?M.wood:M.concrete
  // Split wall faces at floor lines so sky exposure falls off under overhangs.
  const exterior=(plane,wd,isFront,side)=>{
    const k=scales[material]
    const uv=r(0,1),offset=r(0,1)
    const seed=Math.imul(Math.round(plane.x*100),321773)^Math.imul(Math.round(plane.z*100),473411)^
      Math.imul(Math.round(plane.a*100),107711)
    const drop=isFront?0:streetLevel(plane)
    const visible=isFront||drop!==undefined
    for(let i=0;i<levels;i++){
      let y0=i===0?-.04:3.22+(i-1)*levelH,y1=i===0?3.22:y0+levelH
      let n=Math.ceil(wd/1.95)
      if(isFront&&i===0&&open)continue
      if(i===0&&visible)wornPlaster(plane,wd,seed,material,base,uv,offset,!isFront)
      else for(let a=0;a<n;a++){
        const b=a*wd/n
        let lower=i===0?.52:.82,upper=i+1===levels?.7:.94
        plane.panel(b+wd/(2*n)-wd/2,(y0+y1)/2,0,wd/n,y1-y0,material,base,[lower,lower,upper,upper],[uv+b/k,offset+y0/k,wd/(n*k),(y1-y0)/k])
      }
      if(i>0&&(frame||r()<.42))plane.box(0,y0+.024,-.044,wd,.175,.161,trim,frame?0x463126:0x887f70,.86,1)
      if(!isFront&&side&&opt.gable&&i>=1&&r()<.62)windowBay(plane,0,y0+1.36,0,wd*.41,1.19,frame?'wood':'steel',false)
    }
    plane.panel(0,-lower*.5-.07,0,wd,lower+.18,M.block,0x766f60,.71)
    if(!open||!isFront)plane.box(0,.151,-.033,wd,.281,.078,M.block,0x736c5d,.72,5)
    if(!visible)return
    const style={material,base,levelH,levels,u:uv+wd*.5/k,v:offset,upper:drop>1.39&&lower<.12,
      front:isFront,open:isFront&&open,shop:isFront&&commercial}
    wallWeather(plane,wd,h,seed,style)
    if(!isFront&&wd>2.78){
      const random=rng(seed^0x38f10a2)
      if(drop>1.39&&lower<.12){
        const stone=plane.child(0,-drop,-.009)
        wallWeather(stone,wd,drop,seed^0x8d1a,{material:M.block,base:0x756e5d})
        if(random()<.64) billWall(stone.child(.11*wd,0,-.019),min(1.53,wd*.48),min(drop-.045,2.23),seed)
      }else if(drop<.65&&(random()<.59||abs(plane.x)<7)){
        billWall(plane.child(wd*.086,.294,-.019),min(1.71,wd*.51),2.13,seed)
      }
    }
  }
  exterior(f,width,true,false)
  for(let t of [-1,1]){
    const side=f.child(t*width*.5,0,depth*.5,t<0?PI/2:-PI/2)
    exterior(side,depth,false,true)
    if(frame)f.box(t*(width*.5-.065),h*.5,-.048,.137,h,.165,M.wood,0x4c3525,.9,7)
  }
  f.panel(0,h*.5-lower*.5,depth,width,h+lower,material,base)
  if(!opt.blank){
    if(open)w.seeded(901+opt.number,()=>canteen(f,width,depth,shop!==0&&shop!==3&&shop!==9,opt.room))
    if(commercial){
      const tenant=identify(f,shop,opt.room)
      if(!open&&!storefront(f,width,shop,opt)) gate(f,0,.045,width*.805,2.3,shop!==13)
      if(tenant)advertisement(f,width,2.86,shop,false,tenant)
      const choice=opt.canopy??(r()<.7?floor(r(0,6)):-1)
      if(choice>=0){
        awning(f,width-.08,r(.93,1.47),choice,2.58)
        lamp(f,r(-.47,.47),2.425,-.536,.113,shop%3!==2?1:0)
      }
      if((opt.hanging||r()<.14)&&tenant)advertisement(f,width,3.26,shop,true,tenant)
    }else if(!open){
      const sign=r()<.5?1:-1,w1=min(1.55,width*.39)
      // Between narrower lane walls (opt.span) the door moves in to keep its
      // frame and hood in view. The window keeps its place and clears it.
      const shift=opt.span?min(0,opt.span/2-w1/2-.3-width*.215):0,offset=(width*.215+shift)*sign
      gate(f,offset,.065,w1,r(1.94,2.23))
      windowBay(f,-width*.215*sign,1.48,0,min(2.04,width*.39,shift?2*(width*.43+shift-w1/2-.17):9),1.31,frame?'wood':'steel',!frame&&r()<.53)
      if(r()<.58){
        f.box(offset,2.44,-.35,w1+.56,.109,.89,frame?M.plank:M.concrete,frame?0x64503a:0x969181)
        if(r()<.32)lamp(f,offset+.04,2.38,-.54,.115)
      }
      if(r()<.38)utility(f,-.11*sign,.79,-.051,.275)
      if(opt.number)f.sign(offset,2.267,-.235,.34,.18,String(opt.number),0x225479,0xe0dcc6,'number')
      if(r()<.53){
        couplets(f,offset,w1/2+.066,1.37,-.174,.115,1.48)
      }
    }
    for(let i=1;i<levels;i++){
      const baseY=3.22+(i-1)*levelH
      const style=frame||r()<.46?'wood':'steel',guard=!frame&&r()<.42
      const n=width<3.75?1:width>6.71?3:2
      const spaced=width/n
      const balconyHere=width>3.53&&!guard&&r()<.32
      for(let j=0;j<n;j++){
        let x=spaced*(j+.5)-width/2,l=spaced*(frame?.87:r(.61,.79))
        let tall=balconyHere&&j===0
        windowBay(f,x,baseY+(tall?1.16:1.49),0,l,tall?2.09:r(1.26,1.59),style,guard)
      }
      if(balconyHere)balcony(f,0,baseY+.035,width-.27)
      else if(!frame&&r()<.54)air(f,(width/2-.622)*(r()<.5?-1:1),baseY+.47)
      if(!frame&&r()<.33)awning(f,width-.11,.58,w.pick([2,3,4]),baseY+2.38)
    }
    if(!frame||r()<.52){
      const x=width*.5-.147
      f.barrier(x,-.28,.126,.126)
      f.bar([x,.025,-.28],[x,h-.15,-.28],.052,M.metal,w.pick([0xaaa48f,0x62665e,0x877358]),6)
      w.detail(1,()=>{
        for(let y=.53;y<h;y+=1.56)f.bar([x,y,-.28],[x,y+.047,-.28],.063,M.metal,0x665540,6)
        f.bar([x,.034,-.28],[x,.013,-.46],.05,M.metal,0x777164,6)
      })
    }
    if(r()<.84){
      const n=floor(r(1,4)),y=r(2.83,3.42)+(commercial?.87:0)
      w.detail(1,()=>{
        for(let i=0;i<n;i++)wallCable(f,width,y+r(0,.18),y+r(-.31,.22),r(.04,.35),r(.008,.019),i,n,opt)
      })
    }
    if(r()<.61&&width>3){
      let side=w.pick([-1,1])
      w.detail(1,()=>{
        const x=side*(width*.5-.32),size=r(.145,.24)
        const level=doorstepPot(f,x,size)
        pot(f,x,level,-.416,size,true)
      })
    }
  }
  const flat=!frame&&(opt.concreteRoof??(kind===4||levels>=4||r()<.34))
  roof(f,width,depth,h,flat)
  if(flat){
    if(r()<.49)w.detail(1,()=>creeper(f,r(-.78,.72),h+.39,-.413,1.98))
    if(r()<.37){
      f.bar([.4,h+.06,1.04],[.4,h+1.5,1.04],.56,M.metal,0x898979,12,.56,1)
      for(const v of [h+.52,h+.61,h+1.24,h+1.44])f.bar([.4,v,1.04],[.4,v+.046,1.04],.571,M.metal,0x615d50,12)
    }
  }
  if(r()<.39){
    const ht=h+2.83
    f.bar([-.38,h,.6],[-.38,ht,.6],.022,M.metal,steel,4)
    f.bar([-1.26,ht,.6],[.45,ht,.6],.015,M.metal,steel,4)
    for(let i=0;i<5;i++)f.bar([i*.28-.93,ht,.22],[i*.28-.93,ht,.982],.01,M.metal,steel,3)
  }
}

export { home }
