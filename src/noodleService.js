import { grid } from './humanMesh.js'
import { chargeBoiler } from './noodleBoil.js'
export { boilingWater } from './noodleBoil.js'
import { noodles, greens, yellowPeas, oilEdge } from './routines/noodleBowl.js'
import { ticketRail } from './routines/noodleTickets.js'
import { servicePlan, potHeat, bowlHeat } from './routines/noodleRhythm.js'
import { friedEgg } from './routines/noodleEgg.js'
import { dryingBowls, spentBowl, splash, spiceJar, tableTraces } from './routines/noodlePass.js'
import { freshBundle, rinsedGreens, choppedShallots } from './routines/noodlePrep.js'
import { art, pen } from './noodleInk.js'
import { M, TAU, PI, sin, cos, rng, ink, floor, tint } from './math.js'
import { cylinder, pipe, turned } from './interiorProps.js'
import { bowl, bowlStack, chiliOil, contact, garnish, spoon } from './noodlePottery.js'

const steel=0xacaba0
function wireBasket(p){
  const g=p.child(-.145,.973,.008,-1.18)
  // Brass mesh basket, bowl sag and rolled lip, with a long bamboo handle.
  const point=(a,r)=>[.133*r*cos(a),-.093*(1-r**1.68)+.004*r*sin(a),.133*r*sin(a)]
  g.w.detail(2,()=>{
    for(let i=0;i<24;i++){
      const t=TAU*i/24
      for(let k=0;k<4;k++){
        const a=point(t,k/4),b=point(t+.027,(k+1)/4)
        g.bar(a,b,.0009,M.glass,0x9b906f,3)
      }
      for(let k=1;k<=7;k++){
        const r=k/7
        const u=t+TAU/24
        if(k===7)g.bar(point(t,r),point(u,r),.0038,M.glass,0xb2ab91,4)
        else g.face(point(t,r-.007),point(u,r-.007),point(u,r+.007),point(t,r+.007),
          M.glass,0x9d916d,[.64,.84,1.23,1.12])
      }
    }
  })
  // The scoop hangs from two short loops over the divider and a heel
  // resting on the rolled wall. The handle points back over the trolley.
  for(const s of [-1,1]){
    const z=.008+s*.046
    pipe(p,[[-.021,.9699+s*.00059,z],[-.009,.9664,z],[.009,.9664,z],[.011,.955,z]],.003,steel,M.glass,5)
  }
  pipe(p,[[-.276,.9767,.008],[-.294,.9668,.008],[-.313,.9668,.008],[-.315,.953,.008]],.0032,steel,M.glass,5)
  for(let t of [-1,1]){
    pipe(g,[[t*.045,.005,.125],[t*.009,.036,.198],[t*.007,.062,.254]],.004,steel,M.glass,5)
  }
  g.bar([0,.049,.212],[0,.163,.494],.0127,M.wood,0x885232,9,.017,true)
  g.bar([0,.048,.209],[0,.064,.248],.015,M.glass,steel,9,.016)
  g.bar([0,.136,.423],[0,.14,.435],.017,M.plain,0x664129,9,.0175)
  g.bar([0,.16,.486],[0,.163,.495],.0173,M.plain,0x724426,9,.016,1)
  g.bar([0,.155,.496],[.003,.168,.495],.003,M.plain,ink,6,.0029,1)
}

function broth(p,plan,steam){
  const first=steam.length
  potHeat(p,plan,steam)
  chargeBoiler(p,plan,steam,first)
  wireBasket(p)
  // Pick-up chopsticks touch the cooker floor and lean on the centre
  // bridge. The long gripping ends stay within the cooker footprint.
  for(const side of [-1,1]){
    const at=t=>[.147-.258*t,.8244+.2738*t,-.131-.026*t+side*(.008+.002*t)]
    p.bar(at(0),at(1),.0047,M.wood,0x5c3824,6,.0073,true)
    p.bar(at(.842),at(.891),.0074,M.plain,0xb58244,6,.0075)
  }
}

function lid(p,y,r){
  turned(p,0,y,0,[[0,r,.68],[.006,r*1.021,1.07],[.011,r*.977,.79],[.025,r*.851,.99],[.038,.039,.81]],steel,M.glass,24)
  cylinder(p,0,y+.035,0,.045,.004,0x938e7a,M.metal,12)
  pipe(p,[[-.039,y+.038,0],[-.036,y+.064,0],[.034,y+.064,0],[.038,y+.038,0]],.007,ink,M.plain,6)
}

function toppings(f,c,plan){
  const choose=c.index%3
  const items=[
    [-.104,-.269,.086,'soy',1.49,true],
    [.062,-.254,.071,'pepper',.48,false],
    [-.303,-.051,.101,'garlic',.72,false],
    [-.095,-.044,.097,'peanuts',1.64,true],
    [.111,-.046,.097,'paste',2.04,false],
    [.316,-.042,.096,'yaCai',2.76,true],
    [-.298,.19,.113,'scallions',3.11,false],
    [-.076,.205,.097,'peas',5.431,true],
    [.132,.208,.103,choose===2?'scallions':'garlic',4.11,true],
    [.322,.216,.08,'oil',4.732,false],
  ]
  for(const [x,z,r,k,phase,metal] of items){
    spiceJar(f,x,z,r,k,phase,metal,plan)
    if(k==='oil'||k==='soy'||k==='paste')splash(f,x,.80955,z,r*.86,phase+plan.day,0x683819)
  }
}

function beef(f,seed){
  const random=rng(821+seed)
  // Cut faces have a grain and a thin, lighter seam of tendon. Round the
  // edges softened by stewing and bury each piece in the bed of noodles.
  const cuts=[[-.043,.019],[-.016,.038],[.019,.036],[.048,.016],[-.011,.004]]
  for(const [i,[x,z]] of cuts.entries()){
    const g=f.child(x,.089,z,random(-.63,.63)+i*.49)
    const w=random(.015,.022),d=random(.009,.014),h=random(.011,.014)
    const lean=[0x963811,0x8a300e,0xa73f12,0x79300e,0x993510][i]
    const phase=random(0,TAU)
    const edge=q=>Math.sign(q)*Math.abs(q)**.56
    const point=(u,v)=>{
      const a=TAU*u,t=v*3.07-1.5
      const k=edge(cos(t))*(1+.086*cos(3*a+phase)+.045*sin(7*a))
      const X=k*edge(cos(a)),Z=k*edge(sin(a))
      const seam=.38+.09*sin(5*X+phase)-Z
      const fat=i%2===0&&Math.abs(seam)<.155
      const grain=sin(35*Z+2*X+phase)
      const c=fat?0xe19b54:tint(lean,1+.17*grain+.1*sin(11*X+phase))
      return [X*w,h*edge(sin(t))+.002*X+.0006*grain,Z*d,.62+.61*v,c]
    }
    grid(g,24,10,M.plain,lean,point,true)
    // Thin strands follow the braise across the cut face.
    for(let j=0;j<8;j++){
      const z0=random(-.68,.68),length=random(.29,.72)
      const strand=(u,v)=>{
        const X=(u-.5)*2*length,Z=z0+.046*sin(5*X+j)+v*.045
        return [X*w,h+.002*X+.0006*sin(35*Z+2*X+phase)+.00045,Z*d]
      }
      for(let k=0;k<6;k++)g.face(strand(k/6,0),strand((k+1)/6,0),
        strand((k+1)/6,1),strand(k/6,1),M.plain,j%3?0xb75827:0xda883f)
    }
  }
}

function serve(f,kind,phase,signs){
  if(kind==='used')return spentBowl(f,phase)
  const r=.115
  contact(f,0,.0002,0,.081,0xc9af84)
  bowl(f,0,0,0,r,phase%5?'blue':'enamel',.21,phase*.083,34)
  const dry=kind==='peas'&&phase%3!==0
  const soup=dry?.054:.071
  chiliOil(f,soup,dry?.092:.102,dry?0x7e2108:0xa12d0a)
  garnish(f,0,soup,0,dry?.088:.098,'oil',57+phase,91)
  oilEdge(f,phase,dry)
  noodles(f,phase,dry)
  if(kind==='peas'){
    yellowPeas(f,phase,dry,false)
    garnish(f,.032,.089,.008,.027,'paste',391,43)
  }else if(kind==='beef')beef(f,phase)
  greens(f,phase,dry)
  if(kind==='egg'){
    friedEgg(f,phase,signs)
    yellowPeas(f,phase,dry,true)
    garnish(f,.021,.081,-.06,.026,'scallions',phase+24,42)
  }else{
    garnish(f,.023,.09,-.02,.036,'scallions',phase+24,65)
    garnish(f,.05,.082,-.036,.022,'peanuts',phase+17,22)
  }
  for(let side of [-1,1]){
    const dz=side*.0052
    f.bar([-.13,.089,.086+dz],[.119,.089,.091+dz],.0032,M.wood,0x5b301b,6,.00435,true)
  }
}

function prepared(g,x,y,z,i){
  const r=.093
  contact(g,x,y-.0002,z,.063,0x756a5e)
  bowl(g,x,y,z,r,'enamel',.206,i*.52)
  const low=i%3===1,liquid=low?.022:.0265,reach=low?.051:.056
  const p=g.child(x,y,z,i*.748)
  chiliOil(p,liquid,reach,i%4?0x79260e:0x583110)
  garnish(p,0,liquid,0,reach*.93,'oil',i+120,low?17:27)
  if(i%5!==2)garnish(p,.018,liquid+.0005,.006,.021,'scallions',i+17,17)
  if(i%3===0)garnish(p,-.017,liquid,.004,.016,'garlic',i+77,13)
}

const wrapper=art('fresh',106,136,'小面',0xd0ba81,
  '<rect width="106" height="136" fill="#ccb684"/><path d="M5 6h96v124H5Z" stroke="#823e28" fill="none" stroke-width="4"/>'+
  pen('小',53,35,52,0,'#953723',438,8)+pen('面',53,98,57,0,'#953723',354,8))

// The wet garnish in a bowl sits on a rounded heap. Cut ends on the
// chopping block instead rest on the flat wood, with one curled edge.
function cutEnds(p,day,level){
  const r=rng(day*4951+97),n=26+floor(76*level)
  const colors=[0x498029,0xabc356,0xe0dd9c,0x6a9328,0x376527,0xb7c570]
  for(let i=0;i<n;i++){
    const t=i*2.4,d=Math.sqrt((i+.5)/n)*r(.71,1)
    const q=p.child(-.109+.043*d*cos(t),-.00067,.019+.066*d*sin(t),r(0,TAU))
    const col=colors[floor(r(0,colors.length))]
    const w=r(.0023,.0054),b=r(.0014,.0036),h=r(.0008,.0021)
    if(i%7){
      q.face([-w,0,-b],[.85*w,0,-b],[w,h,.76*b],[-.71*w,h*.65,b],M.plain,col,[.67,.78,1.13,.92])
    }else{
      const rim=(j,k,y)=>[w*k*cos(j*TAU/6),y,b*k*sin(j*TAU/6)]
      for(let j=0;j<6;j++)
        q.face(rim(j,1,0),rim(j+1,1,0),rim(j+1,.55,h),rim(j,.55,h),M.plain,col,[.74,.85,1.1,.98])
    }
  }
}

function prepFood(f,a,c,plan){
  const q=f.child(-a.half+.817,.859,a.depth-.373)
  rinsedGreens(q.child(1.662,.001,-.054),plan.greens,c.index,c.season)
  const p=q.child(1.128,.06878,-.078,-.604)
  choppedShallots(p,2+floor(7*plan.level),c.index)
  cutEnds(p,c.index,plan.level)
  const dish=q.child(.588,.002,-.139)
  const level=.026+.03*plan.level
  chiliOil(dish,level,.045+.036*plan.level,0x80270f)
  spoon(dish,0,level-.004,-.003,.39,.184,{run:.087,rise:.06975-level})
  splash(q,.588,.00052,-.139,.077,16+c.index,0x754229)
  splash(q,.968,.00051,-.246,.056,61+c.index,0x614632)
}

// Called on the same half-hour inventory changes as other street stalls.
// The kitchen remains explorable after closing, with the steam off, lids on,
// and the day's service bowls washed and stacked instead of exposed.
export function refreshNoodleShop(f,a,c,open,steam,signs){
  const {half,tableX,front,back,tableY}=a
  const pot=f.child(-half+1.311,0,.846)
  const cart=f.child(-half+.489,0,.858)
  const shelf=f.child(-half+.282,0,2.129,-PI/2)
  const plan=servicePlan(c,open)
  const {seed,trays,bundles}=plan
  f.w.detail(2,()=>ticketRail(f,shelf,a,plan,signs))
  if(!open){
    lid(pot,.964,.301)
    f.w.detail(2,()=>{
      dryingBowls(shelf,plan)
      bowlStack(cart,-.239,.8094,.19,5,.108,'blue',.7)
      bowlStack(cart,.042,.8094,.16,7,.109,'enamel',.4)
    })
    return
  }
  broth(pot,plan,steam)
  f.w.detail(2,()=>{
    prepFood(f,a,c,plan)
    toppings(cart,c,plan)
    const r=rng(seed*3329+1763)
    for(let i=0;i<trays;i++){
      const x=-.563+i*.218+r(-.006,.008),z=-.083+r(-.027,.073)
      prepared(shelf,x,.8594,z,i+seed)
    }
    if(plan.finish)dryingBowls(shelf,plan)
    if(plan.clean)bowlStack(shelf,.531,.8594,-.047,plan.clean,.105,'blue',seed*.25)
    for(let i=0;i<bundles;i++){
      freshBundle(shelf,-.401,1.23915+floor(i*.5)*.05004,-.064+i%2*.117,i,wrapper.key,signs)
    }
    const table=(x,z,angle,heading,second)=>{
      if(!heading)return
      const p=f.child(x,tableY+.00046,z,angle)
      serve(p,heading,seed+(second?1:0),signs)
      if(heading!=='used')bowlHeat(p,plan,steam,second)
      tableTraces(p,heading,seed,second)
    }
    table(tableX-.078,front+.027,.15,plan.front,false)
    table(tableX-.132,back-.031,-.29,plan.back,true)
  })
}
