import { M, PI, TAU, abs, cos, sin, max, mix, smooth, sqrt, rng, stride, tint, unit } from '../math.js'
import { bell, spot, grid, section, tone, thread, tuft } from '../animalMesh.js'

// Head-local millimetres. Ear width is excluded from the skull contour.
const rows=[
  [-79,31,.3,.4,.68],[-77,32,17,24,.78],[-73,29,29,39,.86],
  [-66,22,44,54,.9],[-54,14,57,66,.93],[-41,6,69,73,.97],
  [-29,2,76,77,.98],[-14,0,80,78,1],[-3,-1,81.3,76,1],
  [12,-2,80,75,1],[25,-5,78,72,1],[39,-8,74,68,.99],
  [53,-13,68,61,.98],[63,-16,57,49,.97],[71,-18,43,37,.97],
  [76,-18,26,23,.94],[78,-19,12,10,.92],[78.5,-19,.18,.15,.88]
]

function rowAt(y){
  let j=1
  while(j<rows.length-1&&rows[j][0]<y)j++
  const a=rows[j-1][0],b=rows[j][0]
  return section(rows,(j-1+(y-a)/(b-a))/(rows.length-1))
}

const fawn=0xd8b883,cheek=0xe6d1ac
export const eyeX=38.3

// Raised pads and the troughs under them are shaped in the same field.
// A small variation in height and thickness keeps the face asymmetric.
function skin(x,y,k,row){
  const d=abs(x),side=x>0?1:-1
  const grain=.038*sin(1.4*x-.61*y)+.036*cos(.51*y+x*2.1)+.047*sin(2.84*y+x*.73)
  const hinge=spot(d-69,y-37,16,21)*bell(k-.04,.351)
  if(k<=0){
    const ridge=bell(y-32+.17*d,17)
    let c=tone(fawn,0xd0b18a,.62*ridge+.41*bell(y+24,21)+grain)
    c=tone(c,0x99816a,.37*bell(x+.214*(y-36),21)*smooth(41,79,y))
    c=tone(c,0x382e2b,smooth(.09,.519,hinge))
    return [row[1]+k*row[3],row[4],c]
  }
  const a=d-eyeX,yy=y+.8*sin(x*.162)+.55*side
  const orbital=spot(a,yy-.04*a,16.8,14.5)
  const maskEdge=42.9-.021*(yy+33)**2+2.61*sin(yy*.136+.33)
  const mask=smooth(16,-25,yy)*smooth(maskEdge+9,maskEdge-7,d)+.48*spot(x,yy+7,24,19)
  const base=spot(x,yy+29,46,33)
  const muzzle=spot(d-18,yy+31,21,17)
  const jowl=spot(d-36,yy+43,14,16)
  const chin=spot(x,yy+60,26,12)
  const philtrum=bell(x-.6*sin(y*.173),2.28)*bell(yy+26,12)
  const rollY=yy-1.6+.0132*d*d+.413*cos(.453*d)
  const noseFold=bell(rollY,6.6)*smooth(54,32,d)
  const noseCrease=bell(rollY+8,3.1)*smooth(56,41,d)
  const lipFold=bell(d-46+.011*(yy+35)**2,3.2)*bell(yy+34,26)
  const cheekLine=bell(d-58+.012*(yy+1)**2,2.4)*bell(yy+22,23)
  const malar=spot(d-55,yy+18,14,23)
  const cheekRoll=bell(d-52+.009*(yy+13)**2,5.3)*bell(yy+19,23)
  const bridge=bell(x,9.4)*bell(yy-16,16)
  const upright=bell(d-8.4-.012*(yy-23)**2,2.44)*bell(yy-24,16)
  // The brow doubles back near the inner canthus, well above the lid.
  const browY=yy-21.26+.0093*(d-31)**2+.033*(d-27)+1.149*sin(x*.191+.39)
  const browSpan=smooth(11,24,d)*smooth(66,48,d)
  const brow=bell(browY,6.57)*browSpan
  const browPad=spot(d-22,yy-18,8.7,9.2)
  const browCrease=(bell(browY+7,3.37)*browSpan+
    bell(d-19-.045*(yy-17)**2,2.13)*bell(yy-17,10))
  const upperY=yy-43.4-3.139*sin(d*.125)+.0037*d*d+1.709*sin(x*.132+.57)
  const roof=bell(upperY,5.241)*smooth(41,23,d)
  const upperFold=bell(upperY+6.3,2.493)*smooth(38,23,d)
  const third=bell(upperY-9-2.43*cos(.19*d),2.482)*smooth(53,32,d)*smooth(2,8,d)
  const frown=bell(yy-25.12-.249*d+1.96*cos(x*.31),2.61)*smooth(21,8,d)
  const temples=spot(d-54,yy-43,15,17)
  const crown=spot(x+.163*(yy-51),yy-59,16.31,27.81)
  const fullness=14.2*base+12.5*muzzle+13.8*jowl+8.89*chin-3.7*philtrum
  const detail=13.6*noseFold-4.3*noseCrease-4.99*lipFold-2.72*cheekLine+
    5.2*cheekRoll+3.83*malar+6.21*bridge-3.4*upright+
    6.426*brow+6.96*browPad-3.54*browCrease-2.912*frown+
    3.239*roof-1.855*upperFold-1.687*third+4.16*temples
  const surface=k**.76
  const z=row[1]+row[3]*k**.77+surface*(fullness+detail-7.5*orbital)
  const folds=.84*noseCrease+.393*upperFold+.298*third+.482*upright+.486*frown+
    .66*browCrease+.74*lipFold+.85*cheekLine
  const eyeMask=spot(a,yy,23.68,19.81)+.53*spot(a+8,yy+7,22,15)
  const patch=spot(d-66,yy-37,11,22)
  let c=tone(fawn,cheek,grain+.62*malar+.36*cheekRoll+.64*brow+.46*roof+.53*temples)
  c=tone(c,0x8b745f,.43*bridge+.736*crown+.698*patch+.123*(1-k))
  c=tone(c,0x504844,.73*mask+.32*base+.53*noseFold+.29*bridge+.16*grain)
  c=tone(c,0x242326,smooth(.337,.956,eyeMask)+.74*mask+.33*muzzle+.54*jowl+.598*chin+.17*grain)
  c=tone(c,0x181412,.677*folds+.83*philtrum)
  c=tone(c,0x78736d,.234*noseFold+.112*chin+.181*muzzle+.168*jowl+.052*grain)
  c=tone(c,0x342922,spot(d-55.33,yy+22,4.49,4.238))
  c=tone(c,0x382e2b,smooth(.09,.519,hinge))
  const shade=row[4]*(1.041-.29*orbital-.19*folds+.136*brow+.086*roof+.13*muzzle+.308*noseFold+grain)
  return [z,max(.29,shade),c]
}

export function faceAt(x,y,t=.5){
  const row=rowAt(y),k=sqrt(max(.0001,1-(x/row[2])**2))
  const [z]=skin(x,y,k,row)
  return [x,y,z+t]
}

function mouthY(x){return -43.5-13.63*smooth(1,37,abs(x))+.58*sin(x*.22)}

// One continuous skull surface, including both lips. The coincident loops
// between the lip edges separate to reveal the softer lining while panting.
export function skull(f,lod,open){
  const cell=f.w.cell(0,0),start=cell.n
  const levels=[-79,-78,-76,-74,-71,-68,-65,-61,-58,-54,-51,-48,-46.8,-45.3,
    -44.7,-44.1,-43.75,-43.48,-43.12,-42.9,-42.2,-41.7,-40.1,-39]
  const steps=[48,27,15][lod]
  for(let i=0;i<=steps;i++)levels.push(mix(-37,78.5,i/steps))
  const sample=lod===0?levels:levels.filter((y,j)=>y>-42||y< -35&&y>=-45.3||j%2===0)
  grid(f,[91,53,29][lod],sample.length-1,M.hair,fawn,(u,v,i,j)=>{
    const base=sample[j],az=TAU*u-.52*sin(TAU*u),k=cos(az),q=-sin(az)
    const width=rowAt(base)[2]
    const shape=smooth(.55,.839,k)*bell(base+43.5,17.5)
    const y=base+(mouthY(q*width)+43.5)*shape
    const row=rowAt(y),x=q*row[2]
    const [z,shade,col]=skin(x,y,k,row)
    const lip=base+43.5,frontal=smooth(.53,.915,k)
    const lower=smooth(.61,-.63,lip)*open*frontal*smooth(-80,-68,base)
    const hollow=bell(lip,.802)*frontal
    const ridge=bell(abs(lip)-1.89,1.27)*frontal
    const line=smooth(2.33,.55,abs(lip))*frontal
    const azz=z-(7+open*23)*hollow-6*lower+1.7*ridge
    const pigment=tone(col,0x130d0f,line)
    return [x,y-lower*19.44,azz,shade*(1-.57*hollow-.18*line+.17*ridge),pigment,null,u,(base+79)/157]
  },true)
  // Cylindrical cheek coordinates converge to a point at the crown.
  // A small tangent chart above the temples keeps the coat from forming
  // a radial starburst when the head is lowered towards the ground.
  const mesh=cell.buffer
  for(let k=start;k<cell.n;k+=4*stride){
    for(let j=k;j<k+4*stride;j+=stride){
      const y=mesh[j+1],z=mesh[j+2]
      const nape=smooth(-2,-37,z)*smooth(69,47,y)*smooth(-68,-37,y)
      if(nape>0){
        const normal=unit([mesh[j+3],mesh[j+4],mesh[j+5]*(1-.727*nape)])
        mesh.set(normal,j+3)
      }
    }
    if(mesh[k+1]<53)continue
    for(let j=k;j<k+4*stride;j+=stride){
      const x=mesh[j],z=mesh[j+2]
      mesh[j+6]=x*.0126+.11*sin(.051*z+.31)+.028*sin(.1*x)
      mesh[j+7]=z*.0134+.092*sin(.033*x-.052*z)+.037*cos(.113*z)
    }
  }
  // The tongue rests on the lower lip then bends downwards. Rotating
  // cross-sections preserve its thickness along the turn and round off
  // the wet edge against the dark inside of the mouth.
  const tongue=[
    [-50.8,58.1,14.8,6.54,.071],[-52.9,76.7,14.6,5.94,.158],
    [-55.4,91.7,14.1,5.46,.277],[-58.7,102.4,13.1,4.9,.535],
    [-63.6,108.6,13.4,4.25,1.038],[-69.3,110.2,13.1,3.94,1.596],
    [-74.1,109.4,11.9,3.35,1.861],[-77.4,108.1,8.7,2.68,1.942],
    [-79.3,107.3,4.9,1.69,1.991],[-79.88,107.1,.03,.03,2.037]
  ]
  grid(f,[34,19,12][lod],[24,15,10][lod],M.skin,0xbd7367,(u,v)=>{
    const [cy,cz,w,d,a]=section(tongue,v),t=sin(u*TAU),k=cos(u*TAU)
    const top=smooth(.2,.96,k),edge=smooth(.67,.976,abs(t))
    const seam=top*bell(t,.14)*bell(v-.311,.306)
    const h=d*k-1.38*seam-.22*edge+.19*sin(t*3.27+v*2.941)*top
    const x=w*t+2.71*v*v+.371*sin(v*5.1)
    const y=mix(-47.89+h*.468,cy+h*cos(a)-.46*t*w*.126,open)
    const z=mix(65+16*smooth(0,.43,v)+h*.26,cz+h*sin(a),open)
    let colour=tone(0x623033,0xd8877c,smooth(.173,.598,v)+.086*edge+.032*sin(t*29.91+v*31.22))
    colour=tone(colour,0x834442,smooth(.57,-.21,k)*.493+seam*.38)
    const light=bell(v-.435,.094)*.237*(.53+.47*abs(t))*top
    return [x,y,z,.671+.39*smooth(.141,.651,v)+light+.103*edge-.163*seam,colour]
  },true)
}

export function whiskers(f,lod){
  if(lod===2)return
  const r=rng(40177)
  for(let s of [-1,1]){
    for(let i=0;i<(lod===0?12:5);i++){
      const x=s*r(16,36),y=r(-39,-25),p=faceAt(x,y,1.04)
      const len=r(9,22),end=r(-16,2)
      const path=[]
      for(let j=0;j<=6;j++){
        const t=j/6
        path.push([x+s*t*len,y+end*t*t+1.4*sin(t*PI),p[2]+10.9*t-14.1*t*t])
      }
      thread(f,path,r(.083,.158),.011,i%4?0x39332f:0x8e8071)
    }
    if(lod)continue
    // Fine overlapping hair on the rear cheek breaks up the highlight
    // where the jowl glides past the loose skin of the neck.
    for(let j=0;j<118;j++){
      const y=r(-58,23),a=r(1.24,2.678)
      const at=(y,a,extra)=>{
        const row=rowAt(y),k=cos(a),x=s*sin(a)*row[2]
        const [z,,pigment]=skin(x,y,k,row)
        return [[x+s*sin(a)*extra,y,z+k*extra],pigment]
      }
      const [p,pigment]=at(y,a,-.137)
      const [q]=at(y-r(1.76,4.2),a+r(.034,.073),r(.62,1.844))
      tuft(f,p,q,r(.122,.393),tint(pigment,r(.83,1.143)),[s*sin(a),-.26,cos(a)])
    }
    for(let j=0;j<462;j++){
      const x=s*r(1,66),y=r(-46,49)
      if(abs(abs(x)-eyeX)<16&&abs(y)<15)continue
      const a=faceAt(x,y,.083)
      const b=faceAt(x+s*r(1.4,3.32),y+(y>8?1:-1)*r(.86,3.4),r(.37,1.13))
      const col=abs(x)<44&&y<4?(j%3?0x544d48:0x211e20):j%3?0xd8b68b:0x977958
      tuft(f,a,b,r(.055,.178),tint(col,r(.76,1.32)))
    }
  }
}
