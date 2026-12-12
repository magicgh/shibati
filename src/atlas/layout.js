// Everything here is measured in CSS pixels after the district has been
// fitted into the dialog. Label placement never changes that projection.
const overlaps=(a,b,gap=0)=>a.l<b.r+gap&&a.r>b.l-gap&&a.t<b.b+gap&&a.b>b.t-gap
const rect=(x,y,a,b=a)=>({l:x-a,r:x+a,t:y-b,b:y+b})

// A short leader must not cut through another label or obscure its pin.
function through({x,y,u,v},box){
  if(Math.max(x,u)<box.l||Math.min(x,u)>box.r||Math.max(y,v)<box.t||Math.min(y,v)>box.b)return false
  const dx=u-x,dy=v-y
  const side=(a,b)=>dx*(b-y)-dy*(a-x)
  return side(box.l,box.t)*side(box.r,box.b)<=0||
    side(box.r,box.t)*side(box.l,box.b)<=0
}
function crosses(a,b){
  const side=({x,y,u,v},i,j)=>(u-x)*(j-y)-(v-y)*(i-x)
  return side(a,b.x,b.y)*side(a,b.u,b.v)<0&&side(b,a.x,a.y)*side(b,a.u,a.v)<0
}

// The paving consists of convex polygons. A few horizontal cuts give a
// cheap measure of how much of the walking route a label would mask.
function streetRows(paths,height){
  const lines=Array.from({length:Math.ceil(height/3)},()=>[])
  for(const pts of paths){
    const z=pts.map(p=>p[1])
    for(let i=Math.max(0,Math.ceil(Math.min(...z)/3));i<lines.length&&i*3<Math.max(...z);i++){
      const y=3*i
      let a=Infinity,b=-Infinity
      for(let j=0,k=pts.length-1;j<pts.length;k=j++){
        const [x,u]=pts[j],[w,v]=pts[k]
        if((y<u)===(y<v))continue
        const edge=x+(y-u)*(w-x)/(v-u)
        a=Math.min(a,edge);b=Math.max(b,edge)
      }
      if(a<b)lines[i].push(a,b)
    }
  }
  return ({l,r,t,b})=>{
    let sum=0
    for(let i=Math.ceil(t/3);i<lines.length&&i*3<b;i++){
      const row=lines[i]
      for(let j=0;j<row.length;j+=2)sum+=Math.max(0,Math.min(r,row[j+1])-Math.max(l,row[j]))
    }
    return sum
  }
}

export function placeLabels(width,height,sites,streets,player,avoid){
  const mask=streetRows(streets,height)
  const playerBox=rect(player.x,player.y,player.r+3)
  const obstacles=[...avoid,playerBox],marks=[],result=[]
  const small=Math.min(width,height)<435
  const gap=small?12:16
  const room=small?6:9
  // Reserve future street/entrance anchors as well as earlier labels. At
  // phone scale a long pointer could otherwise erase the next address.
  const reserved=sites.filter(q=>!q.optional).map(q=>({...rect(q.x,q.y,q.r+1),site:q}))
  function choose(site,anchor){
    const {side,w,h,r}=site,{x,y}=anchor
    const pin=rect(x,y,r+1)
    // If two addresses share a pixel at this scale, keep the street or the
    // entrance ahead of incidental details. Never draw a dot over the arrow.
    const here=overlaps(pin,playerBox)
    if(marks.some(q=>overlaps(pin,q,1))||obstacles.some(q=>q!==playerBox&&overlaps(pin,q,2)))return
    if(here&&site.optional&&small)return
    let best,score=Infinity
    const tryAt=(cx,cy,u,v,penalty)=>{
      const box=rect(cx,cy,w/2+2,h/2+1)
      if(box.l<room||box.r>width-room||box.t<room||box.b>height-room)return
      const length=Math.hypot(u-x,v-y)
      if(length>(small?65:78)&&site.kind>1)return
      let cost=length+penalty+(anchor!==site?16:0)
      if(cost>=score||obstacles.some(q=>overlaps(box,q,2))||marks.some(q=>overlaps(box,q,3)))return
      if(reserved.some(q=>q.site!==site&&overlaps(box,q,1)))return
      const line={x,y,u,v}
      if(reserved.some(q=>q.site!==site&&!overlaps(q,pin,1)&&through(line,q)))return
      if(obstacles.some(q=>!(here&&q===playerBox)&&through(line,q)))return
      if(marks.some(q=>through(line,q)))return
      if(result.some(q=>through(q.line,box)||through(q.line,pin)||crosses(q.line,line)))return
      const covered=mask(box)
      if(site.kind>1&&covered>8)return
      cost+=3.1*covered
      if(length>42)cost+=(length-42)*.54
      if(cost>=score)return
      score=cost
      best={site,cx,cy,box,line,here,pin,score}
    }
    for(const dir of [side,-side]){
      for(const run of [gap,gap+10,gap+21,gap+33,gap+47,gap+62,gap+79]){
        const cx=x+dir*(run+w/2)
        for(const dy of [0,-11,11,-21,21,-32,32,-45,45,-59,59,-74,74]){
          tryAt(cx,y+dy,x+dir*(run-4),y+dy,(dir===side?0:9)+Math.abs(dy)*.22)
        }
      }
    }
    for(const dir of [-1,1]){
      for(const run of [gap,gap+10,gap+22,gap+35,gap+49,gap+66,gap+85]){
        for(const u of [0,-.32,.32])
          tryAt(x+u*w,y+dir*(run+h/2),x,y+dir*(run-3),14+7*Math.abs(u))
      }
    }
    return best
  }
  for(const site of sites){
    let best=choose(site,site)
    // A side-street name can point to a neighbouring landing on that very
    // lane when the middle one is too crowded. Doors and stalls stay fixed.
    for(const point of site.anchors??[]){
      if(best?.score<25)break
      const candidate=choose(site,point)
      if(candidate&&(!best||candidate.score<best.score))best=candidate
    }
    if(!best||site.optional&&best.score>103)continue
    if(!best.here)marks.push(best.pin)
    obstacles.push(best.box)
    result.push(best)
  }
  return result
}
