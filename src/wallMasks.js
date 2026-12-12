import { M, abs, clamp, floor, hypot, max, min, sin, smooth } from './math.js'

// Pigment in R, a continuous coverage field in G and the local relief in BA.
// Keeping coverage continuous lets the smaller mip levels retain ragged edges.
// Only the skirting repeats along its length. All loose chips have a clear rim
// around the whole sample, including the coordinates at the diagonal corners.
export function paintWallWear(pixels,N,heights,fields) {
  const {low,mid,cloud,dust,sand,fine,run,streak,fiber,horiz,noise}=fields
  const size=N*N
  for(let m=M.wallFlake;m<=M.wallSkirt;m++) {
    const offset=m*size*4,seed=m-M.wallFlake+1
    const skirt=m===M.wallSkirt
    for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++) {
      const u=(x+.5)/N,v=(y+.5)/N
      const j=((y+floor(.413*seed*N))%N)*N+(x+floor(.177*seed*N))%N
      const w=low[j]*.067+mid[i]*.029+dust[j]*.008
      const b=mid[j]*.041+cloud[i]*.024+sand[j]*.005
      const a=((y+floor(N*(1+b)))%N)*N+(x+floor(N*(1+w)))%N
      const grain=noise(x+18*seed,y)*2-1
      const fringe=.171*cloud[a]+.123*dust[j]+.089*sand[i]+.069*fine[a]+.052*grain
      const grit=.096*cloud[j]+.116*dust[i]+.103*sand[j]+.064*fine[i]+.058*grain
      const erosion=.16*mid[a]+.118*low[i]+fringe
      const lip=min(u,1-u,v,1-v)
      let cover,shade=.914+grit,height=.79*grit
      if(skirt) {
        // Capillary rise, with high lobes on the pores and sheltered seams.
        // The lower third is solid. Side edges meet the neighbouring segment.
        const line=.732+.103*low[i]+.079*mid[j]+.044*run[a]+.134*fringe
        cover=clamp(.514+(line-v)*2.86+.076*streak[i]+.061*grain)
        cover=max(1-smooth(.183,.312,v),cover*(1-smooth(.864,.962,v)))
        shade+=.075*run[j]+.063*streak[i]-.115*low[a]-.18*(1-v)
        height+=.078*streak[i]-.128*mid[a]
      }else if(m===M.wallLeak) {
        // Several rivulets bleed into the pores under an eave. Each has a
        // different length, unlike a taper drawn between two fixed corners.
        const lane=abs(u-.5+.058*low[j]+.032*mid[i])
        const gravity=.225*run[j]+.142*streak[i]+.126*fiber[j]+.093*mid[a]
        cover=.355+.562*v-1.02*lane+gravity+.39*fringe
        shade+=.177*streak[j]+.111*fiber[i]-.212*max(0,gravity)+.093*(1-v)
        height+=.136*streak[i]+.114*fiber[a]
      }else {
        // Multiple interlocking fractures and tongues of detached lime. The
        // same fields also cut detached islands inside the exposed surface.
        const sx=u-.5+w+mid[a]*.067,sy=v-.5+b+cloud[j]*.074
        const body=hypot(sx*.93,sy*1.067)
        const lobe=hypot(sx+.157,sy-.111)*1.451
        const gap=hypot(sx-.229,sy+.214)
        cover=.919-1.129*min(body,lobe)+erosion-.137*(1-smooth(.039,.167,gap))
        if(m===M.wallBrick) {
          // Only the sand bed is stored here. The fired courses are drawn
          // in metres so stretching a patch cannot stretch the brickwork.
          shade+=.076*horiz[a]-.081
          height+=.127*horiz[i]
        }else if(m===M.wallLime) {
          cover+=.106*cloud[j]+.142*run[i]-.025
          shade+=.121*low[a]+.058*streak[j]-.083*mid[i]
          height+=.113*mid[a]
        }else {
          cover+=.184*horiz[i]-.085
          shade+=.121*mid[a]
        }
      }
      if(!skirt)cover=clamp(cover)*smooth(.012,.112,lip)
      // Lifted pale crust on the outer skin, a darker shadow in the bed.
      const crust=1-smooth(.018,.142,abs(cover-.531))
      const tired=1-smooth(.007,.083,abs(cover-.65))
      if(m!==M.wallLeak){
        const depth=m===M.wallBrick?-1:1
        shade+=depth*(.211*crust-.103*tired)
        height+=depth*(.249*crust+.245*smooth(.44,.53,cover))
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

// Keep the weathering fixed to the building. Reflect or rotate individual
// losses without inverting gravity on runoff or rotating the brick courses.
export function wearCard(f,x,y,z,w,h,material,color,shade=1,lean=0) {
  const hash=sin(53.89*x+13.611*y+134.112*z+11.79*f.x+17.314*f.z)*1479.531
  const n=floor(abs(hash)),flip=(n&1)===1
  const drip=material===M.wallLeak
  const turn=!drip&&material!==M.wallBrick&&(n&2)===2
  const invert=!drip&&(n&4)===4
  const a=flip?.998:.002,b=invert?.998:.002
  const uv=turn?[a,b,a,1-b,1-a,1-b,1-a,b]:[a,b,1-2*a,1-2*b]
  const l=x-w*.5,r=l+w,d=y-h*.5,t=d+h
  f.face([l-lean,d,z],[r-lean,d,z],[r+lean,t,z],[l+lean,t,z],material,color,shade,uv)
}
