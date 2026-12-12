import { M, PI, TAU, sin, cos, clamp, tint, rng, floor } from '../math.js'
import { cylinder } from '../interiorProps.js'
import { bowl, chiliOil, contact, garnish, spoon, steelCan } from '../noodlePottery.js'

const tones={soy:0x341b10,pepper:0x745424,garlic:0xc99860,peanuts:0xc08744,
  paste:0x6a2b16,yaCai:0x514123,scallions:0x54862b,peas:0xc3974b,oil:0x9d250a}

// Match the three rings of the actual inside glaze. The liquid is seated
// inside the bowl all the way down, even as the serving line runs low.
function radius(depth,level){
  const base=t=>.261+1.111*t-.409*t*t
  const mid=base(.60)
  if(level<.60)return base(depth)+(mid-base(depth))*(level-depth)/(.6-depth)
  return mid+(.962-mid)*(level-.6)/.413
}

export function spiceJar(f,x,z,r,kind,phase,metal,plan){
  const q=f.child(x,.8093,z,phase),h=r*(metal?.978:.737)
  const wet=kind==='oil'||kind==='soy'
  contact(q,0,.0004,0,r*(metal?1.026:.76),0x5a4f3f)
  if(metal)steelCan(q,0,0,0,r,h)
  else bowl(q,0,0,0,r,kind==='oil'?'blue':'enamel',.29,phase,18)
  const stock=clamp(plan.level+.082*sin(phase*14.7+plan.day*.3)-.08*(kind==='pepper'))
  const fill=(metal?.435:.324)+stock*(metal?.47:.603)
  const top=fill*h,reach=r*(metal?.903+.036*fill:radius(.29,fill)-.004)
  if(kind==='oil')chiliOil(q,top,reach)
  else cylinder(q,0,top-.007,0,reach*.9,.007,tones[kind],
    wet||kind==='garlic'?M.glass:M.cloth,16,reach,1)
  const portions=kind==='soy'?4:floor((kind==='peas'?130:89)+stock*38)
  garnish(q,0,top,0,reach*.97,kind,plan.day*13+37+phase,portions)
  spoon(q,.003,top-.004,-.006,-phase+.795*sin(phase*3)+.05*sin(plan.slot*3),.15+.021*cos(phase*21))
}

// Grease transferred by a bowl as it is picked up. A short scuff, a pool
// where the glaze caught and individual drops, never a perfect printed circle.
export function splash(f,x,y,z,r,seed,color,n=24){
  const rand=rng(seed*479+17941)
  const a=rand(-PI,PI),length=rand(1.6,5.08)
  const pos=(angle,rise)=>[x+r*rise*cos(angle),y,z+r*rise*sin(angle)]
  for(let i=0;i<n;i++){
    const t=a+length*i/n,b=t+length*.965/n
    const k=rand(.019,.068)
    if(rand()<.14)continue
    f.face(pos(t,1-k),pos(t,1),pos(b,1),pos(b,1-k*rand(.59,1.31)),M.plain,
      tint(color,rand(.81,1.09)),[.98,.76,.807,1.04])
    if(i%3===0){
      const x=rand(1.045,1.19)
      f.face(pos(t,x),pos(t+.043,x+.052),pos(t+.106,x+.059),pos(t+.089,x-.023),M.glass,color)
    }
  }
}

export function spentBowl(f,phase){
  const r=.115,h=r*.737,y=.023
  contact(f,0,.00021,0,.08,0xc8ae7b)
  bowl(f,0,0,0,r,'blue',.21,.08*phase,24)
  const rad=r*radius(.21,y/h)
  // Cooled broth is still. Dried chilli stains follow the curved glaze.
  cylinder(f,0,y-.004,0,.052,.004,0x6d2109,M.glass,20,rad)
  garnish(f,0,y,0,rad*.93,'oil',phase*37,38)
  garnish(f,.017,y,-.019,.017,'scallions',phase,12)
  const rand=rng(378+phase*713)
  const at=(t,u)=>{
    const q=r*(radius(.21,u)-.008)
    return [cos(t)*q,u*h,sin(t)*q]
  }
  // An incomplete sloping tide mark left by the last sip. Follow the
  // actual inner wall rather than putting another plane over the bowl.
  for(let k=0;k<35;k++){
    const t=phase*.3+k*.114,b=t+.111
    const line=u=>.387+.064*sin(u+phase)+.019*sin(3.6*u)
    const l=line(t),n=line(b)
    if(k%9===3)continue
    f.face(at(t,l),at(b,n),at(b,n+.021),at(t,l+rand(.014,.053)),M.plain,
      k%4===0?0x9b5725:0xcb7833,[.67,.76,1.21,1.13])
    if(k%5===1){
      const h=l+.27
      f.face(at(t,h),at(b,h+.009),at(b+.011,h+.037),at(t,h+.031),
        M.plain,0xb37943,[.78,.85,1.03,1.08])
    }
  }
  for(let k=0;k<49;k++){
    const t=rand(0,TAU),u=rand(.316,.878),w=rand(.007,.045),v=rand(.01,.066)
    const c=k%5===0?0x89220b:0xb46324
    f.face(at(t,u),at(t+w,u-v*.41),at(t+w*.89,u+v),at(t-.16*w,u+v*.44),M.plain,c)
  }
  for(let j=0;j<3;j++){
    const q=f.child(.01*sin(j*9),y,.008*cos(j*9),j*2.47+phase)
    let point=[-.036,0,0]
    for(let i=1;i<=13;i++){
      const t=i/13
      const next=[-.036+t*.072,.001+.0018*sin(t*PI),.017*sin(t*7+j*.72)]
      q.bar(point,next,.00163,M.plain,j===2?0xe8b067:0xc77f36,3)
      point=next
    }
  }
  for(const s of [-1,1]){
    f.bar([-.125,.089,s*.006-.026],[.136,.089,s*.006+.023],.0031,M.wood,0x703f1b,5,.004,true)
  }
}

// Rinsed blue-rim bowls drain mouth-down. Foot rings and the discoloured
// unglazed base are visible instead of the usual hollow interior.
export function dryingBowls(shelf,plan){
  const list=plan.open?[[.164,-.094,.092]]:[
    [-.549,-.096,.104],[-.315,-.037,.099],[-.084,-.079,.107],[.189,-.06,.101]
  ]
  for(const [i,[x,z,r]] of list.entries()){
    const p=shelf.child(x,.85918,z,.071*i)
    const h=.737*r
    contact(p,0,.00005,0,1.075*r,0x756f5e)
    cylinder(p,0,0,0,r,.0037,0x293d59,M.plain,20,1.006*r,false)
    cylinder(p,0,.0037,0,r,.425*h,0xdadbc7,M.plain,20,.795*r,false)
    cylinder(p,0,.425*h+.0037,0,.795*r,.352*h,0xd6d6be,M.plain,20,.51*r,false)
    cylinder(p,0,.777*h+.0037,0,.51*r,.127*h,0xd1d2b9,M.plain,20,.394*r,1)
    cylinder(p,0,.9*h+.0037,0,.404*r,.0123,0xd3c198,M.plain,16,.408*r,false)
    cylinder(p,0,.904*h+.0037,0,.342*r,.012,0x978964,M.plain,16,.341*r,false)
    cylinder(p,0,.9*h+.0159,0,.408*r,.0007,0xc7ac7f,M.plain,16,.341*r,false)
    cylinder(p,0,.184*h,0,.959*r,.0024,0x345371,M.plain,20,.95*r,false)
    for(let j=0;j<7;j++){
      const at=(d,t)=>[r*d*cos(t),.907*h+.00392,r*d*sin(t)]
      const a=j*TAU/7
      p.face(at(.047,a),at(.159,a-.53),at(.244,a),at(.096,a+.11),M.plain,0x405c6a)
    }
    if(i!==1)splash(shelf,x,.85938,z,r*1.05,plan.day+i,0x655842,14)
  }
  if(!plan.open){
    // Folded dishcloth tucked below the clean bowls in the open section.
    const q=shelf.child(.48,.85923,-.067,-.074)
    const hue=plan.day%2?0x719395:0xc49f72
    const layer=(j,u,s)=>[
      .229*u+.002*sin(j+9*s),
      .0012+.0049*j+.0047*(1-s*s*.77)+.0017*sin(u*12+j+.91*s),
      .085*s+.0031*cos(u*8.45+s)
    ]
    for(let j=0;j<3;j++){
      for(let k=0;k<12;k++){
        const u=k/12-.5,v=u+1/12
        const color=k===1||k===10?hue:0xdacbaf
        for(const s of [-1,1]){
          const side=layer(j,u,s),edge=layer(j,v,s)
          q.face(side,edge,layer(j,v,0),layer(j,u,0),M.cloth,color,[.85,.79,1.031,.94])
          const base=(p,t)=>j?layer(j-1,t,s):[p[0],0,p[2]]
          q.face(side,edge,base(edge,v),base(side,u),M.cloth,color,[.99,.84,.59,.71])
        }
      }
    }
  }
}

// The ring is deposited by a previous bowl, never concentric with the new
// one. A dragged chilli drop stretches into two pale broken wiping lines.
export function tableTraces(p,heading,seed,second){
  const used=heading==='used',rand=rng(seed*221+752)
  const tan=second?0x957244:0xb88753
  splash(p,-.077,.00089,-.091,.041,seed+(second?4:0),tan,17)
  if(!used)return
  const q=p.child(-.042,.00071,-.134,-.24)
  for(let j=0;j<3;j++){
    const offset=.0049*j
    let x=rand(-.095,-.066)
    const bend=t=>offset+.48*t*t-.222*t
    for(let k=0;k<7;k++){
      const u=x+rand(.007,.027),w=rand(.00042,.0031)*(1.1-k*.074)
      const h=.00004*j
      if(rand()>.17)q.face([x,h,bend(x)],[u,h,bend(u)],[u,h,bend(u)+w*.46],
        [x,h,bend(x)+w],M.plain,j===0&&k<3?0xa84b18:tan,[.846,1.059,1.108,.862])
      x=u+rand(.0002,.0021)
    }
  }
  if(second)return
  const m=p.child(-.194,.00006,.012+rand(-.022,.022),rand(-.49,.37))
  contact(m,0,.00003,0,.025,0xd5bd92)
  // Corners of a used napkin folded in on one another. A tucked crease
  // contacts the table at two points; the windward edge has an oil stain.
  const row=[]
  for(let i=0;i<9;i++){
    const a=i*TAU/9,r=rand(.022,.036)
    const x=r*cos(a),z=r*sin(a)*.78
    row.push([[x*.68,0,z*.68],[x,rand(.002,.016),z],
      [x*.593+.004,rand(.012,.026),z*.77],[x*.332,rand(.008,.021),z*.2]])
  }
  for(let i=0;i<9;i++){
    const a=row[i],b=row[(i+1)%9]
    for(let j=0;j<3;j++){
      const c=i===2&&j===1?0xcb9663:i===6&&j===0?0xbb803d:0xe8dac1
      m.face(a[j],b[j],b[j+1],a[j+1],M.cloth,c,
        j===0?[.483,.531,.92,.886]:j===2?[.87,.966,.625,.588]:[.81,.919,1.04,.973])
    }
    m.face(a[3],b[3],[0,.008,0],[0,.008,0],M.cloth,0xb4a484,.688)
  }
}
