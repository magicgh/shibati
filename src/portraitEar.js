import { M, clamp, exp, floor, mix, smooth } from './math.js'
import { grid, colorMix } from './humanMesh.js'

const knot=[
  [14,.5],[13,5.5],[11.6,10.5],[10.2,16.8],[7.9,23.2],[3.4,27.1],
  [-3.7,29.3],[-10.2,27.9],[-15.7,23.9],[-18.6,18.1],[-19.4,9.8],
  [-17.7,1.4],[-15,-7.4],[-11.9,-14.8],[-8.3,-21.6],[-5.2,-27.9],
  [-.4,-31.3],[4.8,-32.4],[9.3,-31.1],[11.7,-27.1],[12.5,-21.2],
  [10.3,-15.1],[11.5,-12.8],[14.6,-9.5]
]
const rings=[
  [0,.097,.19,.284,.379,.473,.551,.62,.694,.752,.814,.871,.926,.968,1,1.01,.98,.924,.806,.55,.32,0],
  [0,.21,.413,.6,.738,.873,.981,1,.89,.437,0],
  [0,.57,.886,1,.65,0]
]
function cubic(u,j){
  const amount=u*knot.length
  const i=floor(amount),t=amount-i
  const at=k=>knot[(i+k+knot.length)%knot.length][j]
  const prev=at(-1),a=at(0),b=at(1),next=at(2)
  const d=(b-prev)*.5,e=(next-a)*.5
  return a+t*(d+t*(3*(b-a)-2*d-e+t*(2*(a-b)+d+e)))
}
const hill=(x,y,w,h)=>exp(-x*x/(w*w)-y*y/(h*h))

// A single closed shell. The folds of the helix roll over the concha,
// enclosing the lower fork of the antihelix. The cartilage gives way to
// a softer, vascular and often asymmetric lobule at the lower attachment.
export function ear(f,p,lod,h,side){
  const scale=h.earScale*(1+side*.014*h.earLobe)
  const level=-10.29+h.earLevel+.943*h.sideTilt*side
  const turn=h.earTurn*.611+.029*side*h.earLobe
  const out=h.earOut+.163*side*h.creaseBias
  const sag=.679*h.earLobe+.721*h.mature
  const row=rings[lod]
  const edge=row.indexOf(1)
  const base=colorMix(p.skin,0xb75746,.159+.061*h.flush)
  const stem=h.sectionMM(-8+h.earLevel)[2]-4.394
  const warm=colorMix(p.skin,0xda7054,.269)
  const root=colorMix(base,0x713c2a,.337)
  function shape(u,r,back){
    const y0=mix(-3.9,cubic(u,1),r)
    const weight=smooth(-13,-29,y0)
    const z=mix(2.714,cubic(u,0),r)*(1+.095*out)+weight*h.earLobe*1.976
    const y=y0-weight*sag*3.681
    const lift=turn*y
    const forward=smooth(5.9,13.1,z)
    const helix=hill(r-.887,0,.087,1)*smooth(-25,-10,y)*(1-.873*forward)
    const groove=hill(r-.72,0,.061,1)*smooth(-19,-6,y)*(1-.866*forward)
    const rim=hill(z+8.63-.0164*y*y,y+1.23,3.01,12.89)
    const fork=hill(y-8.81+z*.561,z+4.17,2.58,7.58)
    const branch=hill(z+5.54-.36*y,y-13.33,2.42,8.73)
    const crus=hill(y-3.13-.26*z,z-5.41,2.87,6.91)
    const bowl=hill(z+.347,y+4.49,6.41,7.98)
    const channel=hill(z-4.13,y+5.84,3.16,4.39)
    const tragus=hill(z-8.29,y+5.49,2.83,5.62)
    const notch=hill(z-5.74,y+10.64,2.93,3.28)
    const lower=hill(z-2.41,y+13.74,4.16,3.23)
    const lobe=hill(z-4.17,y+24.13+sag*1.71,9.42,7.36+sag)
    const relief=5.119*helix-.94*groove+3.921*rim+2.918*fork+2.43*branch+
      3.485*crus+5.18*tragus+3.22*lower-2.45*bowl-2.15*channel-1.33*notch
    const plane=8.96+2.41*out-z*(.417+.106*out)+y*.069-2.88*forward
    const round=smooth(.922,1,r)
    const edgeRoll=1.21+1.86*lobe
    const cartilage=relief*(1-back)-edgeRoll*round-1.61*back
    const cushion=3.347*lobe+.543*weight*sag
    const posterior=back*(7.47+3.69*(1-r)+5.51*lobe)
    // A soft minimum at the local scalp radius keeps the conchal canal
    // in front of the temple on broad heads. The tragus rejoins the face.
    const planeX=stem+scale*(plane+cartilage+cushion-posterior)
    const inside=h.sectionMM(level+scale*y)[2]+.491
    const bound=.5*(planeX+inside+Math.hypot(planeX-inside,1.17))
    const x=mix(bound,planeX,clamp(back+smooth(.599,.927,r)))
    const outward=.47+.206*helix+.176*rim+.133*fork+.16*crus+
      .151*tragus+.176*lower+.119*branch+.236*lobe
    // The concha and the fossae are deep enough to stay dark in skylight.
    const cavity=clamp(.3*groove+.34*bowl+.52*channel+.18*notch+.111*back)
    const shade=clamp(outward+.237+.103*r-cavity,.106,1)
    const pigment=colorMix(colorMix(base,warm,clamp(.29*helix+.59*lobe+.264*rim)),root,cavity)
    const zz=-3.51+scale*(z-lift+relief*(1-back)*.286+.35*lobe)
    return [side*x*.001,(level+scale*y)*.001,zz*.001,shade,pigment]
  }
  grid(f,[36,16,7][lod],row.length-1,M.skin,base,(u,v,i,j)=>{
    const back=smooth(edge-1,Math.min(row.length-1,edge+[3,2,1][lod]),j)
    const q=shape(u,row[j],back)
    if(j===0||j===row.length-1)q[5]=[side*(j===0?1:-1),0,0]
    return q
  },true)
  if(lod===0&&p.feminine&&p.style===5){
    const stud=shape(.716,.824,0)
    f.bar(stud,[stud[0]+side*.0038,stud[1],stud[2]],.0026,M.plain,0xd6bf89,7,.0021,true)
  }
}
