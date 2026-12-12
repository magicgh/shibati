import { M, PI, TAU, cos, sin, steel, tint, max, min, hypot, smooth, scales } from './math.js'
import { rings } from './model.js'
import { stool } from './props.js'
import { wornEdge } from './interiorWear.js'

// Coordinates for movable details are attached to the furniture's local frame.
// The room itself, its light sources and all navigation obstacles stay static.
function anchor(f,interior,kind,x,y,z,options={}){
  const props=f.w.timeProps??=[]
  props.push({kind,interior,pos:f.at(x,y,z),angle:f.a,...options})
}

function pipe(f,points,r,col=steel,m=M.metal,n=5){
  for(let i=1;i<points.length;i++)f.bar(points[i-1],points[i],r,m,col,n)
}

function cylinder(f,x,y,z,r,h,col,m=M.plain,n=10,top=r,cap=1){
  f.bar([x,y,z],[x,y+h,z],r,m,col,n,top,cap)
}

// Lathed profiles for enamel, earthenware, pressed glass and spun metal.
function turned(f,x,y,z,sections,col,m=M.plain,n=12){
  rings(f,sections.map(([h,r,a])=>[x,y+h,z,r,r,a]),m,col,n)
}

// Spun aluminium stays smooth, unlike the rusted steel on the street. A few
// broad bands pick up the different light from the doorway and work lamps.
function aluminium(f,profile,col=0xbfc3bd,n=32){
  let prev
  for(const [h,r,b=1] of profile){
    const ring=[]
    for(let i=0;i<=n;i++){
      const a=TAU*i/n
      const spec=.76+.149*cos(3*a+.4)+.17*cos(4*a-.7)+.54*max(0,cos(7*a+1.47))**3
      const p=[r*cos(a),h,r*sin(a)]
      ring.push([p,b*spec])
      if(!prev||i===0)continue
      const quad=[prev[i-1],prev[i],ring[i],ring[i-1]]
      f.face(...quad.map(v=>v[0]),M.glass,col,quad.map(v=>v[1]),[(i-1)/n,prev[i][0][1],1/n,h-prev[i][0][1]])
    }
    prev=ring
  }
}

function drape(f,x,y,z,width,height,c,n=11){
  const point=(i,h)=>[x+width*(i/n-.5),y-h*(height+.013*cos(i*1.73)),z+.019*sin(i*1.81+.46*h)]
  for(let i=0;i<n;i++){
    for(const [a,b,m] of [[0,.861,c],[.861,.89,tint(c,.57)],[.89,1,c]]){
      f.face(point(i,b),point(i+1,b),point(i+1,a),point(i,a),M.cloth,m,.834+.146*cos(i*1.81))
    }
  }
}

function bambooPrint(f,x,y,z,width,height,phase=0){
  const p=f.child(x,y,z)
  p.box(0,0,.022,width,height,.048,M.wood,0x503424)
  p.panel(0,0,-.004,width-.046,height-.046,M.cloth,0xcbbd91)
  p.panel(width*.336,-height*.328,-.007,.034,.047,M.plain,0x93391f)
  const point=(x,y,d)=>[width*x,height*y,-d]
  for(let i=0;i<2;i++){
    const tone=i?0x354032:0x62644b,u=(i-.5)*.3+.041*sin(phase),lean=.127*sin(phase+i*2)
    const depth=.009+i*.002
    for(let j=0;j<5;j++){
      const v=-.409+j*.155,k=.017-.0016*j
      p.face(point(u+v*lean-k,v,depth),point(u+v*lean+k,v,depth),
        point(u+(v+.147)*lean+k*.7,v+.147,depth),point(u+(v+.147)*lean-k*.7,v+.147,depth),M.plain,tone)
      if(j===0||j===4)continue
      const side=(j+i)%2?-1:1,v1=v+.103,u1=u+v*lean+.09*side
      p.face(point(u+v*lean,v,depth),point(u+v*lean,v+.008,depth),point(u1,v1+.002,depth),point(u1,v1,depth),M.plain,tone)
      for(let l=-2;l<=2;l++){
        const a=l*.72+.42*sin(phase+i+2*j)
        const u2=u1+side*.12*cos(a),v2=v1+.113*sin(a)
        const mid=(u1+u2)*.5,top=(v1+v2)*.5+.021
        p.face(point(u1,v1,depth+.001),point(mid-.024*sin(a),top+.014*cos(a),depth+.001),
          point(u2,v2,depth+.001),point(mid+.024*sin(a),top-.014*cos(a),depth+.001),M.plain,tone)
      }
    }
  }
}

function trim(f,x,y,z,width,height,t,col,m=M.wood){
  for(let side of [-1,1]){
    f.box(x+side*(width-t)/2,y,z,t,height,t,m,col,1,1)
    f.box(x,y+side*(height-t)/2,z,width-2*t,t,t,m,col,1,1)
  }
}

function fluorescent(f,x,y,z,width=1.18,warm=.13,power=2.38){
  const c=0xe5e0bf
  for(let i of [-1,1]){
    const dx=x+i*(width/2-.02)
    f.bar([dx,y+.02,z],[dx,2.98,z],.005,M.metal,steel,4)
    f.box(dx,y-.02,z,.048,.084,.074,M.metal,0x898a78)
  }
  f.box(x,y+.032,z,width-.02,.054,.103,M.plain,c)
  f.bar([x-width/2+.04,y-.026,z],[x+width/2-.04,y-.026,z],.021,M.light,0xe5ffef,8)
  f.lamp(x,y-.162,z,warm,power,4.4)
}

function ceilingFan(f,interior,x,z,r=.57){
  cylinder(f,x,2.886,z,.045,.081,steel,M.metal,10,.097)
  cylinder(f,x,2.469,z,.014,.45,0x5c5549,M.metal,6)
  cylinder(f,x,2.392,z,.107,.091,0xc9bc95,M.metal,12,.079,true)
  cylinder(f,x,2.342,z,.056,.045,0x766252,M.metal,10,.091,true)
  anchor(f,interior,'fan',x,2.39,z,{radius:r})
}

// A tabletop can span several lamps. Sample its surface at short intervals,
// with soft contact shading where objects rest on the top. Contact rectangles
// are offsets from its center followed by their half-width and half-depth.
function worktop(f,x,y,z,width,depth,m,c,contacts){
  const nx=Math.ceil(width/.147),nz=Math.ceil(depth/.117)
  const sx=width/nx,sz=depth/nz,k=scales[m]
  const contact=(u,v)=>{
    let d=.121
    for(let [px,pz,w,h=w] of contacts)d=min(d,hypot(max(0,Math.abs(u-px)-w),max(0,Math.abs(v-pz)-h)))
    return .53+.47*smooth(-.019,.119,d)
  }
  const grid=Array.from({length:nz+1},(_,j)=>Array.from({length:nx+1},(_,i)=>contact(i*sx-width/2,j*sz-depth/2)))
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const l=x+i*sx-width/2,v=z+j*sz-depth/2
    const row=grid[j],next=grid[j+1]
    if(m===M.wood)f.face([l,y,v],[l,y,v+sz],[l+sx,y,v+sz],[l+sx,y,v],m,c,[row[i],next[i],next[i+1],row[i+1]],[v/k,l/k,sz/k,sx/k])
    else f.floor(l+sx/2,y,v+sz/2,sx,sz,m,c,[row[i],row[i+1],next[i+1],next[i]])
  }
}

function table(f,x,z,width,depth,y=.764,c=0x855338,m=M.wood,contacts=[]){
  f.barrier(x,z,width,depth)
  const apron=tint(c,.8),legs=tint(c,.68)
  f.box(x,y-.027,z,width,.054,depth,m,c,1,2)
  worktop(f,x,y,z,width,depth,m,c,contacts)
  f.w.detail(3,()=>wornEdge(f,x,y,z-depth/2-.001,width,c))
  for(let i of [-1,1]){
    f.box(x,y-.098,z+i*(depth/2-.064),width-.084,.106,.038,M.wood,apron)
    f.box(x+i*(width/2-.064),y-.098,z,.038,.106,depth-.084,M.wood,apron)
    for(let j of [-1,1]){
      const u=x+i*(width/2-.066),v=z+j*(depth/2-.066)
      f.box(u,y*.5-.017,v,.067,y-.054,.068,M.wood,legs,1,6)
      f.w.detail(3,()=>f.box(u,.055,v,.07,.091,.072,M.wood,tint(legs,.76),1,6))
    }
  }
}

function plasticStool(f,s){
  const h=s*1.206,a=s*.5,c=0xb53521,rim=0xcb4230
  const edge=[[-.82,-1],[.82,-1],[1,-.82],[1,.82],[.82,1],[-.82,1],[-1,.82],[-1,-.82]]
  for(let i=0;i<8;i++){
    const point=(j,t,y)=>[edge[j%8][0]*a*t,y,edge[j%8][1]*a*t]
    f.face([0,h,0],point(i,.955,h),point(i+1,.955,h),point(i+1,.955,h),M.plain,c)
    f.face(point(i,1,h-.013),point(i+1,1,h-.013),point(i+1,.955,h),point(i,.955,h),M.plain,rim)
    f.face(point(i,1,h-.044),point(i+1,1,h-.044),point(i+1,1,h-.013),point(i,1,h-.013),M.plain,c)
  }
  f.floor(0,h+.001,0,s*.231,.022,M.plain,0x752c1c)
  for(let i=0;i<4;i++){
    const q=f.child(0,0,0,i*PI/2)
    for(let t of [-1,1]){
      const y=h-.038
      q.face([t*a*1.061,0,-a*1.062],[t*a*.747,0,-a*1.062],[t*a*.434,y,-a*.974],[t*a*.973,y,-a*.974],M.plain,c,[.63,.63,.89,.89])
      q.face([t*a*.747,0,-a*1.061],[t*a*.721,0,-a*.93],[t*a*.414,y,-a*.891],[t*a*.434,y,-a*.974],M.plain,0x8c2819)
      q.face([0,h-.077,-a*.981],[t*a*.48,h-.111,-a*.991],[t*a*.51,y,-a*.964],[0,y,-a*.964],M.plain,c)
    }
  }
}

function seat(f,x,z,a=0,plastic=false,s=.315){
  f.barrier(x,z,s,s)
  const p=f.child(x,.013,z,a)
  if(plastic)plasticStool(p,s)
  else stool(p,0,0,0,s,false)
}

function cupboard(f,x,z,width,depth,h=.86,c=0x70442a,m=M.wood,doors=2,contacts=[]){
  const q=f.child(x,0,z-depth/2)
  f.barrier(x,z,width,depth)
  f.box(x,h/2,z,width-.052,h-.071,depth-.039,M.plank,tint(c,.68),1,4)
  const cap=m===M.metal?M.glass:m,color=m===M.metal?0xaab4b1:tint(c,1.23)
  f.box(x,h-.032,z,width,.064,depth,cap,color,1,2)
  worktop(f,x,h,z,width,depth,cap,color,contacts)
  if(m===M.wood)f.w.detail(3,()=>wornEdge(f,x,h,z-depth/2-.001,width,color))
  f.box(x,.063,z,width-.08,.097,depth-.068,M.wood,tint(c,.52),1,4)
  f.w.detail(1,()=>{
    const w=(width-.114)/doors
    for(let i=0;i<doors;i++){
      const u=w*(i+.5-doors/2)
      q.box(u,h/2+.027,.01,w-.012,h-.203,.033,M.wood,c)
      q.panel(u,h/2+.027,-.009,w-.102,h-.316,M.plank,tint(c,.92))
      trim(q,u,h/2+.027,-.012,w-.074,h-.292,.018,tint(c,1.11))
      const handleX=u+(i%2===0?1:-1)*(w/2-.055)
      q.bar([handleX,h-.192,-.006],[handleX,h-.192,-.048],.014,M.metal,0xb09069,7,.022,1)
    }
  })
}

// Shelf heights give the actual top surface, so the objects can sit flush.
function shelves(f,x,z,width,depth,heights,c=0x825333){
  const h=heights.at(-1)+.015,post=tint(c,.71)
  f.barrier(x,z,width,depth)
  f.panel(x,h/2,z+depth/2-.01,width,h,M.plank,tint(c,.55))
  for(let y of heights){
    f.box(x,y-.018,z,width,.036,depth,M.wood,c,1,1)
    f.box(x,y-.05,z-depth/2+.04,width-.025,.037,.036,M.wood,post,1,1)
  }
  for(const t of [-1,1]){
    const u=x+t*(width/2-.021)
    f.box(u,h/2,z,.042,h,depth,M.wood,post,1,6)
    f.box(u,h/2,z-depth/2,.049,h,.038,M.wood,c,1,6)
  }
}

const enamel=0xe5dfc7,blue=0x204977

function mug(f,x,y,z,c=enamel,rim=blue){
  cylinder(f,x,y,z,.042,.092,c,M.plain,12,.045,false)
  cylinder(f,x,y+.091,z,.047,.006,rim,M.plain,12,.047,false)
  cylinder(f,x,y+.081,z,.036,.014,tint(c,.58),M.plain,12,.044,false)
  cylinder(f,x,y+.079,z,.039,.003,0x583319,M.glass,12)
  f.w.detail(2,()=>pipe(f,[[x+.043,y+.081,z],[x+.066,y+.081,z],[x+.076,y+.072,z],[x+.075,y+.032,z],[x+.065,y+.023,z],[x+.041,y+.023,z]],.005,c,M.plain))
}

function thermos(f,x,y,z,c=0xb33f2a){
  const trim=0xc0ae89
  turned(f,x,y,z,[[0,.067,.66],[.021,.079],[.273,.079],[.298,.074],[.335,.043]],c,M.plain)
  cylinder(f,x,y+.332,z,.046,.061,enamel,M.plain,12,.05)
  for(let h of [.023,.276,.329])cylinder(f,x,y+h,z,h<.32?.08:.049,.01,trim,M.metal,12,h<.32?.08:.049,false)
  f.w.detail(2,()=>{
    pipe(f,[[x+.052,y+.304,z],[x+.104,y+.276,z],[x+.113,y+.246,z],[x+.113,y+.136,z],[x+.1,y+.123,z],[x+.068,y+.116,z]],.011,tint(c,.67),M.plain)
    f.wire([x,y+.26,z-.079],[x,y+.26,z+.079],-.184,.005,steel,8)
    f.panel(x,y+.21,z-.08,.057,.036,M.plain,enamel)
    f.panel(x,y+.212,z-.081,.043,.021,M.plain,tint(c,.87))
  })
}

function bottle(f,x,y,z,r=.036,h=.275,c=0x335738,label=0xd6b84d){
  const shape=[[0,1,.48],[.63,.97],[.764,.52],[.97,.463]]
  turned(f,x,y,z,shape.map(([a,b,k])=>[h*a,r*b,k]),c,M.glass,8)
  cylinder(f,x,y+h*.965,z,r*.541,h*.037,0xc8ac79,M.metal,8)
  cylinder(f,x,y+h*.24,z,r*1.016,h*.248,label,M.plain,8,r*1.009,false)
  f.w.detail(3,()=>f.panel(x,y+h*.366,z-r*1.023,r*1.3,h*.077,M.plain,tint(c,.82)))
}

function basin(f,x,y,z,r,c){
  turned(f,x,y,z,[[0,r*.68,.61],[r*.11,.78*r],[r*.49,r*.95],[r*.52,r]],c,M.plain)
  cylinder(f,x,y+r*.494,z,r,.046*r,tint(c,1.2),M.plain,12,r,false)
  cylinder(f,x,y+r*.079,z,r*.677,r*.454,tint(c,.82),M.plain,12,r*.928,false)
  cylinder(f,x,y+r*.063,z,r*.68,r*.025,tint(c,.7),M.plain,12)
}

function pottedFern(f,x,y,z,r=.128){
  ;(f.w.pots??=[]).push({p:f.at(x,y,z),radius:r*.73,base:f.y,angle:f.a,local:[x,y,z],inside:true})
  cylinder(f,x,y,z,r*.73,r*1.02,0x965536,M.render,11,r,false)
  cylinder(f,x,y+r*.897,z,r*1.034,r*.151,0xb0603d,M.render,11,r*1.034,false)
  cylinder(f,x,y+.926*r,z,r*.985,r*.037,0x35271b,M.plain)
  f.w.detail(1,()=>{
    for(let i=0;i<15;i++){
      const angle=TAU*.38197*i,length=r*(1.5+.36*sin(i*7))
      const u=f.child(x,y+.93*r,z,angle)
      const c=[0x497643,0x667c31,0x335034,0x758944][i%4]
      const h=r*(1.08+.52*cos(i*5))
      const a=[0,0,0],b=[-r*.18,h,length*.39],d=[r*.18,h,length*.39],tip=[0,h-r*.5,length]
      u.face(a,b,d,d,M.plain,c)
      u.face(b,tip,tip,d,M.plain,c)
    }
  })
}

export { anchor, pipe, cylinder, turned, aluminium, drape, bambooPrint, trim, fluorescent, ceilingFan, table, seat, cupboard, shelves, enamel, blue, mug, thermos, bottle, basin, pottedFern }
