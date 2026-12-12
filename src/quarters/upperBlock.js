import { M, PI, rng } from '../math.js'
import { tenement, roofing } from './upperBlock/dwellings.js'
import { services } from './upperBlock/services.js'
import { street } from './upperBlock/street.js'

export const size = [10.6, 6.8]

// Front faces local -z. The return on +x shares the counter at the stairhead.
// Leave an apron inside both side boundaries for the hoods and plumbing.
export default function build(f, width=size[0], depth=size[1], seed=0) {
  const left=.22-width*.5, right=width*.5-.6
  const end=depth-.21, span=right-left
  const house=f.child((left+right)/2,0,0)
  const base=3.29, pitch=2.865, eave=base+4*pitch
  house.box(0,-1.13,end*.5,span,2.48,end,M.block,0x6e695c,[.42,.44,.74,.68])
  const elevations=[
    [house,span,[-.352,-.084,.144,.372]],
    [f.child(right,0,end*.5,-PI/2),end,[-.224,.189]],
    [house.child(0,0,end,PI),span,[-.32,.017,.326]],
    [f.child(left,0,end*.5,PI/2),end,[-.18,.254]]
  ]
  for(const [id,[face,length,bays]] of elevations.entries()){
    tenement(face,id,length,bays,base,pitch,rng(seed^Math.imul(id+7,179947)))
  }
  roofing(house.child(0,eave,0),span,end,rng(seed^502881))
  street(f,left,right,end,base,rng(seed^68681))
  services(f,left,right,end,base,pitch,seed)
}
