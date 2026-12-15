import { min, floor, TAU, rng, tint, M } from './math.js'
import { railHeight, rail } from './laundry/hardware.js'
import { shirt, trousers, linen, socks, skirt } from './laundry/cuts.js'

// Each household has its own washing, including cooler and warmer cuts.
// Width is the full span at the cuffs or the widest part of the skirt.
const outfits=[
  ['shirt','pants','socks','towel'],['sheet','towel'],['shorts','tee','socks'],
  ['skirt','shirt'],['sheet','tee'],['shirt','shorts','socks'],['vest','pants','towel'],
  ['jacket','pants','socks'],['sheet'],['pants','shirt','skirt','towel'],
  ['vest','shorts','towel'],['sheet','socks'],['tee','skirt','socks'],['pants','tee','socks']
]
const cotton=[0xc6d1cf,0xd9d2be,0xb7c5ce,0x6d8f99,0xb89d96,0x9ca6ac,0xede1c8]
const denim=[0x384250,0x3b4f5d,0x5a6e7c,0x625d53,0x565e59,0x424044]
const dyed=[0xa96a5e,0xa09067,0x7d9689,0x526a78,0xab8994,0x876865,0x6e7c70]
const table={
  shirt: [shirt,.77,.77,.639,.715,cotton,.4],
  jacket:[shirt,.77,.77,.62,.69,denim,.355],
  tee:   [shirt,.71,.71,.569,.644,dyed,.47],
  vest:  [shirt,.426,.426,.553,.618,cotton,.48],
  pants: [trousers,.437,.489,.931,1.02,denim,.408],
  shorts:[trousers,.436,.477,.448,.545,denim,.356],
  skirt: [skirt,.611,.724,.62,.831,dyed,.538],
  socks: [socks,.383,.407,.231,.294,cotton,.188],
  sheet: [linen,1.224,1.477,.928,1.168,cotton,.536],
  towel: [linen,.346,.444,.524,.689,dyed,.399]
}

function support({a},index){
  const r=rng(40711+index*9131)
  const bamboo=!!a.balcony||r()<.37
  // A bare window has no cage to clear. Its stays can sit further in and
  // lower so that reaching the line and clearing the tree crown are easier.
  const bare=!a.balcony&&!a.guard
  const depth=-a.z-(bare?r(.077,.124):0)
  const f=a.f.child(a.x,a.y-(bare?r(.135,.212):0),-depth)
  // Keep the ends clear of the service wires that fan out to the balconies.
  const width=min(3.45,a.width*(a.balcony?.858:1))
  const rack={
    index,pos:f.at(0,0,0),angle:f.a,width,depth,
    balcony:!!a.balcony,guard:!!a.guard,bamboo,radius:bamboo?.018:.0045,
    slope:r(-.015,.015),sag:bamboo?r(.003,.009):r(.036,.069)
  }
  rail(f,rack)
  return rack
}

// A wire between two facing windows, hooked into each wall under the sill.
function line(w,a,b,index){
  const r=rng(52711+index*7919)
  const A=a.f.at(a.x,a.y+.05,-.12),B=b.f.at(b.x,b.y+.05,-.12)
  const dx=B[0]-A[0],dz=B[2]-A[2],width=Math.hypot(dx,dz),angle=Math.atan2(-dz,dx)
  const rack={index,pos:[(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2],angle,width,depth:0,
    balcony:false,guard:false,bamboo:false,radius:.0045,slope:(B[1]-A[1])/2,sag:r(.08,.16),
    // A long line carries a whole wash, not a single sheet.
    kinds:[...outfits[index%outfits.length],...outfits[(index+5)%outfits.length],...outfits[(index+9)%outfits.length]]}
  const f=w.root.child(...rack.pos,angle)
  w.detail(1,()=>{
    let prev
    for(let i=0;i<=14;i++){
      const u=-width/2+width*i/14,p=[u,railHeight(rack,u),0]
      if(prev)f.bar(prev,p,.008,M.metal,0x2b2824,4)
      prev=p
    }
    for(const s of [-1,1])f.box(s*(width/2-.01),s*rack.slope,0,.03,.05,.05,M.metal,0x4a3c30)
  })
  return rack
}

function clothes(w,rack,c){
  const {index,width}=rack
  // Before dawn an overnight towel still belongs to yesterday's load.
  const date=((c.index??0)+(c.hour<6?364:0))%365
  const r=rng(943783+Math.imul(date,563051)+Math.imul(index,90091))
  const month=c.hour<6&&c.day===1?(c.month+11)%12:c.month
  const cold=month<2||month>9,summer=month>4&&month<9
  // Most households have the wash out by eight, a little later in winter.
  const open=r(6,8)+(cold?.3:0)
  const close=r(16.7,19.5)+(summer?.94:0)
  const overnight=index===0||index===5||index===9||index===13
  const wet=c.rain>.03||c.dryHours<r(.27,1.13)
  const inside=wet||c.hour<open||c.hour>=close
  // On a damp day after rain the loads under a balcony or a window cage
  // stay out, and so do those of households who leave theirs to drip.
  // While it rains only the overnight wash on a balcony is left out.
  const covered=rack.balcony||rack.guard,stubborn=(index*37+11)%10<4
  const dark=c.hour<open||c.hour>=close,kept=overnight&&rack.balcony
  if(dark&&(!overnight||(wet&&!rack.balcony)))return []
  if(!dark&&wet&&!(kept||(c.rain<=.03&&(covered||stubborn))))return []
  const kinds=rack.kinds??outfits[index%outfits.length]
  const load=[]
  const gap=.099,span=width-.217
  let used=0
  for(const original of kinds){
    let kind=original
    if(cold){
      if(kind==='shorts')kind='pants'
      if(kind==='tee')kind=r()<.64?'jacket':'shirt'
      if(kind==='vest')kind='shirt'
    }else if(summer){
      if(kind==='jacket')kind='tee'
      if(kind==='pants'&&index>0&&r()<.5)kind='shorts'
      if(kind==='shirt'&&index>0&&r()<.57)kind='vest'
    }
    const [draw,minW,maxW,minH,maxH,palette,free]=table[kind]
    const width=min(span,r(minW,maxW))
    if(width<minW||width+used+(load.length?gap:0)>span)continue
    const length=r(minH,maxH)
    const color=tint(palette[floor(r(0,palette.length))],r(.947,1.025))
    const trim=kind==='sheet'?(index%2?0x86615b:0x637982):
      kind==='tee'&&r()<.52?0xe2dabd:tint(color,r(.67,.88))
    const piece={kind,width,length,color,trim,phase:r(0,TAU),pattern:floor(r(0,3)),travel:free*r(.94,1.094)}
    used+=width+(load.length?gap:0)
    load.push({draw,piece})
  }
  const f=w.root.child(...rack.pos,rack.angle)
  const extra=span-used,step=gap+min(.175,extra/(load.length+1))
  let cursor=(width-used-(step-gap)*(load.length-1))*.5-width*.5+r(-.06,.06)
  const pieces=[]
  for(const {draw,piece} of load){
    const x=cursor+piece.width*.5
    cursor+=piece.width+step
    // Leave a few small items at their original clips, never teleport the
    // remaining pieces to the centre when a resident takes in a sheet.
    if(inside&&piece.kind!=='socks'&&piece.kind!=='towel')continue
    if(wet)piece.travel*=.67
    draw(f.child(x,0,0),piece,u=>railHeight(rack,x+u),rack.radius)
    pieces.push(piece.kind)
  }
  return pieces
}

// Reuse the existing half-hour stock pass. Supports stay in the static mesh,
// the only per-frame movement is the existing GPU cloth displacement.
export function dryingLaundry(world,shelf,climate){
  return (world.laundryRacks??[]).map(rack=>clothes(shelf,rack,climate))
}

export function dressWindows(w,dynamic=false){
  const anchors=w.laundryAnchors??[]
  if(!anchors.length)return []
  const balconies=anchors.filter(a=>a.balcony)
  const candidates=[]
  for(const a of anchors){
    if(a.balcony&&!a.bundle)continue
    if(!a.balcony&&balconies.some(b=>b.f===a.f&&Math.abs(b.y-a.y)<1))continue
    const [x,y,z]=a.f.at(a.x,a.y,a.z)
    const patch=w.patches.find(p=>x>p.x1&&x<p.x2&&z>p.z1&&z<p.z2)
    if(!patch)continue
    const height=y-patch.y+patch.dy*(z-patch.z1)/(patch.z2-patch.z1)
    if(height>7.3||height<4.45||Math.abs(a.f.s)<.9)continue
    candidates.push({a,x,z,height,stairs:patch.steps>0})
  }
  const selected=[]
  const choose=(flat,side)=>{
    const center=(flat.x1+flat.x2)/2
    let best=null,score=Infinity
    for(const c of candidates){
      const {a,x,z,height}=c
      if(Math.abs(x-center)>4.5||Math.abs(z-flat.z)>8||(x-center)*a.f.s<0)continue
      if(selected.some(p=>Math.hypot(x-p.x,z-p.z)<6))continue
      const s=Math.abs(z-flat.z)+Math.abs(height-5.1)-2*a.f.s*side-(a.balcony?4:0)+(c.stairs?5:0)
      if(s<score){score=s;best=c}
    }
    if(best)selected.push(best)
  }
  // Nearly every household that has a window over the street uses it:
  // a pole on each side of most landings, one more on each lane.
  for(let j=1;j<w.landings.length;j++)for(const side of j%2?[1,-1]:[-1,1])choose(w.landings[j],side)
  for(const lane of w.loops){
    choose(lane.flats[1],Math.sign(lane.x))
    if(lane.flats.length>3)choose(lane.flats[lane.flats.length-2],-Math.sign(lane.x))
  }
  delete w.laundryAnchors
  const racks=selected.map(support)
  // Where facing windows are close, a line is strung across the street
  // from one sill to the other, well above anyone walking under it.
  const used=new Set(selected.map(c=>c.a))
  for(const c of candidates){
    if(used.has(c.a))continue
    let best=null
    for(const d of candidates){
      if(d===c||used.has(d.a)||d.a.f.s*c.a.f.s>0)continue
      const span=Math.hypot(d.x-c.x,d.z-c.z)
      if(span<3||span>8||Math.abs(d.z-c.z)>2||Math.abs(d.height-c.height)>1)continue
      if(!best||span<best.span)best={d,span}
    }
    if(!best||racks.some(k=>Math.hypot(k.pos[0]-(c.x+best.d.x)/2,k.pos[2]-(c.z+best.d.z)/2)<3.5))continue
    used.add(c.a);used.add(best.d.a)
    racks.push(line(w,c.a,best.d.a,racks.length))
  }
  if(dynamic)w.laundryRacks=racks
  else for(const rack of racks)rack.pieces=clothes(w,rack,{month:7,index:215,hour:13,rain:0,dryHours:4})
  return racks
}
