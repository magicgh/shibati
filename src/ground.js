import { upperPaving } from './upper/plan.js'
import { flights, backstreets } from './geography.js'
import { wornStone, gutter } from './erosion.js'
import { max, min, scales, M, tint, PI, smooth, mix } from "./math.js"

function streets(w){
  const rand=(...args)=>w.random(...args),f=w.root,L=w.landings
  const {treads:steps,widths,axes,landings:flats}=flights
  let z=-flats[0]*.5,y=0
  for(let i=0;i<=18;i++){
    let u=max(0,i-1),v=min(17,i)
    let x1=min(axes[u]-widths[u]/2,axes[v]-widths[v]/2)-rand(.04,.47)
    let x2=max(axes[u]+widths[u]/2,axes[v]+widths[v]/2)+rand(.05,.34)
    if(i===0||i===18){x1=-4.4;x2=5}
    if(i===5||i===11)x1-=1.1
    if(i===9||i===14)x2+=1
    const a={i,x1,x2,y,z1:z,z2:z+flats[i],z:z+flats[i]/2,name:'十八梯',links:{}}
    L.push(a);z=a.z2
    if(i<18){
      const depth=rand(.322,.383)*steps[i],drop=.163*steps[i]
      w.runs.push({i,x1:axes[i]-widths[i]*.5,x2:axes[i]+widths[i]*.5,y,z1:z,z2:z+depth,drop,count:steps[i],name:'十八梯'})
      z+=depth;y-=drop
    }
  }
  w.loops=[]
  for(const [start,end,x,width,name,axis] of backstreets){
    const lane={start,end,x,name,flats:[],stairs:[]}
    w.loops.push(lane)
    for(let i=start;i<=end;i++){
      const a=L[i],link=i===start||i===end
      const spread=link?.35:rand(.14,.57)+((i-start===2)?1:0)
      const u=axis[max(0,i-start-1)],v=axis[min(axis.length-1,i-start)]
      const l={...a,links:{},name,x1:min(u,v)-width/2-spread,x2:max(u,v)+width/2+spread}
      lane.flats.push(l)
      if(link){
        a.links[Math.sign(x)]=l
        l.links[-Math.sign(x)]=a
      }
      if(i<end){
        const t=w.runs[i]
        lane.stairs.push({...t,x1:v-width/2,x2:v+width/2,name})
      }
    }
  }
  // Inset flagstones with worn, bevelled edges, seams and a continuous dark bed underneath.
  function stone(x1,x2,y,z1,z2,h,step,a,b,left,right){
    const c=w.pick([0x8c8b7c,0x777b75,0x858378,0x929084,0x7a7e78,0x76746b,0x949087])
    const gap=rand(.001,.005),l=x1+gap,r=x2-gap,u=z1+gap,v=z2-gap
    const y1=y+rand(-.003,.004),y2=y+rand(-.004,.004)
    const edge=step?rand(.012,.026):rand(.006,.013)
    const bevel=rand(.004,.014)
    const scale=scales[M.stone]
    const uv=[rand(0,1),rand(0,1),(r-l)/scale,(v-edge-u)/scale]
    wornStone(f,l,r,u,v,y,y1,y2,h,step,c,a,b,edge,bevel,uv,left,right,z2)
    if(rand()<.052){
      const x=rand(l+.07,r-.07),z=rand(u+.06,v-.06)
      f.child(x,y+.009,z,rand(0,PI)).floor(0,0,0,rand(.045,.1),.13,M.leaf,w.pick([0x805628,0xa7803c,0x6c7235]),.86,[0,0,1,1])
    }
  }
  function row(x1,x2,y,z1,z2,h,isStep){
    const wd=x2-x1,depth=z2-z1
    let n=max(1,Math.round(wd/rand(isStep?1.25:.74,isStep?2.36:1.46)))
    f.floor((x1+x2)*.5,y-.0695,(z1+z2)*.5,wd+.01,depth+.0002,M.stone,0x45443f,.59)
    const edge=x=>.54+.46*smooth(0,.93,min(x-x1,x2-x))
    for(let i=0,l=x1;i<n;i++){
      let r=i===n-1?x2:x1+(i+1+rand(-.21,.21))*wd/n
      stone(l,r,y,z1,z2,h,isStep,edge(l),edge(r),x1,x2)
      l=r
    }
  }
  function flat(a){
    const {x1,x2,z1,z2,y}=a
    const n=max(1,Math.round((z2-z1)/rand(.46,.76)))
    w.patch(x1,x2,z1,z2,y,0,0,a.name)
    for(let i=0;i<n;i++){
      const lo=mix(z1,z2,i/n),hi=mix(z1,z2,(i+1)/n)
      row(x1,x2,y,lo,hi,.078,false)
    }
    f.box((x1+x2)/2,y-1.635,(z1+z2)/2,x2-x1,3.12,z2-z1,M.block,0x68675c,.7,6)
  }
  function stairs(a){
    const {count,x1,x2,y,z1,z2,drop}=a
    const d=(z2-z1)/count,h=drop/count
    w.patch(x1,x2,z1,z2,y,count,drop,a.name)
    for(let i=0;i<count;i++){
      const lo=z1+d*i,hi=lo+d,sy=y-i*h
      row(x1+.145,x2-.145,sy,lo,hi,h+.018,true)
      for(const x of [x1+.068,x2-.068]){
        const sign=x<x2-.1?-1:1
        gutter(f,x,sy,(lo+hi)*.5,sign,d,Math.floor((lo+12)*8301441+x*312711))
        f.floor(x,sy-.051,(lo+hi)/2,.16,d+.003,M.stone,0x4b493e,.66)
        f.box(x,sy-.594,(lo+hi)/2,.16,1.105,d,M.block,0x5d5d51,.7,6)
      }
      f.panel((x1+x2)/2,sy-h*.5-.055,hi-.128,x2-x1-.26,h-.033,M.plain,0x363831,.7)
    }
    for(const b of [-1,1]){
      const x=b===-1?x1+.016:x2-.016
      const lo=[x,y+.12,z1],hi=[x,y-drop+.12,z2]
      f.face([x,y-drop-1.6,z1],[x,y-drop-1.6,z2],hi,lo,M.block,0x615f4f,.64)
      f.bar(lo,hi,.073,M.concrete,0x747266,5)
    }
    f.face([x1,y-.3,z1],[x2,y-.3,z1],[x2,y-drop-.3,z2],[x1,y-drop-.3,z2],M.plain,0x35372f)
  }
  L.forEach(flat);w.runs.forEach(stairs)
  for(const lane of w.loops){
    lane.flats.forEach(flat);lane.stairs.forEach(stairs)
    for(const a of [lane.flats[0],lane.flats[lane.flats.length-1]]){
      let b=L[a.i],left=lane.x<0
      const width=a.z2-a.z1
      const span=width>7.25?(a.i===11?5.21:3.17+Math.abs(Math.sin(a.i*4.6))*.95):width
      a.crossing={x1:left?a.x2:b.x2,x2:left?b.x1:a.x1,z1:a.z-span/2,z2:a.z+span/2}
      flat({...a,...a.crossing})
    }
  }
  // Houci Street is the lower cross street, past the final stair landing.
  // A separate stream leaves the individual joints on the stairs unchanged.
  const foot=L.at(-1),lip=foot.z2
  w.seeded(428717,()=>{
    flat({...foot,name:'厚慈街',z1:lip,z2:lip+3.63})
    flat({...foot,name:'厚慈街',x1:-24,x2:24,z1:lip+3.63,z2:lip+9.21})
  })
  upperPaving(w,flat,stairs)
  // Terrace foundations disappear into a stepped hillside beyond the streets.
  for(let i=0;i<L.length;i++){
    const a=L[i],d=(L[i+1]?.z1||a.z2)-a.z1
    const top=a.y-(w.runs[i]?.drop||0)-.49
    f.box(0,top-5.5,a.z1+d/2,83,11,d+.004,M.block,0x65675b,.75,4)
    // A continuous stone core right under each step, including the low
    // corners of eroded treads where the riser alone cannot hide daylight.
    for(const run of [w.runs[i],...w.loops.map(l=>l.stairs.find(s=>s.i===i))]){
      if(!run)continue
      const {x1,x2,z1,z2,y,drop}=run
      const a=y-.185,b=a-drop
      f.face([x1,a,z1],[x2,a,z1],[x2,b,z2],[x1,b,z2],M.block,0x4f4b3e,.63)
      for(const x of [x1,x2])f.face([x,top-.36,z1],[x,top-.36,z2],[x,b,z2],[x,a,z1],M.block,0x59574c,.81)
      f.panel((x1+x2)/2,(b+top-.36)/2,z2,x2-x1,b-top+.36,M.block,0x6b6956,.68)
    }
  }
  return w
}

export { streets }
