import { rng, floor, max, min, clamp, sin, cos, PI, TAU } from './math.js'

// Sparse capped fractures, rasterized into wrapping height maps at startup.
// A branching trace avoids the closed outlines of contour noise.
export function fractures(N,seed,traces){
  const field=new Float32Array(N*N)
  const r=rng(seed)
  function segment(x,y,angle,length,pressure,depth){
    const n=Math.ceil(length*N)
    let rotation=angle
    for(let i=0;i<n;i++){
      const t=i/n
      rotation+=r(-.225,.225)+.17*(angle-rotation)
      if(r()<.12)rotation+=r(-.69,.69)
      const width=(1-t*t)*pressure*r(.72,1.15)
      for(let a=floor(x)-1;a<=floor(x)+1;a++)for(let b=floor(y)-1;b<=floor(y)+1;b++){
        const distance=(x-a)**2+(y-b)**2
        const index=((a%N+N)%N)+((b%N+N)%N)*N
        field[index]=max(field[index],width*max(0,1-distance*.92))
      }
      if(depth>0&&r()<7/N)segment(x,y,angle+(r()<.5?-1:1)*r(.53,1.1),length*r(.11,.37),width*.8,depth-1)
      x+=cos(rotation);y+=sin(rotation)
    }
  }
  for(let i=0;i<traces;i++){
    const x=r(0,N),y=r(0,N),a=r(0,TAU)
    segment(x,y,a,r(.09,.39),r(.65,1),2)
    segment(x,y,a+PI+r(-.6,.6),r(.06,.17),r(.44,.74),1)
  }
  return field
}
