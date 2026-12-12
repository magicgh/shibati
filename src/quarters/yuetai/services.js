import { M, PI, rng, sin, cos, tint } from '../../math.js'
import { northRow } from './north.js'
const iron=0x493d30, rust=0x674934
const cord=0x2e2b28

function drain(f,r){
  // A drain stands off the masonry on straps, offset at the shoe.
  const z=-.074,c=0x73695a
  f.bar([0,.22,z],[0,10.94,z],.046,M.metal,c,7)
  f.bar([0,10.936,z],[0,11.16,-.312],.046,M.metal,c,7)
  f.bar([0,11.14,-.304],[0,11.317,-.313],.059,M.metal,0x574e42,7,.106)
  f.bar([0,.231,z],[.042,.105,-.078],.046,M.metal,c,7,.05)
  f.bar([.04,.113,-.078],[.043,.104,.034],.049,M.metal,c,6)
  f.w.detail(2,()=>{
    for(const y of [.255,.88,2.81,4.44,5.706,7.148,8.23,10.82]){
      f.bar([0,y,z],[0,y+.052,z],.053,M.metal,iron,7)
      f.box(0,y+.017,-.017,.137,.041,.037,M.metal,rust,.84,1)
      f.panel(.046,y-.054,-.012,.052,.112,M.peel,0x554636,.63)
    }
    for(let i=0;i<24;i++){
      const y=r(.28,10.49),b=y+r(.092,.276),w=r(.051,.08),x=r(-.088,.078),v=-.00355-.000179*i
      f.face([x-w,y,v],[x+w,y,v],[x+w*.45,b,v],[x-w*.85,b,v],M.peel,0x574b38,.76)
    }
  })
}
function serviceLine(f,h,r){
  const mounts=[[-h+.312,3.094,-.098],[-4.373,2.965,-.093],[-1.514,3.116,-.113],
    [-.74,3.076,-.143],[1.593,3.13,-.148],[4.57,3.018,-.094],[h-.416,3.227,-.117]]
  for(let i=0;i<mounts.length;i++){
    const [x,y,z]=mounts[i]
    f.box(x,y,z*.44,.05,.112,-z*.977,M.metal,iron,.89,1)
    f.bar([x,y,z+.044],[x,y,z-.021],.026,M.concrete,0x877559,5,.026,1)
    if(i===0)continue
    const p=mounts[i-1],span=x-p[0],n=span>1?6:3
    f.wire(p,mounts[i],span*r(.026,.054),.012,cord,n)
    f.wire([p[0],p[1]+.028,p[2]-.007],[x,y+.03,z-.008],span*r(.062,.115),.006,0x43382f,n)
  }
  // Service loop on the short return above the left-hand stair pier.
  for(let j=0;j<2;j++){
    let prev
    for(let i=0;i<=11;i++){
      const a=PI*2*i/11,p=[-1.532+.096*cos(a),2.914+j*.019+.183*sin(a),-.116-j*.013+.004*sin(2.893*a)]
      if(prev)f.bar(prev,p,.007,M.metal,cord,3)
      prev=p
    }
  }
}

function vent(f){
  f.panel(0,0,-.006,.415,.563,M.peel,0x958365,.69)
  f.panel(0,.014,-.011,.305,.418,M.brick,0x362f27,.53)
  f.panel(0,.025,-.014,.208,.332,M.plain,0x282620,.55)
  f.box(0,-.167,-.035,.32,.066,.077,M.concrete,0x887767,.84,1)
  f.panel(.019,-.407,-.01,.083,.387,M.peel,0x615649,.76)
}
function rail(f,width,offset){
  const x=width/2
  if(f.w.east){
    const rails=f.w.east.homeLines??=[]
    rails.push({pos:f.at(0,.099,-offset),index:[52,56,59][rails.length],
      angle:f.a,width:width-.044,depth:offset,balcony:false,guard:false,
      bamboo:false,radius:.009,slope:-.0078,sag:0})
  }
  for(const dx of [-x,x]){
    f.bar([dx,.019,.01],[dx,.031,-offset],.014,M.metal,iron,4)
    f.bar([dx,-.263,.005],[dx,.02,-offset+.055],.013,M.metal,rust,4)
    f.panel(dx,-.255,-.009,.067,.108,M.concrete,0x67503f,.83)
  }
  f.bar([-x-.09,.039,-offset],[x+.087,.037,-offset],.018,M.metal,0x615b51,6)
  f.bar([-x-.08,.107,-offset],[x+.087,.091,-offset],.009,M.metal,rust,4)
  for(const dx of [-x,x,0])f.bar([dx,.001,-offset],[dx,.136,-offset],.013,M.metal,iron,4)
}
function towel(f,w,h,c,r){
  // A twice-turned hem with independent folds on opposite sides of the rod.
  for(const s of [-1,1]){
    const fall=h*(s>0?.57:1)
    const edge=(i,top)=>{
      const u=i/8,dx=(u-.5)*w
      const ripple=sin(5.22*i+1.82*s)
      const k=top?.012:fall
      return [dx+.021*k*ripple,-k*(.99+.067*sin(5.61*u)),s*(.017+k*(.058+.043*ripple))]
    }
    for(let i=0;i<8;i++){
      const a=edge(i,false),b=edge(i+1,false),u=edge(i,true),v=edge(i+1,true)
      f.face(a,b,v,u,M.laundry,tint(c,r(.86,1.03)),[.97,.95,.83,.81],[i/8,.854,.125,.146])
      if(s<0)f.face([u[0],u[1],u[2]],[v[0],v[1],v[2]],[v[0],.024,.013],[u[0],.024,.013],M.cloth,c)
    }
  }
  for(const s of [-1,1]){
    f.box(s*w*.31,.013,-.009,.023,.073,.044,M.wood,0x956f4c,.98,1)
  }
}
function tin(f,dx,r){
  const g=f.child(dx,0,.011),tall=dx>0
  const h=tall?.168:.144,c=tall?0x55645e:0x865333,n=tall?8:10
  g.bar([0,.001,0],[0,h,0],.069,M.metal,c,n,.085)
  g.bar([0,h-.006,0],[0,h+.012,0],.09,M.metal,0x8b7661,n,.09)
  g.bar([0,h+.001,0],[0,h+.007,0],.085,M.render,0x362919,n,.087,1)
  if(tall)for(const y of [.014,h-.05])g.bar([0,y,0],[0,y+.009,0],.071+y*.11,M.metal,0x777367,n)
  // The leaves turn towards daylight. Shorten shoots facing the glass,
  // fold each blade along its midrib and curl the oldest tips downhill.
  for(let i=0;i<(tall?12:9);i++){
    const a=i*2.384+dx,v=r(.088,.191)*(cos(a)>.5?.379:cos(a)<-.66?.594:1)
    const b=g.child(.023*sin(a),h+.007,.023*cos(a),a)
    const height=r(.112,.312)*(tall?1.13:.91),tip=height*r(.43,.993),w=r(.018,.042)
    const y=height*.598
    const middle=[0,height,v*.73],end=[w*.21,tip,v]
    b.face([-.003,0,0],[.003,0,0],[.003,y+.014,v*.37],[-.003,y+.014,v*.37],M.wood,0x55542e)
    const color=tint(i%3?0x526339:0x606535,r(.78,1.24))
    for(const s of [-1,1]){
      const edge=[w*s,height-.013,v*(s>0?.73:.69)]
      const root=[s*.003,y,v*.351]
      b.face([0,y,v*.351],root,edge,middle,M.detail,color,s>0?.89:.61)
      b.face(middle,edge,[end[0]+s*.003,tip,v],end,M.detail,color,s>0?.99:.7)
    }
  }
}
function skirt(f,h,r){
  // Limewash stops at the scar of a removed board. Pick off its edges in
  // half courses. Independent heights avoid a uniform wet band at ground.
  for(const [x,y,w,rows] of [[-h+1.22,.059,1.15,8],[-4.18,.062,.91,6],
    [-1.589,.038,.907,4],[1.986,.119,.438,5],[4.246,.064,1.04,11],[h-.749,.083,.66,7]]){
    let a=w*.43,b=w*.49
    for(let i=0;i<rows;i++){
      const bottom=y+i*.0754,top=bottom+.0754
      const p=x-a,q=x+b
      a=Math.max(.031,a+r(-.169,.092))
      b=Math.max(.031,b+r(-.149,.102))
      const z=-.0041
      f.face([p,bottom,z],[q,bottom,z],[x+b,top,z],[x-a,top,z],
        M.peel,i===rows-1?0x897b69:0x706958,[.66,.64,.74,.77],
        [p/3.5,bottom/3.5,(q-p)/3.5,.0754/3.5])
    }
  }
}
export function household(f,h,n,seed){
  const r=rng(seed^0x5827415),north=f.child(-h,0,n/2,PI/2)
  f.w.detail(1,()=>{
    drain(f.child(h-.577,0,0),r)
    vent(f.child(-h*.337+.102,3.326,0))
    if(f.w.east)f.w.east.kitchenVent=f.at(-h*.337+.102,3.35,-.136)
    for(const [x,y,w,arm] of [[-h*.73,4.32,1.77,.492],[h*.726,6.944,1.526,.475]]){
      rail(f.child(x,y,0),w,arm)
    }
  })
  f.w.detail(2,()=>{
    serviceLine(f,h,r)
    skirt(f,h,r)
    for(const [x,y,z,w,len,c] of [
      [-h*.73-.412,4.421,-.492,.49,.687,0x968878],
      [-h*.73+.094,4.419,-.492,.357,.503,0x535d62],
      [h*.726+.101,7.041,-.475,.643,.739,0x795750]
    ])if(!f.w.east)towel(f.child(x,y,z),w,len,c,r)
    tin(f.child(-h*.73,.905,0),.367,r)
    tin(f.child(h*.364,.905,0),-.356,r)
    const row=northRow(n,1),[shade,rack]=row.cells
    const g=north.child(rack.x,row.sill-.036,0)
    rail(g,rack.w+.081,.429)
    if(!f.w.east)towel(g.child(.212,.092,-.429),.386,.56,0x897669,r)
    // In the north record the far left second-storey sash is shaded by
    // a cloth pinned just inside the frame.
    const curtain=north.child(shade.x,row.head-.174,0)
    const half=shade.w*.5
    curtain.bar([-half,0,.087],[half,-.018,.087],.018,M.wood,0x644532,5)
    const pleat=(j,b)=>{
      const t=j/12,v=sin(t*28.2)*.011+sin(t*8)*.01
      return [(2*t-1)*half*(b?.852:.911),-.018*t-(b?.876+.035*sin(3.14*t):0),.087-(b?.032+v:0)]
    }
    for(let j=0;j<12;j++)curtain.face(pleat(j,1),pleat(j+1,1),pleat(j+1,0),pleat(j,0),
      M.cloth,0xb4a27e,[.86,.93,.83,.74],[j/12,0,1/12,1])
  })
}
