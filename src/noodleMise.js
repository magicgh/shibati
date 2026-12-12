import { M, TAU, sin, cos, tint, min, max, rng } from './math.js'

// A ladle has taken a scoop out of every mound. The direction and depth
// of the scoop differ by ingredient. These profiles are in metres.
const seasonings={
  garlic:[0xbf9958,.011,0xdbbb7b,0xf2ce77,0xf6e197,0xe8d59b,0xffecbc],
  scallions:[0x527428,.021,0x2d651b,0x78a843,0xe3e5ab,0x6b9131,0xa9d360],
  yaCai:[0x5f4622,.012,0x97773a,0x3b2914,0x543312,0xa18133,0x77502a],
  pepper:[0x7a461c,.008,0xac6c31,0x713819,0x4d2d1d,0x9b5d2a,0xac7743],
  peas:[0xb38335,.022,0xd79932,0xe7b350,0xe8c774,0xe2ac54,0xd69b3e],
  peanuts:[0x965333,.018,0xd19453,0xf0ce84,0xce9855,0xc0713f,0x8b3722],
  paste:[0x6f2b10,.014,0x923717,0xa4491a,0x722c12,0xdc6620,0x973317]
}

// A scallion end is a thin cut cylinder, sometimes tilted onto its side.
// Shorter bits have a single fold, while wide ones show the pale hollow.
function leaf(f,x,y,z,w,h,t,col,round){
  const sn=sin(t),cs=cos(t)
  const q=(u,v,r)=>[x+w*u*cs-h*v*sn,y+w*r,z+w*u*sn+h*v*cs]
  if(round){
    const at=(i,width,dy)=>q(width*cos(i*TAU/6),width*sin(i*TAU/6),dy+.32*cos(i*TAU/6))
    for(let k=0;k<6;k++){
      const a=at(k,1,1),b=at(k+1,1,1)
      f.face(at(k,.91,-.68),at(k+1,.91,-.68),b,a,M.plain,col,[.48,.46,.84,.97])
      f.face(a,b,at(k+1,.59,.978),at(k,.59,.978),M.plain,tint(col,1.28),[1.185,1.2,.815,.81])
    }
  }else{
    const a=q(-.78,.99,-.39),b=q(.995,-.814,.389)
    f.face(a,q(-1,-.884,.328),b,b,M.plain,col,[.53,.88,1.16,1.16])
    f.face(a,b,q(.815,.81,.717),q(-.385,.961,.392),M.plain,col,[.72,1.16,1.031,.919])
  }
}

// Split bean halves, minced meat, chopped garlic and wet mustard stems
// catch a strip of light along the cut end. Sink the skirt into the mound.
function dice(f,x,y,z,w,h,t,col,kind,full,random){
  const round=kind==='peas'||kind==='peanuts'
  const fat=kind==='garlic'||kind==='paste'
  const sn=sin(t),cs=cos(t),rise=(round?max(w,h)*.83:min(w,h)*.96)*random(.72,1.32)
  const at=(a,b,v)=>[x+w*a*cs-h*b*sn,y+v*rise,z+w*a*sn+h*b*cs]
  const a=at(-1,-.47,-.183),b=at(.36,-1,.08),c=at(.93,.12,.06),d=at(-.016,.892,-.077)
  const apex=at(.058,-.047,1)
  const mat=fat&&full?M.glass:M.plain
  if(full){
    const q=at(-.51,.037,.78),u=at(.38,.011,.821)
    f.face(a,b,u,q,mat,col,[.641,.815,1.12,.936])
    f.face(b,c,u,u,mat,col,[.783,.57,.946,.946])
    f.face(d,q,u,c,mat,col,[.706,.978,1.215,.731])
    f.face(d,a,q,q,mat,col,[.641,.719,.847,.847])
    if(round)f.face(at(-.22,.15,.873),at(.28,.17,.858),apex,apex,M.plain,tint(col,1.34))
  }else{
    f.face(a,b,c,apex,mat,col,[.673,.919,.72,1.12])
    f.face(c,d,a,apex,mat,col,[.789,.922,.672,1.012])
  }
}

export function heap(f,x,y,z,r,kind,phase,n){
  const recipe=seasonings[kind]
  if(!recipe)return false
  const [base,peak,...colors]=recipe
  const random=rng(3864+Math.floor(phase*1051))
  const onion=kind==='scallions',pepper=kind==='pepper'
  const bean=kind==='peas'||kind==='peanuts'
  const scoop=random(0,TAU),ux=.537*cos(scoop),uz=.537*sin(scoop)
  const profile=(u,v)=>{
    const q=(u-ux)**2+(v-uz)**2
    const belly=max(0,1-u*u-v*v)
    const d=.891+.176*sin(7*u+phase)*cos(5*v)+.091*sin(15*v-5*u)
    return y+.00019+peak*belly*d*(1-.941*Math.exp(-q*11.4))
  }
  // A low, asymmetric bed both closes gaps and grounds the individual bits.
  const at=(i,s)=>{
    const a=i*TAU/18,u=cos(a)*s,v=sin(a)*s
    return [x+u*r,profile(u,v),z+v*r]
  }
  for(let j=0;j<4;j++){
    const a=j/4,b=(j+1)/4
    for(let i=0;i<18;i++){
      f.face(at(i,a),at(i,b),at(i+1,b),at(i+1,j?a:b),M.plain,tint(base,random(.694,1.12)),
        [.868,.832,.935,.912])
    }
  }
  // Crumb size is independent of bowl size, except for the tiny dishes.
  const pieces=Math.round(n*(onion?1.47:bean?1.35:pepper?.99:1.32))
  for(let i=0;i<pieces;i++){
    const t=i*2.399963+random(-.137,.137)
    const d=.915*Math.sqrt((i+.42)/pieces)*random(.963,1.037)
    const u=d*cos(t),v=d*sin(t)
    const xx=x+r*u,zz=z+r*v,yy=profile(u,v)
    const c=colors[Math.floor(random(0,colors.length))]
    const a=random(0,TAU),w=min(r*.081,random(.0031,.0087)*(pepper?.47:1))
    const h=w*random(bean?.66:.48,1.08)
    if(onion)leaf(f,xx,yy,zz,w,h,a,c,i%7===3&&w>.0034)
    else if(pepper||i%5===2)leaf(f,xx,yy,zz,w,h,a,c,false)
    else dice(f,xx,yy,zz,w,h,a,c,kind,i%4===0||bean&&i%2===0,random)
  }
  return true
}

// A served bowl carries a calm, broken layer of chilli oil. Bright
// reflections hug the oil droplets. It no longer boils like a hotpot.
export function settledOil(f,y,r,c){
  const seed=Math.round(32461+f.x*51+f.z*211+y*3719)
  const rnd=rng(seed),n=r>.085?30:20,phase=rnd(.1,6.26)
  const at=(i,s,h)=>[r*s*cos(i*TAU/n),y+h,r*s*sin(i*TAU/n)]
  const middle=[0,y,0]
  for(let i=0;i<n;i++){
    const a=at(i,.972,0),b=at(i+1,.972,0)
    f.face(middle,a,b,b,M.chiliOil,tint(c,.953+.117*sin(.764*i+phase)),
      [.751,.95,1.117,.751])
    f.face(a,at(i,1,.00093),at(i+1,1,.00093),b,M.chiliOil,tint(c,.851),[1.15,.593,.691,1.064])
  }
  const islands=r>.085?18:9
  for(let i=0;i<islands;i++){
    const a=i*2.4+phase,d=r*rnd(.26,.824)
    const cx=d*cos(a),cz=d*sin(a),w=r*rnd(.037,.127),h=w*rnd(.48,.94)
    const point=(p,s)=>[cx+w*cos(p)*s,y+.00019,cz+h*sin(p)*s]
    const color=i%3===1?0xba3c0b:i%3===2?0x7d1b06:0xb0410d
    f.face(point(0,1),point(1.05,1),point(2.06,.92),point(3.14,1),M.chiliOil,color,[.826,1.075,.87,.74])
    f.face(point(3.14,1),point(4.19,1),point(5.22,.97),point(0,1),M.chiliOil,color,[.74,.85,1.212,.825])
    if(i%3!==1)f.face(point(-1.062,1.01),point(.019,1.02),point(-.067,.898),point(-.956,.85),
      M.plain,i%2?0xdb6f0f:0xe48a14,.98)
  }
}
