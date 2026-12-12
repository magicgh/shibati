import { abs, cos, M, rng, sin, smooth, TAU, tint } from './math.js'
import { both, oval, profile, section, spot, sweep, tone, tuft } from './animalMesh.js'

const ivory=0xf3e2c6
const ginger=0xe29a51,saddle=0xbc7743

// Interrupted mackerel stripes branch from the spine and taper around the
// flanks. The bib is continuous over the throat, forechest and chin.
function tabby(x,y,z,k) {
  const wave=y*.242+z*.042+.6*sin(z*.117+x*.062)+.64*cos(.051*y-.77*k)
  const stripe=smooth(.56,.94,sin(wave))*smooth(.81,-.13,k)
  const flank=.5+.39*sin(2.2+z*.044+y*.026)*sin(.072*y)
  const blaze=smooth(.32,.89,k-.29*sin(x*.049+y*.036)+.15*cos(.135*y))
  const whiten=blaze*smooth(117,212,y)
  let color=tone(ginger,0xffbf75,flank*.55)
  color=tone(color,0x9a5225,.15+.73*stripe-.18*k)
  return tone(color,ivory,whiten)
}
function dogCoat(x,y,z){
  const underside=smooth(142,64,y)
  const arch=.16*cos(.021*z)+.13*sin(.041*z+.079*y)
  const saddleTint=smooth(134,257,y+9*sin(.033*x))
  let color=tone(0xd69c5d,saddle,.65*saddleTint+arch)
  color=tone(color,0x885231,.52*spot(x,y-239,72,44))
  return tone(color,0xefcd95,.93*underside+.71*smooth(206,283,z))
}

function paw(f,p,sign,cat,lod,back=false){
  const [x,y,z]=p
  const w=cat?20:34,h=cat?14:24,len=cat?28:43,material=M.hair
  const pigment=cat?ivory:0xefd1a3,step=[14,9,6][lod]
  oval(f,[x,y+h,z],[w,h,len],pigment,step,material,.94)
  if(lod===2)return
  for(let k=-1.5;k<=1.5;k++){
    const tx=x+k*w*.44,tz=z+len*(.98-.22*abs(k))
    const width=w*(.32-.039*abs(k))
    const toe=cat?0xf9e9d3:0xefd4a5
    oval(f,[tx,y+h*.72,tz],[width,h*.709,len*.448],toe,lod?6:10,material,.915)
    if(lod===0&&!cat&&!back){
      sweep(f,[[tx,y+14,tz+9,3.6],[tx+sign*.88,y+11,tz+19,2.9],[tx+sign*1.73,y+6,tz+23,.33]],6,4,0x544438,M.plain)
    }
  }
}

function catRest(f,lod){
  const r=rng(19023)
  const spine=[
    [1,-52,28,54,.43],[6,-48,62,75,.58],[18,-43,76,84,.73],[39,-41,81,89,.85],
    [79,-37,79,92,.92],[131,-30,74,88,.94],[183,-17,67,82,.96],[223,1,66,82,1],
    [251,17,67,77,1],[273,29,62,70,.97],[299,45,53,57,.89],
    [329,55,38,42,.78],[341,59,22,28,.7],[345,62,.2,.2,.6]
  ]
  profile(f,spine,[40,24,12][lod],[38,19,10][lod],tabby,(p,k,v)=>{
    p[0]*=1+.018*sin(v*39)*cos(k*9)
    p[2]+=2.6*cos(p[0]*.123)*smooth(.64,1,k)
  })
  for(const s of both){
    // Bent hind knees flank the rib cage. The hocks and rear feet lie flat.
    const haunch=[
      [1,-18,12,44,.46,62*s],[11,-24,31,69,.72,63*s],[42,-26,41,79,.95,60*s],
      [74,-20,42,78,.97,58*s],[109,-14,38,67,.95,54*s],[134,-6,28,48,.89,49*s],
      [151,-8,17,28,.8,45*s],[158,-19,.1,.1,.78,43*s],
    ]
    profile(f,haunch,[26,13,8][lod],[17,9,7][lod],tabby)
    paw(f,[s*68,.4,49],s,true,lod,true)
    const p=s>0?3:-3,zfoot=85+p
    const front=[
      [12,zfoot,12,14,.63,s*33],[27,82+p,17,20,.82,s*33],[45,78+p,14,17,.9,s*34],
      [89,68,15,18,.94,s*37],[132,55,17,20,.92,s*40],
      [178,35,21,27,.85,s*44],[198,30,25,35,.95,s*43],
      [222,30,28,42,.97,s*42],[248,26,28,40,.97,s*38],
      [267,20,22,28,.98,s*38],[282,15,.2,.2,.93,s*37]
    ]
    profile(f,front,[18,12,8][lod],[19,10,7][lod],(x,y,z,k)=>{
      const tiger=smooth(.09,.91,sin(y*.198+x*.045-z*.057))*smooth(13,66,abs(x))
      const white=smooth(124+9*s,74+7*s,y)+smooth(48,22,abs(x))
      return tone(tone(0xebaa64,0x9c5225,tiger),ivory,white)
    })
    paw(f,[s*33,.28,zfoot+8],s,true,lod)
    if(lod>0)continue
    // Long chest fur, with a few wiry tufts on the silhouette of the spine.
    for(let j=0;j<95;j++){
      const t=r(.532,.91),[y,z,w,d]=section(spine,t),a=r(.13,1.296)
      const x=sin(a)*w*s,p=[x,y,z+d*cos(a)]
      const q=[x+s*r(1,6),y-r(6,23),p[2]+r(-1,5)]
      const color=tint(tabby(...p,cos(a)),r(.85,1.05))
      tuft(f,p,q,r(.21,.92),color,[s*sin(a),0,cos(a)])
    }
  }
}

function dogRest(f,lod) {
  const body=[
    [0,112,-324,1,1,.68],[0,118,-304,72,72,.81],[-3,115,-260,99,94,.89],
    [-8,114,-177,102,99,.91],[-7,108,-102,107,103,.94],[-4,111,-32,121,116,.99],
    [1,131,59,118,128,1],[0,154,136,115,135,.97],
    [0,165,187,96,120,.9],[0,163,214,67,89,.88],[0,157,230,1,1,.81]
  ]
  profile(f,[
    [83,174,50,39,.8],[129,174,73,76,.89],[176,159,82,102,.96],[231,156,85,93,.97],
    [272,171,76,82,.96],[295,193,66,67,.84],[318,211,51,49,.76],[339,212,.4,.4,.63]
  ],[28,14,8][lod],[18,10,7][lod],(x,y,z,k)=>tone(dogCoat(x,y,z),0xefe1c9,smooth(.43,.92,k)))
  sweep(f,body,[36,20,10][lod],[28,15,10][lod],dogCoat)
  for(const s of both){
    const offset=s>0?0:-14
    const flank=[
      [68*s,130,-250,29,49,.8],[71*s,128,-215,69,88,.94],[79*s,102,-153,75,88,.86],
      [111*s,74,-99,61,69,.91],[123*s,58,-82,47,48,.94],[124*s,48,-61,17,16,.82],[124*s,49,-56,.1,.1,.89]
    ]
    sweep(f,flank,[22,12,8][lod],[12,8,5][lod],dogCoat)
    sweep(f,[[145*s,48,-82,29,27,.89],[138*s,43,-131,35,36,.96],
      [137*s,51,-232,37,43,.81],[130*s,39,-275,29,32,.9],
      [120*s,26,-232,23,21,.7],[113*s,23,-171,21,18,.7]],[15,9,6][lod],[13,8,5][lod],0xca8c4a)
    const foreleg=[
      [58*s,252,123,.1,.1,.95],[65*s,247,123,13,22,.9],[74*s,230,123,36,49,.93],[91*s,173,121,41,55,.97],
      [95*s,98,105,37,41,.88],[89*s,61,94,35,39,.84],[82*s,47,133,33,36,.96],
      [81*s,44,204,31,29,.95],[75*s,43,281,24,26,.98],
      [71*s,43,326+offset,24,25,.92],[69*s,34,358+offset,28,22,.91],[69*s,32,379+offset,22,19,.88]
    ]
    sweep(f,foreleg,[17,12,7][lod],[20,11,8][lod],(x,y,z)=>tone(
      0xc98c54,0xf2d7a8,.4*smooth(128,49,y)+smooth(247,368,z)
    ))
    paw(f,[69*s,8,380+offset],s,false,lod)
    if(lod>0)continue
    const r=rng(s*19581)
    for(let j=0;j<105;j++){
      const t=r(.42,.84),[x,y,z,w,h]=section(body,t),a=r(.026,1.73)
      const p=[x+s*w*sin(a),y+h*cos(a),z],color=tint(dogCoat(...p),r(.82,1.2))
      tuft(f,p,[p[0]+s*r(.5,6),p[1]+r(-4,6),z-r(9,22)],r(.42,1.93),color,[s*sin(a),cos(a),0])
    }
  }
}

function tail(f,lod,cat,curl){
  if(cat){
    const path=[
      [-17,43,-109,18],[-60,28,-108,19],[-105,22,-89,18],[-133,21,-55,18],
      [-160,16,-31,18],[-174,-19,-19,18],[-180,-82+curl*5,-21+curl*12,18],
      [-184,-142+curl*17,-39+curl*45,17],[-202,-169+curl*22,-59+curl*79,15],
      [-223,-173+curl*29,-71+curl*96,11],[-231,-171+curl*36,-76+curl*103,1],
    ]
    sweep(f,path,[17,11,6][lod],[43,21,11][lod],(x,y,z,u,v)=>{
      const band=smooth(.06,.9,sin(TAU*(v*7+.04*sin(u*TAU))))
      return tone(tone(0xe5a767,0xa85a25,band),ivory,smooth(.78,.94,v))
    })
  }else{
    const path=[
      [0,158,-263,29],[23,129,-298,35],[43,83,-340,39],
      [23,50,-382,42],[6+curl*14,44,-413,37],
      [-52+curl*39,46+curl*5,-425,34],[-109+curl*44,41+curl*10,-408,30],
      [-127+curl*42,39+curl*17,-375,21],[-116+curl*36,42+curl*15,-353,2]
    ]
    sweep(f,path,[21,14,8][lod],[22,14,9][lod],(x,y,z,u,v)=>
      tone(tone(0xa46c3b,0xd79551,smooth(105,42,y)),0xedd09c,smooth(.32,.93,v)))
  }
}

export function buildAnimalBody(part,cat,lod) {
  part('body',f=>(cat?catRest:dogRest)(f,lod))
  part('tail',(f,curl)=>tail(f,lod,cat,curl),true)
}
