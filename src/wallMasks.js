import { M, abs, clamp, floor, max, min, sin, smooth, sqrt, tint } from './math.js'

// In units of the individual patch. Positive inside the failed coat.
// Combining local fields before the grain cuts them avoids a clean oval
// boundary where the unbroken skim crosses a larger patch of exposed brick.
function blister(x,y,w,h){
  const a=x/w,b=y/h
  return 1-sqrt(a*a+b*b)
}

function lifted(x,y,id) {
  if(id===0){
    // A long ledge loosened at a bed joint, thickest at the left.
    const t=y+.16*x
    return max(blister(x+.139,t+.052,.23,.253),blister(x-.11,t-.037,.281,.116),
      blister(x-.163,t+.183,.136,.089))-max(0,blister(x+.087,t-.138,.11,.132))*.8
  }
  if(id===1){
    // A hooked fragment still attached along one of its two arms.
    const t=x-.142*y
    return max(blister(t+.056,y,.181,.388),blister(t-.126,y+.107,.24,.13),
      blister(t-.219,y-.153,.097,.125))-max(0,blister(t-.041,y-.105,.143,.123))*.89
  }
  if(id===2){
    // A raised, split scale and one or two loose tongues at the break.
    const t=y-.55*x
    const cut=blister(x-.051,t,.169,.056)
    return max(blister(x,t,.309,.207),blister(x-.21,t+.142,.137,.145),
      blister(x+.294,t-.188,.071,.135))-.94*max(0,cut)
  }
  // Small islands following a diagonal line of pores.
  return max(blister(x+.15,y+.187,.212,.133),blister(x+.115,y-.113,.184,.152),
    blister(x-.207,y+.037,.126,.21),blister(x-.147,y-.264,.099,.059))
}

// Lime and paint fail as brittle shards that part along a craze network,
// so the edge of a loss runs in short straight breaks between junctions.
// Returns the shard's own random level and the distance to its border.
function shards(u,v,n,seed,noise){
  const x=u*n,y=v*n,ix=floor(x),iy=floor(y)
  let near=9,next=9,id=0
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
    const cx=ix+i,cy=iy+j
    const px=cx+.08+.84*noise(cx*3+seed,cy*5+7),py=cy+.08+.84*noise(cx*11+3,cy*2+seed)
    const d=(x-px)**2+(y-py)**2
    if(d<near){next=near;near=d;id=noise(cx+seed*17,cy+29)}else if(d<next)next=d
  }
  return [id,(sqrt(next)-sqrt(near))/n]
}

// Several interrupted paths down a wet return. A wet track has nearly
// constant width below the sill. Absorption determines its length.
function trickle(x,y,at,width,stop){
  return min(1-abs(x-at)/width,(y-stop)*5)
}

// Even away from the local losses, old whitewash has its own thin skin.
// Bend that damage field around pores before the renderer reveals its
// brick bed. Only the coverage moves. The brick joints stay in world units.
function weatherSkim(pixels,N,heights,{mid,cloud,dust,sand,fine,horiz,run}) {
  const D=N*N,base=M.peel*D*4
  for(let i=0;i<D;i++)heights[i]=pixels[base+4*i+1]/255
  for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){
    const p=base+i*4
    const j=(i+floor(.331*N)*N)%D
    const k=(i+floor(.719*N)*N)%D
    // Periodic bilinear lookup avoids introducing another texel boundary
    // in the small detached scales. Most of the warp is 1 to 4 centimetres.
    const s=x+N*(1+.023*cloud[j]+.012*mid[k]+.009*dust[k]+.005*horiz[j])
    const t=y+N*(1+.022*cloud[k]+.011*mid[j]+.009*dust[j]+.004*run[k])
    const l=floor(s)%N,r=(l+1)%N,b=(floor(t)%N)*N,a=(b+N)%D
    const u=s-floor(s),v=t-floor(t)
    const coarse=(heights[b+l]*(1-u)+heights[b+r]*u)*(1-v)+
      (heights[a+l]*(1-u)+heights[a+r]*u)*v
    const old=heights[i],weak=smooth(.289,.608,max(old,coarse))
    if(!weak)continue
    const grit=.123*dust[i]+.094*sand[j]+.071*fine[k]
    const worn=clamp(old+weak*((coarse-old)*.85+grit))
    const chalk=1-smooth(.021,.116,abs(worn-.592))
    pixels[p]=clamp(pixels[p]+21*chalk-33*(worn-old)+.5,0,255)
    pixels[p+1]=floor(worn*255+.5)
  }
  // Reuse the scratch surface to track the lifted rim and correct the
  // original normal field only where chalk has actually broken away.
  for(let i=0;i<D;i++){
    const worn=pixels[base+i*4+1]/255
    const rim=1-smooth(.016,.113,abs(worn-.594))
    heights[i]=.133*rim-.54*(worn-heights[i])
  }
  for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){
    const p=base+i*4
    const dx=heights[x?i-1:i+N-1]-heights[x<N-1?i+1:i-N+1]
    const dy=heights[y?i-N:i+D-N]-heights[y<N-1?i+N:i-D+N]
    pixels[p+2]=clamp(pixels[p+2]+dx*91+.5,0,255)
    pixels[p+3]=clamp(pixels[p+3]+dy*91+.5,0,255)
  }
}

// Pigment in R, continuous coverage in G and local relief in BA. Four
// different paint losses share one layer and two leaks share another.
// The larger masonry and lime failures retain the entire texture each.
export function paintWallWear(pixels,N,heights,fields) {
  const {low,mid,cloud,dust,sand,fine,run,streak,fiber,horiz,noise}=fields
  const size=N*N
  weatherSkim(pixels,N,heights,fields)
  for(let m=M.wallFlake;m<=M.wallSkirt;m++) {
    const offset=m*size*4,seed=m-M.wallFlake+1
    const skirt=m===M.wallSkirt,flake=m===M.wallFlake,leak=m===M.wallLeak
    const nx=flake||leak?2:1,ny=flake?2:1
    const jx=floor(.177*seed*N),jy=floor(.413*seed*N)
    for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++) {
      const tx=(x+.5)*nx/N,ty=(y+.5)*ny/N
      const ix=floor(tx),iy=floor(ty),u=tx-ix,v=ty-iy
      const j=((y+jy)%N)*N+(x+jx)%N
      const w=low[j]*.067+mid[i]*.029+dust[j]*.008
      const b=mid[j]*.041+cloud[i]*.024+sand[j]*.005
      const a=((y+floor(N*(1+b)))%N)*N+(x+floor(N*(1+w)))%N
      const grain=noise(x+18*seed,y)*2-1
      const fringe=.171*cloud[a]+.123*dust[j]+.089*sand[i]+.069*fine[a]+.052*grain
      const grit=.096*cloud[j]+.116*dust[i]+.103*sand[j]+.064*fine[i]+.058*grain
      let cover,shade=.951+grit,height=.79*grit,craze=0
      if(skirt) {
        // Moisture rises faster along an open joint. The salt crust sits
        // above the saturated band. The pattern repeats horizontally.
        const wick=.109*low[i]+.083*mid[j]+.051*run[a]+.162*fringe+.035*streak[i]
        const line=.687+wick
        const salt=1-smooth(.008,.052,abs(line-v-.027+.013*grain))
        cover=clamp(.521+(line-v)*3.07+.049*grain)
        cover=max(1-smooth(.183,.312,v),cover*(1-smooth(.864,.962,v)))
        shade+=.067*run[j]+.048*streak[i]-.079*low[a]-.097*(1-v)+salt*.115
        height+=.078*streak[i]-.128*mid[a]+salt*.103
      }else if(leak) {
        const t=u+.028*low[j]+.015*mid[i]+.013*cloud[a]
        const path=ix===0?
          max(trickle(t,v,.205,.061,.52),trickle(t,v,.427,.138,.176),
            trickle(t,v,.58,.061,.415),trickle(t,v,.767,.079,.275)):
          max(trickle(t,v,.233,.093,.29),trickle(t,v,.385,.059,.126),
            trickle(t,v,.548,.077,.62),trickle(t,v,.7,.114,.217))
        const wet=.154*run[j]+.168*streak[i]+.094*fiber[j]+.061*mid[a]
        const tail=1-smooth(.721,.913+.025*mid[a],v)
        cover=.464+.319*path+wet+.49*fringe+.088*(v-.5)
        cover*=tail+.63*(1-tail)*(1-smooth(.87,.962,v))
        shade+=.119*streak[j]+.076*fiber[i]-.19*max(0,wet)+.061*(1-v)
        height+=.111*streak[i]+.092*fiber[a]
      }else {
        const sx=u-.5+w+.043*mid[a],sy=v-.5+b+.041*cloud[j]
        // Fine speckle only roughens a break, the shards decide its course.
        const pitting=.075*mid[a]+.076*low[i]+.62*fringe
        const [level,border]=shards(u+.031*mid[a]+.012*dust[j],v+.029*cloud[i]+.011*dust[a],
          flake?7.5:11,seed*7919,noise)
        const shard=(level-.5)*.46
        craze=(1-smooth(.002,.011,border))*(.6+.4*level)
        if(flake){
          const fracture=lifted(sx,sy,ix+2*iy)
          cover=.484+.382*fracture+.859*pitting+.067*horiz[i]+shard
          shade+=.093*mid[a]+.071*cloud[j]
        }else if(m===M.wallBrick) {
          // A narrow gap broadens along two courses in the underlying
          // brickwork. The material shader keeps their width in metres.
          const arch=max(blister(sx+.121,sy+.042,.261,.221),
            blister(sx-.114,sy-.132,.238,.125),blister(sx-.147,sy+.096,.216,.146),
            blister(sx+.067,sy-.182,.117,.182))
          const joint=max(0,blister(sx+.197,sy-.047,.164,.057))
          cover=.511+.49*arch-.319*joint+.085*horiz[a]+.91*pitting+shard
          shade+=.068*horiz[a]-.039
          height+=.127*horiz[i]
        }else {
          // Chalk remains in the joint and at the tip of the lower tear.
          const h=sy-.213*sx
          const skim=max(blister(sx+.067,h,.291,.278),blister(sx-.155,h-.059,.186,.207),
            blister(sx-.209,h+.207,.099,.121),blister(sx+.235,h-.138,.169,.103))
          const island=max(0,blister(sx-.072,sy-.142,.107,.192))
          cover=.477+.482*skim-.37*island+.099*run[i]+pitting+.066*cloud[j]+shard
          shade+=.086*low[a]+.069*streak[j]-.072*mid[i]
          height+=.113*mid[a]
        }
      }
      if(!skirt) {
        // The fringe retreats before it reaches any cut edge. A separate
        // clean gutter prevents atlas bleed as the wall recedes.
        const lip=min(u,1-u,v,1-v)
        const fray=smooth(.016,.17,lip+.041*mid[a]+.027*cloud[i]+.016*grain)
        cover=clamp(cover)*fray*smooth(.035,.083,lip)
      }
      if(!leak){
        const crust=1-smooth(.012,.114,abs(cover-.534))
        const shadow=1-smooth(.008,.069,abs(cover-.648))
        if(m===M.wallBrick){
          shade+=.055*shadow-.216*crust
          height-=.15*crust+.337*smooth(.438,.589,cover)
        }else {
          // Dirt settles in the crazing of the coat that is still attached.
          const held=craze*smooth(.52,.6,cover)
          shade+=.198*crust-.102*shadow-.23*held
          height+=.272*crust+.151*smooth(.428,.54,cover)-.092*shadow-.16*held
        }
      }
      const p=offset+i*4
      pixels[p]=clamp(shade*191+.5,0,255)
      pixels[p+1]=clamp(cover*255+.5,0,255)
      heights[i]=height
    }
    for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++) {
      const p=offset+i*4
      const dx=heights[x?i-1:i+N-1]-heights[x<N-1?i+1:i-N+1]
      const dy=heights[y?i-N:i+size-N]-heights[y<N-1?i+N:i-size+N]
      pixels[p+2]=clamp(128.5+dx*105,0,255)
      pixels[p+3]=clamp(128.5+dy*105,0,255)
    }
  }
}

// Reflect or rotate individual losses without inverting gravity on runoff
// or rotating the brick courses. Margins stay inside their mip gutters.
export function wearCard(f,x,y,z,w,h,material,color,shade=1,lean=0,lift=0) {
  const hash=sin(53.89*x+13.611*y+134.112*z+11.79*(f.x??0)+17.314*(f.z??0))*1479.531
  const n=floor(abs(hash)),flip=(n&1)===1
  const drip=material===M.wallLeak,chip=material===M.wallFlake
  // Rising damp is opaque against the plinth and fades towards the
  // crest. Turning it sideways exposes a hard edge in the open wall.
  const vertical=drip||material===M.wallSkirt
  const turn=!vertical&&material!==M.wallBrick&&(n&2)===2
  const invert=!vertical&&(n&4)===4
  const span=drip||chip?.5:1,rise=chip?.5:1
  const u=span===1?0:((n>>3)&1)*.5,v=chip?((n>>4)&1)*.5:0
  const a=u+span*(flip?.992:.008),b=v+rise*(invert?.992:.008)
  const c=u+span*(flip?.008:.992),d=v+rise*(invert?.008:.992)
  const uv=turn?[a,b,a,d,c,d,c,b]:[a,b,c-a,d-b]
  const l=x-w*.5,r=l+w,lo=y-h*.5,hi=lo+h
  if(lift){
    // The lower edge lifts a few millimetres. Its occlusion stays on the
    // substrate and follows the same perforated silhouette at oblique angles.
    const y0=lo-lift*.84,y1=hi-lift*.13
    f.face([l-lean,y0,z],[r-lean,y0,z],[r+lean,y1,z],[l+lean,y1,z],
      material,tint(color,.676),.713,uv)
  }
  const back=lift?z-.00038:z
  f.face([l-lean,lo,back-lift],[r-lean,lo,back-lift],
    [r+lean,hi,back],[l+lean,hi,back],material,color,shade,uv)
}
