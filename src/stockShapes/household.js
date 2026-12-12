import { ink, panel } from '../provisionArt.js'
import { M, min, PI, sin, cos, tint } from '../math.js'

const last=new WeakMap()
// A 120 g toothpaste tube has a narrow folding carton. The supplied bay is
// deep enough for another carton behind it. Match front edges to the labels
// rather than positioning the fronts in the middle of the shelf.
export function bathroomStock(f,x,y,z,w,h,d,id,angle){
  const soap=id==='soap'
  const [width,height,depth]=soap?[.13,.063,.039]:id==='tooth'?[.207,.048,.039]:[.199,.046,.043]
  const fit=min(1,w/width,h/height,d/depth)
  const a=width*fit*.5,b=depth*fit*.5,high=height*fit
  const prev=last.get(f)
  const base=prev&&prev.x===x&&prev.z===z&&Math.abs(prev.slot-y)<.002?prev.top:y
  last.set(f,{x,z,slot:y+h,top:base+high})
  const tinting=soap?0xe4b337:id==='herb'?0x417757:0xacc9c7
  const gap=.009
  const count=min(Math.floor((d+gap)/(2*b+gap)+.00001),soap?3:2)
  const inset=min(.008,(d-2*b*count-gap*(count-1))*.5)
  for(let k=0;k<count;k++){
    const at=f.child(x,base,z-d*.5+b+inset+k*(2*b+gap),angle*.43+.012*sin(211*x+19*k+y*183))
    const front=soap?0xf7ce4f:id==='herb'?0xf5e6b6:0xe7efea
    const g=k?.78:.99
    if(soap)foldedSoap(at,a,high,b,id,g)
    else{
      panel(at,id,0,high*.5,-b,2*a,high,[g*.86,g*.9,g,g])
      at.floor(0,0,0,2*a,2*b,M.plain,tinting,.6)
      const [m,c,uv]=ink(at,id)
      at.floor(0,high,0,2*a,2*b,m,c,g*.96,uv)
      const back=at.child(0,0,b,PI)
      panel(back,id,0,high*.5,0,2*a,high,g*.81)
      for(const side of [-1,1]){
        const p=at.child(a*side,0,0,-side*PI*.5)
        p.panel(0,high*.5,0,2*b,high,M.plain,tinting,g*.92)
        p.panel(0,high*.48,-.00014,2*b-.0017,high*.865,M.plain,front,g)
        p.panel(-side*b*.22,high*.22,-.00029,b*1.19,high*.189,M.plain,tinting,g*.74)
        if(side>0&&k===0)panel(p,'bathInfo',0,high*.62,-.00034,b*1.62,.021,g)
      }
    }
  }
}

// The paper folds round the curved corners of the bar. Four flattened tabs
// overlap at the ends and the back is closed by a dark glue line.
function foldedSoap(f,a,h,b,id,g){
  const lip=.0032
  const outline=[[-b+lip,0],[-b,lip],[-b,h-lip],[-b+lip,h],[b-lip,h],[b,h-lip],[b,lip],[b-lip,0]]
  for(let i=0;i<8;i++){
    const [z,y]=outline[i],[t,k]=outline[(i+1)%8]
    const coords=[[-a,y,z],[a,y,z],[a,k,t],[-a,k,t]]
    if(i<3){
      const [m,c,uv]=ink(f,id,0,y/h,1,(k-y)/h)
      f.face(...coords,m,c,i===1?g:g*.83,uv)
    }else f.face(...coords,M.plain,i===3?0x227d3d:i===5?0xf9c332:0xd49012,g)
  }
  f.panel(0,.4*h,b+.00015,2*a,.012*h,M.plain,0xb58128)
  for(const s of [-1,1]){
    const x=a*s
    for(let j=0;j<8;j++){
      const [v,y]=outline[j],[t,k]=outline[(j+1)%8]
      f.face([x,y,v],[x,k,t],[x+.0003*s,.575*h,.09*b],[x+.0003*s,.575*h,.09*b],
        M.plain,j%3===1?0xf0c544:0xdca638,g*(.86+.08*cos(j)))
    }
    const q=f.child(x+.00043*s,0,0,-s*PI*.5)
    q.face([-.81*b,.164*h,0],[.81*b,.164*h,0],[.523*b,.554*h,0],[-.523*b,.554*h,0],M.plain,0xd79a24,g)
  }
}
