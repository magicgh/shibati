import { coatTexture } from "./animalFur.js"
import { fractures } from './wear.js'
import { rng, floor, abs, smooth, mix, M, sin, TAU, min, max, cos, pow, PI, exp, clamp } from "./math.js"

// Procedural, periodic surface scans. RG carries luminance and patina, BA tangent slopes.
function materials(N=256){
  const D=N*N, count=Object.keys(M).length, pixels=new Uint8Array(D*4*count), elevation=new Float32Array(D)
  const rnd=rng(2012)
  const frac=x=>x-floor(x),noise=(x,y)=>{let t=Math.imul(x,36793)^Math.imul(y,72373);t=Math.imul(t^(t>>>13),0x5bd1e995);return ((t^(t>>>16))>>>0)/4294967296}
  const distance=x=>.5-abs(frac(x)-.5)
  const layers=[]
  function field(fx,fy=fx){
    const src=new Float32Array(fx*fy),out=new Float32Array(D)
    for(let p=0;p<src.length;p++)src[p]=rnd(-1,1)
    for(let y=0,i=0;y<N;y++){
      const v=y*fy/N,j=floor(v),j2=(j+1)%fy,ty=smooth(0,1,v-j)
      for(let x=0;x<N;x++,i++){
        const u=x*fx/N,k=floor(u),k2=(k+1)%fx,tx=smooth(0,1,u-k)
        out[i]=mix(mix(src[j*fx+k],src[j*fx+k2],tx),mix(src[j2*fx+k],src[j2*fx+k2],tx),ty)
      }
    }
    layers.push(out);return out
  }
  const low=field(3),mid=field(8),cloud=field(16),dust=field(42),sand=field(95),fine=field(207)
  const run=field(32,3),streak=field(126,9),fiber=field(230,7),horiz=field(3,35),vein=field(6,76)
  const cracks=fractures(N,48104,6),chips=fractures(N,79023,8)
  const q=new Float32Array(D)
  for(let i=0;i<D;i++)q[i]=low[i]*.55+mid[i]*.35+cloud[i]*.24+dust[i]*.16+sand[i]*.11+fine[i]*.08
  const count1=[M.stone,M.render,M.peel,M.brick,M.block,M.wood,M.plank,M.bark,M.concrete,M.tile,M.metal,M.roof,M.cloth,M.shutter,M.glass,M.mesh,M.skyline,M.leaf,M.grate,M.ivy,M.light,M.night,M.plain,M.laundry,M.detail,M.skin,M.hair,M.creeper,M.flower,M.ficus,M.bottle]
  for(let mat of count1){
    const base=mat*D*4
    for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){
      let u=(x+.5)/N,v=(y+.5)/N,A=q[i],B=cloud[i],C=dust[i],F=sand[i],G=fine[i],random=rnd(-1,1)
      let a=.91+.16*A+.068*C+.061*F+.07*G+.052*random
      let b=.5+.3*A+.1*C,h=.11*A+.05*C+.05*F+.026*G+.015*random
      let porous=smooth(.75,1.2,F*.4+G*.7+random*.37)
      if(mat===M.skin){
        a=.999+.034*A+.015*B+.019*C+.023*F+.02*G+.018*random-.122*porous
        b=.51+.29*A+.091*B+.035*random
        h=.01*C+.012*F+.018*G+.023*random-.045*porous
      }else if(mat===M.hair){
        const lock=.23*run[i]+.27*streak[i]+.33*fiber[i]
        a=.874+.068*A+lock+.045*random
        b=.48+.29*run[i]+.22*streak[i]+.09*fiber[i]
        h=lock*.25+.013*F+.019*random
      }else if(mat===M.detail){
        a=.77+(.12*B+.12*C+.19*F+.18*G+.14*random)+.15*A-.35*porous
        b=clamp(.52+.37*A+.25*B+.094*G+.13*random)
        h=.14*C+.173*F+.115*G+.095*random-.28*porous
      }else if(mat===M.plain){
        a=.76+.43*A;b=.5+.3*low[i]+.18*mid[i];h=0
      }else if(mat===M.stone){
        const grain=A*.5+horiz[i]*.27+vein[i]*.17+C*.19+F*.12+G*.13
        const flake=chips[i]*.82+smooth(.51,.74,-A*.4-F*.56-G*.24-random*.24)
        const aggregate=smooth(.5,.78,F*.43+G*.35+C*.26+random*.3)
        a=.94+grain*.29+.099*F+.103*G+.09*random-.41*porous-.41*flake+.26*aggregate
        h=.56*grain+.4*A-.13*porous-.29*flake+.054*random
        b=.5+A*.53+grain*.19
      }else if(mat===M.brick||mat===M.render||mat===M.peel||mat===M.block){
        const big=mat===M.block,plaster=mat===M.render||mat===M.peel
        const nx=big?6:plaster?14:10,ny=big?12:plaster?44:32
        const rough=(big?.075:.052)*(C+F*.64+G*.45)+B*.038
        let ry=v*ny+rough,ri=floor(ry)
        let rx=u*nx+ri*.5+noise(ri,12)*.23+rough*.34
        if(big)rx+=.22*sin(u*TAU*2+noise(ri,5)*3)
        const cell=noise((floor(rx)+nx)%nx,ri)
        const mortar=min(distance(ry),distance(rx)*ny/nx)
        const seam=smooth(.017,.099,mortar),rim=smooth(.13,.035,mortar)
        const brick=.635+cell*.423+.14*A+.127*C+.17*F+.13*G+.07*random-.29*porous
        h=mix(-.57+.1*G,.12*A+cell*.16+.12*C+.072*F+.057*G+.05*random,seam)
        a=mix((big?.36:.64)+.14*G+.09*random,brick,seam)+.093*rim-.082*max(0,-run[i])
        b=big?.55+.4*A:.1+.83*seam*(.55+.5*cell)
        if(plaster){
          const rot=A*.56+.23*run[i]+.1*streak[i]+.09*C+.068*F+.065*G+.04*random
          const paint=smooth(-.56,-.48,rot+(mat===M.render?.19:-.2))
          const stain=max(0,-run[i]-.32*streak[i]-1.12*A-.14)
          const crack=cracks[i]
          const mildew=smooth(.45,.79,-A*.48-.29*B+.139*C+.14*F+.14*G+.137*random)
          const plasterTone=.914+.102*A+.055*C+.06*F+.054*G+.038*random-.21*crack-.079*stain-.15*porous-.19*mildew
          a=mix(a*.76,plasterTone,paint)
          h=mix(h-.49,.16*A+.048*C+.045*F+.041*G+.032*random-.153*crack,paint)
          b=mix(.96,.24+.14*stain+.13*A+.19*mildew,paint)
        }
      }else if(mat===M.concrete){
        const streaks=max(0,.8*run[i]+.37*streak[i]-.2)
        a+=.09*streak[i]-.16*streaks-.33*porous
        b=.55+.26*A+.32*streaks
        h=h+.04*streak[i]-.16*porous
      }else if(mat===M.wood||mat===M.plank||mat===M.bark){
        const n=mat===M.plank?14:mat===M.bark?18:5
        const s=u*n+.014*A+.008*G+(mat===M.bark?.32*low[i]:0)
        const k=noise(floor(s),13)
        const grain=.22*run[i]+.25*streak[i]+.15*fiber[i]+.11*G
        const knot=cos(s*24+grain*5+2*mid[i])
        const bevel=smooth(.002,.044,distance(s))
        a=.67+.32*k+.11*A+grain+.08*knot+.039*random
        if(mat===M.bark){
          const furrow=smooth(.23,.4,grain-A*.1)
          a=.86+.32*A+.13*F+.09*G+.19*grain-.43*furrow
          h=.33*A+.56*grain-.52*furrow+.12*F;b=.5+.39*A
        }else{
          if(mat===M.plank){a*=.28+.72*bevel;h-=.36*(1-bevel)}
          h+=.15*grain+.012*knot;b=.43+.4*A+.14*run[i]
        }
      }else if(mat===M.metal){
        const oxide=smooth(.31,.6,A*.64+B*.16+C*.18+F*.19+G*.21+random*.1)
        a=.91+.114*A+.058*C+.042*G+.06*random-.26*oxide
        h=.04*A+.024*F+.01*random+.16*oxide;b=oxide
      }else if(mat===M.tile){
        const bevel=smooth(.018,.05,min(distance(u*14),distance(v*14)))
        a=(.41+.59*bevel)*(.95+.1*A+.037*C+.022*random)
        h=.22*bevel+.028*A;b=.5+.24*A
      }else if(mat===M.roof){
        const arc=cos(TAU*u*10),edge=frac(v*8+.024*B)
        a=(.84+.24*A+.16*arc+.078*G+.07*C)*(.55+.45*smooth(0,.18,edge))
        h=.36*arc-.42*edge+.04*C;b=.5+.32*A
      }else if(mat===M.bottle){
        const track=run[i]*.47+streak[i]*.33+fiber[i]*.063
        const scuff=smooth(.96,.987,cos(6.28*(v-.067)))*smooth(.09,.53,F+.18*A)
        a=.964+.029*track+.018*C+.012*random+.021*scuff
        b=.52+.17*track+.09*A+.13*F
        h=.038*track+.009*B+.004*F+.012*scuff
      }else if(mat===M.glass||mat===M.night){
        a=.82+.11*A+.13*run[i]+.036*streak[i]+.03*G
        b=.44+.46*low[i]+.15*B;h=.048*low[i]+.014*A+.005*C
      }else if(mat===M.shutter){
        const s=frac(v*14)
        a=(.8+.127*run[i]+.11*A+.063*F+.06*G)*(.49+.52*smooth(0,.16,s)+.215*smooth(.84,.99,s))
        h=.24*sin((s-.15)*TAU)+.03*A+.025*G;b=smooth(.48,.83,A+.28*F+.24*G)
      }else if(mat===M.laundry){
        const fold=cos(u*TAU*5+.45*mid[i]+.95*sin(TAU*v))
        const edge=1-smooth(.003,.018,min(distance(u),distance(v)))
        a=.92+.064*run[i]+.04*A+.026*random+.065*fold-.13*edge
        b=.47+.28*A
        h=.2*run[i]+.18*fold+.085*edge
      }else if(mat===M.cloth){
        a=.92+.12*run[i]+.11*A+.045*random+.06*fiber[i];b=.5+.36*A
        h=.25*run[i]+.066*B+.07*streak[i]
      }else if(mat===M.leaf||mat===M.creeper||mat===M.ficus){
        const full=mat===M.ficus,cordate=mat===M.creeper
        const off=u-.5+(full?0:.019*sin(TAU*v))
        const perp=abs(off)
        const rib=distance((v-perp*.57+.15*perp*perp+(off>0?.025:0)+.004*B)*8.5)
        const main=exp(-perp*135), vein=exp(-rib*34)
        const rim=(cordate?.472:.43)*pow(max(.0001,sin(PI*v**(cordate?.65:.886))),.71)
        const visible=full||perp<rim+.013*F+.003*G||v<.42&&perp<.012
        const damage=smooth(.41,.63,A*.66+C*.33+F*.14)
        a=visible?.91+.122*A+.044*C+.06*F+.32*main+.175*vein-.254*damage:0
        b=clamp(.51+.38*A+.29*damage-.28*vein-.33*main)
        h=-.46*perp+.092*sin(v*PI)+.016*G+.073*vein+.17*main
      }else if(mat===M.flower){
        a=.95+.14*A+.04*random+.035*F
        h=.15*A+.17*sin(u*11+v*8)
      }else if(mat===M.mesh||mat===M.grate){
        const edge=min(distance(u*(mat===M.mesh?28:14)),distance(v*(mat===M.mesh?28:3)))
        a=edge<.12?1:.28
        h=a*.26;b=.5
      }else if(mat===M.skyline){
        const U=u*5,V=v*5,window=frac(U)>.18&&frac(U)<.81&&frac(V)>.22&&frac(V)<.8
        const k=noise(floor(U)+7,floor(V)+19)
        a=(window?.25+.36*k:.95)+.09*A+.032*random
        if(distance(V)<.043||distance(U)<.041)a*=.61
        b=window&&k>.91?1:0
        h=0
      }else if(mat===M.ivy){
        a=0;b=0;h=0
      }else if(mat===M.light){
        a=1;b=0;h=0
      }
      const j=base+i*4
      pixels[j]=clamp(floor(a*191),0,255);pixels[j+1]=clamp(floor(b*255),0,255);elevation[i]=h
    }
    const k=clamp(N/320,.56,2)*85
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const j=base+(y*N+x)*4
      pixels[j+2]=clamp(128+k*(elevation[y*N+(x+N-1)%N]-elevation[y*N+(x+1)%N]),0,255)
      pixels[j+3]=clamp(128+k*(elevation[((y+N-1)%N)*N+x]-elevation[((y+1)%N)*N+x]),0,255)
    }
  }
  // Compound fig leaves, with silhouette and sunlit edges, for intersecting canopy branches.
  const offset=D*4*M.ivy
  function sprig(x,y,t,len,w,a,b){
    let dx=sin(t),dy=cos(t),extent=len+w
    for(let j=max(0,floor(y-extent));j<min(N,y+extent);j++)for(let i=max(0,floor(x-extent));i<min(N,x+extent);i++){
      let v=((i-x)*dx+(j-y)*dy)/len,u=((i-x)*dy-(j-y)*dx)/w
      if(v<=0||v>=1||abs(u)>(b>.1?pow(sin(PI*v),.73):1))continue
      let k=offset+4*(j*N+i)
      pixels[k]=clamp(191*a*(.92+v*.14+u*.14+.09*q[j*N+i]+(abs(u)<.064?.15:0)),0,255)
      pixels[k+1]=255*b;pixels[k+2]=128+u*42;pixels[k+3]=128+v*20
    }
  }
  function twig(x,y,t,len,level){
    const dx=sin(t)*len,dy=cos(t)*len
    sprig(x,y,t,len,max(.7,len*.012),.4,0)
    for(let k=0;k<6;k++){
      const v=.18+k*.15,side=k%2===0?1:-1,d=t+side*rnd(.44,1.2)
      if(level)twig(x+v*dx,y+v*dy,d,len*rnd(.31,.54),level-1)
      else sprig(x+v*dx,y+v*dy,d,rnd(.043,.093)*N,rnd(.011,.027)*N,rnd(.47,1.24),rnd(.34,.98))
    }
  }
  twig(.48*N,.008*N,.054,.86*N,2)
  coatTexture(pixels,N,M.fur)
  pixels.copyWithin(M.broth*4*D,M.glass*4*D,(M.glass+1)*4*D)
  return {N,D,count,pixels}
}

export { materials }
