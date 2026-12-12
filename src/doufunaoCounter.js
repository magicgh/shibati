import { M, PI, TAU, cos, sin, tint } from './math.js'
import { aluminium, cylinder, turned } from './interiorProps.js'
import { bowl, contact, steelCan } from './noodlePottery.js'
import { grid } from './humanMesh.js'
import { fillDressing } from './doufunaoFood.js'
import { cruet } from './doufunaoBottles.js'

const cream=0xe1dbbc,glaze=0xeadfc6,blue=0x2e3d50
const steel=0xb3b1a8

function wrap(f,ink,name,y,h,r0,r1,span,n=12){
  if(!ink)return
  const point=(u,r,y)=>{
    const t=(u-.5)*span
    return [r*sin(t),y,-r*cos(t)]
  }
  for(let i=0;i<n;i++){
    const u=i/n,v=(i+1)/n
    f.face(point(u,r0,y),point(v,r0,y),point(v,r1,y+h),point(u,r1,y+h),
      M.sticker,cream,[.843,.881,.991,.982],ink(name,u,0,v-u,1))
  }
}

function shaker(f,ink,name){
  const pepper=name==='pepper',r=pepper?.032:.035,h=pepper?.109:.101
  const color=pepper?0xcabfa5:0xd8d5bf
  contact(f,0,.00072,0,.031,0x8c826d)
  turned(f,0,0,0,[[0,.027,.55],[.009,r,.93],[h-.02,r,.94],[h-.005,r*.825,1.03],[h,.024,.89]],color,M.plain,16)
  wrap(f,ink,name,.029,.034,r+.0005,r+.0005,.75*PI,6)
  const cap=pepper?0x956649:steel
  cylinder(f,0,h-.003,0,.026,.017,cap,M.metal,14,.025)
  cylinder(f,0,h+.014,0,.025,.002,cap,M.plain,16,.023)
  for(let i=0;i<6;i++){
    const a=i*TAU/6
    const p=j=>[.011*cos(a)+.002*cos(j*TAU/6),h+.01619,.011*sin(a)+.002*sin(j*TAU/6)]
    f.face(p(0),p(1),p(2),p(3),M.plain,0x40352a)
    f.face(p(3),p(4),p(5),p(0),M.plain,0x40352a)
  }
}

// A few drops caught on the chipped rolled edge of the chilli basin.
// Interpolate the radius of its polygonal rim to keep each run on the glaze.
function oilStains(f,r,h){
  const angle=PI/12
  for(const [a,span,drop] of [[-.463,.039,.024],[-.526,.018,.009],
    [.871,.018,.012],[2.97,.024,.016],[3.19,.016,.012]]){
    const band=[
      [h-drop,r*(1.005-.204*Math.max(0,drop-.09*h)/(.91*h-.024)),.43],
      [h-.007,r*1.005,.71],[h-.004,r*1.004,.66],
      [h,r*.997,1.07],[h+.001,r*.947,.94],[h-.006,r*(.95-.0018/(h-.017)),.72]
    ]
    const p=(j,s)=>{
      const [y,d,w]=band[j],t=a+span*(w*s+.21*cos(j+a))
      const k=t-Math.floor(t/angle)*angle-.5*angle
      const radius=d*cos(angle*.5)/cos(k)+(j<4?.00036:-.00033)
      return [radius*sin(t),y+(j===4?.00029:0),-radius*cos(t)]
    }
    for(let j=0;j<band.length-1;j++){
      f.face(p(j,-1),p(j,1),p(j+1,1),p(j+1,-1),M.plain,
        j===3?0xa95416:0x9a4316,[.81,1.16,.91,.803])
    }
  }
}

function basin(f,ink,r,kind){
  const q=kind==='oil',height=r*.792
  const profile=[[0,.527*r,.53],[.006,.552*r,.65],[.024,.797*r,.85],
    [height*.91,r,.959],[height,.993*r,1.045],[height,.95*r,.95],
    [.017,.65*r,.57],[.017,.01,.48]]
  if(!q){
    aluminium(f,profile,steel,20)
    // Spun stock pots have a folded lip and a shallow tooling rib. The
    // darker line underneath is also visible against the white tabletop.
    const d=height*.91
    const y=d-.011,rad=r*(1-.203*.011/(d-.024))
    turned(f,0,0,0,[[y-.002,rad-.0009,.61],[y,rad+.001,.88],
      [y+.0015,rad+.0016,1.12],[y+.0027,rad+.001,.84]],0x999781,M.glass,20)
    turned(f,0,0,0,[[height-.005,r-.00039,.53],[height-.003,r+.0012,.88],
      [height-.001,r+.0015,1.16],[height+.00061,r,1.11],[height+.00045,r*.949,.86]],0xc5c1ae,M.glass,20)
  }else{
    turned(f,0,0,0,profile,0xe7e3ce,M.plain,24)
    for(let j=0;j<4;j++){
      const g=f.child(0,0,0,PI*j/2)
      wrap(g,ink,'bowl',.024,height*.91-.024,.801*r,1.005*r,PI/2,6)
    }
    f.w.detail(3,()=>oilStains(f,r,height))
    turned(f,0,0,0,[[height-.004,1.004*r,.92],[height,.997*r,1.02],[height+.001,.947*r,1]],blue,M.plain,24)
  }
  return height
}

// The shallow, pressed scoop sits in a trough in the pile. Its back edge
// forms the throat of the handle. Keep that throat and the bearing on the
// inner lip fixed even as a bowl empties and the handle tilts more steeply.
function dipper(f,rise,r,kind,sample,phase){
  const oil=kind==='oil',wood=kind==='beans',small=kind==='ginger'
  const enamel=kind==='garlic'||small
  const material=wood?M.wood:enamel?M.plain:M.glass
  const colour=wood?0x87603a:small?0xbba275:enamel?0xd8d2b8:steel
  const edge=wood?0xb88c59:enamel?0xf2eccf:0xdfddce
  const bowl=oil?0x913911:wood?0x8d6238:enamel?0xd6c699:0xa4a390
  const n=oil?16:12
  const long=r*.243,wide=r*.174,centre=r*.348
  const lift=sample(0,centre)+.0007
  const rolled=wood?.00156:small?.00078:.00115
  const dish=(t,v)=>[wide*v*cos(t),lift+long*(-.162+.299*v*v+.161*v*sin(t)),centre+long*v*sin(t)]
  for(let i=0;i<n;i++){
    const a=TAU*i/n,b=TAU*(i+1)/n
    f.face(dish(a,0),dish(a,.64),dish(b,.64),dish(b,.64),material,bowl,[.782,.87,.96,.94])
    f.face(dish(a,.64),dish(a,1),dish(b,1),dish(b,.64),material,bowl,[.914,1.12,1.028,.78])
    f.bar(dish(a,1),dish(b,1),rolled,material,edge,4)
    if(oil&&i<8)f.bar(dish(a,.866),dish(b,.866),.00054,M.plain,0x9c4317,3)
  }
  const nose=centre+long,neck=dish(PI*.5,1)[1]
  // At the seam the edge of a rotated 20-sided bowl can be more than
  // a millimetre inside its nominal radius. Find the actual chord so the
  // small return under the spoon lands on the glaze, not in the air.
  const china=kind==='garlic'||kind==='pickle'
  const lip=china?.962:small?.963:oil?.947:.949
  const radial=china?cos(PI/20)/cos(phase%(TAU/20)-PI/20):1
  const bearing=lip*r*radial
  const high=rise+(china?0:small?.00022:oil?.001:.00045)
  // Fold the stamped blank back under itself at the bearing.
  const crease=(x,h)=>[x,high+h,bearing]
  f.face(crease(-.002,0),crease(.002,0),crease(.002,rolled),crease(-.002,rolled),material,colour,.64)
  const width=small?.00315:wood?.0067:.0048
  const length=small?.041:wood?.051:oil?.078:.06
  const back=small?.029:wood?.041:oil?.061:enamel?.046:.049
  const bottom=(k)=>{
    const eased=Math.max(0,k-1)
    const tilt=eased*(.86+.14*eased)
    return [neck+(high+rolled-neck)*Math.min(k,1)+back*tilt,
      nose+(bearing-nose)*Math.min(k,1)+eased*length]
  }
  const point=(u,k)=>{
    const [y,z]=bottom(k)
    const w=width*(.946+.614*Math.max(0,k-1)**2)*(1-9.7*Math.max(0,k-1.92))
    return [u*w,y-.00024*(1-u*u),z]
  }
  const stops=[0,.24,.86,1,1.124,1.407,1.63,1.708,1.791,1.851,1.92,2]
  const gap=k=>wood||enamel?0:k===1.708?.433:k===1.791?.41:0
  for(let j=1;j<stops.length;j++){
    const a=stops[j-1],b=stops[j]
    if(gap(a)||gap(b)){
      // Punch through the metal instead of painting a dark dot. Thin
      // return edges around each slot pick up the light at a grazing view.
      for(const side of [-1,1]){
        const p=point(gap(a)*side,a),q=point(gap(b)*side,b)
        f.face(point(side,a),point(side,b),q,p,material,colour,[.961,1.02,.93,.84])
        f.bar(p,q,.0004,M.glass,0x605b4d,3)
      }
    }else f.face(point(-1,a),point(1,a),point(1,b),point(-1,b),material,colour,[.733,.936,1.127,.861])
    for(const s of [-1,1])f.bar(point(s,a),point(s,b),rolled,material,s>0?edge:colour,3)
  }
}

// At this size a tea bowl doubles as the small pot for 姜米. The narrow
// brown foot and the pair of hand-dipped celadon rings are visible in use.
function gingerDish(g,r){
  const h=.037
  turned(g,0,0,0,[[0,.018,.523],[.004,.018,.661],[.008,.025,.84],
    [.019,.037,.98],[h-.002,r,1.054],[h,r,1.06],[h,.964*r,1],
    [.01,.019,.631],[.009,.001,.573]],0xabc0ae,M.plain,20)
  turned(g,0,0,0,[[0,.0184,.641],[.003,.01835,.834]],0x675134,M.plain,16)
  turned(g,0,0,0,[[h-.0035,r-.00041],[h-.002,r+.00034],[h,r+.00026],[h+.00022,.963*r]],0x335750,M.plain,20)
  return h
}
export function dressing(f,ink,remaining,seed,greens){
  cruet(f.child(.025,0,.283,-.187),ink,'vinegar',remaining)
  cruet(f.child(.134,0,.302,.123),ink,'soy',remaining)
  shaker(f.child(.236,0,-.106,.286),ink,'pepper')
  shaker(f.child(.329,0,-.122,-.084),ink,'salt')
  const bowls=[
    ['oil',.067,.011,.116,-.325],['pickle',.303,.052,.085,.386],
    ['garlic',.302,.248,.078,.54],['beans',.526,.073,.107,1.087],
    ['onion',.534,-.144,.092,1.83],['ginger',.158,.159,.047,-.466]
  ]
  for(const [i,[kind,x,z,r,angle]] of bowls.entries()){
    const g=f.child(x,0,z,angle),china=kind==='garlic'||kind==='pickle'
    contact(g,0,.00063,0,r*(china?.468:.602),0x918677)
    const ginger=kind==='ginger'
    const phase=china?i*.21:0
    const h=ginger?gingerDish(g,r):china?bowl(g,0,0,0,r,'blue',.19,phase,20):basin(g,ink,r,kind)
    // Refill the chopped greens and ginger in small batches. The oil and
    // garlic pots are set out once and run visibly lower towards closing.
    const refilled=(kind==='onion'||ginger)&&remaining<.481
    const level=.632+remaining*.203+.022*sin(seed+i*3.85)+(refilled?.111:0),y=h*level
    // Intersect each bowl profile at the actual liquid line. The enamel
    // basin flares continuously. Porcelain changes slope at 60 percent.
    const shoulder=.6*r*.737
    const radius=ginger?.019+(.964*r-.019)*(y-.01)/(h-.01):
      china?r*(.78036+.18164*(y-shoulder)/(h-shoulder)):
      r*(.65+.3*(y-.017)/(h-.017))
    const c=g.child(0,y,0)
    const sample=fillDressing(c,radius,kind,ink,seed+61*i,refilled?remaining+.481:remaining,greens,phase)
    dipper(c,h-y,r,kind,sample,phase)
  }
}

export function paperCup(f,ink,n=20){
  contact(f,0,.00078,0,.0524,0xaca084)
  cylinder(f,0,0,0,.05,.006,cream,M.plain,n,.052,false)
  cylinder(f,0,.006,0,.052,.058,glaze,M.plain,n,.074,false)
  for(let i=0;i<4;i++)wrap(f.child(0,0,0,i*PI/2),ink,'bowl',.012,.045,.0549,.07196,PI/2,n/4)
  turned(f,0,0,0,[[.064,.074,.82],[.066,.076,1],[.068,.074,1.08],
    [.067,.071,1],[.014,.05,.71]],glaze,M.plain,n)
  cylinder(f,0,.013,0,.05,.002,cream,M.plain,16)
}

export function bowlStack(f,n,ink){
  const g=f.child(.523,0,.285,-.233)
  paperCup(g,ink)
  for(let i=1;i<n;i++){
    const p=g.child(.0016*sin(i),.0078*i,.0012*cos(i*.7))
    turned(p,0,0,0,[[.057,.0718,.63],[.064,.074,.91],[.065,.076,1.08],[.067,.075,.87]],cream,M.plain,14)
    if(i===n-1){
      turned(p,0,0,0,[[.067,.075,.91],[.067,.071,.96],[.013,.05,.55]],glaze,M.plain,16)
      cylinder(p,0,.011,0,.05,.002,tint(glaze,.75),M.plain,16)
    }
  }
}

export function spoonCup(f){
  const g=f.child(.535,0,-.313)
  contact(g,0,.00078,0,.051,0x93856d)
  steelCan(g,0,0,0,.053,.089,0x8f9391,16)
  const spoon=[[0,.005,0],[.086,.005,0],[.097,.009,.002],
    [.109,.014,.007],[.122,.0175,.01],[.134,.017,.009],[.143,.013,.006],[.148,.008,.003],[.15,.0004,.001]]
  // Held loosely in a cup. The stems touch its raised bottom, and individual
  // spoons lean at different angles without leaving the ring at the top.
  for(let i=0;i<8;i++){
    const p=g.child(0,0,0,TAU*i/8+.19*sin(i*2.8)-.09*cos(i*3.14))
    const offset=.021+.008*cos(i*2),slope=.18+.132*cos(i*4.26)
    const twist=.419*sin(1.3+i*7.83),C=cos(twist),S=sin(twist)
    function at(u,j){
      const [dy,width,belly]=spoon[j],t=1-2*u
      const x=width*t,z=belly*(1-t*t)
      return [x*C-z*S,.04108+dy*(1+.041*sin(i*1.56)),offset+dy*slope+x*S+z*C]
    }
    grid(p,6,spoon.length-1,M.plain,i%3?0xe2deca:0xeae1ce,(u,v,k,j)=>[
      ...at(u,j),.836+.106*v+.065*Math.abs(u*2-1)
    ])
    for(let j=3;j<spoon.length;j++)for(const u of [0,1]){
      p.bar(at(u,j-1),at(u,j),.00091,M.plain,0xeee8d7,3)
    }
  }
}
