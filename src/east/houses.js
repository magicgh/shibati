import { clearSite } from '../live/sites.js'
import { shell, stoopStones, doorLanding } from './fabric.js'
import { stoop, shade, slip, backWindows } from './doorways.js'
import { courtWalls, courtRoof } from './courtWindows.js'
import { doorNotice } from './boards.js'
import { rail } from '../laundry/hardware.js'
import { blessing } from '../fortune.js'
import { windowCircuit } from '../circuits.js'
import { register } from '../lots.js'
import { utility, air, lamp } from '../props.js'
import { wearCard } from '../wallMasks.js'
import { clutter, awnings } from './clutter.js'
import { facade, panes as patchPanes } from './facade.js'
import { M, PI, min, max, tint, mix, rng } from '../math.js'
import { polygon } from '../terrain.js'

const walls=[
  [M.brick,0x87533f],[M.peel,0x99947e],[M.brick,0x796f63],[M.plank,0x634a37],
  [M.concrete,0x827965],[M.peel,0xb6ae95],[M.brick,0x766054],[M.plank,0x55463a],
  [M.render,0xb3a48b],[M.brick,0x8d644b],[M.peel,0x8d8574]
]
const frames=[0x303e3c,0x443527,0x694030,0x5c4935,0x495844,0x2f3f43,0x654639]
const panes=[0x373934,0x475953,0x3e463f,0x485150,0x273432,0x202724]
const select=(r,list)=>list[Math.floor(r(0,list.length))]

function curtain(f,w,h,r){
  const shade=select(r,[0x9e9681,0xa18975,0x757972,0xaca797,0xb5ada6,0x80544a])
  const side=r()<.5?1:-1
  const a=(w*.5-.041)*side
  const edge=a-side*w*r(.27,.63)
  const shift=side*w*r(-.078,.18)
  const t=.5*h-.038
  for(let j=0;j<4;j++){
    const x=mix(a,edge,j/4),b=mix(a,edge,(j+1)/4)
    const u=x+shift*j/4,v=b+shift*(j+1)/4
    f.face([u,-t+.03,-.04],[v,-t+.017,-.04],[b,t,-.04],[x,t,-.04],
      M.cloth,shade,j%2?[.78,.68,.63,.54]:[.66,.73,.62,.59])
  }
}

// The flat has one circuit. A street window can be barred, a wooden
// casement can stand open, or a cloth curtain can cover part of the glass.
function window(g,f,w,h,tone,r,ground,open){
  const x=w*.5,y=h*.5
  const timber=r()<.72
  const m=timber?M.wood:M.metal
  const count=w>1.47?3:2
  const lit=r()<.42
  f.box(0,0,-.015,w+.117,h+.13,.096,m,tone,.91,1)
  f.panel(0,0,-.066,w,h,lit?M.night:M.glass,lit?select(r,[0x9f855d,0xb89061,0xb39a73]):select(r,panes),[.63,.73,.88,.76])
  const bars=ground&&r()<.64
  const left=open&&r()<.33
  if(left){
    const u=w/count
    f.panel(-x+u/2,0,-.071,u,h,M.plain,0x161914)
    const k=f.child(-x,.004,-.105,r(.54,1.11))
    k.box(u/2,0,0,u,h,.034,m,tone,1,1)
    k.panel(u/2,0,-.021,u-.076,h-.091,M.glass,0x47514d,.75)
    k.w.detail(1,()=>{
      k.box(u/2,.15,-.027,u-.062,.031,.029,m,tone)
      k.panel(u/2,0,.02,u-.06,h-.089,M.glass,0x667169,.7)
    })
  }else if(r()<.39)f.w.detail(1,()=>curtain(f.child(0,0,-.031),w,h,r))
  for(let i=1;i<count;i++)f.box(-x+i*w/count,0,-.079,.04,h,.044,m,tint(tone,1.058),1,7)
  const transom=timber?y*.45:y*.27
  f.box(0,transom,-.079,w,.039,.038,m,tone,.93,7)
  g.box(0,-y-.103,-.013,w+.231,.092,.324,M.concrete,0x807662,.86,1)
  f.w.detail(1,()=>{
    if(bars){
      const n=Math.max(6,Math.ceil(w/.147))
      g.box(0,y+.018,-.073,w+.111,.032,.209,M.metal,0x584438,.84,6)
      g.box(0,-y-.015,-.073,w+.111,.032,.209,M.metal,0x56473a,.88,6)
      for(let j=0;j<n;j++){
        const a=w*((j+.5)/n-.5)
        g.panel(a,0,-.164,.019,h+.051,M.metal,j%2===1?0x3b3832:0x503e30,.89)
      }
      g.panel(0,-.02,-.168,w+.068,.027,M.metal,0x39372b)
    }
    const runs=r(.29,.67)
    for(const u of [-x*.91,x*.91]){
      wearCard(g,u,-y-.089-runs*.5,-.0038,r(.124,.26),runs,M.wallLeak,0x756958,.72)
    }
    if(timber){
      f.panel(0,-y*.33,-.103,w,.027,M.wood,tone,.94)
      f.panel(-x+.022,0,-.088,.018,h,M.wood,tint(tone,1.24))
    }
    patchPanes(f,g,w,h,count,ground,left)
  })
}

function woodenGate(f,w,h,r,faded){
  const frame=select(r,frames)
  const panel=select(r,[0x6e4433,0x674431,0x475857,0x86503b,0x55402f,0x555c46])
  const kind=r()<.2?M.metal:M.plank
  const leaves=w>1.245?2:1
  const H=h-.37
  f.box(0,h/2,-.041,w+.161,h+.034,.135,M.wood,tint(frame,.93),.93,1)
  for(let i=0;i<leaves;i++){
    const x=(i+.5-leaves*.5)*w/leaves,b=w/leaves
    f.panel(x,H*.5,-.111,b-.013,H,kind,tint(panel,i===1?.87:1.04),[.47,.54,.91,.84])
    for(const y of [.15,H*.41,H-.079]){
      f.box(x,y,-.13,b-.028,.081,.043,kind===M.metal?kind:M.wood,panel,.94,7)
    }
    for(const s of [-1,1])f.panel(x+s*(b-.059)*.5,H*.5,-.155,.056,H,M.wood,tint(panel,.96))
    if(faded&&i===0)f.w.detail(1,()=>blessing(f,x,.67*H,-.161,min(b*.41,.337),Math.floor(r(0,5))))
  }
  f.panel(0,h-.178,-.113,w,.253,M.glass,0x463f33,.74)
  const N=Math.ceil(w/.179)
  for(let i=1;i<N;i++)f.panel((i/N-.5)*w,h-.178,-.13,.024,.262,M.wood,frame,.88)
  f.box(0,.034,-.131,w+.191,.095,.31,M.stone,0x8b8172,1,1)
  f.box(0,h+.092,-.141,w+.36,.102,.35,M.concrete,0x877861,1,1)
  f.w.detail(2,()=>{
    const lock=leaves===2?.037:w*.37
    const brass=0x8b6a43
    f.box(lock,1.06,-.174,.129,.113,.036,M.metal,0x6f6048,.92,1)
    f.bar([lock,1.061,-.191],[lock,1.061,-.231],.027,M.metal,brass,8,.019,1)
    f.bar([lock,1.061,-.225],[lock+.098,1.058,-.225],.014,M.metal,brass,5,.012,1)
    for(const y of [.45,H-.31]){
      f.panel(-w*.5-.01,y,-.159,.101,.095,M.metal,0x493a2c)
      f.panel(w*.5+.01,y,-.159,.101,.095,M.metal,0x554237)
    }
  })
}

function tinRoof(g,w,r){
  const depth=r(.49,.82)
  const tone=select(r,[0x675e50,0x746558,0x60706b,0x556858,0x5e6464,0x803e2b])
  g.face([-w/2,.06,.012],[w/2,.06,.012],[w/2,-.191,-depth],[-w/2,-.191,-depth],M.metal,tone)
  g.panel(0,-.215,-depth,w+.013,.048,M.metal,tint(tone,.76))
  for(const k of [-1,1]){
    const u=.39*w*k
    g.bar([u,-.493,-.011],[u,-.169,-depth*.84],.021,M.metal,0x524336,4)
  }
  g.w.detail(2,()=>{
    const count=Math.max(4,Math.floor(w/.186))
    for(let j=0;j<count;j++){
      const x=w*((j+.5)/count-.5)
      g.face([x-.012,.067,.011],[x+.012,.067,.011],[x+.012,-.184,-depth],[x-.012,-.184,-depth],M.metal,
        tint(tone,r(1.03,1.28)))
    }
  })
  ;(g.w.shelters??=[]).push({...polygon(g.footprint(0,-depth*.5,w,depth)),y:g.y,
    edge:[g.at(-.5*w,-.191,-depth),g.at(.5*w,-.191,-depth)]})
  return depth
}

function bamboo(f,w,r){
  const racks=f.w.east.racks??=[]
  if(racks.some(a=>Math.hypot(a.pos[0]-f.x,a.pos[2]-f.z)<4.4))return
  const width=min(w-1.03,r(1.834,3.174))
  const depth=r(.671,.836),bamboo=r()<.684
  const g=f.child(0,0,-depth)
  const rack={pos:g.at(0,0,0),index:racks.length+35,angle:f.a,width,depth,
    balcony:false,guard:false,bamboo,radius:bamboo?.018:.0045,slope:r(-.019,.015),sag:bamboo?.005:r(.034,.069)}
  rail(g,rack)
  racks.push(rack)
}

function gallery(f,width,r){
  const w=width-.32
  const colour=r()<.5?0x75604b:0x5d5d4a
  const wood=r()<.43
  const material=wood?M.wood:M.metal
  const depth=r(.68,.915)
  f.box(0,-.072,-depth*.48,w+.2,.144,depth+.054,M.concrete,0x817766,.93,1)
  f.box(0,.957,-depth,w+.04,.062,.063,material,colour)
  f.box(0,.127,-depth,w+.04,.044,.052,material,colour)
  for(const s of [-1,1]){
    f.box(w*.5*s,.485,-depth,.089,.97,.071,material,colour,.91)
    f.box(w*.5*s,.956,-depth*.5,.067,.065,depth,material,colour)
    f.bar([s*w*.35,-.661,0],[s*w*.35,-.163,-depth*.71],.057,M.concrete,0x70685b,4)
  }
  const n=Math.ceil(w/r(.153,.241))
  for(let i=1;i<n;i++)f.panel(w*(i/n-.5),.546,-depth-.009,wood?.044:.026,.831,material,colour)
  if(r()<.56){
    const u=w*r(-.27,.32)
    f.panel(u,.57,-depth-.052,r(.44,.86),.873,M.cloth,select(r,[0x85574c,0x807d6e,0x747757]))
  }
}

function services(f,w,h,r,left,right){
  const side=r()<.4?1:-1
  const x=side*(w*.5-.139),y=(side<0?left:right)
  const c=r()<.57?0x6e695e:0x69563e
  const top=h-.193
  f.bar([x,y+.02,-.093],[x,top,-.073],.051,M.metal,c,6,.053)
  f.w.east.pipe=x
  f.w.detail(1,()=>{
    for(let i=0;i<Math.ceil(h/2.14);i++){
      const v=y+.391+i*2.14
      if(v>h-.092)break
      f.box(x,v,-.06,.184,.039,.127,M.metal,tint(c,.71),.87,5)
    }
    f.bar([x,y+.089,-.091],[x,y+.018,-.254],.054,M.metal,c,6)
    const h1=r(2.33,2.51)
    const b=side*(.146*w)
    const e=-side*(w*.5-.091)
    for(const u of [x,b,e])f.box(u,h1,-.046,.072,.168,.136,M.wood,0x543f33,.91,5)
    for(const d of [-.093,-.113]){
      f.wire([x,h1,d],[b,h1,d],r(.047,.221),.009,0x2a241e,4)
      f.wire([b,h1,d],[e,h1,d],r(.061,.16),.008,0x2a241e,5)
    }
  })
}

// Each gable includes its ridge, two cheeks and the underside of the eaves.
// A simple contact band under the rafters survives long-distance culling.
function lid(f,w,d,h,r,flat,plain){
  const c=select(r,[0x574f47,0x4d493e,0x555049,0x635547,0x655145])
  const a=w*.5+.042
  if(flat){
    f.box(0,h,d*.5,w+.085,.217,d+.083,M.concrete,tint(c,1.27))
    f.box(0,h+.203,.011,w+.02,.334,.172,M.brick,tint(c,1.32),.91,4)
    const washroom=w>3.8&&d>2.44&&r()<.66
    if(washroom){
      f.box(-w*.18,h+1.01,d*.66,w*.38,2.04,d*.43,M.peel,tint(c,1.46),.9,4)
      f.box(-w*.18,h+2.031,d*.66,w*.38+.146,.12,d*.43+.187,M.concrete,c,.9,4)
    }
    if(plain)courtRoof(f.child(0,h+.108,0),w,d,c,plain.seed,washroom)
    return
  }
  const head=h+min(1.267,d*r(.12,.245)),ridge=d*r(.42,.58)
  const eave=plain?.106:.389
  const high=u=>h+(head-h)*(u<ridge?u/ridge:(d-u)/(d-ridge))
  for(const z of [-eave,d+.048]){
    const y=high(z)
    f.face([-a,y,z],[a,y,z],[a,head,ridge],[-a,head,ridge],M.roof,c,.95,[0,0,w/1.68,Math.abs(z-ridge)/1.59])
    f.panel(0,y-.094,z,w+.084,.186,M.wood,tint(c,.816))
    f.face([-a,y-.183,z],[a,y-.183,z],[a,head-.183,ridge],[-a,head-.183,ridge],M.plank,0x443529,.71)
  }
  for(const x of [-a,a]){
    f.face([x,h-.181,0],[x,h-.181,d],[x,head,ridge],[x,head,ridge],M.brick,c)
    for(const [z,t] of [[-eave,0],[d+.048,d]]){
      f.face([x,high(z),z],[x,h,t],[x,h-.183,t],[x,high(z)-.183,z],M.wood,tint(c,.91))
    }
    // Seal the reveal between the gable face and the narrower party wall.
    const inner=x<0?-w*.5:w*.5
    f.face([x,h-.18,0],[x,h-.18,d],[inner,h-.18,d],[inner,h-.18,0],M.wood,c,.74)
  }
  if(plain){
    f.panel(0,head+.026,ridge,w+.089,.132,M.roof,tint(c,1.21),.96)
    f.floor(0,head+.088,ridge,w+.09,.134,M.roof,tint(c,.94))
    return
  }
  f.bar([-a,head,ridge],[a,head,ridge],.099,M.roof,tint(c,1.23),5)
  f.w.detail(1,()=>{
    const n=Math.ceil(w/.471)
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      const z=-eave+.013,end=.033
      const p=(s,t,k)=>[x+s*.034,high(t)-(k?.159:.237),t]
      for(const s of [-1,1]){
        f.face(p(s,z,0),p(s,end,0),p(s,end,1),p(s,z,1),M.wood,tint(c,1.19),.8)
      }
      f.face(p(-1,z,0),p(1,z,0),p(1,end,0),p(-1,end,0),M.wood,tint(c,1.14),.71)
      f.face(p(-1,z,0),p(1,z,0),p(1,z,1),p(-1,z,1),M.wood,tint(c,1.34),.86)
    }
  })
}

export function dwelling(w,plot,screen){
  const {x,y,z,angle,width:width,depth,seed,storeys}=plot
  const f=w.root.child(x,y,z,angle)
  const r=rng(seed),d=depth,b=width*.5
  const distant=!screen
  if(!distant&&clearSite(f,width,depth)){plot.cleared=true;return}
  const [mat,base]=select(r,walls)
  const timber=mat===M.plank
  const colour=tint(base,r(.89,1.08))
  const level=r(2.69,2.97),height=level*storeys+.15
  plot.level=level
  const tone=select(r,frames)
  const flat=!timber&&(storeys>2?r()<.55:r()<.29)
  const stoneY=distant?-1.91:min(plot.left,plot.right)-y-.074
  f.box(0,(stoneY-8)*.5,d*.5,width,8+stoneY,d,M.block,0x5b564c,.69,6)
  if(distant){
    courtWalls(f,plot,height,stoneY,mat,colour,tone,flat)
    lid(f,width,d,height,r,flat,plot)
    return
  }
  const skin=shell(f,width,d,stoneY,height,mat,colour)
  // Stretches of stoop already in use and the openings in the front wall.
  const busy=[],openings=[],ground=[],doors=[]
  lid(f,width,d,height,r,flat)
  for(let i=0;i<storeys;i++){
    if(i>0&&(!timber||i===1)){
      f.box(0,i*level+.056,-.035,width,.176,.109,timber?M.wood:M.concrete,
        timber?tone:0x837e6e,.89,1)
    }
    for(const side of [-1,1]){
      const g=f.child(side*b,level*i+1.43,d*.58,side*PI/2+PI)
      if(d<2.37||r()<.29)continue
      g.box(0,0,-.025,1.06,1.35,.06,M.wood,tone,.91,1)
      g.panel(0,0,-.061,.937,1.24,M.glass,select(r,panes),.71)
      g.panel(0,0,-.068,.035,1.26,M.metal,tone)
      g.panel(0,.227,-.068,.97,.036,M.metal,tone)
    }
  }
  register(f,width,d,storeys)
  backWindows(f,width,d,storeys,level,seed,mat)
  const relief=max(plot.left,plot.right)-min(plot.left,plot.right)
  const steep=relief>1.42
  // The street side follows the actual tread heights, instead of balancing
  // the entire row on a roof-like extension of the highest step.
  const floor=u=>screen.level(u+plot.u,true)-y
  const pad=max(2,Math.ceil(width/(steep?.36:.82)))
  const bedding=Array.from({length:pad},()=>r(.87,1.05))
  const H=x=>floor(min(b-.0001,max(.0001-b,x)))+.177
  stoopStones(f,plot,H,bedding)
  const bays=max(1,Math.round(width/r(2.27,2.92)))
  const door=!steep||r()<.31
  const gate=plot.left>plot.right?0:plot.left<plot.right?bays-1:Math.floor(r(0,bays))
  const balcony=storeys>1&&width>3.49&&r()<.26
  const open=r()<.32
  for(let i=0;i<storeys;i++){
    const n=i===0?bays:Math.max(1,bays-(width>4.7&&r()<.22?1:0))
    const pitch=width/n
    const rack=i===1&&!balcony&&!open&&width>2.7&&r()<.82
    const former=w.window
    w.window=windowCircuit(x,y+i*level,z)
    for(let j=0;j<n;j++){
      const u=(j+.5-n/2)*pitch
      if(!i&&door&&gate===j){
        const span=min(1.514,pitch-.453)
        const base=doorLanding(f,u,span,H)+.002
        const g=f.child(u,base,0)
        const faded=r()<.067
        const code=(seed>>>12)%7
        woodenGate(g,span,2.193,r,faded)
        if(!faded&&(seed>>>17)%4===1){
          const promoted=doorNotice(g,seed,code)
          // Several doors used the same service slip. Keep the domestic
          // messages on paper without repeating boards along one lane.
          if(!promoted&&code<5)w.detail(2,()=>slip(g.child(span>1.245?-.25*span:.023,1.391,-.112),code,.269))
        }
        stoop(f,u,span,plot.setback,H,seed^1319,true)
        busy.push([u-span/2+.02,u+span/2-.02])
        doors.push([u-span/2-.1,u+span/2+.1])
        openings.push([u-span/2-.12,u+span/2+.12,base-.1,base+2.45])
        if(r()<.63){
          const depth=tinRoof(g.child(0,2.439,0),min(width-.17,span+.642),r)
          if(r()<.31)lamp(g,0,2.501-.251*(.354+.012)/(depth+.012),-.354,.09,.94)
        }
        if(width>3.75&&r()<.21){
          const x=u+(j===0?1:-1)*(span*.5+.279)
          utility(f.child(x,floor(x)+.171,0),0,1.354,-.015,.295)
        }
      }else{
        const h=timber?r(1.43,1.66):r(1.17,1.46),span=min(pitch-.415,r(1.11,1.84))
        const g=f.child(u,level*i+1.56,0)
        window(g,skin.opening(u,level*i+1.56,span,h),span,h,tone,r,!i,open&&i>0&&!balcony)
        openings.push([u-span/2-.07,u+span/2+.07,level*i+1.56-h/2-.16,level*i+1.56+h/2+.08])
        if(!i){
          const held=stoop(f,u,span,plot.setback,H,seed+j*7293,false)
          if(held)busy.push(held)
          ground.push({u,span})
        }
        if(!i||!open&&!rack)w.detail(1,()=>shade(g,span,h,Math.imul(seed+i*3789+j*1471,42863)))
        if(i===1&&!balcony&&!rack&&r()<.13)tinRoof(g.child(0,h*.5+.213,0),span+.36,r)
      }
    }
    w.window=former
    if(i===1&&balcony)gallery(f.child(0,level*i+.187,0),width,r)
    else if(rack)bamboo(f.child(0,i*level+2.386,0),width,r)
    if(i>0&&width>4&&r()<.22)air(f,(r()<.5?1:-1)*width*.22,i*level+.351)
  }
  skin.close()
  const left=H(-b+.125),right=H(b-.125)
  w.east.pipe=null
  if(r()<.87)services(f,width,height,r,left,right)
  if(w.east.pipe!==null)busy.push([w.east.pipe-.22,w.east.pipe+.22])
  f.w.detail(1,()=>facade(f,{width,height,storeys,level,mat,colour,timber,openings,H,seed}))
  clutter(f,plot,H,busy,seed,doors)
  awnings(f,ground,H,plot.setback,seed)
  f.w.detail(1,()=>{
    for(const s of [-1,1]){
      const lo=s<0?left:right
      wearCard(f,s*(b-.18),lo+1.26,-.0032,.35,2.51,M.wallLeak,tint(colour,.53),.79)
      if(!timber)wearCard(f,s*(b-.37),lo+.439,-.0048,.72,.71,M.wallBrick,0x84614b,.84)
    }
    if(steep){
      const s=plot.left>plot.right?1:-1
      const u=s*width*.205
      wearCard(f,u,floor(u)+.47,-.006,width*.418,.74,M.wallLeak,0x686248,.82)
    }
  })
}
