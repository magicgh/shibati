import { M, PI, TAU, sin, cos, min, max, rng, tint } from '../math.js'
import { sack } from '../east/clutter.js'

const pick=(r,list)=>list[Math.floor(r(0,list.length))]
// Black and grey refuse sacks, grimy off-white ones, and carriers faded
// to dull red, blue, green and khaki, as they come out of the houses.
const bags=[0x1d2022,0x24282a,0x2b2e2c,0x1f2a22,0x3a3c3a,0x55585a,0x6b6d68,0x9c998c,0xa9a597,
  0xb8b2a0,0x8a3a33,0x6a3f37,0x3d5470,0x4f6b8a,0x4f6b4a,0x8a7f5a,0xa8453a,0x46679a]
// Woven polypropylene sacks: grimy off-white or grey-green with stripes.
const weave=[0xb3ae9a,0xa6a28f,0x9aa08f,0x8f8c7c]
const stripe=[0x3f5d86,0x8a3a33,0x4b6b4a,0x3f5d86]

// A woven 编织袋 sack stuffed full: a soft, squashed pillow lying on its
// side, pinched at the sewn end and the tied neck, with two woven stripes.
function woven(g,r,x,z,a){
  const l=r(.48,.72),w=r(.32,.44),h=r(.16,.28),c=tint(pick(r,weave),r(.78,.95))
  const band=tint(pick(r,stripe),r(.8,1)),b=g.child(x,0,z,a)
  const at=[-.5,-.42,-.3,-.24,.24,.3,.42,.5],k=[.42,.88,1,1,1,1,.86,.36],n=8
  const ring=(t,s)=>Array.from({length:n},(_,i)=>{
    const q=i*TAU/n,lump=1+r(-.08,.08)
    return [t*l,max(.004,h*.5+h*.5*s*sin(q)*lump),w*.5*s*cos(q)*lump]
  })
  const rings=at.map((t,j)=>ring(t,k[j]))
  for(let j=0;j+1<rings.length;j++){
    const col=j===2||j===4?band:j===0||j===6?tint(c,.9):c
    for(let i=0;i<n;i++){
      const p=rings[j][i],q=rings[j][(i+1)%n],s2=rings[j+1][(i+1)%n],t=rings[j+1][i]
      b.face(p,q,s2,t,M.cloth,col,[.62,.66,.9,.86])
    }
  }
  for(const [j,e] of [[0,-1],[rings.length-1,1]]){
    const tip=[at[j]*l+e*.02,h*.5,0]
    for(let i=0;i<n;i++){
      const p=rings[j][i],q=rings[j][(i+1)%n]
      if(e<0)b.face(tip,q,p,p,M.cloth,tint(c,.85),.8)
      else b.face(tip,p,q,q,M.cloth,tint(c,.85),.8)
    }
  }
}

// Refuse left against a wall on a stair landing for the morning cart:
// two or three layers of knotted sacks and woven sacks, wet and stained
// cartons, a grimy foam box, a split basin, broken tiles and spilled
// vegetable waste, over a dark seepage stain that runs out toward the
// drain. Local +z points at the wall. Where the wall runs on clear and
// level, a household clear-out makes a far bigger pile.
export default function refuse(f,seed,climate,site){
  const r=rng(seed^0x5ef01)
  const g=f.child(0,site.support?site.support(0,0,.5,.28):0,0,r(-.06,.06))
  // A household clear-out goes on a side lane, never on the shopping stair,
  // and only where the landing runs on clear and level a metre either side.
  const big=!site.main&&!!site.clear&&[-1.05,-.85,.85,1.05].every(x=>[-.36,-.12].every(z=>site.clear(x,z,.12)))
  const sx=big?1.45:1,span=big?1.9:1.15
  // A broad dark stain under the pile, and a wetter tongue running out.
  const stain=[],core=[],tongue=r(-.4,.4)
  for(let i=0;i<14;i++){
    const a=i*TAU/14,k=r(.4,.56),out=sin(a)<0?1+.9*max(0,cos(a-PI*1.5-tongue))**6:1
    stain.push([k*cos(a)*1.5*sx,.003,k*sin(a)*.68*out+.04])
    core.push([k*cos(a)*1.05*sx,.0045,k*sin(a)*.42*out+.08])
  }
  for(let i=0;i<14;i++){
    g.face([0,.003,.04],stain[i],stain[(i+1)%14],stain[(i+1)%14],M.stone,0x4c463b,.9)
    g.face([0,.0045,.08],core[i],core[(i+1)%14],core[(i+1)%14],M.stone,0x38342d,.88)
  }
  const bag=()=>tint(pick(r,bags),r(.85,1.05))
  const lower=[],n=big?Math.floor(r(10,14.99)):Math.floor(r(7,10.99))
  for(let k=0;k<n;k++){
    const x=(k/(n-1)-.5)*span+r(-.06,.06),z=r(-.16,.08),R=r(.15,.26)
    if(r()<.27)woven(g,r,x,z+.04,r(-.6,.6))
    else sack(g,r,x,z,R,bag())
    lower.push([x,z,R])
  }
  // Further layers rest in the hollows between the sacks below.
  let layer=lower
  for(const count of big?[r(5,8.99),r(1,3.99)]:[r(3,5.99)]){
    const next=[]
    for(let k=0;k<Math.floor(count)&&layer.length>1;k++){
      const i=Math.floor(r(0,layer.length-1)),[x0,z0,R0]=layer[i],[x1,z1,R1]=layer[i+1]
      const R=r(.12,.2),x=(x0+x1)/2,z=(z0+z1)/2+.03,y=(layer===lower?0:.2)+min(R0,R1)*.95
      sack(g.child(0,y,0),r,x,z,R,bag())
      next.push([x,z,R])
    }
    layer=next.length>1?next:layer
  }
  // Cartons gone soft in the wet: dark brown, wicked darker from the
  // ground up, some flattened, all leaning on the pile and the wall.
  for(let k=0;k<Math.floor(big?r(3,5.99):r(2,3.99));k++){
    const c=tint(pick(r,[0x7a6243,0x6f5a3e,0x86704f,0x5e4d36,0x9a8259]),r(.75,1)),w=r(.3,.55),h=r(.18,.42),d=r(.04,.3)
    const x=r(-.55,.55)*sx,b=g.child(x,h/2,r(.12,.22),r(-.25,.25))
    b.child(0,0,0,0).box(0,0,0,w,h,d,M.cloth,c,[.6,.62,.9,.86])
    b.panel(0,-h*.3,-d/2-.002,w*.98,h*.38,M.cloth,tint(c,.62),.8)
  }
  if(r()<.6){
    // A polystyrene fish box, grimy, its lid askew.
    const x=r(-.5,.5)*sx,z=r(-.18,0)
    const b=g.child(x,.13,z,r(-.5,.5))
    b.box(0,0,0,.46,.26,.32,M.plain,0xa39e90,[.7,.72,.9,.9])
    b.child(.05,.15,.02,r(-.3,.3)).box(0,0,0,.48,.035,.34,M.plain,0xaba696,[.78,.78,.92,.92])
    b.panel(0,-.05,-.162,.44,.12,M.plain,0x6f6a5c,.8)
  }
  if(r()<.55){
    // A plastic basin split along one side, faded.
    const c=pick(r,[0x8a3a2f,0xa9a493,0x3f5f74,0x4f7050])
    g.child(r(-.45,.45)*sx,.08,r(-.25,-.12),r(0,TAU)).bar([0,0,0],[.09,-.07,0],.14,M.metal,c,9,.22)
  }
  if(r()<.45){
    // Broken roof tiles and half bricks from a repair.
    for(let k=0;k<Math.floor(r(4,9.99));k++){
      const big=r()<.4,x=r(-.7,.7)*sx,z=r(-.32,-.08)
      g.child(x,.025,z,r(0,TAU),).box(0,0,0,big?.11:.16,big?.05:.014,big?.07:.12,big?M.brick:M.tile,big?0x7c4532:0x55524c,.86)
    }
  }
  // Vegetable waste spilled out along the stain: cabbage leaves, greens,
  // peel, rotting brown scraps and wet paper.
  for(let k=0;k<(big?28:18);k++){
    const x=r(-.85,.85)*sx+tongue*.3,z=r(-.55,-.05),a=r(0,TAU),l=r(.07,.2)
    const c=pick(r,[0x5a6a2f,0x7d8f3c,0x9aa86a,0x8e7a3a,0x9c6b33,0x5a4a2e,0x6d6a4a,0x4a5a2a,0xa79f86])
    g.face([x,.006,z],[x+l*cos(a),.011,z+l*sin(a)],[x+l*cos(a+.7),.013,z+l*sin(a+.7)],
      [x+l*.3*cos(a+1.6),.009,z+l*.3*sin(a+1.6)],M.cloth,c,.8)
  }
}
