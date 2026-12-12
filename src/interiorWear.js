import { M, TAU, cos, sin, rng, tint, min, max, scales } from './math.js'

// The tile atlas has fourteen courses. Set each repaired tile on the existing
// grout lines and offset only its color. Most of a run stays unchanged.
const tile=scales[M.tile]/14
function repairedTiles(f,w,h,c,ground=false){
  const random=rng(28871+Math.round(870*f.x+107*f.z+411*f.a))
  const nx=Math.floor(w/(2*tile))-1,ny=Math.floor(h/tile)-1
  const p=(x,y)=>ground?[x,.0105,y]:[x,y,-.014]
  for(let k=0;k<Math.floor(w*h*2.2);k++){
    const i=Math.floor(random(-nx,nx)),j=Math.floor(random(1,ny))
    const count=k%4===2?2:1
    const color=tint(c,k%3?random(.751,.91):random(1.067,1.19))
    const x=i*tile,y=j*tile,a=p(x,y),b=p(x+tile*count,y),d=p(x,y+tile)
    const u=i/14,v=j/14,step=1/14
    f.face(a,b,p(x+tile*count,y+tile),d,M.tile,color,1,[u,v,step*count,step])
    if(k%3!==0)continue
    const q=(u,v)=>ground?[x+tile*u,.012,y+tile*v]:[x+tile*u,y+tile*v,-.016]
    const extent=random(.14,.387)
    f.face(q(.012,.027),q(extent,.025),q(.146,.117),q(.027,extent),M.concrete,0x82796b,.815)
    f.face(q(.109,.107),q(.118,.1),q(.441,.485),q(.435,.5),M.plain,0x4f4b3f,.765)
  }
}

function plasterEdge(f,width,y,c){
  const r=rng(442+Math.round(f.x*17+f.z*113))
  const n=Math.ceil(width/.098),p=(i,h)=>[(i/n-.5)*width,y+h,-.0016]
  let prev=.034
  for(let i=0;i<n;i++){
    const h=.026+r(0,.028)+(i<3||n-i<3?r(.013,.121):r()<.076?r(0,.086):0)
    f.face(p(i,0),p(i+1,0),p(i+1,h),p(i,prev),M.render,c,[.55,.55,.946,.946],[i/n*width/3.45,y/3.45,width/n/3.45,h/3.45])
    prev=h
  }
  for(let k=0;k<5;k++){
    const side=k%2?1:-1,x=side*(width/2-r(.16,.49))
    const h=r(y+.085,2.752)
    f.face([x-.061,h,-.003],[x+.015,h-.018,-.003],[x+.098,h+.016,-.003],[x-.007,h+.032,-.003],M.concrete,0xa49983,.791)
  }
}

function wornEdge(f,x,y,z,width,col){
  const r=rng(492+Math.round(337*f.x+38*f.z+x*134+z*462))
  for(let j=0;j<6;j++){
    const a=x+(j%2?1:-1)*(width/2-r(.039,width*.46))
    const t=r(.011,.047),h=r(.003,.012)
    f.face([a-t,y,z],[a,y-h,z],[a+t,y-.003,z],[a+t*.403,y,z],M.wood,tint(col,1.4))
  }
}

function cupRing(f,x,y,z,r=.041,c=0x694125){
  for(let i=0;i<14;i++){
    if(i===4||i===10)continue
    const p=(k,v)=>[x+v*cos(TAU*k/14),y,z+v*sin(TAU*k/14)]
    f.face(p(i,r),p(i+1,r),p(i+1,r+.004),p(i,r+.003),M.wood,c,i%3?.84:1)
  }
}

// Pin holes, tape and a few uneven lines of tiny print. Only the silhouette
// of the notes has to read from the door.
function receipt(f,x,y,z,w,h,c=0xd7c9a4){
  const a=f.child(x,y,z)
  a.panel(0,0,0,w,h,M.cloth,c)
  a.panel(0,h*.322,-.002,w*.629,h*.055,M.plain,0x873224)
  for(let j=0;j<7;j++){
    const t=.123*(j%3)
    a.panel(-t*w*.5,h*(.171-j*.074),-.002,w*(.762-t),min(.005,h*.019),M.plain,0x796951)
  }
  for(let t of [-1,1])a.panel(.351*w*t,.482*h,-.003,w*.194,h*.133,M.plain,0xbca77b)
  const q=max(.002,w*.056)
  a.face([-w/2,-h*.488,0],[w/2,-h*.488,0],[w/2,-h*.552,-q],[-w/2,-h*.549,-q*.446],M.cloth,c)
}

export { repairedTiles, plasterEdge, wornEdge, cupRing, receipt }
