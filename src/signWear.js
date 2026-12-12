import { clamp, floor, max, min, mix, rng, smooth } from './math.js'

// Tileable fields used while the atlas is made. Flowing water, end grain and
// broken paint each have their own direction. All scales share the same
// moisture field, which lets a split get wider beside a dark damp patch.
let fields
const at=(x,y)=>((y&255)<<8)|(x&255)
function samples(){
  if(fields)return fields
  const r=rng(0x1c65e43)
  function octave(nx,ny=nx){
    const grid=Float32Array.from({length:nx*ny},()=>r(-1,1))
    const data=new Float32Array(65536)
    for(let y=0;y<256;y++){
      const v=y*ny/256,j=floor(v),t=smooth(0,1,v-j)
      const row=j*nx,next=((j+1)%ny)*nx
      for(let x=0;x<256;x++){
        const u=x*nx/256,i=floor(u),k=(i+1)%nx,s=smooth(0,1,u-i)
        data[at(x,y)]=mix(mix(grid[row+i],grid[row+k],s),mix(grid[next+i],grid[next+k],s),t)
      }
    }
    return data
  }
  const coarse=octave(5,6),blotch=octave(13),salt=octave(31),pit=octave(73),sand=octave(163)
  const runoff=octave(71,3),streak=octave(186,8),rings=octave(3,46),fibre=octave(9,172)
  const cloud=new Float32Array(65536),chip=new Float32Array(65536)
  const grit=new Float32Array(65536),drip=new Float32Array(65536),wood=new Float32Array(65536)
  for(let y=0,k=0;y<256;y++)for(let x=0;x<256;x++,k++){
    const i=at(x+2+2*blotch[k]+salt[k],y+3+3*salt[k])
    const j=at(x+7+5*coarse[k],y+5+3*coarse[k]+blotch[k])
    const fleck=r(-1,1)
    cloud[k]=.66*coarse[i]+.31*blotch[i]+.21*salt[k]+.13*pit[k]
    grit[k]=fleck*.61+sand[k]*.51+pit[k]*.25
    chip[k]=.34*blotch[i]+.36*salt[i]+.33*pit[k]+.22*sand[k]+fleck*.18
    drip[k]=.81*runoff[k]+.36*streak[k]+.17*pit[k]+.14*fleck
    wood[k]=rings[j]*.48+fibre[j]*.59+fleck*.18
  }
  return fields={cloud,chip,grit,drip,wood}
}

// Pigment catches on the high points of a slate or a dry wall. The same
// porous surface shows through a group of strokes, even across a pen lift.
let chalk
export function chalkMask(){
  if(chalk)return chalk
  const {cloud,chip,grit}=samples()
  const mask=document.createElement('canvas')
  mask.width=mask.height=256
  const c=mask.getContext('2d'),image=c.createImageData(256,256)
  for(let k=0;k<65536;k++)
    image.data[4*k+3]=195*smooth(.39,1,grit[k]+chip[k]*.56+cloud[k]*.16)
  c.putImageData(image,0,0)
  return chalk=mask
}

// The exposed base has a different colour on each support. On timber the
// losses run in long islands along the fibres. Enamel exposes a dull primer
// and an oxide fringe, and the wet stretches of lime go back to grey mortar.
const bases={
  wood:[158,116,77],lime:[128,115,91],metal:[156,146,125],
  paper:[192,153,92],cloth:[188,159,115],slate:[91,83,66],
}
export function scuff(ctx,W,H,seed,surface='wood',age=1,write=true){
  const {cloud,chip,grit,drip,wood}=samples(),r=rng(seed)
  const image=ctx.getImageData(0,0,W,H),px=image.data
  const [cr,cg,cb]=bases[surface]
  const timber=surface==='wood',plaster=surface==='lime',steel=surface==='metal'
  const paper=surface==='paper',cloth=surface==='cloth',slate=surface==='slate'
  const ox=floor(r(0,256)),oy=floor(r(0,256)),ox2=floor(r(0,256)),oy2=floor(r(0,256))
  const vertical=H>W,margin=1/max(2,min(W,H)*.137)
  const abrasion=(timber?.69:plaster?.63:steel?.74:.39)*age
  const wetness=(plaster?.31:timber?.28:steel?.25:.137)*age
  const contrast=paper||slate?.083:cloth?.11:.132
  const tolerance=(paper||slate?.834:cloth?.749:plaster?.619:.679)+(.98-age)*.139
  for(let y=0,p=0;y<H;y++){
    const v=y/H,side=min(y,H-1-y)
    const upper=1-v,wick=upper*upper+.37*v*v*v
    const sy=y+oy,wy=y+oy2
    // A small amount of wandering keeps a trail below each leaking seam.
    const wander=2+2*cloud[at(oy2,y>>1)]
    for(let x=0;x<W;x++,p+=4){
      const sx=x+ox,wx=x+ox2
      const k=at(sx,sy),l=at(wx+(y>>3),wy+(x>>4))
      const bloom=cloud[at(wx>>1,wy>>1)]
      const grain=timber?wood[vertical?at(sy,sx):k]:0
      const sand=grit[k],dirt=.67*cloud[k]+.62*bloom+.34*chip[l]
      const reach=max(0,1-min(x,W-1-x,side)*margin)
      const edge=reach*reach
      const streak=drip[at(wx+wander,wy)]
      const trail=max(0,streak-.12+.21*dirt)*(.22+wick)
      const soaked=max(0,dirt+.44*wick+.33*edge-.215)
      const loss=chip[k]*.76+chip[l]*.44+dirt*.36+grain*.45+trail*.12+edge*.58
      const flake=abrasion*smooth(tolerance-.049,tolerance+.046,loss)
      const fringe=steel?smooth(tolerance-.164,tolerance-.05,loss)*.32:0
      const depth=wetness*(trail+soaked)+.139*edge*age
      const patina=1+contrast*(sand+grain*.98+dirt*.43)-depth
      const reveal=.96+.23*sand+.33*grain+.16*dirt-depth*.66
      const fade=(paper?.028:.064)*max(0,-dirt+.52*sand)
      const base=1-flake-fade
      px[p]=px[p]*base*patina+cr*flake*reveal+196*fade
      px[p+1]=px[p+1]*base*(patina-fringe*.34)+(cg-fringe*119)*flake*reveal+179*fade
      px[p+2]=px[p+2]*base*(patina-depth*.071-fringe*.67)+(cb-fringe*161)*flake*reveal+141*fade
    }
  }
  if(write)ctx.putImageData(image,0,0)
  return px
}
