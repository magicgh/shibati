import { M, PI, TAU, abs, cos, sin, max, mix, smooth, sqrt, rng, tint } from '../math.js'
import { bell, spot, grid, section, tone, thread, tuft } from '../animalMesh.js'

// Head-local millimetres. Ear width is excluded from the skull contour.
const rows=[
  [-79,31,.3,.4,.68],[-77,32,17,24,.78],[-73,29,29,39,.86],
  [-66,22,44,54,.9],[-54,14,57,66,.93],[-41,6,69,73,.97],
  [-29,2,76,77,.98],[-14,0,80,78,1],[-3,-1,81.3,76,1],
  [12,-2,79,75,1],[25,-5,76,72,1],[39,-8,70,68,.99],
  [53,-13,63,61,.98],[63,-16,53,49,.97],[71,-18,39,37,.97],
  [76,-18,24,23,.94],[78,-19,11,10,.92],[78.5,-19,.18,.15,.88]
]

function rowAt(y){
  let j=1
  while(j<rows.length-1&&rows[j][0]<y)j++
  const a=rows[j-1][0],b=rows[j][0]
  return section(rows,(j-1+(y-a)/(b-a))/(rows.length-1))
}

const fawn=0xd1b085,cheek=0xe2cba6
export const eyeX=38.3

// Raised pads and the troughs under them are shaped in the same field.
// A small variation in height and thickness keeps the face asymmetric.
function skin(x,y,k,row){
  const d=abs(x),side=x>0?1:-1
  const grain=.038*sin(1.4*x-.61*y)+.036*cos(.51*y+x*2.1)+.047*sin(2.84*y+x*.73)
  if(k<=0){
    const ridge=bell(y-32+.17*d,17)
    const c=tone(fawn,0xc8a983,.62*ridge+.41*bell(y+24,21)+grain)
    return [row[1]+k*row[3],row[4],c]
  }
  const a=d-eyeX,yy=y+.8*sin(x*.162)+.55*side
  const orbital=spot(a,yy-.04*a,16.8,14.5)
  const maskEdge=57-.019*(yy+31)**2
  const mask=smooth(12,-28,yy)*smooth(maskEdge+7,maskEdge-9,d)+.36*spot(x,yy+7,30,19)
  const base=spot(x,yy+29,46,33)
  const muzzle=spot(d-18,yy+31,22,19)
  const jowl=spot(d-38,yy+47,15,17)
  const chin=spot(x,yy+60,26,12)
  const philtrum=bell(x-.6*sin(y*.173),2.28)*bell(yy+26,12)
  const rollY=yy-3+.0119*d*d
  const noseFold=bell(rollY,6.6)*smooth(54,32,d)
  const noseCrease=bell(rollY+8,3.1)*smooth(56,41,d)
  const lipFold=bell(d-46+.011*(yy+35)**2,3.2)*bell(yy+34,26)
  const cheekLine=bell(d-58+.012*(yy+1)**2,2.4)*bell(yy+22,23)
  const malar=spot(d-55,yy+18,14,23)
  const cheekRoll=bell(d-52+.009*(yy+13)**2,5.3)*bell(yy+19,23)
  const bridge=bell(x,9.4)*bell(yy-22,22)
  const upright=bell(d-8.4-.003*(yy-28)**2,2.7)*bell(yy-31,18)
  // The brow doubles back near the inner canthus, well above the lid.
  const browY=yy-25+.012*(d-25)**2+.12*(d-25)
  const browSpan=smooth(11,24,d)*smooth(66,48,d)
  const brow=bell(browY,6.57)*browSpan
  const browPad=spot(d-22,yy-19,7.1,9.2)
  const browCrease=(bell(browY+7,3.37)*browSpan+
    bell(d-19-.045*(yy-17)**2,2.13)*bell(yy-17,10))
  const upperY=yy-54+.59*d+.009*(d-20)**2
  const roof=bell(upperY,6.1)*smooth(62,38,d)
  const upperFold=bell(upperY+7,3.2)*smooth(57,37,d)
  const third=bell(upperY-13,3.11)*smooth(57,31,d)*smooth(11,24,d)
  const temples=spot(d-54,yy-43,15,17)
  const crown=spot(x,yy-52,12,20)
  const fullness=16.1*base+13.6*muzzle+10.4*jowl+9.8*chin-2.7*philtrum
  const detail=13.6*noseFold-4.3*noseCrease-4.6*lipFold-3.27*cheekLine+
    5.2*cheekRoll+3.83*malar+6.21*bridge-3.4*upright+
    7.9*brow+8.25*browPad-3.14*browCrease+
    9.2*roof-4.2*upperFold-3.21*third+4.16*temples
  const surface=k**.76
  const z=row[1]+row[3]*k**.77+surface*(fullness+detail-7.5*orbital)
  const folds=.97*noseCrease+.84*upperFold+.63*third+.75*upright+
    .66*browCrease+.74*lipFold+.85*cheekLine
  const eyeMask=spot(a,yy,18.42,19.15)+.47*spot(a+8,yy+7,22,15)
  const patch=spot(d-66,yy-37,11,22)
  let c=tone(fawn,cheek,grain+.62*malar+.36*cheekRoll+.64*brow+.46*roof+.53*temples)
  c=tone(c,0x8b745f,.39*bridge+.47*crown+.48*patch+.16*(1-k))
  c=tone(c,0x423330,.82*mask+.43*base+.33*noseFold+.23*bridge+.16*grain)
  c=tone(c,0x231f1e,smooth(.34,1.06,eyeMask)+.75*mask+.36*muzzle+.5*jowl+.47*chin+.14*grain)
  c=tone(c,0x181412,folds+.72*philtrum)
  c=tone(c,0x78624f,.22*noseFold+.096*chin)
  const shade=row[4]*(1.03-.34*orbital-.22*folds+.14*brow+.15*roof+.16*muzzle+.26*noseFold+grain)
  return [z,max(.29,shade),c]
}

export function faceAt(x,y,t=.5){
  const row=rowAt(y),k=sqrt(max(.0001,1-(x/row[2])**2))
  const [z]=skin(x,y,k,row)
  return [x,y,z+t]
}

function mouthY(x){return -43.5-12.3*smooth(4,39,abs(x))+.63*sin(x*.27)}

// One continuous skull surface, including both lips. The coincident loops
// between the lip edges separate to reveal the softer lining while panting.
export function skull(f,lod,open){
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
    const hollow=bell(lip,.69)*frontal
    const ridge=bell(abs(lip)-1.89,1.27)*frontal
    const line=smooth(2.33,.55,abs(lip))*frontal
    const azz=z-(7+open*23)*hollow-6*lower+1.7*ridge
    const pigment=tone(col,0x210e0d,line)
    return [x,y-lower*19.44,azz,shade*(1-.57*hollow-.18*line+.17*ridge),pigment,null,u,(base+79)/157]
  },true)
  const along=[16,9,5][lod]
  grid(f,along,[17,11,6][lod],M.skin,0xbd7367,(u,v)=>{
    const t=2*u-1,r=sqrt(max(.002,1-v**5))
    const x=t*(14.31+3.64*v)*r
    const y=-47-open*(6.1+33*v**1.56+3.06*bell(t,.101)-1.97*t*t)
    const z=82+open*(9.6+31.08*sin(v*2.13)-2.3*t*t-.82*bell(t,.13))
    const colour=tone(0x793f3b,0xd98a80,.94*v+.14*abs(t))
    return [x,y,z,.63+.44*v-.16*bell(t,.11),colour]
  },false,[0,0,1])
}

export function whiskers(f,lod){
  if(lod===2)return
  const r=rng(40177)
  for(let s of [-1,1]){
    for(let i=0;i<(lod===0?13:6);i++){
      const x=s*r(16,36),y=r(-39,-25),p=faceAt(x,y,1.04)
      const len=r(13,29),end=r(-18,2)
      const path=[]
      for(let j=0;j<=6;j++){
        const t=j/6
        path.push([x+s*t*len,y+end*t*t+1.4*sin(t*PI),p[2]+13.3*t-15.3*t*t])
      }
      thread(f,path,r(.112,.238),.019,i%4?0x544a42:0xc6b9a4)
    }
    if(lod)continue
    for(let j=0;j<284;j++){
      const x=s*r(1,66),y=r(-48,48)
      if(abs(abs(x)-eyeX)<16&&abs(y)<15)continue
      const a=faceAt(x,y,.25)
      const b=faceAt(x+s*r(1.4,3.32),y+(y>8?1:-1)*r(.86,4.1),r(.58,1.62))
      const col=abs(x)<48&&y<4?(j%3?0x453c36:0x201c1b):j%3?0xcbab80:0x85694e
      tuft(f,a,b,r(.074,.31),tint(col,r(.76,1.32)))
    }
  }
}
