import { M, TAU, PI, rng, sin, cos, max, min, clamp, smooth, floor, tint, unit, abs, mix } from './math.js'
import { colorMix } from './humanMesh.js'
import { grid } from './fruitSurface.js'
import { contact, leaf, pile, lining, melons } from './fruitBasket.js'

// Radius, relative height, sun-facing colour and a second, less ripe colour.
// Width and height vary independently, with a distinct contour for each crop.
// Orange is the winter navel orange, mandarin the loose-skinned tangerine.
const fruit={
  orange:[.041,.955,0xf07510,0xf8901c],
  mandarin:[.03,.79,0xf37d12,0xf99a1e],
  persimmon:[.035,.8,0xe55a16,0xf07a1c],
  cherry:[.0168,.95,0x9f1315,0xdd4630],
  loquat:[.0267,1.166,0xf7b23e,0xe28918],
  peach:[.04,.972,0xe9d29c,0xe2cb90],
  pear:[.046,1.13,0xb39739,0xd9be6f],
  plum:[.024,.97,0x8fae4a,0x6c973d],
  melon:[.121,1.035,0x729441,0x94ae58],
  tomato:[.045,.832,0xc6321c,0xe55323],
  pomelo:[.08,.98,0xe9c540,0xd6c241],
  apple:[.044,.949,0xb72923,0xea7243],
}
const regular=[[-1,.004],[-.78,.639],[-.31,.976],[.24,.991],[.675,.8],[.924,.416],[.968,.199],[.821,.003]]
const profiles={
  apple:[[-.899,.006],[-.993,.38],[-.79,.654],[-.321,.89],[.251,1],[.713,.894],[.979,.581],[.902,.273],[.711,.012]],
  pomelo:[[-.97,.009],[-1,.3],[-.88,.66],[-.58,.93],[-.16,1],[.24,.95],[.54,.8],[.77,.6],[.92,.42],[1.03,.27],[1.09,.13],[1.1,.008]],
  orange:[[-.96,.005],[-.995,.12],[-.93,.42],[-.7,.76],[-.35,.96],[.04,1],[.44,.95],[.76,.74],[.95,.42],[.995,.13],[.975,.004]],
  mandarin:[[-.86,.005],[-.95,.24],[-.82,.61],[-.48,.92],[-.04,1],[.4,.95],[.73,.76],[.93,.46],[.98,.2],[.9,.05],[.86,.004]],
  persimmon:[[-.9,.005],[-.985,.28],[-.88,.65],[-.52,.93],[-.06,1],[.4,.97],[.74,.8],[.93,.52],[.985,.27],[.93,.08],[.9,.004]],
  plum:regular,
  tomato:[[-1,.006],[-.827,.66],[-.25,1],[.36,.968],[.758,.818],[.927,.51],[.89,.217],[.693,.004]],
  peach:[[-1,.009],[-.711,.738],[-.124,.958],[.48,.969],[.853,.733],[1.014,.418],[.946,.211],[.713,.003]],
  pear:[[-1,.006],[-.855,.667],[-.57,.92],[-.112,1],[.296,.88],[.647,.652],[.916,.449],[1.029,.236],[.884,.005]],
  cherry:[[-1,.007],[-.699,.713],[.066,1],[.803,.744],[.95,.366],[.68,.006]],
  loquat:[[-1,.008],[-.864,.671],[-.271,1],[.434,.883],[.94,.583],[1.07,.137],[.968,.008]]
}
// Phones drop every other sample of the longer profiles.
const sparse=sections=>sections.length<10?sections:sections.filter((p,i)=>i===0||i%2===1||i===sections.length-1)
// Catmull-Rom between profile samples. A close view of a pile shows the
// silhouette of each fruit, so the desktop build doubles the rings.
function refine(sections,steps){
  if(steps<2)return sections
  const out=[],n=sections.length
  for(let i=0;i<n-1;i++){
    const a=sections[max(0,i-1)],b=sections[i],c=sections[i+1],d=sections[min(n-1,i+2)]
    for(let k=0;k<steps;k++){
      const t=k/steps,t2=t*t,t3=t2*t
      out.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3)))
    }
  }
  out.push([...sections[n-1]])
  for(const p of out)p[1]=max(.002,p[1])
  return out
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
  const fine=!f.w.compact
  const bands=floor(rng0(8,12)),cols=bands*(fine?8:5),rows=cut?(fine?12:7):(fine?24:13)
  const ripple=rng0(0,TAU),spot=rng0(0,TAU),flame=rng0(0,TAU)
  const radius=item.r
  grid(f,cols,rows,M.skin,base,(u,v,i)=>{
    const b=PI*(v*(cut?.5:1)-.5),t=TAU*u
    const a=t+(.051*sin(7*b+.31+ripple+3*t)+.039*cos(13*b+7*t)+.019*cos(32*b+9*t))*cos(b)
    // Dark stripes with ragged, flame-like edges on a pale green ground.
    const ragged=.34*cos(t*4+b*8.21)+(fine?.2*sin(b*15+t*5+flame)+.11*sin(b*27-t*9+flame):0)
    const stripe=u*bands*TAU+rng0(-.31,.32)*(fine?.4:1)+ragged
    const line=fine?smooth(-.3,.12,cos(stripe)+.14*cos(stripe*3+b*4)):
      smooth(-.52,.253,cos(stripe)+.14*cos(stripe*3+b*4))
    const k=max(.002,cos(b))*(1+.009*cos(4*t-b*3.61)+.006*sin(7*t+.56))
    const p=point(k*cos(a),sin(b),k*sin(a))
    const ground=smooth(.797,.978,.76*cos(a-spot)*cos(b)-.64*sin(b))
    const c=colorMix(colorMix(base,0x1e4524,line*.97),0xe5d07c,ground*.77)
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

// Height of the upper skin at a given radius, read from the lathe profile.
function crown(sections){
  const top=sections.filter(([h])=>h>0).sort((a,b)=>a[1]-b[1])
  return k=>{
    for(let i=1;i<top.length;i++)if(k<=top[i][1]){
      const [h0,k0]=top[i-1],[h1,k1]=top[i]
      return h0+(h1-h0)*(k-k0)/max(1e-6,k1-k0)
    }
    return top.at(-1)[0]
  }
}

function calyx(f,kind,r,point,stemHeight,rich,rand,surface){
  const tomato=kind==='tomato',pear=kind==='pear',cherry=kind==='cherry'
  const citrus=kind==='orange'||kind==='mandarin'
  const green=tomato?0x476731:citrus?0x6b7a34:cherry?0x73853d:0x746036
  if(kind==='persimmon'){
    // Four broad, papery sepals lie flat over the shoulder, curling at
    // the tips. A short woody stub rises from their centre.
    const twist=rand(0,TAU),c=tint(rand()<.5?0x5d5a2e:0x6b6034,rand(.86,1.1)),hub=[]
    for(let i=0;i<4;i++){
      const a=twist+TAU*i/4+rand(-.1,.1),length=rand(.42,.54),width=rand(.17,.22)
      const at=(t,side)=>{
        const d=.05+t*length,half=width*sin(PI*min(1,.12+t*.88))**.6*(1-.3*t)
        const b=a+side*half/d
        return point(d*cos(b),surface(d)+.022+(side?0:.012)+.3*max(0,t-.7)**2,d*sin(b))
      }
      hub.push(at(0,0))
      for(let k=0;k<4;k++){
        const t=k/4,q=(k+1)/4,col=k>2?colorMix(c,0x5a4426,.6):c
        f.face(at(t,-1),at(q,-1),at(q,0),at(t,0),M.skin,col,[.62+.08*k,.7+.08*k,.8+.08*k,.72+.08*k])
        f.face(at(t,0),at(q,0),at(q,1),at(t,1),M.skin,tint(col,.9),[.72+.08*k,.8+.08*k,.7+.08*k,.62+.08*k])
      }
    }
    f.face(hub[0],hub[1],hub[2],hub[3],M.skin,tint(c,.8))
    const base=point(0,surface(.05)+.03,0)
    f.bar(base,point(.03,surface(.05)+.2,.02),r*.085,M.wood,0x4a3b26,5,r*.07,1)
    return
  }
  if(tomato||citrus||kind==='pomelo'){
    const lobes=tomato?6:5,pomelo=kind==='pomelo'
    const h=tomato?1.028:stemHeight-.006
    const w=tomato?.234:pomelo?.06:.1
    const collar=(a,r,y)=>point(r*cos(a),y,r*sin(a))
    for(let i=0;i<lobes;i++){
      const a=TAU*i/lobes+rand(-.12,.16),length=tomato?rand(.434,.776):pomelo?rand(.1,.14):rand(.16,.24)
      const k=tomato?.916:surface(w)+.004
      const tip=collar(a-.19,length,tomato?h+rand(-.032,.078):surface(length)+.008)
      const root=point(0,stemHeight+(pomelo?.025:.049),0)
      const mid=collar(a,.75*length,h+.026)
      for(const side of [-1,1]){
        const l=collar(a+side*.53,w,k)
        f.face(root,l,tip,mid,M.skin,tomato?green:tint(pomelo?0x6a6a2f:green,rand(.75,1.05)),[.55,.77,side>0?.86:1.08,.93])
      }
    }
  }
  // Oranges, pomelos and peaches are clipped close to the skin.
  const clipped=kind==='orange'||kind==='pomelo'||kind==='peach'
  const twig=pear||cherry||kind==='apple'||kind==='mandarin'||!clipped&&rand()<.3
  const len=cherry?rand(.023,.047):pear?rand(.014,.029):twig?rand(.012,.026):rand(.003,.008)
  const stemBase=point(.014,stemHeight+.013,0)
  const s=cherry?.00094:tomato?.0037:citrus?.0024:kind==='pomelo'?.0042:.00197
  const end=point(.086+len*.29/r,stemHeight+len/r+.056,-.14)
  const mid=point(.078+.082*len/r,stemHeight+.61*len/r+.076,.073)
  const stem=pear?0x664226:cherry?0x7e7636:tomato?green:citrus||kind==='pomelo'?0x5f6530:0x765234
  f.bar(stemBase,mid,s,M.plain,tint(stem,.88),3,s*.79)
  f.bar(mid,end,s*.8,M.plain,stem,3,s*.66,cherry?false:1)
  // Mandarins are sold with a sprig to show they were picked this week.
  if(!cherry&&!tomato&&rich&&rand()<(kind==='mandarin'?.34:kind==='orange'?.12:kind==='pomelo'?.25:.19)){
    const l=rand(.052,.093)*(kind==='pomelo'?1.25:1)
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

// Segments around each fruit. Phones keep the earlier coarse counts.
const around={orange:18,mandarin:14,persimmon:16,peach:18,apple:18,pear:16,pomelo:26,
  tomato:16,plum:12,loquat:12,cherry:9}

function whole(f,item,kind,shape,cut){
  const rand=rng(item.seed),pose=rng(item.seed^40503),radius=item.r,fine=!f.w.compact
  const yaw=cut?PI*.5+rand(-.14,.13):rand(-PI,PI)
  const angle=cut?rand(.715,.859):kind==='melon'?rand(-1.43,1.44):
    kind==='pomelo'?rand(-.36,.44):kind==='apple'?rand(-.47,.49):
    kind==='mandarin'||kind==='persimmon'?rand(-.4,.4):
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
  const citrus=kind==='orange'||kind==='mandarin'||kind==='pomelo'
  const raised=item.h>item.r*1.1
  const rich=raised||item.contacts.length<6
  // Fruit supporting the next layer is mostly hidden, except for its edge.
  // Retain the full profile, contact shading and the detailed display layer.
  const buried=!raised&&item.contacts.some(p=>p.y>.56&&p.cover>.58)
  const sections=fine?refine(profiles[kind],!buried&&radius>=.03?2:1):sparse(profiles[kind])
  const coarse=tomato?(rich?12:9):kind==='cherry'?7:soft?8:peach?12:rich?11:9
  const count=fine?around[kind]:coarse
  const n=buried?(fine?max(10,count>>1):soft?6:8):count
  const phase=rand(-PI,PI),freq=tomato?5:kind==='mandarin'?10:kind==='orange'?8:3
  const seam=peach||kind==='plum',plump=tomato?.054:kind==='mandarin'?.022:citrus?.012:.025
  const mark=rand(-1,.8),sun=rand(0,TAU)
  // Plums come as the green, bloomed crisp plum or the purple-red kind.
  const purple=kind==='plum'&&rand()<.36
  const bloom=rand(.3,1),spots=rand(0,TAU)
  const shade=(x,y,z)=>{
    const oc=contact(item,x,y,z)
    return oc*(.383+.71*smooth(-.91,.42,y))
  }
  const last=sections.length-1
  grid(g,n,last,M.skin,base,(u,v,i,j)=>{
    const a=TAU*u,bump=cos(freq*a+phase)*plump
    const [h,k]=sections[j]
    const furrow=seam?max(0,cos(a))**39:0
    const square=kind==='persimmon'?.042*cos(4*a+phase):0
    const l=k*(1+bump+square+.028*cos(2*a-h)-furrow*(peach?.146:.075))
    const p=point(l*cos(a)+.05*(h+.03)*k,h+.013*l*cos(a*3),l*sin(a))
    let ao=shade(p[0]/radius,p[1]/(radius*shape),p[2]/radius)
    if(j===last)ao*=.29
    else if(j===last-1)ao*=fine?.62:.78
    else if(j===last-2&&fine)ao*=.86
    if(seam)ao*=1-furrow*.216
    let col=base
    const warmth=smooth(-.61,.93,cos(a-sun)*k+mark*.37+h*.181)
    // Broad, soft blotches and finer speckle, both fixed to the skin.
    const mottle=sin(3*a+2.1*h+phase)*cos(2*a-3.3*h+mark)
    const fleck=sin(11*a+7*h+spots)*sin(7*a-9*h+phase)
    if(peach){
      // Cream ground, a speckled carmine blush and a greener shoulder in shade.
      const blush=clamp(warmth*.95+.25*fleck*warmth+.12*mottle)
      col=colorMix(colorMix(col,0xc6c88a,.35*smooth(.2,-.8,cos(a-sun))),0xc8323d,blush*.86)
    }else if(kind==='apple')col=colorMix(col,0xf3c866,.56*warmth+.096*cos(5*a+h*.4))
    else if(kind==='pomelo'){
      col=colorMix(colorMix(col,0xa9a83a,.22*smooth(.4,1,h)+.08*mottle),0xf5cf4a,.3*warmth)
      col=colorMix(col,0x8d7d2c,.6*smooth(.9,1.03,h))
    }else if(kind==='plum'){
      col=purple?colorMix(colorMix(0x6e2135,0x9b2f3c,warmth),0x3b1626,.35*smooth(.3,-.9,cos(a-sun))):
        colorMix(col,0xc6c35a,warmth*.42)
      // A waxy bloom, wiped away in patches by handling.
      col=colorMix(col,purple?0x8c7d98:0xc5d0b8,bloom*.34*smooth(-.3,.6,mottle+.5))
    }
    else if(kind==='cherry')col=colorMix(col,0xff7e36,warmth*.41)
    else if(kind==='orange'||kind==='mandarin'){
      col=colorMix(colorMix(col,0xffa52a,warmth*.3+.08*mottle),0xc9580c,.16*smooth(.2,1,fleck))
      // The navel and the dried stem button are darker and drier.
      if(kind==='orange')col=colorMix(col,0xa8641e,.7*smooth(-.9,-.98,h))
      col=colorMix(col,0x9b8a34,.55*smooth(.9,.985,h))
    }else if(kind==='persimmon'){
      col=colorMix(colorMix(col,0xf59a2a,.35*warmth+.1*mottle),0xb8401a,.3*smooth(-.5,-.95,h))
      col=colorMix(col,0xcf8a2a,.4*smooth(.86,.97,h))
    }
    else if(kind==='loquat')col=colorMix(col,0xe66f12,warmth*.43)
    else if(kind==='pear')col=colorMix(colorMix(col,0xeac984,warmth*.64),0x9a7d38,.18*smooth(.4,1,fleck))
    else if(tomato)col=colorMix(col,0xadb335,smooth(.61,1,h+warmth*.16)*.47)
    return [p[0],p[1],p[2],ao*rand(.95,1.035),col]
  },true)
  if(rich||kind==='cherry')f.w.detail(2,()=>calyx(g,kind,radius,point,sections.at(-1)[0],rich,pose,crown(sections)))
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
  const amount=min(f.w.compact?90:150,max(4,Math.round((radius/r)**2*load)))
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
  const amount=min(f.w.compact?130:200,max(2,Math.round(w*d/(PI*r*r)*maxLoad*(.212+.788*fill))))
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
