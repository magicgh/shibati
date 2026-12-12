// The condiment rack keeps a second-life soy bottle, a bulbous green
// Langzhong vinegar bottle and a small amber bottle topped up by hand.
import { M, TAU, sin, cos, clamp, max, mix, tint } from '../math.js'
import { colorMix, grid } from '../humanMesh.js'
import { cylinder } from '../interiorProps.js'
import { contact } from '../noodlePottery.js'
import huanghuayuan from '../brands/huanghuayuan.js'
import { bindPrint } from '../brands/print.js'
import { paperArt } from '../coldNoodlesInk.js'

// Radius in millimetres at each height. The paper collar follows the
// changing shoulder diameter. Its die-cut edge dips lower at the centre.
const vinegar=[[0,27],[2,32],[5,33],[9,32],[12,31],[15,32],[32,33],[99,40],[115,41],
  [124,40],[139,36],[159,26],[174,20],[184,17],[206,15],[220,15],[223,16],[227,16]]
const sesame=[[0,24],[2,30],[6,32],[11,30],[17,31],[91,31],[95,30],[107,27],[119,18],
  [125,12],[144,12],[145,14],[149,14],[152,12],[156,13]]

function glass(f,profile,fill,liquid,neck,cap){
  const height=profile.at(-1)[0]
  const radius=h=>{
    for(let i=1;i<profile.length;i++){
      const [a,r]=profile[i-1],[b,t]=profile[i]
      if(h<=b)return mix(r,t,clamp((h-a)/(b-a)))
    }
    return profile.at(-1)[1]
  }
  const levels=profile.map(p=>p[0]).concat([fill-.65,fill,fill+.85]).sort((a,b)=>a-b)
  grid(f,24,levels.length-1,M.bottle,liquid,(u,v,i,j)=>{
    const y=levels[j],r=radius(y)*.001,t=TAU*u
    const glow=max(0,cos(3*t+.73-v))**37
    const shade=y===fill?.77:y===fill+.85?1.48:.92+.18*glow
    const col=colorMix(y>fill?neck:liquid,0x85998e,glow*.21)
    return [r*sin(t),y*.001,-r*cos(t),shade,col,null,u,y/height]
  },true)
  const R=radius(height)*.001+.00082,h=height*.001
  cylinder(f,0,h-.008,0,R,.006,tint(cap,.65),M.plain,18,R,false)
  cylinder(f,0,h-.002,0,R+.001,.0026,tint(cap,1.14),M.plain,18)
  cylinder(f,0,h+.0005,0,R,.012,cap,M.plain,22,R-.00058,1)
  f.w.detail(3,()=>{
    for(let i=0;i<21;i++){
      const a=i*TAU/21,x=R*cos(a),z=R*sin(a)
      f.bar([x,h+.003,z],[x*.972,h+.011,z*.972],.00056,M.plain,
        i%2?cap:tint(cap,1.27),3)
    }
    cylinder(f,0,h+.0125,0,R-.003,.00047,tint(cap,.83),M.plain,18,R-.004,1)
  })
  return radius
}

function band(f,radius,print,id,arc,edge,cols,rows){
  const point=(u,v)=>{
    const a=(u-.5)*arc
    const y=edge(u,v)
    const d=radius(y)*.001+.00057
    return [sin(a)*d,y*.001,-cos(a)*d]
  }
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const a=i/cols,b=(i+1)/cols,u=j/rows,v=(j+1)/rows
    f.face(point(a,u),point(b,u),point(b,v),point(a,v),print?M.sticker:M.cloth,
      print?0xffffff:0xbca875,.983,print?.(id,a,u,1/cols,1/rows))
  }
}
export function bottles(f,signs,amount){
  const print=paperArt(f.w,signs??{})
  const soy=f.child(-.3,0,.296,.149)
  contact(soy,0,.001,0,.042,0x514938)
  // All four Huanghuayuan cards already exist in the grocery atlas.
  // An empty atlas in the geometry-only tests still uses the same silhouette.
  bindPrint(soy,signs??{})
  huanghuayuan(soy,{seed:385,fill:.47+.36*amount})
  const dark=f.child(-.174,0,.328,-.128)
  contact(dark,0,.001,0,.039,0x514938)
  const rv=glass(dark,vinegar,72+98*amount,0x201814,0x35663c,0xbe2b1f)
  band(dark,rv,print,1,3.12,(u,v)=>{
    const a=sin(u*Math.PI)**5
    return mix(44-15*a,89+17*a,v)
  },16,4)
  band(dark,rv,print,2,1.97,(u,v)=>mix(151-9*sin(u*Math.PI)**4,173,v),12,5)
  const oil=f.child(-.037,0,.29,-.162)
  contact(oil,0,.001,0,.037,0x514938)
  const ro=glass(oil,sesame,59+49*amount,0xa35b11,0xcba24d,0xd4971d)
  band(oil,ro,print,3,2.51,(u,v)=>37+43*v+3*(u-.5),14,1)
}
