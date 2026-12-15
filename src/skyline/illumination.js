import { M, PI, TAU, abs, cos, floor, hypot, min, max, rng, sin, tint } from '../math.js'
import { windowCircuit } from '../circuits.js'

// Each fixture uses the same explicit power channels, depth and atmospheric
// extinction as the rest of the district. Surface coordinates are local to
// the fitting, with a marker outside the normal range of window coordinates.
const uv=kind=>[-2049,kind*8-1,2,2]
function switched(f,circuit,draw){
  const old=f.w.window
  f.w.window=circuit
  try{draw()}finally{f.w.window=old}
}

function emitter(f,x,y,z,w,h,color,kind,circuit){
  switched(f,circuit,()=>f.panel(x,y,z,w,h,M.night,color,.32,uv(kind)))
}
export function bulb(f,x,y,z,w,color,circuit=1){
  emitter(f,x,y,z,w,w,color,1,circuit)
}
export function tube(f,x,y,z,w,h,color,circuit=1){
  emitter(f,x,y,z,w,h,color,w>h?2:3,circuit)
}
export function wash(f,x,y,z,w,h,color,circuit=1){
  emitter(f,x,y,z,w,h,color,4,circuit)
}
export function windowLight(f,x,y,z,w,h,color,circuit=windowCircuit(...f.at(x,y,z))){
  emitter(f,x,y,z,w,h,color,5,circuit)
}

// Coloured LED accents belong to the commercial core around Jiefangbei.
// Ordinary towers elsewhere had white or warm outline lighting.
export const jiefangbei=(x,z)=>hypot(x-110,z+560)<235

// Paired circular roofs near the top of the stair. Only the upper ring
// has a luminous face. Its fitted segments follow the actual steel cage.
export function ringLights(f,h,index){
  const col=index===0?0xf2d6a2:0xe3eaee
  const radius=.597,level=h+4.827
  function rim(i,k){
    const a=TAU*i/32
    return [12.2*radius*sin(a),level+k,9.3*radius*cos(a)]
  }
  switched(f,1,()=>{
    for(let i=0;i<32;i++){
      f.face(rim(i,-.271),rim(i+1,-.271),rim(i+1,.271),rim(i,.271),M.night,col,.24,uv(2))
    }
  })
  for(const i of [1,5,9,13,17,21,25,29]){
    const a=TAU*i/32
    const g=f.child(12.12*sin(a),h,9.21*cos(a),a+PI)
    bulb(g,0,.23,-.17,1.123,index===0?0xde9857:0xc3a974)
  }
}

// The 2009 lighting scheme for the World Trade Centre called for gold
// points at the top and a yellow/white mountain motif on the lower screen.
// Use individual window bays instead of a contemporary video billboard.
export function tradeLights(f,w,side){
  const r=rng(13933+side*6271)
  if(side%2===0){
    for(let j=0;j<54;j++){
      const y=24.43+3.805*j
      for(let i=0;i<12;i++){
        const u=i/11, x=w*(u-.5)*.81
        const mountain=16.4+3.8*cos(u*7.1)+4.7*sin(u*11)+1.9*sin(u*19.3)
        const upper=j>38
        const lit=upper?r()<.49:j<33&&j>6&&j<mountain+r(-1.96,1.42)&&r()<.68
        if(lit){
          const gold=upper||j>mountain-3.7
          const c=gold?0xffbb51:0xe9e8ce
          windowLight(f,x,y,-.43,r(1.07,2.01),r(1.61,2.47),tint(c,r(.48,.91)),1)
        }else if(r()<.073)windowLight(f,x,y,-.42,1.95,2.16,0xb0b9bb)
      }
    }
    for(const q of [-1,1]){
      tube(f,q*(w*.5-.72),178.8,-1.72,1.2,126.46,0xaaa886)
      wash(f,q*w*.408,241.9,-1.49,w*.16,15.38,0xffaa55)
      bulb(f,q*w*.423,234.94,-1.541,3.18,0xffc76c)
    }
  }
  tube(f,0,248.79,-1.46,w-.67,1.48,0xedb96a)
  tube(f,0,235.63,-1.47,w*.779,.938,0x659eb7)
}

// Lit rooms seen from outside. Fluorescent tubes were the usual light in
// flats of this period, then bare bulbs and warm compact lamps. A curtain
// or a television tints a few. Any choice uses a single random draw.
export const rooms=[
  0xd6e3e6,0xc8dadf,0xdde7dc,0xc2d3df,0xd0dcd6,0xbcd0d8,
  0xefbb76,0xe3a05c,0xf0c487,0xe9ad6b,0xdc9a58,
  0xf0d3a0,0xe8cb98,
  0xd9714f,0xe2924f,0xd9908a,
  0x86a0d8
]
export function stairLights(e,y,n,pitch,offset,width){
  const {p}=e
  const r=rng(floor((p.x*91.27+p.z*24.89)*1147))
  const start=floor(r(0,5))
  const lamp=r()<.65?0xb49768:0x799c99
  for(let j=start;j<n;j+=floor(r(3,7))){
    const x=offset+width*(j%2?.57:-.57)
    windowLight(p,x,y+(j+.283)*pitch,-.101,width*.762,pitch*.397,
      tint(lamp,r(.778,1.173)),1)
  }
}
export function apartmentCrown(e,y,index){
  const {p,visible,length:l,kind}=e
  if(!visible||kind==='return')return
  if(index<2){
    // Warm and cool white outline lighting, as on most residential towers.
    const color=index===0?0xf0d09a:0xdce5ec
    tube(p,0,y+.207,-.591,l,.45,tint(color,.85))
    if(kind==='shaft'){
      for(const s of [-1,1]){
        const x=s*l*.409
        // Segmented luminous strips follow the stair-core reveals.
        // Short overlaps keep the cable breaks legible from the terrace.
        const lengths=index===0?[17.6,11.7,8.65,2.78]:[12.2,8.9,5.71]
        let drop=.38
        for(const [j,h] of lengths.entries()){
          tube(p,x,y-drop-h*.5,-.248,.45-j*.03,h,tint(color,.78-j*.07))
          drop+=h+.31
        }
        wash(p,x*.72,y-5.2,-.225,l*.49,10.4,tint(color,.4))
      }
    }
    if(kind==='corner'&&l>.86){
      for(let j=0;j<4;j++)bulb(p,0,y-1.1-j*1.53,-.15,.86,tint(color,1-j*.08))
    }
  }else if(index===5||index===6){
    if(kind==='shaft'){
      // A plain lamp line along the parapet of the lift and stair core.
      tube(p,0,y-.289,-.483,l,.55,index===5?0xd9a25f:0xb9c9d3)
    }
  }else if(index===11||index===9){
    tube(p,0,y+.289,-.453,l,.176,index===11?0xbd8652:0x677ba7)
  }
}

export function officeCrown(e,y,top,index,k){
  const {p,visible,length:l,kind}=e
  if(!visible)return
  const classic=index===512,round=index===8
  const glass=round?0x9fbbe6:classic?0xf4a04e:0xcfdcea
  if(k>0||round||kind!=='windows'){
    tube(p,0,top-.189,-.449,l,classic?.812:.493,tint(glass,k===0?.79:.965))
  }
  if(k===0&&kind==='rib'&&l>.66){
    const height=min(19.61,.46*(top-y))
    wash(p,0,top-height*.53,-.418,l*.913,height,round?0xc7d3e3:classic?0xecab65:0xd5dde6)
    if(l>1.9)bulb(p,0,top-height,-.439,round?.51:classic?1.43:.761,glass)
  }
  if(kind==='corner'||l<2.5)return
  if(k===1||k===0&&classic){
    for(const x of [-.42*l,.42*l]){
      tube(p,x,(top+y)*.5,-.381,classic?.94:.47,top-y-.66,tint(glass,.83))
    }
  }
}

export function distantCrown(f,w,d,y,h,index,model){
  const r=rng(91325+2371*index),district=jiefangbei(f.x,f.z)
  if(model===2){
    const radius=min(w,d)*.407
    const color=district?(index%2===0?0xd0589c:0x3f9fd0):(index%2===0?0xe8cf9e:0xd7e1e6)
    const ring=(i,d)=>[radius*sin(i*PI/6),y+h*.536+d,radius*cos(i*PI/6)]
    switched(f,1,()=>{
      for(let i=0;i<12;i++)f.face(ring(i,-.208),ring(i+1,-.208),ring(i+1,.208),ring(i,.208),
        M.night,color,.29,uv(2))
    })
    bulb(f,0,y+h-.37,-.132,.766,0xec5744)
  }else if(model===4){
    for(const s of [-1,1]){
      const p=f.child(0,0,0,s<0?0:PI)
      tube(p,0,y+h*.98,-s*d*.074-.243,w*.659,.58,0xd2954f)
      tube(p,0,y+h*.294,-d*.353,w*.67,.491,0xab6b4d)
    }
  }else if(r()<.55)return
  const color=(district?[0x3fa6d8,0xb35fd0,0xe0569a,0x46c2b8,0xe2a64a]:[0xe6cf9f,0xd5dfe4,0xd9a15e,0xc9d4cf,0xe2b77c])[floor(r(0,5))]
  for(let side=0;side<4;side++){
    const l=(side%2?d:w)*.717
    const p=f.child(0,0,0,side*PI*.5).child(0,0,-(side%2?w:d)*.5-.186)
    const facing=p.s*p.x+p.c*p.z-min(0,p.c*266)>-5
    if(!facing)continue
    if(model!==2&&model!==4){
      tube(p,0,y-.43,-.216,l,.492,color)
      if(r()<.54)for(const sign of [-1,1])wash(p,l*.443*sign,y-2.86,-.206,l*.226,4.82,color)
    }
    const count=floor(r(2,5))
    for(let i=0;i<count;i++){
      const k=floor(r(2,8)),x=l*(k/10-.5)
      windowLight(p,x,y-3.1*floor(r(2,9)),-.23,1.36,1.38,rooms[floor(r(0,rooms.length))])
    }
  }
}
