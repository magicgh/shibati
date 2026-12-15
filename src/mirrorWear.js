import { rng, smooth, clamp } from './math.js'

function noise(seed){
  const hash=(i,j)=>{
    let h=Math.imul(i,0x27d4eb2d)^Math.imul(j,0x165667b1)^seed
    h=Math.imul(h^h>>>15,0x85ebca6b)
    return ((h^h>>>13)>>>0)/4294967296
  }
  const value=(x,y)=>{
    const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
    const a=hash(i,j),b=hash(i+1,j),c=hash(i,j+1),d=hash(i+1,j+1)
    const s=u*u*(3-2*u),t=v*v*(3-2*v)
    return a+(b-a)*s+(c-a)*t+(a-b-c+d)*s*t
  }
  return (x,y)=>.5*value(x,y)+.3*value(2.03*x+7.1,2.03*y+3.3)+.2*value(4.11*x+1.7,4.11*y+9.2)
}

// Ageing of an old silvered glass, in metres across the face. Moisture
// reaches the silver from the cut edges, so the backing fails there first
// as a dark ragged margin, deepest along the bottom where condensation
// runs. Elsewhere it fails in pinpoint foxing. Dust settles towards the
// edges that the cloth misses, and splashes dry to limescale dots low down.
// Channels: silver lost, dust film, limescale.
export function silverWear(width,height,seed,oval=false){
  const r=rng(seed),field=noise(seed*7919+17),dust=noise(seed*104729+5)
  const nx=clamp(Math.ceil(width*380),24,512),ny=clamp(Math.ceil(height*380),24,512)
  const age=r(.55,1),half=Math.min(width,height)/2
  const edge=(x,y)=>{
    if(!oval)return Math.min(x,width-x,y,height-y)
    return (1-Math.hypot(2*x/width-1,2*y/height-1))*half
  }
  const loss=new Float32Array(nx*ny),film=new Float32Array(nx*ny),lime=new Float32Array(nx*ny)
  // The dust film is broad. Sample it every fourth texel and interpolate.
  const gx=Math.ceil(nx/4)+1,gy=Math.ceil(ny/4)+1,coarse=new Float32Array(gx*gy)
  for(let j=0;j<gy;j++)for(let i=0;i<gx;i++)coarse[j*gx+i]=dust(4*i/nx*width*7,4*j/ny*height*7)
  const reach=(.003+.014*age)*1.75*2.4
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const x=(i+.5)/nx*width,y=(j+.5)/ny*height,e=edge(x,y),k=j*nx+i
    const low=1-smooth(0,.3,y/height)
    if(e<reach){
      const depth=(.003+.014*age)*(.25+1.5*field(x*34,y*34)**2)*(1+1.4*low)
      loss[k]=1-smooth(.45*depth,depth,e)
    }
    const u=i/4,v=j/4,a=Math.floor(u),b=Math.floor(v),s=u-a,t=v-b,q=b*gx+a
    const d=(coarse[q]*(1-s)+coarse[q+1]*s)*(1-t)+(coarse[q+gx]*(1-s)+coarse[q+gx+1]*s)*t
    film[k]=clamp((.9*d-.05)*(.55+.45*(1-smooth(.02,.16,e))+.35*low))*age
  }
  const stamp=(target,cx,cy,radius,strength)=>{
    const i0=Math.max(0,Math.floor((cx-radius)/width*nx)),i1=Math.min(nx-1,Math.ceil((cx+radius)/width*nx))
    const j0=Math.max(0,Math.floor((cy-radius)/height*ny)),j1=Math.min(ny-1,Math.ceil((cy+radius)/height*ny))
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
      const d=Math.hypot((i+.5)/nx*width-cx,(j+.5)/ny*height-cy)
      const k=j*nx+i
      target[k]=Math.max(target[k],strength*(1-smooth(.5*radius,radius,d)))
    }
  }
  // Foxing gathers near the edges. A few larger blooms reach the middle.
  const spots=Math.round(width*height*age*r(110,220))
  for(let n=0;n<spots;n++){
    const x=r(0,width),y=r(0,height),e=edge(x,y)
    if(e<0||r()>.18+.82*Math.exp(-e/.05))continue
    const big=r()<.08
    stamp(loss,x,y,big?r(.003,.008):r(.0012,.0032),r(.55,1))
  }
  const drops=Math.round(width*age*r(30,70))
  for(let n=0;n<drops;n++){
    const x=r(0,width),y=height*r(0,.35)**1.6
    if(edge(x,y)>0)stamp(lime,x,y,r(.0012,.0035),r(.3,.8))
  }
  const data=new Uint8Array(nx*ny*4)
  for(let k=0;k<nx*ny;k++){
    data[4*k]=Math.round(255*clamp(loss[k]))
    data[4*k+1]=Math.round(255*clamp(film[k]))
    data[4*k+2]=Math.round(255*clamp(lime[k]))
    data[4*k+3]=255
  }
  return {data,width:nx,height:ny}
}

// Rows of the reflected image, about four fifths of the glass's height on
// screen. Steps of 64 rows and a wide dead band avoid reallocating while
// the walker sways.
export function mirrorRows(pixels,current=0){
  const wanted=clamp(Math.round(pixels*.8/64)*64,192,768)
  return current&&Math.abs(wanted-current)<Math.max(128,.2*current)?current:wanted
}
