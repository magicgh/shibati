export const size=[6.4,6.8]

import { shell } from './charred/shell.js'
import { tiles } from './charred/tiles.js'
import { upstairs } from './charred/upper.js'
import { ground } from './charred/ground.js'
import { electrics } from './charred/service.js'
import { household } from './charred/household.js'

// A repaired timber house. Smoke damage is confined to one bay. The exact
// opening pattern and the extents of subsequent repairs are interpretive.
export default function build(f,width,depth,seed){
  const side=width/2-.182
  const axes=[-side,-.708,.708,side],deck=2.802,peak=depth*.48
  shell(f,width,depth,deck,peak,seed)
  tiles(f,width,depth,peak,seed)
  ground(f,axes,deck,seed)
  upstairs(f,axes,deck,peak,depth,seed)
  electrics(f,axes)
  household(f,axes,deck,seed)
}
