// Use each business' own frontage and the clear paving around its feet.
// The cross street, the food carts in alley mouths and the ends of the
// shelves do not necessarily lie on one of the regular landings.
import { PI,abs,cos,sin,floor,rng } from '../math.js'
import { blocked,inside,region } from '../terrain.js'

const stock={
  fruit:['fruit','tie','crate'],greens:['greens','tie','scallion'],
  bread:['wrapper','twist'],snacks:['snack','skewer','cup'],phone:['wire','ticket'],
  coolCart:['cup','twist','stick'],coldNoodles:['sleeve','scallion','grease'],
  doufunao:['grease','scallion','cup'],noodles:['sleeve','garlic','grease'],
  tea:['tea','china','ticket'],parlor:['tea','twist','china'],home:['ticket','garlic'],
  hotpot:['garlic','sleeve','scallion'],supplies:['crate','carrier','pack','tie','twist'],
  greengrocer:['greens','carrier','scallion','crate'],houci:['garlic','greens','grease'],
  buns:['wrapper','ticket'],skewers:['skewer','sleeve','garlic'],
  wash:['ticket','thread'],cinema:['ticket','twist'],charred:['crate','wire'],
  repair:['wire','crate'],shine:['thread','ticket'],well:['greens','tie'],
  tailor:['thread','ticket'],hardware:['wire','crate'],ice:['stick','twist'],
  cooked:['grease','tie'],water:['ticket','stick'],
  yard:['carrier','paper','pack','ticket','thread','wire','crate','twist','garlic','tie','scrap','seeds','butt','food','paper','stick']
}
const entries={6:'cooked',8:'hardware',9:'ice',10:'tailor',11:'water'}

// Evaluate the height of *all* of the usable patch, not just its centre.
// Across a seam a corner of a cup may otherwise rest on the stone below.
export function supportsLitter(mesh,x,z,rx,rz,y,datum,limit){
  // Check the two central axes densely to catch the narrowest mortar
  // joints, then a grid across the actual footprint for isolated pits.
  const low=Math.max(y-limit,datum-.0146),high=y+limit
  const solid=(u,v)=>{
    const h=mesh.level(u,v,datum)
    return h>=low&&h<=high
  }
  for(let i=-18;i<=18;i++){
    if(!solid(x+rx*i/18,z)||!solid(x,z+rz*i/18))return false
  }
  for(let i=-7;i<=7;i++)for(let j=-6;j<=6;j++){
    if(!solid(x+rx*i/7,z+rz*j/6))return false
  }
  // Favour the same continuous stone across the width of a stick or
  // wrapper. A steep change of slope can put its middle inside a pit lip
  // even though both end vertices have been projected onto the surface.
  const row=[]
  for(let j=-4;j<=4;j++){
    let prev
    for(let i=-6;i<=6;i++){
      const h=mesh.level(x+i*.013,z+j*.015,datum)
      const k=i+6
      if(h<low||h>high||i>-6&&abs(h-prev)>.00165||j>-4&&abs(h-row[k])>.0019)return false
      prev=h;row[k]=h
    }
  }
  return true
}

function seat(world,mesh,chosen,x,z,across){
  const rx=across?.17:.105,rz=across?.105:.17
  const tile=region(world,x,z)
  if(!tile||tile.steps||tile.dy||blocked(world,x,z,.109))return
  if(world.interiors?.some(q=>inside(q,x,z,.234)))return
  for(const q of chosen){
    const flat=q.variant==='edge'
    const dx=(flat?q.width:q.depth)*.5,dz=(flat?q.depth:q.width)*.5
    if(abs(x-q.x)<rx+dx+.08&&abs(z-q.z)<rz+dz+.08)return
  }
  const datum=tile.y,y=mesh.level(x,z,datum)
  if(abs(y-datum)>.011)return
  if(mesh.busy(x,z,rx,rz,y+.0006,y+.079))return
  for(const a of [-rx,0,rx])for(const b of [-rz,0,rz]){
    if(!inside(tile,x+a,z+b)||blocked(world,x+a,z+b,.017))return
  }
  if(!supportsLitter(mesh,x,z,rx,rz,y,datum,.008))return
  return {datum,y,name:tile.meta}
}

export function marketLitter(world,mesh,chosen,hash){
  let ordinal=chosen.reduce((n,s)=>n+Number(s.kind==='litter'),0)
  const landings=world.landings??[]
  function scatter(trade,x0,z0,yaw,left,right,reach,count,stand=false){
    const stocklist=stock[trade]
    if(!stocklist)return
    const r=rng(hash(trade+'|'+x0.toFixed(2)+'|'+z0.toFixed(2)))
    const c=cos(yaw),s=sin(yaw),across=abs(c)>abs(s),side=s<0?-1:1
    const menu=stocklist.slice()
    // Leave a typical remnant closest to the stall. Elsewhere vary the
    // sweepings independently of queue length and the chosen face.
    const order=rng(hash('sweep'+x0.toFixed(3)+'/'+z0.toFixed(3)))
    const fixed=trade==='yard'?0:1
    for(let j=menu.length-1;j>fixed;j--){
      const k=floor(order(fixed,j+1)),item=menu[j]
      menu[j]=menu[k];menu[k]=item
    }
    let placed=0
    for(let i=0;i<40&&placed<count;i++){
      // Swept under the ends of crates, or left against the step at the
      // side of a door. Keep the central flow of pedestrians mostly clean.
      const sign=r()<.5?-1:1
      const flank=stand&&i%3===1
      const u=flank?sign*(right+r(.21,.36)):r(left,right)
      const v=flank?r(-reach,.16):-reach-r(.144,.638)
      const x=x0+c*u+s*v,z=z0-s*u+c*v
      const foot=seat(world,mesh,chosen,x,z,across)
      if(!foot)continue
      const segment=landings.findIndex(p=>z>=p.z1&&z<=p.z2)
      const main=foot.name==='十八梯'
      const name=foot.name||landings[segment]?.name||''
      const item=menu.find(k=>!chosen.some(t=>t.item===k&&abs(t.x-x)<3.8&&abs(t.z-z)<3.8))
      if(!item)continue
      menu.splice(menu.indexOf(item),1)
      chosen.push({...foot,x,z,kind:'litter',variant:across?'edge':'sweep',side,stairs:false,
        name,segment,main,trade,item,width:.34,depth:.21,height:.075,ordinal:ordinal++,
        angle:across?PI:side*PI/2,seed:floor(r(1,2147483647)),shade:r(.21,.85),
        moisture:r(.29,.82),density:r(.37,.94)})
      placed++
    }
  }
  for(const [kind,w,d] of [['coolCart',1.5,.72],['coldNoodles',1.7,1.04],['doufunao',1.58,.96]]){
    const a=world[kind]
    if(a?.pos)scatter(kind,a.pos[0],a.pos[2],a.angle,-w/2,w/2,d/2,3,true)
  }
  for(const {trade,pos,angle,width,depth} of world.stalls??[]){
    scatter(trade,pos[0],pos[2],angle,-width/2,width/2,depth/2,trade==='phone'?1:2,true)
  }
  for(const {kind,pos,angle,width} of world.interiors??[]){
    scatter(kind,pos[0],pos[2],angle,-width*.44,width*.44,.326,kind==='home'?1:2)
  }
  for(const {door,form} of world.mapBlocks??[]){
    const trade=entries[form]??form
    if(!door||!Object.hasOwn(stock,trade))continue
    const [x,,z,a]=door
    // The bin just to the right of the small canteen in the 2009
    // Houci photograph, and the vegetable baskets farther along the row.
    if(trade==='houci')scatter(trade,x,z,a,.79,2.13,.659,3)
    else if(trade==='greengrocer')scatter(trade,x,z,a,-2.1,1.97,.896,3)
    else scatter(trade,x,z,a,-1.56,1.56,.47,typeof form==='string'?2:1)
  }
  // Lightweight offcuts where a load was set down or a pole meets the
  // service wall. The empty central strip remains free of bulky refuse.
  for(const road of world.patches??[]){
    if(road.meta!=='厚慈街'||road.x2-road.x1<20)continue
    for(const x of [road.x1+3.6,road.x1+12,road.x2-9.6,road.x2-2.7]){
      scatter('yard',x,road.z1,PI,-2.12,2.12,.106,2)
    }
  }
  for(const lane of world.loops??[]){
    for(const a of lane.flats){
      const r=rng(hash(lane.name+'|'+a.i+'|service'))
      if(r()<.51)continue
      const side=r()<.5?-1:1,reach=.127+r(.01,.11)
      const z=.5*(a.z2+a.z1),w=.34*(a.z2-a.z1)
      scatter('yard',side>0?a.x2:a.x1,z,side*PI/2,-w,w,reach,1)
    }
  }
}
