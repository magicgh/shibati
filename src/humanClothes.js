import { lowShoe, sandal } from './footwear.js'
import { print, textile } from './wardrobe.js'
import { button, fastening } from './tailoring.js'
import { apronSkirt, uniformDetails } from './uniform.js'
import { grip, hand, wristRing } from './humanHands.js'
import { shoulderTowel } from './humanPorter.js'
import { grid, colorMix } from './humanMesh.js'
import { M, abs, clamp, cos, floor, max, min, mix, sin, smooth, tint, PI, TAU } from './math.js'
import { line, oval, rings, surface } from './model.js'

const seg=lod=>[18,12,8,6][lod]
const sideOf=i=>2*i-1

// Follow a crease or some piping along an existing garment profile.
function section(rows,y){
  let j=1
  while(j<rows.length-1&&rows[j][1]<y)j++
  const a=rows[j-1],b=rows[j],k=clamp((y-a[1])/max(.00001,b[1]-a[1]))
  return [mix(a[0],b[0],k),y,mix(a[2],b[2],k),mix(a[3],b[3],k),mix(a[4],b[4],k),mix(a[5]??1,b[5]??1,k)]
}
function seam(f,rows,y0,y1,c,n){
  const band=[section(rows,y0),section(rows,y1)]
  for(const row of band){row[3]+=.0043;row[4]+=.0043}
  rings(f,band,M.cloth,c,n)
}

// Break up rigid circular highlights with alternating pleats. The most
// pronounced folds are at the knees, elbows, cuffs and tucked-in waist.
function fabric(f,rows,c,n,lod,kind,seed){
  if(lod>=2)return rings(f,rows,M.cloth,c,n)
  const creaseY=kind==='leg'?-.429:kind==='arm'?-.286:.092
  const tight=kind!=='body'
  const d=tight?.079:.12
  surface(f,rows.length,n,(i,a)=>{
    const [x,y,z,w,r,ao=1]=rows[i]
    const phi=seed*6.3
    const t=i/(rows.length-1)
    const strength=sin(t*PI)**.61
    const crease=max(0,1-abs(y-creaseY)/d)
    const tension=sin(a*3+phi+y*18)+.68*sin(a*4-3*y+phi)
    const flow=cos(a*6-2.1*y+phi)+.42*cos(a*8+6*y)
    const ripple=sin(a*2+y*94+phi)*(.45+.55*abs(sin(a)))
    const tuck=(.022*flow+.013*tension+.054*crease*ripple)*strength
    const pivot=tight?.0043:.004
    return [x+w*cos(a)*(1+tuck),y+pivot*strength*(tension*.43+crease*flow*.57),
      z+r*sin(a)*(1+tuck),ao*(1+1.4*tuck)]
  },M.cloth,c)
}

function shoe(f,p,lod,side){
  const work=p.footwear==='canvas'||!p.footwear&&p.gear===4&&p.porter
  const casual=p.footwear?p.footwear==='trainer':p.style===0||p.style===1||p.motif===2
  const slip=p.footwear==='cloth'||p.footwear==='loafer'||p.footwear==='rubber'
  const open=p.footwear==='sandal'
  const canvas=p.porter||p.role==='repair'?(p.variant>.38?0x747344:0x575e3d):p.feminine?0x78726b:0x434953
  const white=casual&&p.shoe&&(p.shoe>>16)>0xa0
  const upper=work?canvas:casual?(p.shoe||(p.style===1?0xa3937f:0x404853)):
    p.footwear==='cloth'?p.feminine?0x363036:0x252529:p.footwear==='rubber'?0x323433:p.style===4?0x5b3429:0x322e29
  const rubber=work?0x413f2d:white?0xe2ded3:casual?0xb1a896:p.footwear==='cloth'?0x807766:0x3d362d
  const n=work&&lod===0?22:[16,12,8,6][lod]
  const size=p.feminine?.935:1
  // The overshoe tapers towards the toes, with a raised instep and heel.
  const layers=[
    [.001,.001,.045,.118,.51],[.005,.002,.049,.121,.7],
    [.019,.002,.049,.121,1],[.027,.001,.048,.12,.91],
    [.033,.001,.048,.119,.91],[.048,-.002,.048,.117,1],
    [.061,-.012,.047,.104,1],[.078,-.026,.045,.088,1],
    [.099,-.037,.042,.073,.92],[.112,-.047,.041,.059,.81],
    [.117,-.047,.035,.046,.64],[.116,-.044,.018,.027,.45]
  ]
  function row([y,z,w,d,shade],a){
    const k=sin(a),u=cos(a)
    const length=Math.sign(k)*abs(k)**.86
    const rise=max(0,k)**4*.006
    return [size*(w*Math.sign(u)*abs(u)**.76*(1+k*.104)-.003*side*k*k),y+rise,(z+length*d)*size,shade]
  }
  if(lod<=1)surface(f,4,n,(i,a)=>row(layers[i],a),M.plain,rubber)
  const rows=lod===0?layers.slice(3):lod===1?[3,5,7,9,11].map(i=>layers[i]):[0,5,8,11].map(i=>layers[i])
  if(open)sandal(f,p,lod,n,row,layers,side,size)
  else if(slip)lowShoe(f,p,lod,n,row,layers,side,upper,rubber)
  else surface(f,rows.length,n,(i,a)=>row(rows[i],a),work?M.cloth:M.plain,upper)
  if(work&&lod<=1)canvasShoe(f,lod,n,row,layers,upper,rubber)
  // The underside comes into view on toe-off. Close it against the sole
  // perimeter, including the small upsweep at the front of each shoe.
  const sole=tint(rubber,.51)
  surface(f,2,n,(j,a)=>{
    const [x,y,z]=row(layers[0],a),k=j?1:.001
    return [x*k,.0008+(y-.0008)*k,z*k,.69+.21*j]
  },M.plain,sole)
  if(lod===0){
    for(let i=-5;i<=5;i++){
      const z=i*.018,span=.037*size*Math.sqrt(1-(z/.119)**2)
      const y=.0006+.006*max(0,z/.119)**4
      for(const sign of [-1,1]){
        f.bar([span*sign,y,z*size],[.003*sign,y,z*size-.009],.001,M.plain,tint(sole,.67),4)
      }
    }
    if(work||open||slip)return
    const lace=casual?tint(rubber,1.07):tint(upper,1.72)
    for(let i=0;i<4;i++){
      const y=.069+.0098*i,z=(.083-.015*i)*size
      line(f,[[-.026,y-.009,z],[0,y,z+.002],[.026,y-.009,z]],.0021,M.cloth,lace,4)
    }
    line(f,[[side*.043,.026,-.052],[side*.047,.046,-.012],
      [side*.049,.043,.049],[side*.042,.027,.077]],.0022,M.cloth,tint(upper,1.17),4)
    if(casual)line(f,[[side*.044,.038,-.062],[side*.05,.055,-.024],[side*.047,.054,.041]],.0041,M.cloth,
      white?[0x2f4f9a,0xa8332c,0x2c6f68,0x3a3a40][floor(p.variant*4)]:rubber,4)
  }
}

// Worn green canvas work shoes. Sample the upper directly for the welt,
// rubber toe, eyelet panels and lacing so they all flex with the same shoe.
function canvasShoe(f,lod,n,row,layers,upper,rubber){
  const binding=0xa99572
  const point=(index,a,d=.0014)=>{
    const i=Math.floor(index),t=index-i
    const p=row(layers[i],a),q=row(layers[i+1],a)
    const top=smooth(5.1,8.2,index)*max(0,sin(a))**2
    return [mix(p[0],q[0],t)+d*cos(a),mix(p[1],q[1],t)+d*top,
      mix(p[2],q[2],t)+d*sin(a)*(1-.69*top)]
  }
  grid(f,n,1,M.cloth,binding,(u,v)=>point(3.11+.85*v,u*TAU,.00096),true)
  const cap=lod?5:10
  function toe(u,v){
    const a=PI*.5+.831*(2*u-1)*(1-.177*v)
    const index=2.43+v*(.79+2.55*sin(u*PI)**.68)
    return point(index,a,.00292)
  }
  grid(f,cap,lod?3:6,M.plain,tint(rubber,1.31),(u,v)=>{
    const p=toe(u,v)
    return [...p,.863+.21*v]
  },false,[0,0,1])
  if(lod)return
  const rim=Array.from({length:cap+1},(_,i)=>toe(i/cap,1))
  line(f,rim,.0015,M.cloth,binding,4)
  grid(f,n,1,M.plain,0x343225,(u,v)=>point(2.53+.39*v,u*TAU,.00111),true)
  grid(f,n,1,M.cloth,tint(upper,.739),(u,v)=>point(9.53+.59*v,u*TAU),true)
  const eye=(sign,j,d)=>point(6.58+.683*j,PI*.5+sign*(.405+.042*j),d)
  const lace=tint(upper,1.29)
  line(f,[eye(-1,0,.0036),point(6.58,PI*.5,.00541),eye(1,0,.0036)],.00236,M.cloth,lace,5)
  for(const sign of [-1,1]){
    grid(f,5,5,M.cloth,tint(upper,1.06),(u,v)=>{
      const a=PI*.5+sign*(.194+.184*v+u*(.975+.652*v))
      return point(6.09+3.28*v-1.54*u*(1-v),a,.00241)
    },false,[sign*-1,.71,0])
    for(let j=0;j<4;j++){
      const a=eye(sign,j,.00185),b=eye(sign,j,.00347)
      f.bar(a,b,.00478,M.metal,0x837e6a,6,.00457,true)
      f.bar(b,eye(sign,j,.00378),.00295,M.plain,0x242318,5,.00294,true)
    }
    for(let j=0;j<3;j++){
      const high=sign===1?.0088:.006
      const strand=[eye(sign,j,.0036),point(6.918+.683*j,PI*.5,high),
        eye(-sign,j+1,.0036)]
      line(f,strand,.0026,M.cloth,lace,5)
    }
    const knot=point(8.6,PI*.5,.00731)
    const bow=[eye(sign,3,.00378),knot]
    for(let j=1;j<=8;j++){
      const t=j/8,x=(1-cos(t*TAU))*.0171
      bow.push([knot[0]+x*sign,knot[1]-.42*x+.00263*sin(PI*t),knot[2]+.0054*sin(TAU*t)+.007*sign*t])
    }
    bow.push(point(8.07,PI*.5+.548*sign,.00631),point(7.89,PI*.5+.962*sign,.00718))
    line(f,bow,.00212,M.cloth,lace,4)
  }
}

const legWeave=p=>p.legPrint??(p.cut==='work'?print.oil:p.cut==='denim'||p.cut==='rolled'?print.denim:print.twill)

// Lengthwise tape down the outer seam of track trousers.
function legTape(f,p,profile,point,angle){
  for(const k of [-1,1]){
    grid(f,1,profile.length-1,M.cloth,p.legStripe,(u,v,i,j)=>{
      const q=point(profile[j],angle+k*.105-(u-.5)*.09,.0011)
      q[4]=tint(p.legStripe,.94+.06*u);q[7]=textile(print.plain,profile[j][1],true)
      return q
    })
  }
}

// A lighter trouser leg for the middle distance, with the same folds as
// fabric() but keeping the weave and any tape down the side.
function trouserFar(f,p,rows,n,lod,seed,side){
  const weave=legWeave(p),phi=seed*6.3
  const point=(row,a,extra=0)=>{
    const [x,y,z,w,r,ao=1]=row
    const t=clamp((y-rows[0][1])/max(.001,rows.at(-1)[1]-rows[0][1]))
    const strength=sin(t*PI)**.61
    const crease=max(0,1-abs(y+.429)/.079)
    const tension=sin(a*3+phi+y*18)+.68*sin(a*4-3*y+phi)
    const flow=cos(a*6-2.1*y+phi)+.42*cos(a*8+6*y)
    const ripple=sin(a*2+y*94+phi)*(.45+.55*abs(sin(a)))
    const tuck=(.022*flow+.013*tension+.054*crease*ripple)*strength
    return [x+(w*(1+tuck)+extra)*cos(a),y+.0043*strength*(tension*.43+crease*flow*.57),
      z+(r*(1+tuck)+extra)*sin(a),ao*(1+1.4*tuck),p.pants,null,a/TAU,textile(weave,y,true)]
  }
  grid(f,n,rows.length-1,M.cloth,p.pants,(u,v,i,j)=>point(rows[j],u*TAU),true)
  if(p.legStripe)legTape(f,p,rows.slice(1,-2),point,side===1?0:PI)
}

// The front of a trouser leg is stretched over the kneecap. Shorter,
// deeper folds gather at the back of the bend and above the shoe. The
// piping and the pocket follow that same profile when the knee flexes.
function trouserLeg(f,p,rows,n,side){
  const hem=rows[1][1],weave=legWeave(p)
  const seed=p.variant*TAU+side*1.213
  const profile=rows.slice()
  for(const y of [hem+.034,hem+.056,hem+.092,-.557,-.504,-.47,-.459,-.442,
    -.431,-.405,-.381,-.365,-.289,-.213,-.141]){
    if(y<=hem||profile.some(r=>abs(y-r[1])<.006))continue
    const j=profile.findIndex(r=>r[1]>y)
    profile.splice(j,0,section(rows,y))
  }
  function point(row,a,extra=0){
    const [x,y,z,w,d,ao=1]=row
    const c=cos(a),s=sin(a),front=max(0,s)
    const key=y+.437
    const knee=max(0,1-(key/.112)**2)**2
    const cuff=max(0,1-((y-hem-.048)/.072)**2)**2
    const taut=front*front
    const lean=sin(a*3+seed+7*y)+.76*cos(a*6-11*y)
    const transverse=sin(139*key+3.89*c+seed)+.437*cos(181*key+5*s)
    const ankle=sin(122*y+2*a+1.28*sin(7*a))+.57*cos(175*y+4.84*c)
    const gather=(.00489*transverse*knee*(1-.76*taut)+.00361*cuff*ankle)
    const ironed=p.cut==='pleated'||p.cut==='wide'
    const edge=ironed?.00543*max(0,1-4.6*abs(c))*front:0
    const roll=gather*(ironed?.6:1)+.00217*lean+edge
    const tuck=clamp((y-hem)*73)*clamp((.041-y)*13)
    const r=extra+roll*tuck
    const px=x+c*(w+r)
    const py=y+tuck*(.00353*lean+.0027*gather*140)
    const pz=z+s*(d+r)+.0123*knee*taut
    const scuff=(p.cut==='denim'||p.cut==='rolled'?.21:p.porter?.187:.093)*knee*front
    const wear=.071*max(0,c*side)**6+.06*cuff+.051*cos(a*4+3.11*y+seed)
    const tone=tint(p.pants,1+scuff+wear)
    const spatter=p.wet?.168*smooth(hem+.103,hem,y)*(.77+.227*sin(a*13+53*y)):0
    const dirt=tuck*cuff*(.084+.053*cos(7*a+2*seed))+spatter
    return [px,py,pz,ao*(.982+17.3*roll-spatter),colorMix(tone,0x7d694b,dirt),null,
      a/TAU,textile(weave,y,true)]
  }
  grid(f,n,profile.length-1,M.cloth,p.pants,(u,v,i,j)=>point(profile[j],u*TAU),true)
  const turned=p.cut==='rolled'||p.cut==='bermuda'
  const edgeColor=tint(p.pants,turned?1.377:.83)
  const cuffWidth=turned?.043:.014
  grid(f,n,turned?5:2,M.cloth,edgeColor,(u,v)=>{
    const q=point(section(rows,hem+.002+v*cuffWidth),u*TAU,turned?.0043+.0016*sin(PI*v):.00167)
    q[4]=edgeColor
    return q
  },true)
  for(const y of turned?[hem+.008,hem+.037]:[hem+.012]){
    grid(f,n,1,M.cloth,p.pants,(u,v)=>{
      const q=point(section(rows,y+.0017*v),u*TAU,turned?.0062:.0024)
      q[4]=tint(p.pants,turned?.793:1.194)
      return q
    },true)
  }
  const angle=side===1?0:PI
  const edge=profile.slice(1,-3).map(row=>point(row,angle,.00067))
  line(f,edge,.00151,M.cloth,tint(p.pants,.811),3)
  if(p.legStripe)legTape(f,p,profile.slice(1,-3),point,angle)
  if(p.cut==='work'){
    const panel=(u,v,d=0)=>{
      const y=-.231-.125*v+.006*sin(PI*u)
      const a=angle+side*(u-.5)*1.523
      const q=point(section(rows,y),a,.004+.007*sin(PI*u)*sin(PI*v)+d)
      q[4]=tint(p.pants,.894)
      return q
    }
    grid(f,8,6,M.cloth,p.pants,(u,v)=>panel(u,v))
    grid(f,8,2,M.cloth,p.pants,(u,v)=>{
      const q=panel(u,v*.31,.0038)
      q[4]=tint(p.pants,1.14)
      return q
    })
    oval(f,...panel(.5,.211,.0064).slice(0,3),.0031,.0056,.0056,M.metal,0x756951,6)
  }
  if(p.style===0||p.style===3||p.cut==='denim'||p.cut==='pleated'){
    const welt=[]
    for(let i=0;i<=7;i++){
      const t=i/7
      const row=section(rows,-.196+.166*t)
      welt.push(point(row,angle+side*(.089+.61*t),.00167))
    }
    line(f,welt,.00287,M.cloth,tint(p.pants,.648),4)
  }
}

// The tibia and the two calf heads share exactly the same knee blend as
// the cropped fabric. A wider rolled hem sits around the leg at any pitch.
function calf(f,p,lod,sign,hem,width){
  const full=p.cut==='shorts'||p.cut==='bermuda'
  const rows=[[-.892,.021,.023,.002],[-.866,.029,.034,0],[-.846,.032,.036,-.001],
    [-.823,.031,.033,-.004],[-.796,.029,.031,-.002],[-.751,.033,.036,-.001],
    [-.688,.041,.041,-.006],[-.633,.048,.049,-.009],[-.581,.054,.054,-.011],
    [-.537,.052,.051,-.01],[-.49,.046,.049,-.004],[-.451,.045,.05,.003],
    [-.43,.047,.051,.006],[-.406,.049,.054,.003],[-.37,.052,.06,0],[-.322,.057,.063,0],[-.251,.06,.067,0]]
  const profile=rows.filter(([y],i)=>(i<4||y<hem+(full?.121:.108))&&(lod<=1||i%2===1||i===0))
  const socks=hem<-.793&&p.footwear!=='sandal'
  const tone=socks?0x56534b:p.skin
  grid(f,lod===0?18:lod===1?11:7,profile.length-1,socks?M.cloth:M.skin,tone,(u,v,i,j)=>{
    const [y,w,d,z]=profile[j],a=TAU*u,c=cos(a),s=sin(a)
    const crown=max(0,1-((y+.439)/.061)**2)**2
    const muscle=max(0,1-((y+.608)/.133)**2)**2
    const tendon=max(0,1-((y+.766)/.14)**2)
    const knob=max(0,1-((y+.853)/.027)**2)*c*c
    const relief=.0037*knob+.0041*muscle*(.91*c*c+.37*(-sign*c))+.0031*tendon*max(0,s)**6
    const side=c*(w*width+relief)
    const back=s*(d*width+relief)+.0048*crown*max(0,s)**3
    return [side,y,z+back,.96-.158*smooth(hem-.067,hem,y)-.05*knob,
      socks?tone:colorMix(tone,0x864e33,crown*.248+knob*.137),null,u,y*2]
  },true)
}

function legs(part,p,lod){
  const {feminine,build,pants,style,warm}=p
  const width=(feminine?1.015:1)*(.64+.36*build)
  const cut=p.cut==='wide'?1.36:p.cut==='pleated'?1.203:p.cut==='narrow'?.84:p.cut==='work'?1.181:
    p.cut==='crop'?1.124:p.cut==='rolled'?1.16:!p.cut&&feminine&&p.motif%2===1?.84:1
  const n=seg(lod)
  part('hip',f=>{
    const seat=[[0,-.081,-.012,.071,.062,.77],[0,-.066,-.012,.138*width,.09,.898],
      [0,-.027,-.012,.161*width,.106*width,.95],[0,.035,-.006,.154*width,.103*width,1],
      [0,.098,0,.145*width,.097*width,.77],[0,.109,0,.137*width,.083*width,.54]]
    if(lod<=2){
      const weave=legWeave(p)
      grid(f,n,seat.length-1,M.cloth,pants,(u,v,i,j)=>{
        const [x,y,z,a,b,ao]=seat[j],t=u*TAU
        return [x+a*cos(t),y,z+b*sin(t),ao,pants,null,u,textile(weave,y,true)]
      },true)
    }else rings(f,seat,M.cloth,pants,n)
    const belt=p.look?['open','pencil','post'].includes(p.top??p.look):style===2
    if(lod<=1&&belt&&!p.jacket){
      rings(f,[[0,.063,-.003,.164*width,.113*width],[0,.092,-.002,.16*width,.112*width]],M.plain,0x382b22,n)
      f.box(.003,.078,.111*width,.041,.029,.006,M.metal,0x867661)
      if(lod===0){
        line(f,[[.006,.067,.107*width],[.006,.022,.102*width],[.008,-.034,.096*width]],.0017,M.cloth,tint(pants,.66),4)
        for(const sign of [-1,1])f.box(.077*width*sign,.078,.096*width,.014,.036,.008,M.cloth,pants)
      }
    }
  })
  for(let i=0;i<2;i++){
    const sign=sideOf(i)
    part('thigh'+i,f=>{
      const hem=p.cut==='shorts'?-.355-.039*p.variant:p.cut==='bermuda'?-.523:
        p.cut==='rolled'?-.641-.051*p.variant:p.cut==='crop'?-.734:
        !p.cut&&warm&&p.style===4?-.756:-.855
      const a=.089*width,b=.106*build
      const short=p.cut==='shorts'||p.cut==='bermuda'
      const cuff=p.cut==='shorts'?1.273:p.cut==='bermuda'?1.251:cut
      const rows=[
        [hem-.006,.59*cuff,.45*cuff,.65],[hem,.68*cuff,.56*cuff,.96],
        [hem+.021,.685*cuff,.564*cuff,1],[hem+.046,.658*cuff,.562*cuff,.89],
        [hem+.072,.7*cuff,.6*cuff,.99],[-.665,.684*cut,.604*cut,.95],
        [-.594,.716*cut,.68*cut,1],[-.526,.687*cut,.635*cut,.97],
        [-.483,.689,.627,.88],[-.452,.737,.664,.99],
        [-.419,.724,.677,.93],[-.39,.768,.695,1],
        [-.342,.79,.734,.99],[-.264,.85,.833,.99],
        [-.178,.92,.936,1],[-.092,.965,1.025,.96],
        [-.031,.813,.876,.89],[.012,.704,.715,.76],[.045,.524,.566,.64]
      ].filter(([y],j)=>j<5||y>hem+.083).map(([y,r,d,ao],j)=>{
        const calf=clamp((y+.78)/.2)*clamp((-.426-y)/.153)
        const drape=j<5||y<=-.5?1:1+(short?.123:(cut-1)*.718)*smooth(-.102,-.398,y)
        return [.002*sign*calf,y,-.009*calf,a*r*drape,b*d*drape,ao]
      })
      if(lod===0)trouserLeg(f,p,rows,n,sign)
      else{
        const reduced=rows.filter((_,j)=>j===1||j===rows.length-1||j%(lod===1?2:lod===2?3:4)===0)
        if(lod<=2)trouserFar(f,p,reduced,n,lod,p.variant+sign*.21,sign)
        else fabric(f,reduced,pants,n,lod,'leg',p.variant+sign*.21)
        if(p.cut==='rolled'||p.cut==='bermuda')seam(f,rows,hem,hem+.043,tint(pants,1.296),n)
      }
      if(hem>-.8||lod<=1||p.footwear==='sandal')calf(f,p,lod,sign,hem,width)
    },'shin'+i,-.379,-.489)
    part('shoe'+i,f=>shoe(f,p,lod,sign))
  }
}

// The look names a style. The top names how that garment is cut and closed.
const tailoredTops=new Set(['open','pencil','check','plaid','repair','post','field','pea','polo','twill',
  'tailor','porter','hawker','blouse','suit','mao','camo','smock','leather','overshirt'])
const knitTops=new Set(['vest','cardigan','rib','sweater','pullover','turtle'])
const pocketedTops=new Set(['repair','field','post','mao','camo'])

function torso(part,p,lod){
  const {feminine,jacket,coat,style,build,shirt,skin,motif,age}=p
  const {look,pattern:dye=0}=p
  const top=p.top??look
  const strap=top==='singlet',vest=top==='vest',turtle=top==='turtle'
  const knit=knitTops.has(top)
  const frog=top==='traditional'||top==='mandarin'||top==='tunic'
  const sporty=top==='track'||top==='school'
  const polo=top==='polo'||sporty&&!jacket&&p.warm
  const zipTop=sporty&&!polo
  const suit=top==='suit',down=top==='down',mao=top==='mao'
  const layered=vest||top==='cardigan'
  // An unfastened front or the V of an old suit shows a second garment.
  const split=suit||!!p.open&&!polo
  const lower=mao||top==='smock'||top==='camo'
  const loose=p.loose??0,paunch=p.belly??0
  const long=top==='tunic'||top==='pea'||top==='cardigan'||suit||down&&feminine
  const mass=.56+.44*build
  const fill=(coat?.018:jacket?.01:0)*(down?1.7:1)
  const hip=(feminine?.187:.184)*mass+fill+.009*loose
  const waist=(feminine?.145:.155)*mass+fill+.009*age+.012*loose
  const chest=(feminine?.164:.182)*mass+fill+.006*loose
  const depth=(feminine?.116:.119)*mass+fill+.006*loose
  const tucked=!jacket&&!split&&(look?['open','pencil','post'].includes(top):style===2)
  const cropped=top==='leather'?.024:zipTop?.004:mao||top==='camo'?-.052:top==='smock'?-.068:null
  const hem=tucked?.067:long?-.102:cropped??(coat&&feminine?-.09:vest||strap?.042:
    (style===5?-.049:-.017)-.032*loose+.022*sin(p.variant*26))
  const puff=jacket&&(top==='quilt'||top==='padded'||!look&&(style===0||style===1))||down
  const rows=[
    [0,hem-.009,-.012,hip*.73,depth*.73,.54],[0,hem,-.011,hip,depth*1.068,.9],
    [0,hem+.012,-.011,hip*1.012,depth*1.081,1],
    [0,max(.042,hem+.03),-.006,hip*.98,depth*1.02,.92],
    [0,max(.082,hem+.045),.001,waist+.011,depth,.98],
    [0,.133,.004,waist+.003,depth*.975,.94],[0,.161,.005,waist,depth*.969,1],
    [0,.218,.004,waist+.005,depth,1],
    [0,.265,.007,chest*.944,depth*1.023,.99],
    [0,.314,feminine?.011:0,chest,depth*(feminine?1.094:1.022),.98],
    [0,.358,.001,chest*1.008,depth,.99],[0,.391,-.004,chest*1.003,depth*.941,.96],
    [0,.42,-.006,chest,depth*.822,.95],[0,.442,-.005,chest*.86,depth*.689,.95],
    [0,.46,-.002,chest*.567,depth*.612,.86],
    [0,.467,.003,.071,.063,.72],[0,.472,.003,.047,.046,.56]
  ]
  const carrier=p.porter&&p.gear===4
  for(const row of rows){
    const y=row[1],full=sin(PI*clamp((y-.009)/.378))
    row[2]+=paunch*full*.44
    row[4]+=paunch*full*.56
    if(strap){
      // Let the arm cover a scooped armhole. The shoulder web narrows
      // as it crosses the deltoid, leaving the rest of the arm bare.
      row[3]*=1-.258*smooth(.211,.36,y)*smooth(.472,.424,y)
      row[4]*=1-.047*smooth(.274,.348,y)
    }
    if(layered){row[3]+=.004;row[4]+=.006}
  }
  if(carrier){
    // A habitual curve below the shoulder blades, in addition to the
    // changing lean at the hips. Every button and seam follows these rows.
    for(const row of rows){
      const bend=sin(PI*clamp((row[1]-.065)/.386))
      row[2]-=.024*bend
      row[4]+=.009*bend
    }
  }
  if(tucked){
    rows[0]=[0,.059,-.002,.13*mass,.087*mass,.62]
    rows[1]=[0,.067,-.002,.143*mass,.094*mass,.85]
    rows[2]=[0,.083,-.002,.15*mass,.101*mass,.92]
    rows[3]=[0,.105,-.001,.159*mass,.114*mass,.97]
    rows[4]=[0,.122,.001,waist+.009,depth,1]
  }
  if(puff){
    // Down baffles are deeper and closer than the stitched cotton wadding.
    const pinch=down?.0072:.004,swell=down?.0052:.003
    for(let j=8;j>0;j--){
      const y=.004+j*.043
      if(y<hem+.02)continue
      const row=section(rows,y)
      row[3]-=pinch;row[4]-=pinch*.75;row[5]=down?.76:.816
      const next=rows.findIndex(v=>v[1]>=y)
      const a=section(rows,y-.018),b=section(rows,y+.018)
      for(const r of [a,b]){r[3]+=swell;r[4]+=swell}
      rows.splice(next,0,a,row,b)
      rows.sort((a,b)=>a[1]-b[1])
    }
    // A quilt line can land on an existing torso section.
    for(let i=rows.length-1;i>0;i--){
      if(rows[i][1]-rows[i-1][1]<.003)
        rows.splice((rows[i][5]??1)>(rows[i-1][5]??1)?i:i-1,1)
    }
  }
  const tailored=look?tailoredTops.has(top):!jacket&&(style===2||style===3||motif===4)
  const scarf=coat&&p.gear!==4&&(look?['padded','rib','quilt','pea','blouse','down','mao'].includes(top):motif!==0)
  const vee=tailored&&!mao||layered||top==='sprigs'||!look&&style===4
  const open=!scarf&&!split&&!mao&&(look?layered||jacket&&tailored||top==='repair':jacket&&(style===2||style===3||style===5))
  const drop=scarf?.019:layered?.143:frog?.022:strap?.093:top==='open'?.104:open?.092:split?.03:
    turtle?.018:jacket?.031:vee?.065:feminine?.048:.034
  const reach=layered?.105:strap?.088:frog?.067:polo?.071:turtle?.064:(feminine?.078:.076)+(jacket?.006:0)
  const neckline=(a)=>{
    const c=cos(a),s=sin(a),front=max(0,s)
    const depth=drop*(vee||open?front*max(0,1-abs(c)*1.42)**1.42:front**2.1)
    return [c*reach,.467-depth+.005*max(0,-s),.004+s*(.066+.019*front)+depth*.412]
  }
  const throatEdge=a=>{
    if(!open)return neckline(a)
    const c=cos(a),s=sin(a),front=max(0,s)
    return [.067*c,.469-.036*front**1.45+.003*max(0,-s),.004+s*(.064+.026*front)]
  }
  // Half-width of each open front. The suit is buttoned just above the
  // waist and falls away below it; a loose shirt or track top hangs apart.
  function gap(y,side){
    if(suit)return .0045+.083*smooth(.168,.455,y)**1.15+.031*smooth(.075,-.085,y)*(1+.25*side)
    return .041+.022*smooth(.08,.43,y)+.011*sin(p.variant*17+side*2.3+y*6)+.006*side*sin(p.variant*29)
  }
  // The same opening as an angle on each row of the garment.
  function parting(row,side){
    const y=row[1],w=mix(row[3],reach,smooth(.421,.472,y))
    return Math.asin(clamp(gap(y,side)/max(w,.012),0,.985))
  }
  const gridWidth=lod===0?carrier||layered?48:40:lod===1?24:lod===2?12:8
  const phi=6.283*p.variant
  const panelColor=top==='school'?p.stripe??0xe6e4dc:colorMix(shirt,0x18191d,.58)
  const yokeY=.371
  function sample(row,a,offset=0,layer=false){
    const [x,y,z,w,d,ao=1]=row
    const c=cos(a),s=sin(a),front=max(0,s)
    const tail=smooth(layered?.145:.228,.472,y),neck=smooth(.421,.472,y)
    const edge=neckline(a)
    const k=sin(PI*clamp((y-hem)/(.472-hem)))
    const belt=max(0,1-abs(y-.112)/.133)
    const armpit=max(0,1-abs(y-.288)/.111)*abs(c)**3
    const v=sin(a*5+5*y+phi)+.61*sin(a*8-3.7*y)
    const rumple=sin(98*y+2.61*sin(3*a)+phi)+.47*cos(147*y+4*a)
    const diagonal=cos(50*y+11*abs(c)+phi)*front
    const loaded=carrier?max(0,c)*smooth(.218,.429,y):0
    const tension=sin(12*a+71*y+1.12*cos(13*y)+phi)*loaded
    const wrinkle=k*(.0023*v+.0032*rumple*belt+.0037*armpit*diagonal)+.0027*tension
    const r=offset+wrinkle
    const x1=mix(x+w*c,edge[0],neck)+c*r
    const hang=(.0065*sin(3*a+phi)+.0047*cos(4*a-phi))*smooth(hem+.145,hem+.01,y)
    const y1=y+(edge[1]-.472)*tail+.0039*k*(v*.73+rumple*.47)+(tucked?0:hang)
    // The front facing spans the chest to the opening. A low V should
    // not dip back under the raised points of its own collar.
    const clothZ=mix(z+d*s,edge[2],neck)
    const bridge=smooth(.298,.386,y)*smooth(.468,.425,y)*front**7
    const z1=mix(clothZ,max(clothZ,edge[2]*.979),bridge)+s*r
    const crease=ao*(.98+6.2*wrinkle-.069*armpit)
    let col=layer?p.inner:zipTop&&y>yokeY?panelColor:shirt
    const rub=max(0,abs(c)-.82)*.371+.064*smooth(hem+.081,hem+.013,y)
    col=tint(col,1+rub+.021*v-.019*armpit)
    if(p.wet&&!carrier){
      const rain=smooth(.22,.453,y)*(.106+.067*sin(6*a+phi)*cos(24*y+phi))
      col=tint(col,1-rain-.08*smooth(hem+.073,hem+.01,y))
    }
    if(carrier&&lod<=1){
      const rub=loaded*max(0,1-abs(s)*1.274)
      const back=max(0,-s)**4*smooth(.138,.311,y)
      const damp=p.wet?.137*smooth(.137,.45,y):p.warm?.187*back+.21*armpit:0
      const patch=sin(12*a+41*y)*cos(23*a+36*y)
      const dust=smooth(.167,-.011,y)*(.13+.074*patch)
      col=tint(col,1+.101*rub+.037*patch-damp-dust)
      col=colorMix(col,0x8b7656,dust*.429)
    }
    return [x1,y1,z1,crease,col,null,a/TAU,textile(layer?p.innerPattern??print.plain:dye,y)]
  }
  apronSkirt(part,p,lod,section,rows,sample)
  function front(x,y,offset=.002){
    const row=section(rows,y),a=Math.acos(clamp((x-row[0])/row[3],-1,1))
    const q=sample(row,a,offset)
    return [q[0],q[1],q[2]]
  }
  // The outer garment runs around the back between the two front edges.
  // The garment beneath fills the opening and tucks under both edges.
  const outerRange=row=>{
    if(!split)return [0,TAU]
    const a=PI*.5+parting(row,-1)
    return [a,PI*2.5-parting(row,1)]
  }
  const innerRange=row=>[PI*.5-parting(row,1)-.07,PI*.5+parting(row,-1)+.07]
  function band(f,y,w,col,bump=.0019,plainBand=print.plain,layer=false){
    const closed=!split
    const range=layer?innerRange:outerRange
    const width=closed?gridWidth:layer?max(2,gridWidth>>3):gridWidth-(gridWidth>>3)
    grid(f,width,1,M.cloth,col,(u,v)=>{
      const row=section(rows,y+w*v),[a0,a1]=range(row)
      const q=sample(row,closed?u*TAU:mix(a1,a0,u),bump-(layer?.003:0),layer)
      q[4]=col
      q[7]=textile(plainBand,y+w*v)
      return q
    },closed)
  }
  // Flap over a patch pocket, buttoned through its point on a Mao suit.
  function flap(f,x0,x1,y,deep,pointed){
    const sign=Math.sign(x0+x1)
    const edge=(u,v)=>{
      const tip=pointed?.012*max(0,1-abs(2*u-1)*1.25):0
      return front(mix(x0,x1,u),y-v*(deep+tip),.0062+.0014*sin(PI*v))
    }
    grid(f,lod?3:7,lod?1:3,M.cloth,tint(shirt,.965),(u,v)=>{
      const q=edge(u,v),row=section(rows,y-v*deep)
      const a=Math.acos(clamp(mix(x0,x1,u)/row[3],-1,1))
      return [...q,.84+.15*v,tint(shirt,.965),null,a/TAU,textile(dye,y-v*deep)]
    },false,[0,0,1])
    if(lod)return
    line(f,Array.from({length:9},(_,j)=>edge(j/8,1)),.0013,M.cloth,tint(shirt,.62),3)
    line(f,Array.from({length:9},(_,j)=>{
      const [x,yy,z]=edge(.03+.94*j/8,.82)
      return [x,yy,z+.0006]
    }),.0006,M.cloth,tint(shirt,1.16),3)
    if(pointed)button(f,p,lod,front,(x0+x1)/2,y-deep-.004,.0058,.0079,true)
    else if(sign)button(f,p,lod,front,(x0+x1)/2,y-deep*.55,.0047,.0074,true)
  }
  function patchPocket(f,x0,x1,y0,y1,flapped){
    const c=tint(shirt,.94)
    const at=(u,v,d=0)=>front(mix(x0,x1,u),mix(y1,y0,v),.0048+d+.0016*sin(PI*u)*sin(PI*v))
    grid(f,lod?3:6,lod?2:5,M.cloth,c,(u,v)=>{
      const row=section(rows,mix(y1,y0,v))
      const a=Math.acos(clamp(mix(x0,x1,u)/row[3],-1,1))
      return [...at(u,v),.92+.06*v,c,null,a/TAU,textile(dye,row[1])]
    },false,[0,0,1])
    if(!lod){
      const seam=[]
      for(let j=0;j<=6;j++)seam.push(at(.03,.06+.9*j/6,.0006))
      for(let j=1;j<=6;j++)seam.push(at(.03+.94*j/6,.96,.0006))
      for(let j=1;j<=6;j++)seam.push(at(.97,.96-.9*j/6,.0006))
      line(f,seam,.00084,M.cloth,tint(shirt,1.15),3)
    }
    if(flapped)flap(f,x0-.003*Math.sign(x0),x1+.003*Math.sign(x1),y1+.009,.031,mao)
    else line(f,Array.from({length:7},(_,j)=>at(j/6,0,.0006)),.0022,M.cloth,tint(shirt,.76),4)
  }
  part('body',f=>{
    const profile=lod===0?rows.slice():lod===1?rows.filter((v,j)=>j<3||j%2===0||j>=rows.length-5):
      [hem-.009,hem,max(.074,hem+.012),.159,.31,.406,.439,.472].map(y=>section(rows,y))
    if(lod===0)for(let j=profile.length-1;j>0;j--){
      const a=profile[j-1],b=profile[j]
      if(b[1]-a[1]>.029)profile.splice(j,0,a.map((value,k)=>.5*(value+b[k])))
    }
    // A sharp colour change where the shoulder panel meets the body.
    if(zipTop&&lod<=1){
      const j=profile.findIndex(r=>r[1]>yokeY)
      profile.splice(j,0,section(profile,yokeY-.0004),section(profile,yokeY+.0004))
    }
    if(split){
      const inner=max(2,gridWidth>>3)
      grid(f,gridWidth-inner,profile.length-1,M.cloth,shirt,(u,v,i,j)=>{
        const [a0,a1]=outerRange(profile[j])
        return sample(profile[j],mix(a1,a0,u))
      })
      grid(f,inner,profile.length-1,M.cloth,p.inner,(u,v,i,j)=>{
        const [a0,a1]=innerRange(profile[j])
        return sample(profile[j],mix(a0,a1,u),-.0032,true)
      },false,[0,0,1])
    }else grid(f,gridWidth,profile.length-1,M.cloth,shirt,(u,v,i,j)=>sample(profile[j],TAU*u),true)
    if(lod<=1){
      if(!tucked)band(f,hem+.004,.006,tint(shirt,.78))
      if(split&&!tucked)band(f,hem+.004,.006,tint(p.inner,.8),.0019,print.plain,true)
      if(knit||strap||zipTop||top==='sport'||top==='leather'){
        band(f,hem+.003,strap?.016:.043,tint(zipTop?panelColor:shirt,.912),.0029,print.rib)
        band(f,hem+.007,.0025,tint(shirt,.76),.0032)
        if(knit)band(f,hem+.035,.003,tint(shirt,.77),.0036)
      }
      if(zipTop){
        // Piping between the shoulder panel and the body of a track top.
        const piping=top==='school'?shirt:p.stripe??0xe3ded2
        band(f,yokeY-.0035,.007,piping,.0026)
      }
      let kind=null
      if(split)kind=null
      else if(frog)kind='knot'
      else if(polo||top==='henley')kind='polo'
      else if(top==='leather'||zipTop)kind='zip'
      else if(tailored||top==='cardigan')kind='button'
      else if(jacket&&!knit)kind='zip'
      if(kind)fastening(f,p,lod,front,hem,kind,scarf)
      if(split)openFront(f,p,lod,profile)
      if(lod===0&&(jacket||tailored)){
        const yoke=[]
        for(let j=0;j<=20;j++){
          const a=PI*(1.142+.716*j/20)
          const q=sample(section(rows,.352+.021*cos(a)**2),a,.002)
          yoke.push(q.slice(0,3))
        }
        line(f,yoke,.0016,M.cloth,tint(shirt,.73),3)
      }
      for(const sign of [-1,1]){
        if(jacket&&!knit&&!lower&&!suit){
          const opening=[]
          for(let j=0;j<8;j++){
            const t=j/7
            opening.push(front(sign*(.129-.047*t),.168-.117*t,.0042))
          }
          line(f,opening,.0055,M.cloth,tint(shirt,.53),5)
          if(lod===0)line(f,opening.map(([x,y,z])=>[x+.004*sign,y,z+.0024]),
            .0033,M.cloth,tint(shirt,1.13),4)
        }
        if(lower)patchPocket(f,sign*.036,sign*.136,.03,.152,top!=='smock')
        if(suit){
          // Jetted hip pockets under a flap, and a welt on the left breast.
          flap(f,sign*.047,sign*.142,.064,.034,false)
          if(sign>0){
            const welt=(u,v)=>front(.07+.052*u,.322+.0105*v+.009*u,.0052)
            grid(f,lod?2:5,1,M.cloth,tint(shirt,.9),welt)
            if(!lod)line(f,Array.from({length:6},(_,j)=>welt(j/5,0)),.0011,M.cloth,tint(shirt,.6),3)
          }
          continue
        }
        if(!polo&&!strap&&(tailored&&(sign===1||carrier||pocketedTops.has(top))||carrier&&jacket)){
          const c=tint(shirt,.935)
          const x0=split?gap(.31,sign)+.022:.048
          const panel=(t,k)=>front(sign*(x0+.073*t),.344-.078*k-.009*k*(1-abs(t*2-1)),.0047)
          grid(f,6,5,M.cloth,c,(u,v)=>{
            const row=section(rows,.344-.078*v)
            const a=Math.acos(clamp(sign*(x0+.073*u)/row[3],-1,1))
            return [...panel(u,v),.923+.063*v,c,null,a/TAU,textile(dye,row[1])]
          },false,[0,0,1])
          line(f,Array.from({length:7},(_,j)=>panel(j/6,0)),.0025,M.cloth,tint(shirt,.74),4)
          if(mao||top==='camo')flap(f,sign*(x0-.003),sign*(x0+.076),.353,.03,mao)
          if(lod===0){
            const seam=[]
            for(let j=0;j<=6;j++)seam.push(panel(.024,.08+.872*j/6))
            for(let j=1;j<=6;j++)seam.push(panel(.024+.952*j/6,.952))
            for(let j=1;j<=6;j++)seam.push(panel(.976,.952-.872*j/6))
            line(f,seam.map(([x,y,z])=>[x,y,z+.00054]),.00084,M.cloth,tint(shirt,1.228),3)
            if(!mao&&top!=='camo')button(f,p,lod,front,sign*(x0+.036),.327,.0048,.0079,p.role==='repair')
            if(carrier&&sign>0&&p.variant<.65){
              // A pen secured to the outside of the chest-pocket seam.
              const start=front(.068,.34,.0048),end=front(.066,.37,.0069)
              f.bar(start,end,.0043,M.plain,0x202631,6,.0045,true)
              f.bar(end,front(.066,.373,.007),.0044,M.metal,0x98876d,6,.0041,true)
              line(f,[end,front(.065,.367,.012),front(.068,.333,.0106)],.00119,M.metal,0x8a8076,4)
            }
          }
        }
      }
    }
    if(p.role)uniformDetails(f,p,lod,front,section,rows,sample)
    if(carrier&&p.warm&&!jacket&&!p.wet&&p.variant>.21&&lod<=1){
      shoulderTowel(f,p,lod,(x,y,side)=>{
        const row=section(rows,y)
        const a=Math.acos(clamp((x-row[0])/row[3],-1,1))
        return sample(row,side<0?-a:a)
      })
    }
  },'hip',.22,.012)
  // Edges, lapels and closures of an open front.
  function openFront(f,p,lod,profile){
    const steps=lod?8:22
    const along=(side,t,o,da=0)=>{
      const y=mix(hem+.004,.468,t),row=section(profile,y)
      return sample(row,PI*.5-side*(parting(row,side)-da),o)
    }
    for(const side of [-1,1]){
      // The cloth edge reads as a rolled seam with a little thickness.
      const rim=Array.from({length:steps+1},(_,j)=>along(side,j/steps,-.0009).slice(0,3))
      line(f,rim,lod?.0026:.0021,M.cloth,tint(shirt,.86),lod?3:5)
      if(!lod)line(f,Array.from({length:steps+1},(_,j)=>along(side,j/steps,.0011,-.034).slice(0,3)),
        .00062,M.cloth,tint(shirt,1.2),3)
      if(suit){
        // A notched lapel turned back over each front.
        const point=(t,s)=>{
          const y=mix(.168,.404+.019*s,t),row=section(profile,y)
          const w=mix(row[3],reach,smooth(.421,.472,y))
          const width=(.007+.059*smooth(0,.82,t))*(1-.18*smooth(.9,1,t)*s)
          const q=sample(row,PI*.5-side*(parting(row,side)+width*s/max(w,.05)),.0074-.0036*s)
          q[3]=.76+.27*smooth(0,.6,s)
          q[4]=tint(shirt,1.09)
          return q
        }
        grid(f,lod?2:4,lod?5:12,M.cloth,shirt,(u,v)=>point(v,u),false,[0,0,1])
        const rows=lod?6:12
        const edge=Array.from({length:rows+1},(_,j)=>point(j/rows,1.06).slice(0,3))
        line(f,edge.map(([x,y,z])=>[x,y-.0012,z-.0022]),lod?.0026:.0021,M.cloth,tint(shirt,.4),3)
        if(!lod){
          const outline=[...Array.from({length:13},(_,j)=>point(j/12,.985)),
            ...Array.from({length:5},(_,j)=>point(1,.985-(j+1)/5))]
          line(f,outline.map(q=>q.slice(0,3)),.0011,M.cloth,tint(shirt,.62),3)
          // Pick stitching a little inside the edge.
          line(f,Array.from({length:12},(_,j)=>point(.04+.9*j/11,.86).slice(0,3)),.00052,M.cloth,tint(shirt,1.3),3)
        }
      }else if(zipTop){
        // An open zip: each tape still carries its own row of teeth.
        const tape=tint(shirt,.42)
        grid(f,1,steps,M.cloth,tape,(u,v)=>{
          const q=along(side,v*.985,.0011,mix(-.034,-.004,side>0?1-u:u))
          q[3]=.86;q[4]=tape;q[7]=textile(print.plain,q[1])
          return q
        },false,[0,0,1])
        if(!lod){
          const count=78
          for(let j=0;j<count;j++){
            const t=.012+.96*(j+(side>0?.5:0))/count
            const root=along(side,t,.0018,-.009),tip=along(side,t,.002,.009)
            f.bar(root.slice(0,3),tip.slice(0,3),.0016,M.metal,0x9d998f,3,.0012)
          }
          // The box sits on one tape, the pin and the slider on the other.
          const [x,y,z]=along(side,.006,.0035,.002)
          if(side>0){
            f.box(x,y+.007,z,.0095,.016,.0048,M.metal,0x8f8c86)
            f.box(x,y-.004,z+.0021,.0062,.014,.0016,M.metal,0x7c7972)
            f.bar([x,y-.0105,z+.0031],[x,y-.0105,z+.0012],.0014,M.plain,0x2b2a28,4)
          }else f.box(x,y,z,.0058,.011,.0042,M.metal,0x8f8c86)
        }
      }else{
        // An open shirt: buttons on one front and stitched holes on the other.
        const count=top==='overshirt'?6:5
        for(let j=0;j<count;j++){
          const t=.1+.72*j/(count-1)
          const y=mix(hem+.004,.468,t)
          if(side>0){
            const x=gap(y,side)+.0105
            button(f,p,lod,front,x,y,top==='cardigan'?.0068:.0057,.0079,false)
          }else if(!lod){
            const x=-(gap(y,side)+.0098)
            f.bar(front(x-.0055,y,.0054),front(x+.0055,y,.0054),.0011,M.cloth,tint(shirt,.42),4)
          }
        }
      }
    }
    if(suit){
      for(const y of [.158,.091]){
        const x=.008
        button(f,p,lod,front,x,y,.0083,.0081,true)
      }
      if(lod===0){
        // Buttonholes on the top front, one of them in use.
        f.bar(front(.016,.158,.0072),front(.028,.158,.0072),.0011,M.cloth,tint(shirt,.45),4)
        f.bar(front(-.003,.091,.0071),front(.014,.091,.0071),.0011,M.cloth,tint(shirt,.45),4)
      }
    }
    // The garment beneath: a rib collar on a tee or sweater, a placket on a shirt.
    if(p.innerTop==='shirt'){
      const placket=Array.from({length:9},(_,j)=>{
        const y=mix(hem+.03,.44,j/8)
        return front(0,y,-.0014)
      })
      line(f,placket,lod?.0036:.0042,M.cloth,tint(p.inner,.93),3)
      if(!lod)for(let j=0;j<4;j++){
        const y=.402-.065*j
        if(gap(y,1)+gap(y,-1)>.02)button(f,{...p,shirt:p.inner,variant:.9},lod,front,0,y,.0045,.0003,false)
      }
      const leaf=tint(p.inner,1.04)
      for(const k of [-1,1]){
        const corner=(u,v)=>{
          const x=mix(mix(.053,.006,u),.036,v),y=mix(mix(.452,.44,u),.404,v)
          return front(k*x,y,.0011+.0021*v+.0012*sin(PI*u))
        }
        grid(f,lod?1:3,lod?1:3,M.cloth,leaf,(u,v)=>{
          const q=corner(k>0?u:1-u,v)
          return [...q,.88+.1*v,leaf,null,.25-q[0]*.9,textile(p.innerPattern??print.linen,q[1])]
        },false,[0,0,1])
        if(!lod)line(f,[corner(0,0),corner(0,1),corner(1,0)].map(([x,y,z])=>[x,y,z+.0004]),.0008,M.cloth,tint(p.inner,.74),3)
      }
    }else{
      const ring=t=>{
        const a=PI*.5+(2*t-1)*1.05
        const q=neckline(a)
        return [q[0]*1.004,q[1]+.0012,q[2]+.0018*sin(a)]
      }
      const n=lod?6:14
      grid(f,n,1,M.cloth,tint(p.inner,.88),(u,v)=>{
        const q=ring(u)
        return [q[0],q[1]-.012*v,q[2]-.002*v,.86+.12*v]
      })
    }
  }
  part('body',f=>{
    const neck=feminine?.047:.055
    const count=lod===0?28:lod===1?16:10
    // Keep the throat and neck on one continuous surface from collar to
    // jaw. The two neck tendons angle from the clavicles towards the ears.
    const lower=lod===0?9:4,upper=lod===0?7:4
    grid(f,gridWidth,lower+upper,M.skin,skin,(u,v,i,j)=>{
      const a=u*TAU,edge=throatEdge(a),c=cos(a),s=sin(a)
      const t=min(1,j/lower),q=max(0,(j-lower)/upper)
      const k=1-(1-t)**2
      const y=mix(edge[1],.504,t)+.084*q
      const rise=smooth(.44,.568,y)
      const tendon=.0026*max(0,1-6.9*(s-.84+.81*rise)**2)*sin(PI*v)
      const clavicle=.0031*sin(PI*t*1.79)*max(0,s)*(1-t)
      const larynx=(feminine?.0013:.0035)*max(0,s)**11*max(0,1-1050*(y-.504)**2)
      const w=mix(neck,.057,smooth(.01,.89,q))
      const depth=.053+.0056*smooth(.23,.81,q)
      const shade=.738+.171*sin(PI*t*.698)-.336*smooth(.492,.58,y)
      return [mix(edge[0],w*c,k)+c*tendon,y,
        mix(edge[2],.009+.01*q*q+depth*s,k)+s*tendon+clavicle+larynx,shade]
    },true)
    if(turtle){
      // A rolled polo neck: a fitted tube up the throat, folded over once.
      const col=tint(shirt,.96)
      grid(f,count,lod?3:8,M.cloth,col,(u,v)=>{
        const a=TAU*u,c=cos(a),s=sin(a),base=neckline(a)
        const y=mix(base[1]+.002,.532,v)
        const roll=.0052*sin(PI*smooth(.55,1,v))+.0021*sin(9*a+v*5)
        const w=mix(reach,neck+.0075,smooth(0,.4,v))+roll
        const z=mix(base[2],.009+(.059+roll)*s,smooth(0,.4,v))
        return [mix(base[0],w*c,smooth(0,.4,v)),y,z,.8+.17*sin(PI*v)-.08*smooth(.85,1,v),
          col,null,u,textile(print.rib,y-.1)]
      },true)
      grid(f,count,1,M.cloth,tint(col,.82),(u,v)=>{
        const a=TAU*u,c=cos(a),s=sin(a)
        const w=neck+.0075-.0055*v
        return [w*c,.532+.0018*v,.009+(.059-.0055*v)*s,.72]
      },true)
    }
    if(vest||top==='cardigan'){
      grid(f,gridWidth,lod?2:5,M.cloth,tint(shirt,.788),(u,v)=>{
        const a=u*TAU
        const edge=neckline(a),base=sample(section(rows,.44),a,.003)
        return [mix(edge[0],base[0],v)+.0031*cos(a),mix(edge[1],base[1],v)+.0017,
          mix(edge[2],base[2],v)+.0039*sin(a),.87+.126*sin(PI*v)]
      },true)
    }
    if(scarf){
      const wool=p.trim
      grid(f,count,lod===0?13:6,M.cloth,wool,(u,v)=>{
        const a=TAU*u,c=cos(a),s=sin(a)
        const layers=sin(PI*v*3.83+.416*c)
        const w=.089+.022*sin(PI*v)**.63+.0056*layers
        const y=.408+.101*v+.009*c+.004*sin(2*a)
        return [w*c+.006*sin(PI*v*2),y,.008+w*s*.945,.83+.1*layers+.07*v]
      },true)
      grid(f,count,3,M.cloth,wool,(u,v)=>{
        const a=TAU*u,c=cos(a),s=sin(a)
        const w=mix(.089+.0056*sin(PI*3.83+.416*c),.05,v)
        return [w*c,.509+.009*c+.004*sin(2*a)+.005*sin(v*PI),.008+w*s*.945,.866-.203*v]
      },true)
      const s=p.gear===5?-p.sling:p.sling??1
      const tail=(u,v)=>{
        const y=.207+.249*v+.0054*sin(11*u)
        const x=s*(.058+.016*sin(v*4.32))+.07*(u-.5)
        const z=mix(front(x,min(y,.433),.019)[2],.096,smooth(.391,.462,y))+.005*sin(17*u+2.27*v)
        return [x,y,z,.922+.057*sin(17*u+2.27*v)]
      }
      grid(f,lod===0?11:5,10,M.cloth,wool,tail)
      if(lod===0)for(let j=0;j<12;j++){
        const [x,y,z]=tail(j/11,0)
        f.bar([x,y,z],[x+.002*sin(j),y-.014+.005*cos(j),z+.003],.00157,M.cloth,wool,3)
      }
    }else if(!turtle){
      if(lod<=1&&!tailored&&!open&&!split){
        const edging=tint(shirt,jacket?.81:.923)
        band(f,.454,.018,edging,.00176)
        band(f,.457,.0029,tint(shirt,.748),.00243)
        if(!jacket){
          // Ribbed binding follows the actual neckline, including a V.
          grid(f,gridWidth,4,M.cloth,edging,(u,v)=>{
            const a=TAU*u
            const [x,y,z]=neckline(a)
            const dest=sample(section(rows,.451),a,.0021)
            const turn=.0027*sin(PI*v)
            const shade=.82+.153*sin(PI*v)
            return [mix(x*.992,dest[0],v)+cos(a)*turn,
              mix(y+.00091,dest[1],v)+turn,mix(z*.994,dest[2],v)+sin(a)*turn,shade]
          },true)
        }
      }
      if(tailored||open){
        if(open){
          const under=p.under??colorMix(shirt,0xc4c0b1,.672)
          grid(f,gridWidth,5,M.cloth,under,(u,v)=>{
            const a=u*TAU,[x,y,z]=neckline(a),edge=throatEdge(a),s=sin(a)
            return [mix(x,edge[0],v),mix(y,edge[1],v),mix(z,edge[2],v)+.004*sin(v*PI)*s,
              .813+.157*v,v>.91?tint(under,.839):under]
          },true)
        }
        // A single stand turns continuously around the nape. The two
        // leaves share its rolled edge, then follow the shoulder profile
        // down to the points on either side of the placket.
        const collarTone=layered?p.under:polo?tint(shirt,.714):shirt
        const opening=split?parting(section(rows,.462),1)+(suit?.16:.04):0
        // A Mao collar hooks shut at the throat. Only the points of its
        // leaves part, above the top button.
        const notch=max(opening,(top==='open'?.351:mao?.105:.249)+.046*sin(phi))
        const stand0=mao?0:notch
        const width=lod===0?44:lod===1?24:14
        function stand(a,v){
          const [x,y,z]=layered?throatEdge(a):neckline(a),s=sin(a)
          const top=.024-.009*max(0,s)**3+.0021*cos(a+phi)
          const k=1.014-.052*v+.0051*sin(v*PI)
          return [x*k,y-.002+top*v,z*k,.766+.214*v]
        }
        const under=tint(collarTone,.847)
        grid(f,width,3,M.cloth,under,(u,v)=>stand(PI*.5+stand0+u*(TAU-2*stand0),v))
        function collar(u,v){
          const a=PI*.5+notch+u*(TAU-2*notch)
          const c=cos(a),s=sin(a),front=max(0,s)
          const tip=front**6
          const edge=stand(a,1)
          const drop=(open?.034:.027)*front+(.027+.005*sin(phi)*c)*tip
          const outside=a-Math.sign(c)*(.069+.039*sin(phi))*tip
          const line=sample(section(rows,.453-drop),outside,.0037)
          if(layered){
            line[1]=max(line[1],edge[1]-(.022+.053*front))
            line[2]+=.009*tip+.0117*s
            line[0]+=.007*c
          }
          const bend=sin(v*PI)
          const bloom=.0032+.0041*front+.0011*sin(a*4+phi)
          const x=mix(edge[0],line[0],v)+c*bloom*bend
          const lift=layered?.021*bend:0
          const y=mix(edge[1],line[1]+.0025,v)+.0026*bend+lift*.52
          const z=mix(edge[2],line[2]+.0091*tip,v)+s*(bloom*bend+lift)
          const shade=.839+.16*bend+.041*front-.046*tip*(1-v)
          const color=layered?collarTone:tint(collarTone,.978+.047*cos(a*6-3*v))
          return [x,y,z,shade,color,null,a/TAU,textile(layered?print.linen:dye,.469-.065*v)]
        }
        grid(f,width,lod===0?8:4,M.cloth,shirt,(u,v)=>collar(u,v))
        if(lod<=1){
          grid(f,width,1,M.cloth,under,(u,v)=>{
            const q=collar(u,1)
            return [q[0]*(1-.019*v),q[1]-.00137*v,q[2]*(1-.018*v),.71]
          })
          for(const edge of [0,1]){
            grid(f,1,8,M.cloth,under,(u,v)=>{
              const q=collar(edge,v)
              return [q[0],q[1]-.0011*u,q[2]-.0016*u,.773]
            })
          }
        }
        if(lod===0){
          const stitch=tint(collarTone,.829)
          grid(f,width,1,M.cloth,stitch,(u,v)=>{
            const [x,y,z]=collar(u,.917+v*.017)
            return [x*1.006,y+.00039,z*1.006,.91]
          })
          for(const edge of [0,1]){
            grid(f,1,10,M.cloth,stitch,(u,v)=>{
              const [x,y,z]=collar(edge===0?.006+.0021*u:.994-.0021*u,v*.937)
              return [x*1.004,y+.00039,z*1.006,.93]
            })
          }
        }
      }else if(jacket||frog||zipTop){
        // A stand collar. On an open track top it stops at both fronts.
        const opening=split?parting(section(rows,.462),1):0
        grid(f,split?gridWidth-4:gridWidth,5,M.cloth,tint(zipTop?panelColor:shirt,.88),(u,v)=>{
          const a=split?PI*.5+opening+(1-u)*(TAU-2*opening):TAU*u
          const [x,y,z]=neckline(a)
          return [x*(1.016-.091*v),y+.027*v,z*(1.016-.09*v),.825+.157*sin(PI*v)]
        },!split)
      }
    }
  })
  return tucked?null:{hem,rx:.158*mass+fill,rz:.107*mass+fill}
}

// At the elbow the ulna projects to the rear. The ridge on the thumb
// side winds towards the wrist as the forearm narrows into the hand.
function forearm(f,p,side,outline,joined){
  const contour=[]
  if(joined)outline.splice(0,2,[0,-.541,0,.0227,.027,.988])
  for(let i=1;i<outline.length;i++){
    const a=outline[i-1],b=outline[i]
    const count=Math.ceil((b[1]-a[1])/.016)
    for(let k=0;k<count;k++)contour.push(a.map((x,j)=>mix(x,b[j],k/count)))
  }
  contour.push(outline.at(-1))
  const loaded=p.gear===4&&side===1
  const definition=(p.feminine?.68:1)*(loaded?1.26:1)
  const dark=colorMix(p.skin,0x86382c,.273)
  const cool=colorMix(p.skin,0x716950,.317)
  grid(f,joined?18:22,contour.length-1,M.skin,p.skin,(u,v,i,j)=>{
    if(joined&&!j)return wristRing(p,u,-.541)
    const [,y,,w,d,shade]=contour[j]
    const c=cos(TAU*u),s=sin(TAU*u),outer=c*side
    const peak=(k,h)=>max(0,1-k*k/(h*h))**2
    const elbow=peak(y+.292,.042)
    const wrist=peak(y+.517,.033)
    const muscle=peak(y+.374,.098)
    const bicep=peak(y+.175,.112)*max(0,s)**2
    const bone=elbow*max(0,-s)**4
    const inner=elbow*max(0,s)**4
    const line=.436-3.8*(y+.391)+.073*sin(y*51)
    const ridge=peak(s-line,.52)*max(0,outer)*muscle
    const tendon=peak(y+.498,.053)*(peak(s-.43,.266)+.49*peak(s+.231,.231))
    const vein=peak(s+.223+sin(y*21.5)*.18,.235)*peak(y+.43,.104)*max(0,outer)
    const relief=.0068*bone-.0037*inner+.0021*wrist*outer*outer+
      definition*(.0047*ridge+.00167*tendon+.00082*vein+.0041*bicep)
    const thin=1-.081*peak(y+.484,.086)-.021*muscle
    const width=(w*thin+relief)*(.798+.202*p.build)
    const depth=(d*thin+relief)*(.798+.202*p.build)
    const skin=colorMix(p.skin,dark,.607*elbow+.551*bone+.39*wrist)
    return [c*width-side*.045*smooth(-.007,.066,y),y,s*depth-.0028*elbow,
      shade*(1-.097*inner+.024*ridge),colorMix(skin,cool,vein*definition),null,u,.36+3*y]
  },true)
}

function arms(part,p,lod){
  const {feminine,build,skin,jacket,coat,warm,shirt,style}=p
  const top=p.top??p.look
  const bare=top==='singlet',vest=top==='vest'
  const short=!jacket&&(warm||p.sleeve===1||p.sleeve===3||!p.look&&(style===0||style===1))&&p.sleeve!==2
  const rolled=!jacket&&(p.sleeve===2||!p.look&&!short&&p.motif%2===0)
  const n=seg(lod)
  const r=(feminine?.05:.056)*(.67+.33*build)+(coat?.011:jacket?.006:0)
  const cuff=bare?0:rolled?-.338:short?p.sleeve===3?-.126:-.144-.071*p.variant:-.523
  const material=vest?p.under:shirt
  const pattern=vest?print.linen:p.pattern??print.plain
  // Knitted cuffs on sportswear and quilted jackets, tape down a track top.
  const ribbed=!short&&!rolled&&['track','school','down','sport','leather','turtle','sweater','rib'].includes(top)
  const stripes=p.stripe&&['track','school','jersey'].includes(top)
  const quilted=jacket&&['down','padded','quilt'].includes(top)
  for(let i=0;i<2;i++){
    const wrist=!p.vendor&&lod<=1&&(!grip(p,i)||p.gear===1||p.gear===4)?'wrist'+i:null
    const joined=wrist&&lod===0&&(short||rolled||bare)
    part('upper'+i,f=>{
      if(jacket){
        rings(f,[[0,-.565,0,.006,.008,.71],[0,-.547,0,.024,.027,.86],
          [0,-.532,0,.026,.032,.91],[0,-.485,0,.032,.036,.72]],M.skin,skin,n)
      }else{
        const outline=[
          [0,-.563,0,.006,.007,.76],[0,-.548,0,.021,.025,.98],[0,-.533,0,.024,.028,.99],
          [0,-.512,0,.027,.031,.99],[0,-.488,0,.03,.633*r,.99],[0,-.433,0,.037,.041,1],
          [0,-.37,0,.042,.047,1],[0,-.337,0,.043,.047,.95],
          [0,-.29,0,.039,.042,.93],[0,-.24,0,.044,.046,.97],
          [0,-.162,0,.048,.053,.91],[0,-.091,0,.047,.056,.73]
        ]
        if(bare)outline.push([0,-.064,0,.052,.058,.933],[0,-.025,0,.057,.062,.964],
          [0,.004,0,.058,.063,.989],[0,.026,0,.053,.054,.983],
          [0,.041,0,.044,.049,.955],[0,.052,0,.033,.039,.926],[0,.06,0,.014,.023,.894],
          [0,.063,0,.003,.005,.854])
        const exposed=outline.filter((row,j)=>row[1]<cuff+.093&&(lod<=1||j%2===0||j===9||bare&&j===outline.length-1))
        if(lod===0&&(short||rolled||bare))forearm(f,p,sideOf(i),exposed,joined)
        else{
          if(bare)for(const row of exposed)row[0]-=sideOf(i)*.045*smooth(-.007,.066,row[1])
          rings(f,exposed,M.skin,skin,n)
        }
      }
      if(bare)return
      const fit=p.sleeve===3?1.19:short?1.067:rolled?1.124:.79
      const rows=[
        [cuff-.003,fit*.76,.69],[cuff,fit,.9],[cuff+.014,fit,1],
        [cuff+.021,fit*.967,.91],[cuff+.027,fit*1.062,1],
        [-.459,.884,.98],[-.394,.911,.98],[-.341,.953,1],
        [-.315,.89,.84],[-.288,.958,.99],[-.266,.93,.91],
        [-.247,.97,.98],[-.213,1,1],[-.151,1.049,1],
        [-.087,1.11,.968],[-.051,1.09,.972],[-.029,1.113,.976],[0,1.094,1],
        [.014,1.016,1],[.025,.953,.98],[.037,.845,.98],[.048,.669,.976],
        [.055,.447,.958],[.06,.2,.922],[.061,.063,.882]
      ].filter(([y],j)=>j<5||y>cuff+.034)
      const profile=rows.filter((_,j)=>lod===0||j===1||j===rows.length-1||j%(lod===1?2:3)===0)
        .map(([y,size,shade])=>[-sideOf(i)*.046*smooth(-.013,.067,y),y,0,r*size,r*size*1.132,shade])
      function panel(row,a,bump=0){
        const [x,y,z,w,d,shade=1]=row
        const at=(y-cuff)/(.062-cuff)
        const phi=p.variant*TAU+i
        const joint=max(0,1-abs(y+.286)/.079)
        const fullness=p.sleeve===3?.0085*max(0,sin(PI*at)):0
        const elbow=joint*(.005*sin(4*a+phi+109*y)+.00163*cos(2*a-141*y))
        const fold=.00227*sin(5*a+19*y+phi)+.00142*cos(7*a-14*y+phi)
        const amount=smooth(0,.127,at)*smooth(1,.797,at)
        const extra=amount*(fold+elbow+fullness)
        const gather=rolled?.0047*smooth(.054,0,y-cuff)*sin(146*(y-cuff)+.25*cos(a*3)):0
        const q=bump+extra+gather
        const c=cos(a),s=sin(a)
        const rise=amount*(.00298*cos(a*3+phi)+.0029*joint*sin(a*4-2))
        const edge=(rolled?.007:.0028)*smooth(.072,0,y-cuff)*sin(2*a+phi)
        const wet=p.wet?.143*smooth(-.162,.035,y)+.048*max(0,s):0
        const color=tint(material,.964+extra*3+.025*cos(a*3+phi)-wet)
        return [x+c*(w+q),y+rise+edge,z+s*(d+q),shade*(.994+extra*8),color,null,a/TAU,textile(pattern,y,true)]
      }
      grid(f,n,profile.length-1,M.cloth,material,(u,v,k,j)=>panel(profile[j],u*TAU),true)
      if(p.covers&&!short&&!rolled){
        const steps=lod===0?12:lod===1?6:3,cover=p.covers
        grid(f,n,steps,M.cloth,cover,(u,v)=>{
          const y=mix(cuff-.007,-.262,v),a=u*TAU
          const end=max(smooth(.18,0,v),smooth(.82,1,v))
          const pleat=sin(13*a+31*y+i*2.1)
          const q=panel(section(profile,y),a,.0061-.0037*end+.0021*pleat*(.4+end))
          q[3]*=.92+.06*sin(PI*v)-.1*end*(.5+.5*pleat)
          q[4]=tint(cover,.97+.05*pleat)
          q[7]=textile(p.coverPattern??print.plain,y,true)
          return q
        },true)
      }
      if(lod<=1){
        const band=(y,width,col,d=.0012)=>{
          grid(f,n,2,M.cloth,col,(u,v)=>{
            const q=panel(section(profile,y+width*v),u*TAU,d)
            q[4]=col;q[7]=textile(print.rib,y+v*width,true)
            return q
          },true)
        }
        const poloCuff=top==='polo'||top==='school'&&short
        band(cuff+.003,rolled?.039:poloCuff?.024:ribbed?.032:.009,tint(material,rolled?1.19:ribbed?.86:.779),rolled?.0033:.00187)
        if(quilted)for(let y=cuff+.075;y<.02;y+=.062)band(y,.0035,tint(material,.74),.0004)
        if(stripes){
          // Two lines of tape from the shoulder to the cuff on the outer side.
          const outer=i?0:PI
          const run=profile.filter(row=>row[1]>cuff+(ribbed?.036:.012)&&row[1]<.05)
          for(const k of [-1,1]){
            grid(f,1,run.length-1,M.cloth,p.stripe,(u,v,ii,j)=>{
              const q=panel(run[j],outer+k*.14-(u-.5)*.15,.0011)
              q[4]=tint(p.stripe,.94+.06*u);q[7]=textile(print.plain,run[j][1],true)
              return q
            })
          }
        }
        if(lod===0){
          band(cuff+.005,.0016,tint(material,1.113),.00357)
          if(rolled)band(cuff+.031,.004,tint(material,.752),.0051)
          if(!short&&!rolled&&!ribbed&&!p.covers){
            band(cuff+.044,.0034,tint(material,.762),.0025)
            const face=(x,y,d)=>panel(section(profile,y),(i?0:PI)+sideOf(i)*(x-.009)/r,d).slice(0,3)
            button(f,p,lod,face,0,cuff+.026,.00519,.0028)
          }
        }
      }
    },'lower'+i,-.248,-.33)
    part('hand'+i,f=>hand(f,p,lod,i,joined),wrist,-.033,0)
  }
}

export { legs, torso, arms }
