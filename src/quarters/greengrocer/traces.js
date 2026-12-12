import { M, PI, sin, cos, tint, rng } from '../../math.js'

const rust=0x635548
const rod=(f,a,b,r,c=rust)=>f.bar(a,b,r,M.metal,c,4)
const line=(f,points,r,m,c)=>{
  for(let i=1;i<points.length;i++)f.bar(points[i-1],points[i],r,m,c,3)
}

function pail(f,c,r){
  const n=12
  f.bar([0,0,0],[0,.309,0],.128,M.cloth,c,n,.157)
  f.bar([0,.305,0],[0,.326,0],.159,M.cloth,tint(c,1.273),n,.161)
  f.bar([0,.326,0],[0,.229,0],.158,M.cloth,tint(c,.54),n,.142,1)
  f.bar([0,.232,0],[0,.239,0],.144,M.cloth,tint(c,1.351),n,.144)
  const handle=[]
  for(let i=0;i<=8;i++){
    const t=i*PI/8
    handle.push([.151*cos(t),.255-.1*sin(t),-.153*sin(t)])
  }
  line(f,handle,.004,M.metal,0x8e8467)
  rod(f,[-.042,.154,-.158],[.042,.154,-.158],.011,0xa99978)
  for(let j=0;j<17;j++){
    const a=r(-2.66,-.41),y=r(.027,.291),rad=.127+.094*y
    const point=(a,y)=>[rad*cos(a),y,rad*sin(a)]
    const d=r(.026,.121),h=r(.007,.021)
    f.face(point(a,y),point(a+d,y),point(a+d*.8,y+h),point(a+.018,y+h),M.cloth,0xa19a76,.73)
  }
}

function folded(f,r,wall){
  const n=11
  // The apron is tied at the waist as well as the neck. The towel only
  // hangs from its loop. UV.y = 1 pins the cloth at each fastening.
  const slack=wall?[0,.012,.023,0,.071]:[0,.009,.022,.034,.053]
  const p=(i,k)=>{
    const x=i/n-.5
    const h=wall?[0,-.101,-.424,-.476,-.817]:[0,-.046,-.11,-.249,-.398]
    const w=wall?[.064,.282,.346,.515,.577]:[.043,.191,.244,.196,.265]
    return [x*w[k]-.015*k,h[k]+.012*sin(i*2.1+.27*k),.018*cos(i*2.93+k*.25)-.012*k]
  }
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){
    const tone=wall?(j===2?0x88705c:0xb09d7c):0x936555
    f.face(p(i,j+1),p(i+1,j+1),p(i+1,j),p(i,j),M.laundry,tint(tone,r(.81,1.099)),
      [.73,.86,.99,.91],[i/n,1-slack[j+1],1/n,slack[j+1]-slack[j]])
  }
  rod(f,[0,.004,.076],[0,0,-.033],.009,0x655342)
  if(wall)for(const s of [-1,1]){
    const a=s===1?n:0
    const [x,y,z]=p(a,3)
    line(f,[[x,y,z],[x+s*.02,y-.09,z-.012],[x+s*.025,y-.262,z-.034]],.009,M.cloth,0xc7b693)
  }
}

function newspaper(f,r){
  for(let i=0;i<3;i++){
    const x=.031*i,y=i*.007
    const g=f.child(x,y,0,r(-.073,.119))
    g.box(0,0,0,.236,.007,.175,M.cloth,0xad9b7a,.88,i?5:0)
    for(let k=0;k<4;k++){
      const z=r(-.069,.067)
      g.floor(0,.004,z,.181,.005,M.cloth,0x5b5645,.814)
    }
  }
}

function scraps(f,r){
  // A few torn, flattened leaves caught under the slats.
  for(let j=0;j<8;j++){
    const g=f.child(j===0?-.353:r(-1.7,-.554),.002,r(-.875,-.766),r(-2.94,2.81))
    const w=r(.014,.041),l=r(.033,.076),c=tint(j%2?0x567336:0x83944a,r(.74,.984))
    for(const s of [-1,1]){
      const p=[s*w,.008,.004]
      g.face([0,.001,-l*.44],p,[s*w*.42,.01,l*.6],[0,.004,l*.71],M.ficus,c,[.48,.88,.92,.56],[.5,0,.5*s,1])
    }
  }
}

export function traces(f,seed){
  const r=rng(seed^0x17ba3)
  f.w.detail(2,()=>{
    pail(f.child(1.141,0,-.336,-.343),0x417282,r)
    pail(f.child(1.743,0,-.183,.146),0x988769,r)
    folded(f.child(1.624,1.918,1.356),r,true)
    folded(f.child(-.526,1.748,1.345),r,false)
    newspaper(f.child(-1.481,1.929,1.247,-.125),r)
    scraps(f,r)
  })
}

// Damp grit drains from specific joints. Keep the centre of the sill
// much cleaner than either end and interrupt the wet marks at the lintel.
function runoff(f,w,r){
  for(const s of [-1,1])for(let i=0;i<6;i++){
    const x=s*(w*.5-r(.006,.15)),b=r(.01,.044),l=r(.07,.393),u=r(-.014,.013)
    f.face([x+u,-l,0],[x+u+b*.26,-l+r(-.04,.056),0],[x+b,0,0],[x,0,0],
      M.brick,tint(0x767058,r(.79,1.12)),[.99,.88,.53,.64])
  }
}

function drying(f,r){
  for(const y of [-.694,.295]){
    for(const x of [-.653,.653])rod(f,[x,y,.034],[x,y,-.263],.014)
    rod(f,[-.686,y,-.261],[.698,y,-.261],.014)
  }
  for(let j=0;j<10;j++){
    const x=-.641+j*.143
    rod(f,[x,-.76,-.254],[x,.323,-.254],.009,0x52483a)
  }
  // A threadbare cotton towel is doubled over the rail, shorter on the
  // shaded side. The dark seams continue around the bend in the cloth.
  const cloth=(i,k)=>{
    const x=.142+i*.056
    const y=[.031,.284,.318,.289,-.136,-.181,-.204,-.234][k]
    const z=[-.209,-.231,-.272,-.297,-.313,-.316,-.317,-.319][k]
    return [x+.007*sin(k+.43*i),y+.007*sin(7.2*i+.28*k),z+.014*cos(i*2.97+k*.16)]
  }
  const slack=[.024,0,0,.004,.022,.032,.039,.045]
  for(let i=0;i<7;i++)for(let k=0;k<7;k++){
    f.face(cloth(i,k),cloth(i+1,k),cloth(i+1,k+1),cloth(i,k+1),M.laundry,
      tint(k===5?0x5b7282:0xb9b198,r(.91,1.093)),[.77,.94,.97,.83],[i/7,1-slack[k],1/7,slack[k]-slack[k+1]])
  }
  for(const x of [.236,.483])f.box(x,.307,-.31,.019,.073,.041,M.wood,0xaf8d5a,.84,5)
}

export function repairs(f,w,d,r){
  const rear=f.child(0,0,d,PI)
  f.w.detail(1,()=>{
    drying(f.child(1.063,4.398,-.011),r)
    runoff(f.child(-.911,3.57,-.004),1.482,r)
    runoff(f.child(1.063,3.557,-.004),1.271,r)
    // A short lead to the single-occupancy meter, nailed directly into brick.
    rear.box(-1.511,1.571,-.026,.275,.436,.046,M.metal,0x687366,.88,1)
    rear.panel(-1.511,1.632,-.052,.196,.129,M.glass,0x273934)
    rear.panel(-1.511,1.409,-.052,.114,.019,M.metal,0x8c8d7a)
    const lineX=-1.521
    rod(rear,[lineX,1.77,-.033],[lineX,2.878,-.033],.015)
    rod(rear,[lineX,2.86,-.036],[lineX-.54,2.86,-.036],.011)
    rod(rear,[-2.062,2.855,-.036],[-2.062,5.687,-.036],.012)
    rear.wire([-2.063,2.815,-.041],[1.92,3.3,-.028],.463,.012,0x372f2a,9)
    rear.bar([1.925,.072,-.026],[1.925,5.787,-.026],.032,M.metal,0x676e65,6)
    for(const y of [.45,1.726,3.281,4.753,5.615]){
      rear.panel(1.925,y,-.061,.132,.051,M.metal,rust)
      rear.panel(1.925,y+.016,-.063,.052,.013,M.metal,0x847964)
    }
    rear.box(-.724,.104,-.024,1.176,.08,.074,M.stone,0x6b685a,.94,5)
    for(const y of [.419,1.969])rear.box(-1.256,y,-.021,.135,.053,.025,M.metal,0x534838,.8,5)
    rear.box(-.301,.981,-.019,.065,.159,.039,M.metal,0x7f7255,.81)
    rod(rear,[-.3,.941,-.024],[-.3,1.025,-.047],.011,0x827764)
    for(let k=0;k<6;k++)rear.panel(-1.062+k*.134,1.732,-.016,.019,.446,M.metal,rust)
    for(let i=0;i<18;i++){
      const x=r(-w*.45,w*.45)
      if(x>-1.35&&x<-.149)continue
      const h=r(.032,.327),b=r(.023,.149)
      rear.face([x,.664,-.006],[x+b,.658,-.006],[x+b*.81,.649+h,-.006],[x-.017,.634+h,-.006],
        M.brick,0x61604f,[.58,.57,.9,.87])
    }
    for(const s of [-1,1]){
      const side=f.child(s*w*.5,0,d*.5,-s*PI*.5)
      for(let j=0;j<6;j++){
        const x=s*d*.267+.115*(j-2.5)
        side.panel(x,1.987,-.012,.017,.398,M.metal,0x716354)
      }
      side.panel(s*d*.267,2.231,-.004,.926,.078,M.concrete,0x847765)
      runoff(side.child(s*d*.231,3.779,-.003),1.024,r)
      for(let i=0;i<17;i++){
        const x=r(-d*.39,d*.39),h=r(.035,.291),y=r(.202,.693),b=r(.034,.224)
        side.face([x,y,-.007],[x+b*.86,y+.023,-.007],[x+b,y+h,-.007],[x+.018,y+h*.76,-.007],
          M.block,tint(0x625d4b,r(.77,1.056)),[.57,.62,.91,.87])
      }
    }
  })
  f.w.detail(2,()=>{
    // The cloth has pulled away from an old stitched reinforcement,
    // leaving the metal rivets at uneven intervals along the two edges.
    const edge=(w-.142)*.5-.082
    for(const s of [-1,1])for(const y of [2.178,2.251,2.668,2.766]){
      const x=s*edge
      f.box(x,y,-.041,.077,.046,.122,M.metal,0x635143,.8,1)
      f.panel(x,y,-.105,.013,.015,M.metal,0xbbb393)
    }
    for(let i=0;i<10;i++){
      const x=-2.177+i*.086
      const z=-.105+sin(i*.91)*.047
      const y=5.626+(z+.41)*1.322/(d*.496+.41)+.017
      f.box(x,y,z,.026,.047,.031,M.metal,tint(rust,r(.89,1.19)),.85,5)
    }
  })
}
