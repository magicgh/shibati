import { M, PI, clamp, cos, floor, max, rng, sin, smooth } from './math.js'
import { grid, colorMix } from './humanMesh.js'

// A crease and the small roll on its compressed side. The control
// points follow each person's landmarks. A side branch shares the
// beginning of a crease but thins out before reaching its end.
export function folds(f,h){
  const age=smooth(.28,.955,h.age)
  if(age<.07)return
  const loose=age*age
  // Past about .6 the same creases press deeper. Which creases exist, and
  // so the vertex count, does not change.
  const deeper=1+.5*smooth(.6,.9,h.age)
  const random=rng(floor(h.variant*0x7fffffff)^0x335733)
  const tone=colorMix(h.skin,0x8f4a34,.477)
  for(const side of [-1,1]){
    const lift=side*h.asymmetry
    function line(a,b,c,d,radius,depth,n=11){
      const strength=clamp(depth*random(.473,.893))
      if(strength<.074)return
      const phase=random(0,PI*2)
      const drift=random(-1.44,1.44)
      const rows=[]
      for(let i=0;i<=n;i++){
        const t=i/n,s=1-t
        const k=max(0,sin(PI*t))**.572
        const vx=s*s*(b[0]-a[0])+2*t*s*(c[0]-b[0])+t*t*(d[0]-c[0])
        const vy=s*s*(b[1]-a[1])+2*t*s*(c[1]-b[1])+t*t*(d[1]-c[1])
        const l=1/max(.01,Math.hypot(vx,vy))
        const nx=-vy*l,ny=vx*l
        const offset=(.317*sin(13.3*t+phase)+.183*sin(t*29+phase*3.17)+drift*t)*k
        const x=a[0]*s*s*s+3*(b[0]*s+c[0]*t)*s*t+d[0]*t*t*t+offset*nx
        const y=a[1]*s*s*s+3*(b[1]*s+c[1]*t)*s*t+d[1]*t*t*t+offset*ny
        const pressure=k*strength*(.767+.216*sin(11*t+phase)+.153*cos(17*t+phase*1.6))*deeper
        rows.push({x,y,nx,ny,k,pressure})
      }
      grid(f,n,4,M.skin,h.skin,(u,v,i,j)=>{
        const {x,y,nx,ny,k,pressure}=rows[i]
        const d=(v*2-1)*radius*(.532+.47*k)
        const px=side*(x+d*nx),py=y+d*ny
        // Keep both ends flush. At the outer edge the grid inherits the
        // smooth skin normal, preventing a lit outline in oblique views.
        const height=[0,.127,-.036,.268,0][j]*pressure
        const shade=[0,-.074,-.467,.112,0][j]*pressure
        const normal=j===0||j===4?h.normal(px,py):null
        return h.patch(px,py,.103+.069*k+height,1+shade,tone,j===2?.429*pressure:0,normal)
      },false,[0,0,1])
    }
    const x=h.eye+h.halfEye-.9
    const y=lift+h.tilt-.69*h.droop
    const fan=age*(.77+.27*h.eyeBag)
    const reach=random(.849,1.091)*h.wide
    line([x-.7,y+1.29],[x+3,y-.5],[x+8*reach,y+.31],[x+14*reach,y+4.61],1.58,.86*fan)
    line([x-1,y+.1],[x+5,y-2.4],[x+5*reach,y-3.19],[x+15*reach,y-1.71],1.92,.91*fan)
    line([x-3,y-1.7],[x+1,y-4.54],[x+6*reach,y-6.37],[x+12*reach,y-7.67],1.51,.73*loose)
    if(random()<.729)line([x+3,y-3.72],[x+6,y-5.31],[x+7.3,y-8.9],[x+8.91,y-12.6],1.37,.617*loose,8)
    // Along the tear trough and the lower edge of the cheek fat pad.
    const d=h.eye
    const bag=-11.09-3.39*h.eyeBag+lift
    line([d-13.3,-4.67+lift],[d-9.4,bag+2.87],[d+3.18,bag-2.67],[d+10.72,bag+1.26],
      1.91,age*(.381+.38*h.eyeBag))
    line([d-11.8,-11.61+lift],[d-5.2,bag-1.31],[d+2,bag-9.04],[d+8.1,bag-9.1],
      1.37,.52*loose)
    // Brow compression around the medial orbit.
    const b=h.brow-2.7
    line([3.7,b+.4],[7.4,b+4.7],[8.44,b+7.62],[7.2,b+14.74],1.98,.67*age)
    if(random()<.76)line([5.14,b+1.7],[12.6,b+7.1],[16.1,b+7.91],[22,b+8.72],1.31,.51*loose,8)
    const cheek=(40.71+random(-3.46,3.37))*h.wide
    const jowl=h.mouth+3.6
    const folded=loose*(.51+.49*h.hollow)
    const direction=h.cheekFall*4+random(-3.31,2.36)
    line([cheek-13,-19.32],[cheek+2.26,-26.71],[cheek-4.11,-35.6],[cheek+7,-42.87+direction],
      2.14,.57*folded)
    if(random()<.72)line([cheek-3.41,-21.7],[cheek+3.7,-29.1],[cheek+3,-34.1],[cheek+8,-38.4+direction],
      1.57,.48*folded)
    line([cheek+13.7,-38.41+direction],[cheek+12,-40.49],[cheek+4.66,jowl+6.17],[cheek-6.31,jowl+3.11],
      2.34,.61*folded)
    if(random()<.83)line([cheek+9,-44.3+direction],[cheek+7.83,jowl+7.14],[cheek+2.39,jowl+3.6],[cheek-4.88,jowl+.27],
      1.81,.67*folded)
    const ala=18.77*h.nose+h.skew*side
    const mouth=h.mouth+.78*h.smile
    const corner=h.lipWidth+.63+h.drift*side
    const start=-36*h.noseHeight
    line([ala,start],[ala+4.62,start-7.54],[corner+3.79,mouth+9.51],[corner+2.64,mouth-3.09],
      1.72,.67*age)
    line([corner-1.31,mouth+.21],[corner+1.49,mouth-1.9],[corner+5.42,mouth-6.21],[corner+4.31,mouth-16.71],
      1.93,.84*loose)
    line([corner+1.4,mouth-3.9],[corner+5.31,mouth-4.1],[corner+7.74,mouth-7.93],[corner+11,mouth-7.21],
      1.56,.72*folded,7)
    const philtrum=-42*h.noseHeight
    for(let j=0;j<3;j++){
      const u=4.76+4.71*j+random(-1.1,1.1)
      const y0=philtrum-1.76-2.34*j
      if(y0<h.mouth+8.74)continue
      line([u,y0],[u+.48,y0-1.83],[u+1.29,h.mouth+8.69],[u+2.74,h.mouth+4.76-j*.44],
        1.09,.473*loose,7)
    }
  }
}
