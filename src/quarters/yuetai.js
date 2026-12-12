import { household } from './yuetai/services.js'
import { PI, rng } from '../math.js'
import { elevation, roof, court } from './yuetai/house.js'
import { entrance } from './yuetai/entrance.js'

export const size = [17.2, 20.8]

// The west stair weather wall faces the lane. North is local -x, where
// the original ground hid the lower brick storey in the elevation photo.
export default function build(f, width=size[0], depth=size[1], seed=24) {
  const h = width*.5 - .60, d = depth-.62
  const northBack=d-1.95, joint=.43, left=joint-1.32, right=joint+1.32
  const side=(x,z,a)=>f.child(x,0,z,a)
  const r=rng(seed ^ 0x24ab93)
  const west=[-h*.73,-h*.337,h*.364,h*.726]
  elevation(f,-h,left,west.slice(0,2),'west',r)
  elevation(f,right,h,west.slice(2),'southWest',r)
  entrance(f.child(joint,0,0))
  // The two ends of the east wall turn at a deep notch. On the south
  // side the brick foundation follows the falling lane down another floor.
  elevation(side(-h,northBack/2,PI/2),-northBack/2,northBack/2,
    [.147,.368,.569,.786].map(t=>(t-.5)*northBack),'north',r)
  elevation(side(h,d/2,-PI/2),-d/2,d/2,
    [-.367,-.19,.037,.214,.369].map(t=>t*d),'south',r)
  elevation(side(0,northBack,PI),-joint,h,[1.04,h*.394,h*.711],'east',r)
  elevation(side(0,d,PI),-h,-joint,[-h*.722,-h*.355],'southEast',r)
  elevation(side(joint,northBack,PI/2),northBack-d,0,[],'return',r)
  roof(f,h,d,northBack,joint,r)
  court(f,northBack,joint)
  household(f,h,northBack,seed)
}
