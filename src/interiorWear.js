import { M, TAU, cos, sin, rng, tint, min, max, scales, abs, clamp, exp, floor } from './math.js'
import { wearCard } from './wallMasks.js'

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

// The timber rail and the ceiling collect moisture at the ends of the
// boards and at a few loose joints. The same field drives the broad stain,
// the much narrower dirt line, and islands of delaminating limewash.
function plasterEdge(f,width,y,c,ceilingSeed){
  const ceiling=ceilingSeed!==undefined,dir=ceiling?-1:1
  const r=rng(ceilingSeed??Math.round(4159*f.x+7217*f.z+1351*f.a+74))
  const half=width/2,phase=r(0,TAU),step=ceiling?.113:.086
  const n=Math.ceil(width/step)
  const seams=[]
  for(const side of [-1,1]){
    const x=side*(half-min(width*.182,r(.071,.34)))
    seams.push([x,r(.086,.303),r(.41,1.103)])
  }
  for(let j=0;j<width/1.93;j++){
    seams.push([width*((j+.5+r(-.246,.245))/Math.ceil(width/1.93)-.5),r(.141,.334),r(.265,.873)])
  }
  const stain=x=>{
    let moisture=.079+.049*cos(x*4.275+phase)
    for(const [u,reach,weight] of seams){
      const t=(x-u)/reach
      moisture+=weight*exp(-t*t)
    }
    return clamp(moisture*(1+.096*cos(x*17.16+phase)+.063*sin(28*x)),.054,1.23)
  }

  // Both layers sample the wall's perforated salt line. The upper extent
  // lies in its empty gutter, so no edge of the mesh forms the outline.
  // Columns share their endpoints. Sample the two layers at different scales.
  const band=(under,z,col)=>{
    const count=under?n:Math.ceil(.773*n)
    const pitch=under?r(.841,1.65):r(.473,.926),offset=r(-2,2)
    const start=y+dir*(ceiling?.001:.012)
    function column(i){
      const x=width*((i+(i===0||i===count?0:r(-.178,.178)))/count-.5)
      const wet=stain(x)
      const field=.934+.074*cos(13*x+phase)+.096*sin(6.311*x+phase)
      const rise=ceiling?.049+wet*.382:.022+wet*.207
      const distance=rise*field*(under?1:.466)
      const top=start+dir*distance
      const u=x/pitch+offset
      const near=(under?.942:.862)-wet*(under?.085:.146)
      const far=under?1.023:1.005
      return ceiling?
        {a:[x,top,z],b:[x,start,z],u,low:far,high:near}:
        {a:[x,start,z],b:[x,top,z],u,low:near,high:far}
    }
    let left=column(0)
    for(let i=1;i<=count;i++){
      const right=column(i)
      f.face(left.a,right.a,right.b,left.b,M.wallSkirt,col,
        [left.low,right.low,right.high,left.high],[left.u,ceiling?.977:.042,right.u-left.u,dir*.935])
      left=right
    }
  }
  band(true,-.00114,tint(c,.983))
  band(false,-.00183,tint(c,.912))

  // Keep every cutout on the plaster and behind pictures and clippings.
  // The upper skin has a chalky fringe, with a brown-grey bed beneath it.
  const layers=[]
  const chip=(x,d,w,h,z,mat,col,shade,lean=0)=>{
    const edge=half-abs(x)-abs(lean)-.004
    const clearance=min(d-(ceiling?.002:.012),ceiling?.83-d:2.862-y-d)
    w=min(w,1.99*edge)
    h=min(h,1.99*clearance)
    if(w<=.006||h<=.005)return
    // Patches from adjacent joints can overlap. Separate only the coats
    // which touch, leaving the rest flush against the original plaster.
    const dx=w*.5+abs(lean),dy=h*.5,blocked=[]
    for(const p of layers){
      if(abs(x-p.x)<dx+p.dx&&abs(d-p.d)<dy+p.dy)blocked[p.layer]=true
    }
    const pitch=.000117
    let layer=Math.round((-.00213-z)/pitch)
    while(blocked[layer]&&layer<39)layer++
    while(blocked[layer])layer--
    if(layer<0)return
    layers.push({x,d,dx,dy,layer})
    z=-.00213-layer*pitch
    wearCard(f,x,y+dir*d,z,w,h,mat,col,shade,lean)
  }
  for(const [x,reach,weight] of seams){
    const wet=stain(x)
    if(ceiling||weight>.624){
      const length=(ceiling?.417:.255)*wet
      const d=length*.522+(ceiling?.002:.024)
      chip(x,d,reach*1.373,length,-.00223,M.wallLeak,tint(c,.826),[.954,.887,1,.921],r(-.016,.014))
    }
    const count=1+floor(wet*3.3)
    for(let i=0;i<count;i++){
      const a=x+r(-.77,.792)*reach
      const depth=.024+wet*r(.013,ceiling?.298:.164)
      const w=r(.043,.219)*(.448+wet),h=w*r(.28,.87)
      const z=-.00254-.00023*i
      const lean=r(-.132,.142)*w
      chip(a,depth,w,h,z,M.wallLime,tint(c,r(.955,1.106)),[.87,.94,1.016,.942],lean)
      chip(a+w*.078,depth-h*.093,w*.84,h*.78,z-.00032,M.wallFlake,
        tint(0x958672,r(.856,1.087)),[.876,.944,1.037,.898],lean*.59)
      for(let k=0;k<4;k++){
        const dx=w*r(-.514,.51),dy=h*r(-.458,.418)
        chip(a+dx,depth+dy,w*r(.081,.288),h*r(.112,.434),
          z-.00066-.00016*k,M.wallFlake,tint(k%2?0xb9aa90:c,r(.839,1.081)),
          [.947,.852,.998,1.043],lean*.124)
      }
    }
  }
  if(ceiling||width<.74)return

  // Moisture which reached the back of a failed skim leaves a wider,
  // chalky halo. Its deepest losses follow part of the salt line. Small
  // disconnected lips of paint survive over the rough sand-and-lime bed.
  const outer=seams.reduce((a,b)=>stain(a[0])>stain(b[0])?a:b)[0]
  const wet=stain(outer)
  const span=min(width*.387,r(.33,.677)*wet)
  const h=span*r(.37,.719)
  const mid=clamp(outer,-half+span*.488,half-span*.488)
  const depth=.034+h*r(.347,.864)
  const slope=r(-.296,.244)
  const ledge=u=>depth+h*(slope*u+.109*sin(u*8+phase))
  chip(mid,depth,span,h,-.00416,M.wallLime,tint(c,1.021),[.942,.87,1.064,1.011],span*slope*.196)
  chip(mid,depth,span*.93,h*.846,-.00439,M.wallFlake,0x978b75,[.919,.851,.982,.893])
  for(let k=0;k<4;k++){
    const u=(k-1.5)*.206+r(-.054,.052)
    const x=mid+span*u,d=ledge(u)
    const w=span*r(.172,.352),height=h*r(.277,.633)
    const pointZ=-.00459-.00013*k
    chip(x,d,w,height,pointZ,M.wallLime,tint(0xb4ab98,r(.91,1.17)),[.943,.962,.887,1.043])
    const lean=r(-.124,.119)*w
    chip(x+.047*w,d+.017*height,w*.781,height*.863,pointZ-.00019,M.wallFlake,
      tint(k%2?0x888270:0xa08b72,r(.819,1.059)),[.928,.871,.98,1.071],lean)
    for(let j=0;j<4;j++){
      const a=x+r(-.397,.411)*w,b=d+r(-.735,.848)*height
      chip(a,b,w*r(.072,.287),height*r(.089,.264),-.00537-j*.00012,
        M.wallFlake,tint(j===2?c:0xaca48e,r(.878,1.084)),.96,lean*.053)
    }
  }

  // A pin pulled out of plaster leaves a burr with a short rust run.
  // Keep these discrete scars sparse, above the much wetter join.
  if(r()<.764){
    const side=r()<.5?-1:1
    const d=r(.43,.876),x=side*width*r(.203,.416)
    for(let i=0;i<(width>3&&side===1?2:1);i++){
      const a=x-i*r(.293,.416),b=d+i*r(-.047,.034)
      const streak=r(.036,.142),radius=r(.017,.049)
      chip(a,b,radius,radius*.751,-.00216,M.wallLime,tint(c,1.044),1.123)
      chip(a,b-streak*.398,.021,streak,-.00283,M.wallLeak,0x906448,.943,.0013)
      chip(a,b,.011,.014,-.00357,M.wallFlake,0x64422b,.925)
    }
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
