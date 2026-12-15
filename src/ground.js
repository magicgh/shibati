import { upperPaving } from './upper/plan.js'
import { flights, backstreets } from './geography.js'
import { wornStone, gutter } from './erosion.js'
import { max, min, abs, scales, M, tint, PI, smooth, mix, rng } from "./math.js"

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
    damaged(l,r,u,v,y,y1,y2,h,step,c,a,b,edge,bevel,uv,left,right,z2)
    if(rand()<.052){
      const x=rand(l+.07,r-.07),z=rand(u+.06,v-.06)
      f.child(x,y+.009,z,rand(0,PI)).floor(0,0,0,rand(.045,.1),.13,M.leaf,w.pick([0x805628,0xa7803c,0x6c7235]),.86,[0,0,1,1])
    }
  }
  // Old stone is broken as well as worn: settled slabs, cracks through a
  // tread, spalled nosings, a corner knocked off beside the gutter and grey
  // cement repairs. Each stone draws from a stream of its own, so the rest
  // of the district keeps its random sequence. Broken faces stay within a
  // few centimetres of the tread, where a foot still finds support.
  const cement=[0xa3a69f,0xaeb0a8,0x9a9e98,0xb3b0a5,0x92968f]
  function damaged(l,r,u,v,y,y1,y2,h,step,c,a,b,edge,bevel,uv,left,right,z2){
    const q=rng(Math.imul(Math.floor((l+60)*1013)+7,0x2c1b3c6d)^Math.imul(Math.floor((u+90)*983)+3,0x297a2d39))
    const phone=!!w.compact,span=r-l
    const mid=(left+right)/2,half=max(.3,(right-left)/2)
    const busy=step?max(0,1-Math.abs((l+r)/2-mid)/half):0
    // Treads settle unevenly. Landing flags stay level, because the heaps,
    // pots and chairs set out on them are fitted to the original paving.
    if(step&&q()<.34){const s=q(.004,.014);if(q()<.5)y1-=s;else y2-=s}
    // Shoes round the nosing off where the flight is busiest.
    const rounded=step?edge+busy*busy*q(.006,.026):edge
    const at=x=>{const t=(x-l)/span;return [y1+(y2-y1)*t,a+(b-a)*t,t]}
    const piece=(x0,x1,pull,sink=0)=>{
      const [h0,a0,t0]=at(x0),[h1,a1,t1]=at(x1)
      wornStone(f,x0,x1,u,v-pull,y,h0-sink,h1-sink,h,step,c,a0,a1,rounded,bevel,
        [uv[0]+uv[2]*t0,uv[1],uv[2]*(t1-t0),uv[3]],left,right,z2)
    }
    // The broken face is fresh stone, paler than the weathered top. Some
    // notches were later packed flush with grey cement. The fill stands just
    // behind the riser's foot so it never juts past the nosings beside it.
    const notch=(x0,x1,d,k,end,repair)=>{
      const [h0]=at(x0),[h1]=at(x1),top=min(h0,h1),z0=v-d,z1=v-.008
      const j0=q(-.007,.006),j1=q(-.007,.006)
      const t=repair?max(h0,h1)+.002:top-k
      const col=repair?tint(cement[Math.floor(q(0,cement.length))],q(.9,1.08)):tint(c,q(1.08,1.2))
      const mat=M.stone
      const fa=repair?t:t+j0,fb=repair?t:t+j1
      f.face([x0,fa,z0],[x1,fb,z0],[x1,t-.004,z1],[x0,t-.006,z1],mat,col,.9)
      f.face([x1,y-h,z1],[x0,y-h,z1],[x0,t-.006,z1],[x1,t-.004,z1],mat,tint(col,.88),.72)
      if(!repair)f.face([x1,fb,z0+.0015],[x0,fa,z0+.0015],[x0,top-.012,z0+.0015],[x1,top-.012,z0+.0015],M.stone,col,.8)
      if(end<0)f.face([x0,y-h,z1],[x0,y-h,z0],[x0,fa,z0],[x0,t-.006,z1],mat,tint(col,.8),.7)
      if(end>0)f.face([x1,y-h,z0],[x1,y-h,z1],[x1,t-.004,z1],[x1,fb,z0],mat,tint(col,.8),.7)
    }
    const roll=q(),head=step&&abs(l-left)<.02?-1:step&&abs(r-right)<.02?1:0
    let whole=false
    if(step&&!phone&&roll<.1&&span>.42){
      // The arris spalls where two slabs meet, so one cut makes the chip.
      const g=q(.09,.22),d=q(.03,.065),k=q(.025,.055),fix=q()<.35
      if(q()<.5){piece(l,l+g,d);piece(l+g,r,0);notch(l,l+g,d,k,head<0?-1:0,fix)}
      else{piece(l,r-g,0);piece(r-g,r,d);notch(r-g,r,d,k,head>0?1:0,fix)}
    }else if(head&&roll<(phone?.12:.3)){
      const g=min(span*.6,q(.1,.27)),d=q(.045,.1),k=q(.03,.06),fix=q()<.35
      if(head<0){piece(l,l+g,d);piece(l+g,r,0);notch(l,l+g,d,k,-1,fix)}
      else{piece(l,r-g,0);piece(r-g,r,d);notch(r-g,r,d,k,1,fix)}
    }else if(step&&!phone&&roll<.44&&span>.36){
      // A crack straight through the slab; on a tread one half has dropped.
      const x=q(l+.14,r-.14),g=q(.0025,.006),s=step?q(.002,.009):0
      if(q()<.5){piece(l,x-g,0,s);piece(x+g,r,0)}else{piece(l,x-g,0);piece(x+g,r,0,s)}
    }else{piece(l,r,0);whole=true}
    if(step&&whole&&span>.5&&q()<(phone?.16:.34)){
      // A long grey cement repair where a nosing had broken away, trowelled
      // over the stone and left a few millimetres proud of it.
      const g=min(span-.2,q(.22,.6)),x=q(l+.1+g/2,r-.1-g/2),d=q(.06,.14),x0=x-g/2,x1=x+g/2
      const [h0]=at(x0),[h1]=at(x1),t=max(h0,h1)+.003,lo=min(h0,h1)-.012,z0=v-d,z1=v+.004
      const col=tint(cement[Math.floor(q(0,cement.length))],q(.96,1.1)),side=tint(col,.86)
      // The trowel leaves a ragged back edge and a feathered, dirtier smear.
      const xm=q(x0+g*.35,x1-g*.35),b0=z0+q(-.012,.02),b1=z0+q(-.012,.02),bm=z0-q(.01,.035)
      f.face([x0,t,b0],[xm,t,bm],[xm,t,z1],[x0,t,z1],M.stone,col,.94)
      f.face([xm,t,bm],[x1,t,b1],[x1,t,z1],[xm,t,z1],M.stone,col,.94)
      const sx=q(x0,xm),sw=min(x1-sx,q(.12,.3))
      f.face([sx,t+.0008,z0-q(.02,.05)],[sx+sw,t+.0008,z0-q(.01,.04)],[sx+sw,t+.0008,z0+.03],[sx,t+.0008,z0+.03],M.stone,tint(col,.82),.9)
      f.face([x1,y-h,z1],[x0,y-h,z1],[x0,t,z1],[x1,t,z1],M.stone,side,.86)
      f.face([x0,lo,min(b0,bm)],[x1,lo,min(b1,bm)],[x1,t,b1],[x0,t,b0],M.stone,side,.8)
      f.face([x0,y-h,z1],[x0,y-h,b0],[x0,t,b0],[x0,t,z1],M.stone,side,.8)
      f.face([x1,y-h,b1],[x1,y-h,z1],[x1,t,z1],[x1,t,b1],M.stone,side,.8)
    }
    // A skim of grey cement over part of a landing flag.
    if(step||q()>.07)return
    const col=tint(cement[Math.floor(q(0,cement.length))],q(.88,1.08))
    const g=min(span-.04,q(.18,.55)),x=q(l+.02+g/2,r-.02-g/2),x0=x-g/2,x1=x+g/2
    const [h0]=at(x0),[h1]=at(x1),t=max(h0,h1)+.004
    const d=min(v-u-.04,q(.2,.5)),z=q(u+.02+d/2,v-.02-d/2),z0=z-d/2,z1=z+d/2
    // Stone material, so things set on the landing still find its footing.
    f.face([x0,t,z0],[x1,t,z0+q(-.03,.03)],[x1,t,z1],[x0,t,z1+q(-.03,.03)],M.stone,col,.92)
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
