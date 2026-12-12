// The shallow saucer, high foot and domed lid are three separate pieces.
// Profiles are in millimetres. Transfers use the same kiln patterns as the
// teahouse down the lane. No extra cards go into the street atlas.
import { M, TAU, cos, sin, unit, rng } from '../math.js'
import { cardUV } from '../inkAtlas.js'
import { painted } from '../routines/teaGlaze.js'

const slope=.54, seatRadius=46, slices=18
const print=(signs,key)=>cardUV(signs,'cq5/tea/'+key)

// Contact of the lid with the inside of the bowl. A tilted circular rim
// kisses a conical inner wall at two points. Offsetting the lid by eye lets
// the far side sink through the porcelain as the tilt increases.
export function lidFit(angle){
  const s=sin(angle),c=cos(angle),k=slope*s/c
  const radius=seatRadius/Math.sqrt(1-k*k)
  return {x:radius*k,y:31+(radius-30)/slope,s,c}
}

function porcelain(f,slip,cobalt,tilt=0){
  const {x,y,c,s}=tilt===null?{x:0,y:0,c:1,s:0}:lidFit(tilt)
  const point=(u,v,w)=>f.at((x+u*c-v*s)*.001,(y+u*s+v*c)*.001,w*.001)
  const dir=(u,v,w)=>f.dir([u*c-v*s,u*s+v*c,w])
  // Follow the inside of the section back down from the lip so that ceramic
  // edges have thickness, including the concave ring at the top of the lid.
  return (profile,rect)=>{
    const ringsize=profile[0][1]
    let previous
    for(let j=0;j<profile.length;j++){
      const [h,r,shade=1,colour=slip]=profile[j]
      const [y0,r0]=profile[Math.max(0,j-1)], [y1,r1]=profile[Math.min(profile.length-1,j+1)]
      const [u,v]=unit([y1-y0,r0-r1,0])
      const ring=[]
      for(let i=0;i<slices;i++){
        const a=i*TAU/slices,dx=cos(a),dz=sin(a)
        const uv=rect?[rect[0]+rect[2]*(.5+.495*dx*r/ringsize),rect[1]+rect[3]*(.5+.495*dz*r/ringsize)]:null
        ring.push({
          p:point(dx*r,h,dz*r),n:dir(dx*u,v,dz*u),uv,
          light:shade*(.97+.037*dx+.07*Math.max(0,cos(4*a+.37))**5)
        })
      }
      if(previous)for(let i=0;i<slices;i++){
        const k=(i+1)%slices
        const q=[previous[i],previous[k],ring[k],ring[i]]
        f.w.emit(...q.map(t=>t.p),rect?M.sticker:M.plain,rect?0xffffff:colour===1?cobalt:colour,
          q.map(t=>t.light),rect?q.flatMap(t=>t.uv):undefined,q.map(t=>t.n))
      }
      previous=ring
    }
  }
}

export function gaiwan(f,signs,c,seed,phase,kind,steam){
  const r=rng(seed+351)
  const warm=seed%2,slip=warm?0xebe4cc:0xdce3d9,blue=warm?0x254568:0x2f5671
  const glaze=print(signs,'glaze'+warm),body=porcelain(f,slip,blue,null)
  // The table bears the little foot of the saucer. A second independent
  // foot stands in the depression on its glazed side, exactly 8 mm above.
  body([[0,32,.48],[3.5,33,.74],[5.3,43,.8],[12,58.5,.97],[14,61,1,1],[15,60.7,1.1]])
  body([[15,60.7,1.1],[13.4,55,1.04],[8,36,.83],[8,22,.6]],glaze)
  body([[8,22,.67],[13,22.6,.79,1],[15,22.9,.89],[18,22,.91,1],[25,30,.94],
    [39,37,1],[61,48.5,.94],[67,52.4,.95,1],[71,54.8,1.06],[72.5,55.1,1,1],
    [73,53.5,1.11],[72,52.14,.96],[31,30,.76],[22,23,.67]])
  const level=[47,42,36,31][phase]
  const width=(30+slope*(level-31))*.001
  const brew=[0xb57e31,0x854726,0x936722][kind]
  painted(f,signs,'brew'+kind,[[level*.001,width,.78],[level*.001,0,.81]],slices,brew,r(0,TAU))
  // Lid angle varies with the last refill. The little loop above the crown
  // is hollow, with cobalt on its edge and a dark glaze pool at the bottom.
  const angle=phase===0?.036:r(.124,.209)
  const lid=porcelain(f,slip,blue,angle)
  lid([[0,seatRadius,.73],[1.7,45.9,.91,1],[3.3,45.3,.99]])
  lid([[3.3,45.3,1.05],[5.5,40,1.02],[14.6,24,1],[16,10,.88]],glaze)
  lid([[16,10,.88],[19.5,8.4,.85],[26,12.7,.97],[28,13.3,.98,1],[28.6,11.9,1.1],
    [20.8,6.35,.76],[19,.05,.63]])
  if(phase===0)steam.push({pos:f.at(-.044,.073,0),heat:'bowl',radius:.012,
    weight:c.temp>24?.092:.146,offset:r(.25,4.15)})
}
