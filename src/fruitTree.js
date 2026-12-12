import { M, TAU, PI, rng, sin, cos, max, min, clamp, smooth, floor, tint, unit, abs, mix } from './math.js'
import { colorMix } from './humanMesh.js'
import { grid } from './fruitSurface.js'
import { contact, leaf, pile, lining, melons } from './fruitBasket.js'

// Radius, relative height, sun-facing colour and a second, less ripe colour.
// Width and height vary independently, with a distinct contour for each crop.
const fruit={
  orange:[.043,.909,0xff7611,0xe7a22b],
  cherry:[.0168,.95,0x9f1315,0xdd4630],
  loquat:[.0267,1.166,0xf7b23e,0xe28918],
  peach:[.046,.972,0xe9b46f,0xffd090],
  pear:[.046,1.13,0xb39739,0xd9be6f],
  plum:[.034,.99,0x96ae41,0x467c3e],
  melon:[.121,1.035,0x729441,0x94ae58],
  tomato:[.045,.832,0xc6321c,0xe55323],
  pomelo:[.087,1.08,0xe1c253,0xb4bb42],
  apple:[.044,.949,0xb72923,0xea7243],
}
const regular=[[-1,.004],[-.78,.639],[-.31,.976],[.24,.991],[.675,.8],[.924,.416],[.968,.199],[.821,.003]]
const profiles={
  apple:[[-.899,.006],[-.993,.38],[-.79,.654],[-.321,.89],[.251,1],[.713,.894],[.979,.581],[.902,.273],[.711,.012]],
  pomelo:[[-1,.009],[-.933,.494],[-.658,.874],[-.26,1],[.188,.944],[.571,.709],[.857,.43],[1.046,.216],[1.07,.008]],
  orange:[[-1,.005],[-.866,.581],[-.48,.908],[-.06,1],[.432,.946],[.79,.674],[.947,.326],[.926,.146],[.834,.003]],
  plum:regular,
  tomato:[[-1,.006],[-.827,.66],[-.25,1],[.36,.968],[.758,.818],[.927,.51],[.89,.217],[.693,.004]],
  peach:[[-1,.009],[-.711,.738],[-.124,.958],[.48,.969],[.853,.733],[1.014,.418],[.946,.211],[.713,.003]],
  pear:[[-1,.006],[-.855,.667],[-.57,.92],[-.112,1],[.296,.88],[.647,.652],[.916,.449],[1.029,.236],[.884,.005]],
  cherry:[[-1,.007],[-.699,.713],[.066,1],[.803,.744],[.95,.366],[.68,.006]],
  loquat:[[-1,.008],[-.864,.671],[-.271,1],[.434,.883],[.94,.583],[1.07,.137],[.968,.008]]
}
const radial=(a,r)=>[r*cos(a),r*sin(a)]

// A pale pith ring, uneven red flesh, and seeds lying flush with the cut.
// "point" maps the face to a halved fruit or a cut wedge on the vendor's dish.
export function cutFace(f,point,r,segments,angle,start,rand,normal){
  const whole=angle>=TAU-.01
  const inner=whole?.007:0
  const rings=[[inner,0xf16553],[.245,0xed473f],[.51,0xd83432],[.68,0xd9382f],
    [.8,0xe5403b],[.849,0xf39870],[.897,0xf4dbac],[.963,0xd9dfac],[.98,0x9eb76b],[1,0x336134]]
  const wave=rand(.12,5.91)
  grid(f,segments,rings.length-1,M.skin,0xd44339,(u,v,i,j)=>{
    const a=start+u*angle
    let [k,c]=rings[j]
    if(j&&j<7)k+=.009*sin(a*6+wave)+.006*sin(11*a-.51*j)
    if(j<6)c=colorMix(c,0xffac84,.22*max(0,cos(3*a+wave+k*2))**6)
    const p=point(k*cos(a),0,k*sin(a))
    return [...p,rand(.91,1.065),tint(c,rand(.957,1.042)),normal,.51+.47*k*cos(a),.51+.47*k*sin(a)]
  },whole)
  // Staggering inner and outer seeds preserves the white heart of the fruit.
  const count=whole?32:10
  for(let k=0;k<count;k++){
    const a=start+angle*(.047+.906*(k+rand(.07,.88))/count)
    const d=k%3?rand(.53,.739):rand(.334,.48)
    const x=d*cos(a),z=d*sin(a)
    const t=a+rand(-.54,.54),l=rand(.026,.043),w=rand(.011,.019)
    const c=rand()<.15?0xf9d19a:rand()<.65?0x411e14:0x2b1811
    const seed=(i,j)=>point(x+i*l*cos(t)-j*w*sin(t),.004+.005*(1-abs(i)),z+i*l*sin(t)+j*w*cos(t))
    f.face(seed(-1,0),seed(-.31,-1),seed(.43,-.79),seed(1,0),M.plain,c,[.52,.88,.97,.72])
    f.face(seed(-1,0),seed(-.31,1),seed(.43,.79),seed(1,0),M.plain,tint(c,1.46))
  }
}

// Longitude follows irregular striations in the rind. A buff field spot marks
// the side resting on the soil. No spherical placeholder or texture decal.
function melon(f,item,shape,point,cut,rng0,base){
  const bands=floor(rng0(8,12)),cols=bands*5,rows=cut?7:13
  const ripple=rng0(0,TAU),spot=rng0(0,TAU)
  const radius=item.r
  grid(f,cols,rows,M.skin,base,(u,v,i)=>{
    const b=PI*(v*(cut?.5:1)-.5),t=TAU*u
    const a=t+(.051*sin(7*b+.31+ripple+3*t)+.039*cos(13*b+7*t)+.019*cos(32*b+9*t))*cos(b)
    const stripe=u*bands*TAU+rng0(-.31,.32)+.34*cos(t*4+b*8.21)
    const line=smooth(-.52,.253,cos(stripe)+.14*cos(stripe*3+b*4))
    const k=max(.002,cos(b))*(1+.009*cos(4*t-b*3.61)+.006*sin(7*t+.56))
    const p=point(k*cos(a),sin(b),k*sin(a))
    const ground=smooth(.797,.978,.76*cos(a-spot)*cos(b)-.64*sin(b))
    const c=colorMix(colorMix(base,0x214c27,line*.97),0xe5d07c,ground*.77)
    const occlusion=contact(item,p[0]/radius,p[1]/(radius*shape),p[2]/radius)
    const ao=occlusion*(.62+.43*smooth(-.94,.31,p[1]/radius))
    return [...p,ao*rng0(.928,1.041),tint(c,.924+.136*cos(a*17+b*7))]
  },true)
  if(cut){
    const normal=unit(point(0,1/(shape*shape),0))
    cutFace(f,point,radius,cols,TAU,0,rng0,normal)
  }else{
    let p=point(0,.954,0)
    for(let i=0;i<5;i++){
      const t=(i+1)/5
      const q=point(.36*t*t,1+.33*t-.14*t*t,.14*sin(t*4))
      f.bar(p,q,.0046-i*.00055,M.wood,i>2?0x756344:0x696f25,5,.004-i*.0005)
      p=q
    }
    f.bar(point(0,1.024,0),point(.022,1.033,.007),.0086,M.wood,0x745222,7,.0077,1)
  }
}

function calyx(f,kind,r,point,stemHeight,rich,rand){
  const tomato=kind==='tomato',pear=kind==='pear',cherry=kind==='cherry',orange=kind==='orange'
  const green=tomato?0x476731:orange?0x657c32:cherry?0x73853d:0x746036
  const socket=point(0,stemHeight,0)
  if(tomato||orange){
    const lobes=tomato?6:5
    const h=tomato?1.028:.968
    const w=tomato?.234:.094
    const collar=(a,r,y)=>point(r*cos(a),y,r*sin(a))
    for(let i=0;i<lobes;i++){
      const a=TAU*i/lobes+rand(-.12,.16),length=tomato?rand(.434,.776):rand(.138,.26)
      const k=tomato?.916:.922
      const tip=collar(a-.19,length,h+rand(-.032,.078))
      const root=point(0,stemHeight+.049,0)
      const mid=collar(a,.75*length,h+.026)
      for(const side of [-1,1]){
        const l=collar(a+side*.53,w,k)
        f.face(root,l,tip,mid,M.skin,green,[.55,.77,side>0?.86:1.08,.93])
      }
    }
  }
  const twig=pear||cherry||kind==='apple'||rand()<.3
  const len=cherry?rand(.023,.047):pear?rand(.014,.029):twig?rand(.012,.026):rand(.003,.008)
  const stemBase=point(.014,stemHeight+.013,0)
  const s=cherry?.00094:tomato?.0037:orange?.00268:.00197
  const end=point(.086+len*.29/r,stemHeight+len/r+.056,-.14)
  const mid=point(.078+.082*len/r,stemHeight+.61*len/r+.076,.073)
  const stem=pear?0x664226:cherry?0x7e7636:tomato||orange?green:0x765234
  f.bar(stemBase,mid,s,M.plain,tint(stem,.88),3,s*.79)
  f.bar(mid,end,s*.8,M.plain,stem,3,s*.66,cherry?false:1)
  if(!cherry&&!tomato&&rich&&rand()<(orange?.39:.19)){
    const l=rand(.052,.093)
    const a=f.child(...mid,rand(0,TAU))
    leaf(a,l,l*rand(.33,.58),rand(.062,.42),rand)
    if(rand()<.41)leaf(a.child(0,0,0,2.64),l*.82,l*.33,rand(.06,.41),rand)
  }
  // Dark dried flower scar, especially distinct at the end of a loquat.
  if(kind==='loquat'){
    const c=point(0,-1.017,0)
    for(let i=0;i<4;i++){
      const a=TAU*i/4
      f.face(c,point(.051*cos(a-.57),-1.015,.051*sin(a-.57)),
        point(.17*cos(a),-1.002,.17*sin(a)),point(.048*cos(a+.57),-1.015,.048*sin(a+.57)),
        M.plain,0x674828)
    }
  }
}

function whole(f,item,kind,shape,cut){
  const rand=rng(item.seed),radius=item.r
  const yaw=cut?PI*.5+rand(-.14,.13):rand(-PI,PI)
  const angle=cut?rand(.715,.859):kind==='melon'?rand(-1.43,1.44):
    kind==='pomelo'?rand(-.36,.44):kind==='apple'?rand(-.47,.49):
    kind==='loquat'?rand(.7,2.69):kind==='pear'?rand(-.54,.54):rand(-1.16,1.16)
  const c=cos(yaw),s=sin(yaw),u=cos(angle),v=sin(angle)
  const point=(x,y,z)=>{
    const k=(x*u+y*v)
    return [radius*(k*c+s*z),radius*shape*(y*u-x*v),radius*(z*c-k*s)]
  }
  const g=f.child(item.x,item.y+.036,item.z)
  const base=tint(colorMix(fruit[kind][2],fruit[kind][3],rand()),rand(.91,1.065))
  if(kind==='melon'){
    melon(g,item,shape,point,cut,rand,base)
    return
  }
  const peach=kind==='peach',tomato=kind==='tomato',soft=kind==='cherry'||kind==='loquat'
  const sections=profiles[kind]
  const raised=item.h>item.r*1.1
  const rich=raised||item.contacts.length<6
  // Fruit supporting the next layer is mostly hidden, except for its edge.
  // Retain the full profile, contact shading and the detailed display layer.
  const buried=!raised&&item.contacts.some(p=>p.y>.56&&p.cover>.58)
  const count=tomato?(rich?12:9):kind==='cherry'?7:soft?8:peach?12:rich?11:9
  const n=buried?(soft?6:8):count
  const phase=rand(-PI,PI),freq=tomato?5:kind==='orange'?8:3
  const seam=peach||kind==='plum',plump=tomato?.054:kind==='orange'?.018:.025
  const mark=rand(-1,.8),sun=rand(0,TAU)
  const green=kind==='orange'?rand(-.62,.74):0
  const shade=(x,y,z)=>{
    const oc=contact(item,x,y,z)
    return oc*(.383+.71*smooth(-.91,.42,y))
  }
  grid(g,n,sections.length-1,M.skin,base,(u,v,i,j)=>{
    const a=TAU*u,bump=cos(freq*a+phase)*plump
    const [h,k]=sections[j]
    const furrow=seam?max(0,cos(a))**39:0
    const l=k*(1+bump+.028*cos(2*a-h)-furrow*(peach?.146:.075))
    const p=point(l*cos(a)+.05*(h+.03)*k,h+.013*l*cos(a*3),l*sin(a))
    let ao=shade(p[0]/radius,p[1]/(radius*shape),p[2]/radius)
    if(j===sections.length-1)ao*=.29
    if(j===sections.length-2)ao*=.78
    if(seam)ao*=1-furrow*.216
    let col=base
    const warmth=smooth(-.61,.93,cos(a-sun)*k+mark*.37+h*.181)
    if(peach)col=colorMix(col,0xd93d3b,warmth*.83)
    else if(kind==='apple')col=colorMix(col,0xf3c866,.56*warmth+.096*cos(5*a+h*.4))
    else if(kind==='pomelo')col=colorMix(col,0x94ab3f,.34*warmth)
    else if(kind==='plum')col=colorMix(col,0xcfc354,warmth*.67)
    else if(kind==='cherry')col=colorMix(col,0xff7e36,warmth*.41)
    else if(kind==='orange'){
      const greenish=smooth(.01,.99,h*.57+warmth*.46+green)
      col=colorMix(colorMix(col,0xffc333,warmth*.47),0x728535,greenish*.87)
    }
    else if(kind==='loquat')col=colorMix(col,0xe66f12,warmth*.43)
    else if(kind==='pear')col=colorMix(col,0xeac984,warmth*.64)
    else if(tomato)col=colorMix(col,0xadb335,smooth(.61,1,h+warmth*.16)*.47)
    return [p[0],p[1],p[2],ao*rand(.926,1.052),col]
  },true)
  if(rich||kind==='cherry'){
    // Keep the leaf and stem pose independent of the fruit tessellation.
    for(let i=n*sections.length;i<count*sections.length;i++)rand()
    f.w.detail(2,()=>calyx(g,kind,radius,point,sections.at(-1)[0],rich,rand))
  }
}

// Smaller soft fruit is wrapped in a second, low basket so it can be picked up
// without spilling. The baskets are tightly wedged inside the wooden produce box.
function punnet(f,rad,seed,fill){
  const r=rng(seed)
  const rim=.063,pan=f.child(0,.034,0)
  const n=28
  // Fold the split bamboo rim into the profile. Independent tubes along
  // each segment would leave small gaps and many hidden faces.
  grid(pan,n,7,M.wood,0xb99356,(u,v,i,j)=>{
    const a=TAU*u
    let extent=(.84+j*.034)*rad+((i+j)%2===0?.0018:0)
    let y=j*.0136,c=0xbe985d
    if(j===4){extent=rad+.001;y=rim-.011;c=0x805a3e}
    if(j===5){extent=rad+.003;y=rim-.006;c=0xb17d4d}
    if(j===6){extent=rad+.001;y=rim+.002;c=0xd6b482}
    if(j===7){extent=rad-.005;y=rim-.001;c=0xb38652}
    return [extent*cos(a),y,extent*sin(a),.59+.44*v,tint(c,j<6?r(.83,1.1):1)]
  },true)
  pan.bar([0,0,0],[0,.006,0],rad*.85,M.wood,0x5f3b24,16,rad*.88,1)
  const diameter=rad*1.76
  const amounts=Math.max(13,floor((diameter/.214)**2*(19+23*fill)))
  const cherries=pile(diameter,diameter,.0168,.962,amounts,seed+351,true)
  for(const item of cherries)whole(pan.child(0,-.027,0),item,'cherry',.962,false)
  // Two scuffed leaves from the orchard, tossed over the rim.
  for(let i=0;i<2;i++){
    const a=r(0,TAU)
    leaf(pan.child(.74*rad*sin(a),rim+.002,.74*rad*cos(a),a-PI),.069,.029,r(-.24,.12),r)
  }
}

// The two halves of the bamboo carrying pole need round packing. Set the
// support plane once, then remove fruit from the top without rearranging it.
export function basketFruit(f,kind,radius,fill,seed){
  const [r,shape]=fruit[kind]
  const load=kind==='pomelo'?.346+.418*fill:.495+.612*fill
  const amount=max(4,Math.round((radius/r)**2*load))
  const pieces=pile(2*radius,2*radius,r,shape,amount,seed,true)
  const g=f.child(0,-.036,0)
  for(const item of pieces)whole(g,item,kind,shape,false)
}

export function fruitLoad(f,kind,width,depth,fill,seed){
  let [r,shape]=fruit[kind]
  if(kind==='cherry'){
    const nx=max(1,floor(width/.21)),nz=max(1,floor(depth/.21))
    const dx=(width-.053)/nx,dz=(depth-.046)/nz
    const radius=min(.131,min(dx,dz)*.471)
    const positions=[]
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const x=(i-(nx-1)*.5)*dx,z=(j-(nz-1)*.5)*dz
      positions.push({x,z,r:radius})
      punnet(f.child(x,0,z),radius,seed+603*i+43*j,fill)
    }
    lining(f,width,depth,positions)
    return
  }
  if(r>.10&&depth<.55)r=.105
  const w=width-.027,d=depth-.029
  const maxLoad=r>.10?.772:kind==='loquat'?.86:kind==='tomato'?.913:1.083
  const amount=max(2,Math.round(w*d/(PI*r*r)*maxLoad*(.212+.788*fill)))
  const pieces=kind==='melon'?melons(w,d,r,shape,amount,seed):pile(w,d,r,shape,amount,seed)
  lining(f,width,depth,pieces)
  let cut=null
  if(kind==='melon'){
    let score=-Infinity
    for(const p of pieces){
      const value=-p.z+p.y*2.78-.12*abs(p.x)
      if(value>score){score=value;cut=p}
    }
  }
  for(const item of pieces)whole(f,item,kind,shape,item===cut)
}
