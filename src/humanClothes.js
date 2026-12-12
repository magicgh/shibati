import { grip, hand, wristRing } from './humanHands.js'
import { shoulderTowel } from './humanPorter.js'
import { grid, colorMix } from './humanMesh.js'
import { M, abs, clamp, cos, max, min, mix, sin, smooth, tint, PI, TAU } from './math.js'
import { line, oval, rings, surface } from './model.js'

const seg=lod=>[18,12,8,6][lod]
const sideOf=i=>2*i-1

// Follow a crease or some piping along an existing garment profile.
function section(rows,y){
  let j=1
  while(j<rows.length-1&&rows[j][1]<y)j++
  const a=rows[j-1],b=rows[j],k=clamp((y-a[1])/max(.00001,b[1]-a[1]))
  return [mix(a[0],b[0],k),y,mix(a[2],b[2],k),mix(a[3],b[3],k),mix(a[4],b[4],k)]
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
  const work=p.gear===4&&p.porter
  const casual=p.style===0||p.style===1||p.motif===2
  const canvas=p.variant>.38?0x747344:0x575e3d
  const upper=work?canvas:casual?(p.style===1?0xa3937f:0x404853):p.style===4?0x5b3429:0x322e29
  const rubber=work?0x413f2d:casual?0xb1a896:0x3d362d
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
  surface(f,rows.length,n,(i,a)=>row(rows[i],a),work?M.cloth:M.plain,upper)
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
    if(work)return
    const lace=casual?tint(rubber,1.07):tint(upper,1.72)
    for(let i=0;i<4;i++){
      const y=.069+.0098*i,z=(.083-.015*i)*size
      line(f,[[-.026,y-.009,z],[0,y,z+.002],[.026,y-.009,z]],.0021,M.cloth,lace,4)
    }
    line(f,[[side*.043,.026,-.052],[side*.047,.046,-.012],
      [side*.049,.043,.049],[side*.042,.027,.077]],.0022,M.cloth,tint(upper,1.17),4)
    if(casual)line(f,[[side*.044,.038,-.062],[side*.05,.055,-.024],[side*.047,.054,.041]],.0041,M.cloth,rubber,4)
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

// The front of a trouser leg is stretched over the kneecap. Shorter,
// deeper folds gather at the back of the bend and above the shoe. The
// piping and the pocket follow that same profile when the knee flexes.
function trouserLeg(f,p,rows,n,side){
  const hem=rows[1][1]
  const seed=p.variant*TAU+side*1.213
  const profile=rows.slice()
  for(const y of [hem+.034,hem+.056,hem+.092,-.557,-.504,-.47,-.459,-.442,
    -.431,-.405,-.381,-.365,-.289,-.213,-.141]){
    if(profile.some(r=>abs(y-r[1])<.006))continue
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
    const roll=gather+.00217*lean
    const tuck=clamp((y-hem)*73)*clamp((.041-y)*13)
    const r=extra+roll*tuck
    const px=x+c*(w+r)
    const py=y+tuck*(.00353*lean+.0027*gather*140)
    const pz=z+s*(d+r)+.0123*knee*taut
    const scuff=(p.porter?.187:.093)*knee*front
    const wear=.071*max(0,c*side)**6+.06*cuff+.051*cos(a*4+3.11*y+seed)
    const tone=tint(p.pants,1+scuff+wear)
    const dirt=tuck*cuff*(.084+.053*cos(7*a+2*seed))
    return [px,py,pz,ao*(.982+17.3*roll),colorMix(tone,0x7d694b,dirt),null,
      a/TAU,(y-hem)*1.72]
  }
  grid(f,n,profile.length-1,M.cloth,p.pants,(u,v,i,j)=>point(profile[j],u*TAU),true)
  const angle=side===1?0:PI
  const edge=profile.slice(1,-3).map(row=>point(row,angle,.00067))
  line(f,edge,.00151,M.cloth,tint(p.pants,.811),3)
  if(p.style===0||p.style===3){
    const welt=[]
    for(let i=0;i<=7;i++){
      const t=i/7
      const row=section(rows,-.196+.166*t)
      welt.push(point(row,angle+side*(.089+.61*t),.00167))
    }
    line(f,welt,.00287,M.cloth,tint(p.pants,.648),4)
  }
}

function legs(part,p,lod){
  const {feminine,build,pants,style,warm}=p
  const width=(feminine?1.015:1)*(.64+.36*build)
  const cut=feminine&&p.motif%2===1?.84:1
  const n=seg(lod)
  part('hip',f=>{
    rings(f,[[0,-.081,-.012,.071,.062,.77],[0,-.066,-.012,.138*width,.09,.898],
      [0,-.027,-.012,.161*width,.106*width,.95],[0,.035,-.006,.154*width,.103*width,1],
      [0,.098,0,.145*width,.097*width,.77],[0,.109,0,.137*width,.083*width,.54]],M.cloth,pants,n)
    if(lod<=1&&style===2&&!p.jacket){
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
      const hem=warm&&p.style===4?-.756:-.855
      const a=.089*width,b=.106*build
      const rows=[
        [hem-.006,.59*cut,.45*cut,.65],[hem,.68*cut,.56*cut,.96],
        [hem+.021,.685*cut,.564*cut,1],[hem+.046,.626*cut,.54*cut,.86],
        [hem+.072,.7*cut,.6*cut,.99],[-.665,.684*cut,.604*cut,.95],
        [-.594,.716*cut,.68*cut,1],[-.526,.687*cut,.635*cut,.97],
        [-.483,.689,.627,.88],[-.452,.737,.664,.99],
        [-.419,.724,.677,.93],[-.39,.768,.695,1],
        [-.342,.79,.734,.99],[-.264,.85,.833,.99],
        [-.178,.92,.936,1],[-.092,.965,1.025,.96],
        [-.031,.813,.876,.89],[.012,.704,.715,.76],[.045,.524,.566,.64]
      ].map(([y,r,d,ao])=>{
        const calf=clamp((y+.78)/.2)*clamp((-.426-y)/.153)
        return [.002*sign*calf,y,-.009*calf,a*r,b*d,ao]
      })
      const reduced=lod===0?rows:(lod===1?[0,1,4,6,8,10,11,13,15,17,18]:
        lod===2?[1,6,9,11,14,16,18]:[1,6,10,15,17]).map(k=>rows[k])
      if(lod===0){
        trouserLeg(f,p,rows,n,sign)
        seam(f,rows,hem+.015,hem+.019,tint(pants,.74),n)
      }else fabric(f,reduced,pants,n,lod,'leg',p.variant+sign*.21)
      if(hem>-.8||lod<=1)rings(f,[[0,-.88,0,.034,.04,.64],[0,-.809,0,.042,.046,.87],
        [0,-.73,0,.046,.05,1]],hem>-.8?M.skin:M.cloth,hem>-.8?p.skin:0x48443f,8)
    },'shin'+i,-.379,-.489)
    part('shoe'+i,f=>shoe(f,p,lod,sign))
  }
}

function torso(part,p,lod){
  const {feminine,jacket,coat,style,build,shirt,skin,motif,age}=p
  const mass=.56+.44*build
  const fill=coat?.018:jacket?.01:0
  const hip=(feminine?.187:.184)*mass+fill
  const waist=(feminine?.145:.155)*mass+fill+.009*age
  const chest=(feminine?.164:.182)*mass+fill
  const depth=(feminine?.116:.119)*mass+fill
  const tucked=!jacket&&style===2
  const hem=coat&&feminine?-.097:tucked?.067:style===5?-.049:-.012
  const puff=coat&&(style===0||style===1)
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
    for(let j=8;j>0;j--){
      const y=.004+j*.043
      const row=section(rows,y)
      row[3]-=.004;row[4]-=.003;row[5]=.816
      const next=rows.findIndex(v=>v[1]>=y)
      const a=section(rows,y-.018),b=section(rows,y+.018)
      for(const r of [a,b]){r[3]+=.003;r[4]+=.003}
      rows.splice(next,0,a,row,b)
      rows.sort((a,b)=>a[1]-b[1])
    }
    // A quilt line can land on an existing torso section.
    for(let i=rows.length-1;i>0;i--){
      if(rows[i][1]-rows[i-1][1]<.003)
        rows.splice((rows[i][5]??1)>(rows[i-1][5]??1)?i:i-1,1)
    }
  }
  const tailored=!jacket&&(style===2||style===3||motif===4)
  const scarf=coat&&motif!==0&&p.gear!==4
  const vee=tailored||style===4
  const open=jacket&&!scarf&&(style===2||style===3||style===5)
  const drop=scarf?.019:open?.089:jacket?.031:vee?.067:feminine?.048:.031
  const neckline=(a)=>{
    const c=cos(a),s=sin(a),front=max(0,s)
    const depth=drop*(vee||open?front*max(0,1-abs(c)*1.42)**1.42:front**2.1)
    const reach=(feminine?.078:.076)+(jacket?.006:0)
    return [c*reach,.467-depth+.005*max(0,-s),.004+s*(.066+.019*front)+depth*.412]
  }
  const throatEdge=a=>{
    if(!open)return neckline(a)
    const c=cos(a),s=sin(a),front=max(0,s)
    return [.067*c,.469-.036*front**1.45+.003*max(0,-s),.004+s*(.064+.026*front)]
  }
  const pattern=!jacket&&(motif===1||motif===3)&&!feminine
  const flowers=!jacket&&feminine&&(motif===0||motif===3)
  const stripe=!jacket&&motif===2
  const gridWidth=lod===0?pattern?64:carrier?48:36:lod===1?20:lod===2?12:8
  const phi=6.283*p.variant
  function sample(row,a,offset=0){
    const [x,y,z,w,d,ao=1]=row
    const c=cos(a),s=sin(a),front=max(0,s)
    const tail=smooth(.349,.472,y),neck=smooth(.436,.472,y)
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
    const y1=y+(edge[1]-.472)*tail+.0025*k*(v*.73+rumple*.47)
    const z1=mix(z+d*s,edge[2],neck)+s*r
    const crease=ao*(.98+6.2*wrinkle-.069*armpit)
    let col=shirt
    if(pattern){
      const threads=abs(sin(8*a+.073))*abs(cos((y-.013)*43))
      col=tint(shirt,.804+.413*threads)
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
    return [x1,y1,z1,crease,col,null,a/TAU,(y-hem)*1.367]
  }
  function front(x,y,offset=.002){
    const row=section(rows,y),a=Math.acos(clamp((x-row[0])/row[3],-1,1))
    const q=sample(row,a,offset)
    return [q[0],q[1],q[2]]
  }
  function band(f,y,w,col,bump=.0019){
    grid(f,gridWidth,1,M.cloth,col,(u,v)=>{
      const row=section(rows,y+w*v),q=sample(row,u*TAU,bump)
      q[4]=col
      return q
    },true)
  }
  part('body',f=>{
    const profile=lod===0?rows.slice():lod===1?rows.filter((v,j)=>j<3||j%2===0||j>=rows.length-5):
      [hem-.009,hem,max(.074,hem+.012),.159,.31,.406,.439,.472].map(y=>section(rows,y))
    if(carrier&&lod===0)for(let j=profile.length-1;j>0;j--){
      const a=profile[j-1],b=profile[j]
      if(b[1]-a[1]>.029)profile.splice(j,0,a.map((value,k)=>.5*(value+b[k])))
    }
    grid(f,gridWidth,profile.length-1,M.cloth,shirt,(u,v,i,j)=>sample(profile[j],TAU*u),true)
    if(lod<=1){
      if(!tucked)band(f,hem+.004,.006,tint(shirt,.78))
      if(stripe||pattern){
        const ink=pattern?tint(shirt,.67):colorMix(shirt,0xeee3d0,.63)
        const seam=pattern?colorMix(shirt,0xeedebe,.57):tint(shirt,.68)
        for(let j=0;j<7;j++){
          const y=.108+j*.0437
          band(f,y,pattern?.006:.009,ink)
          if(lod===0)band(f,y+.011,.0021,seam,.0024)
        }
        if(lod===0&&pattern)for(let j=0;j<16;j++){
          const a=j*TAU/16
          for(let k=0;k<2;k++){
            const col=k?seam:ink
            grid(f,1,profile.length-2,M.cloth,col,(u,v,i,t)=>{
              const q=sample(profile[t+1],a+k*.045+u*(k?.011:.031),.0025)
              q[4]=col
              return q
            })
          }
        }
      }
      if(lod===0&&flowers){
        const petals=colorMix(shirt,0xf4d8af,.68)
        const leaf=colorMix(shirt,0x414836,.57)
        for(let j=0;j<5;j++)for(let k=0;k<10;k++){
          const a=(k+(j%2?.25:.741)+.061*cos(k*81))*TAU/10
          const y=.058+.072*j+.019*sin(7.4*k-4.13*j)
          const angle=5.42*k+13.17*j
          for(let l=0;l<5;l++){
            const theta=angle+l*1.41
            grid(f,2,3,M.cloth,petals,(u,v)=>{
              const r=(l===4?.018:.01)*v
              const d=(2*u-1)*(.0008+.0031*sin(v*PI)**.74)
              const b=a+(r*cos(theta)+d*sin(theta))/.137
              const q=sample(section(rows,y+r*sin(theta)-d*cos(theta)),b,.0027)
              q[4]=l===4?leaf:colorMix(petals,shirt,.51*(1-v))
              return q
            })
          }
        }
      }
      if(jacket||tailored){
        const panelCol=tint(shirt,jacket?.73:.888)
        const visible=profile.filter(row=>row[1]>=hem)
        const tab=jacket?.009:.011
        grid(f,3,visible.length-1,M.cloth,panelCol,(u,v,i,j)=>{
          const x=(u*2-1)*tab,y=visible[j][1]
          const pt=front(x,y,.0043+.0017*sin(PI*u))
          return [...pt,.78+.22*sin(PI*u)]
        })
        if(jacket){
          const zip=visible.map(row=>front(.001,row[1],.007))
          line(f,zip,lod?.0026:.0018,M.plain,0xa59d8e,4)
          if(lod===0){
            for(let y=max(.007,hem+.015);y<.42;y+=.0083){
              const [x,b,z]=front(.001,y,.008)
              f.box(x,b,z,.0043,.0022,.0019,M.plain,0x6a6459)
            }
            const [x,y,z]=front(.001,.453,.011)
            f.box(x,y,z,.01,.013,.005,M.metal,0x968368)
            f.bar([x,y,z],[x+.005,y-.023,z+.006],.0041,M.metal,0xa28964,5,.0048,true)
          }
        }else{
          for(let j=0;j<6;j++){
            const y=.108+j*.055
            const [x,b,z]=front(.001,y,.007)
            oval(f,x,b,z,.0053,.0053,.0019,M.plain,0xc7bba5,lod?5:7)
            if(lod===0)for(const sign of [-1,1]){
              f.bar([x+.0013*sign,b,z+.0012],[x+.0013*sign,b,z+.002],.00062,M.plain,0x6e634f,4,.0006,true)
            }
          }
        }
      }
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
        if(jacket){
          const opening=[]
          for(let j=0;j<8;j++){
            const t=j/7
            opening.push(front(sign*(.129-.047*t),.168-.117*t,.0042))
          }
          line(f,opening,.0055,M.cloth,tint(shirt,.53),5)
          if(lod===0)line(f,opening.map(([x,y,z])=>[x+.004*sign,y,z+.0024]),
            .0033,M.cloth,tint(shirt,1.13),4)
        }
        if((tailored&&(sign===1||p.gear===4))||(p.gear===4&&jacket)){
          const c=tint(shirt,.935)
          const panel=(t,k)=>front(sign*(.048+.073*t),.344-.078*k-.009*k*(1-abs(t*2-1)),.0047)
          grid(f,6,5,M.cloth,c,(u,v)=>panel(u,v))
          line(f,Array.from({length:7},(_,j)=>panel(j/6,0)),.0025,M.cloth,tint(shirt,.74),4)
          if(lod===0){
            const seam=[panel(0,.08),panel(0,.965),panel(.5,.963),panel(1,.965),panel(1,.08)]
            line(f,seam,.0012,M.cloth,tint(shirt,1.14),3)
            oval(f,...front(sign*.084,.327,.009),.0046,.0046,.0027,M.plain,0xb4a38c,7)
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
    if(carrier&&p.warm&&!jacket&&!p.wet&&p.variant>.21&&lod<=1){
      shoulderTowel(f,p,lod,(x,y,side)=>{
        const row=section(rows,y)
        const a=Math.acos(clamp((x-row[0])/row[3],-1,1))
        return sample(row,side<0?-a:a)
      })
    }
  },'hip',.22,.012)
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
    }else{
      if(lod<=1&&!tailored&&!open){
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
          const under=colorMix(shirt,0xc4c0b1,.672)
          grid(f,gridWidth,5,M.cloth,under,(u,v)=>{
            const a=u*TAU,[x,y,z]=neckline(a),edge=throatEdge(a),s=sin(a)
            return [mix(x,edge[0],v),mix(y,edge[1],v),mix(z,edge[2],v)+.004*sin(v*PI)*s,
              .813+.157*v,v>.91?tint(under,.839):under]
          },true)
        }
        // A single stand turns continuously around the nape. The two
        // leaves share its rolled edge, then follow the shoulder profile
        // down to the points on either side of the placket.
        const notch=.238+.039*sin(phi)
        const width=lod===0?44:lod===1?24:14
        function stand(u,v){
          const a=PI*.5+notch+u*(TAU-2*notch)
          const [x,y,z]=neckline(a),s=sin(a)
          const top=.024-.009*max(0,s)**3+.0021*cos(a+phi)
          const k=1.014-.052*v+.0051*sin(v*PI)
          return [x*k,y-.002+top*v,z*k,.766+.214*v]
        }
        const under=tint(shirt,.847)
        grid(f,width,3,M.cloth,under,(u,v)=>stand(u,v))
        function collar(u,v){
          const a=PI*.5+notch+u*(TAU-2*notch)
          const c=cos(a),s=sin(a),front=max(0,s)
          const tip=front**6
          const edge=stand(u,1)
          const drop=(open?.034:.027)*front+(.027+.005*sin(phi)*c)*tip
          const outside=a-Math.sign(c)*(.069+.039*sin(phi))*tip
          const line=sample(section(rows,.453-drop),outside,.0037)
          const bend=sin(v*PI)
          const bloom=.0032+.0041*front+.0011*sin(a*4+phi)
          const x=mix(edge[0],line[0],v)+c*bloom*bend
          const y=mix(edge[1],line[1]+.0025,v)+.0026*bend
          const z=mix(edge[2],line[2]+.0091*tip,v)+s*bloom*bend
          const shade=.839+.16*bend+.041*front-.046*tip*(1-v)
          const color=pattern?tint(shirt,.95+.147*abs(cos(12*a+3.41*v))):shirt
          return [x,y,z,shade,color,null,u*2.73,v*.246]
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
          const stitch=tint(shirt,.829)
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
      }else if(jacket){
        grid(f,gridWidth,5,M.cloth,tint(shirt,.88),(u,v)=>{
          const [x,y,z]=neckline(TAU*u)
          return [x*(1.016-.091*v),y+.027*v,z*(1.016-.09*v),.825+.157*sin(PI*v)]
        },true)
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
    return [c*width,y,s*depth-.0028*elbow,
      shade*(1-.097*inner+.024*ridge),colorMix(skin,cool,vein*definition),null,u,.36+3*y]
  },true)
}

function arms(part,p,lod){
  const {feminine,build,skin,jacket,coat,warm,shirt,style}=p
  const short=!jacket&&(warm||style===1||style===0)
  const rolled=!jacket&&!short&&p.motif%2===0
  const n=seg(lod)
  const r=(feminine?.05:.056)*(.67+.33*build)+(coat?.011:jacket?.006:0)
  const cuff=short?-.186:rolled?-.346:-.523
  for(let i=0;i<2;i++){
    const wrist=!p.vendor&&lod<=1&&!grip(p,i)?'wrist'+i:null
    const joined=wrist&&lod===0&&(short||rolled)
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
        const exposed=outline.filter((row,j)=>row[1]<cuff+.093&&(lod<=1||j%2===0||j===9))
        if(lod===0&&(short||rolled))forearm(f,p,sideOf(i),exposed,joined)
        else rings(f,exposed,M.skin,skin,n)
      }
      const fit=short?1.08:rolled?1:.79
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
      fabric(f,profile,tint(shirt,.977),n,lod,'arm',p.variant+i*.26)
      if(lod<=1)seam(f,profile,cuff+.008,cuff+.015,tint(shirt,.75),n)
      if(lod===0){
        if(!jacket&&p.motif===2){
          for(let j=0;j<3;j++){
            const y=-.155+.045*j
            seam(f,profile,y,y+.008,colorMix(shirt,0xeee3d0,.61),n)
          }
        }else if(style===0)seam(f,profile,-.119,-.103,tint(shirt,1.19),n)
        if(!short){
          seam(f,profile,cuff+.041,cuff+.045,tint(shirt,.754),n)
          const button=section(profile,cuff+.023)
          oval(f,sideOf(i)*(button[3]+.001),button[1],-.009,.003,.0053,.0053,M.plain,0x8e8274,6)
        }
        if(rolled){
          seam(f,profile,cuff+.022,cuff+.045,tint(shirt,1.147),n)
          seam(f,profile,cuff+.018,cuff+.022,tint(shirt,.723),n)
        }
      }
    },'lower'+i,-.248,-.33)
    part('hand'+i,f=>hand(f,p,lod,i,joined),wrist,-.033,0)
  }
}

export { legs, torso, arms }
