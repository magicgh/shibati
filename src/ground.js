import { max, min, scales, M, tint, PI, smooth, mix } from "./math.js"

function streets(w){
  const rand=w.random,f=w.root,L=w.landings
  const steps=[11,13,10,15,12,8,14,11,15,13,10,14,11,12,14,10,12,15]
  const widths=[4.9,4.3,4,3.8,4.6,5.2,4.1,3.7,3.9,4.7,4.2,4,3.5,4.8,4.3,3.9,4.1,4.7]
  const axes=[.32,.66,.15,-.84,-1.5,-1.32,-.26,.84,1.35,2.4,3.55,2.88,1.26,.9,.52,-.72,-.24,.95]
  const flats=[7,4.5,4.8,5.4,4.1,6.2,3.6,4.3,5.3,4.8,4.6,4.2,5.1,4.3,4.7,4.8,5.1,4.8,7.2]
  const backstreets=[
    [0,4,-15.5,2.75,'大巷子'],[2,6,16,3.1,'凤凰台街'],[5,9,-17,2.48,'永兴巷'],
    [8,12,18,2.86,'轿铺巷'],[10,15,-14,3,'善果巷'],[14,18,16.25,2.64,'响水桥街'],[16,18,-15,3.1,'守备街']
  ]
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
  for(const [start,end,x,width,name] of backstreets){
    const lane={start,end,x,name,flats:[],stairs:[]}
    w.loops.push(lane)
    for(let i=start;i<=end;i++){
      const a=L[i],link=i===start||i===end
      const spread=link?.35:rand(.14,.57)+((i-start===2)?1:0)
      const l={...a,links:{},name,x1:x-width/2-spread,x2:x+width/2+spread}
      lane.flats.push(l)
      if(link){
        a.links[Math.sign(x)]=l
        l.links[-Math.sign(x)]=a
      }
      if(i<end){
        const t=w.runs[i]
        lane.stairs.push({...t,x1:x-width/2,x2:x+width/2,name})
      }
    }
  }
  // Inset flagstones with worn, bevelled edges, seams and a continuous dark bed underneath.
  function stone(x1,x2,y,z1,z2,h,step,a,b){
    const c=w.pick([0x8c8b7c,0x777b75,0x858378,0x929084,0x7a7e78,0x76746b,0x949087])
    const gap=rand(.002,.007),l=x1+gap,r=x2-gap,u=z1+gap,v=z2-gap
    const y1=y+rand(-.003,.004),y2=y+rand(-.004,.004)
    const edge=step?rand(.012,.026):rand(.006,.013)
    const bevel=rand(.004,.014)
    const top=[l,y1,u],side=[r,y2,u],corner=[r,y2,v-edge],near=[l,y1,v-edge]
    const s=[a*.76,b*.78,b,a],scale=scales[M.stone]
    const uv=[rand(0,1),rand(0,1),(r-l)/scale,(v-edge-u)/scale]
    f.face(top,side,corner,near,M.stone,c,s,uv)
    const p=[l,y1-bevel,v],q=[r,y2-bevel,v]
    f.face(near,corner,q,p,M.stone,tint(c,1.14),[a,b,b,a],[uv[0],uv[1]+uv[3],uv[2],edge/scale])
    f.face([l,y-h,v],[r,y-h,v],q,p,M.stone,tint(c,.84),[a*.58,b*.58,b,a])
    if(rand()<.052){
      const x=rand(l+.07,r-.07),z=rand(u+.06,v-.06)
      f.child(x,y+.009,z,rand(0,PI)).floor(0,0,0,rand(.045,.1),.13,M.leaf,w.pick([0x805628,0xa7803c,0x6c7235]),.86,[0,0,1,1])
    }
  }
  function row(x1,x2,y,z1,z2,h,isStep){
    const wd=x2-x1,depth=z2-z1
    let n=max(1,Math.round(wd/rand(isStep?1.25:.74,isStep?2.36:1.46)))
    f.floor((x1+x2)*.5,y-.022,(z1+z2)*.5,wd+.01,depth+.003,M.plain,0x3d3b31,.68)
    const edge=x=>.54+.46*smooth(0,.93,min(x-x1,x2-x))
    for(let i=0,l=x1;i<n;i++){
      let r=i===n-1?x2:x1+(i+1+rand(-.21,.21))*wd/n
      stone(l,r,y,z1,z2,h,isStep,edge(l),edge(r))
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
    f.box((x1+x2)/2,y-1.6,(z1+z2)/2,x2-x1,3.12,z2-z1,M.block,0x68675c,.7,6)
  }
  function stairs(a){
    const {count,x1,x2,y,z1,z2,drop}=a
    const d=(z2-z1)/count,h=drop/count
    w.patch(x1,x2,z1,z2,y,count,drop,a.name)
    for(let i=0;i<count;i++){
      const lo=z1+d*i,hi=lo+d,sy=y-i*h
      row(x1+.145,x2-.145,sy,lo,hi,h+.018,true)
      for(const x of [x1+.068,x2-.068]){
        const dark=0x504e43
        f.floor(x,sy-.039,(lo+hi)/2,.16,d+.003,M.stone,dark,.67)
        f.box(x,sy-.594,(lo+hi)/2,.16,1.105,d,M.block,0x5d5d51,.7,6)
      }
      f.panel((x1+x2)/2,sy-h*.5-.009,hi-.021,x2-x1-.26,h+.002,M.plain,0x363831,.7)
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
      flat({...a,x1:left?a.x2:b.x2,x2:left?b.x1:a.x1})
    }
  }
  // Terrace foundations disappear into a stepped hillside beyond the streets.
  for(let i=0;i<L.length;i++){
    const a=L[i],d=(L[i+1]?.z1||a.z2)-a.z1
    f.box(0,a.y-6.5,a.z1+d/2,83,7,d,M.block,0x65675b,.75,4)
  }
  return w
}

export { streets }
