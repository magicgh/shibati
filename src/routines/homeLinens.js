import { M, PI, sin, cos, abs, tint } from '../math.js'
import { addCard, cardUV } from '../inkAtlas.js'

const mat='home-reed-weave',sheet='home-checked-cotton'
addCard(mat,200,272,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 272" width="200" height="272">
  <defs><pattern id="reed" width="13" height="9" patternUnits="userSpaceOnUse">
    <rect width="13" height="9" fill="#b88855"/>
    <path d="M0 1H13M0 5.5H13" stroke="#d8b97d" stroke-width="2"/>
    <path d="M0 3H13M0 8H13M2 0V4M8.5 4V9" stroke="#825933" stroke-width=".73"/>
    <path d="M2 5V8M8.5 0V3" stroke="#99754a" stroke-width="1.2"/>
  </pattern></defs>
  <rect width="200" height="272" fill="url(#reed)"/>
  <path d="M2 1H198V271H2Z" stroke="#5a704e" fill="none" stroke-width="5"/>
  <path d="M6 5H194V267H6Z" stroke="#744832" stroke-width="1.2" fill="none"/>
  <path d="M4 5H196V267H4Z" stroke="#d0b47c" stroke-dasharray="3 2" fill="none"/>
  <path d="M11 19L185 21M60 43L147 44M18 182L148 183M114 227L177 228" stroke="#613612" stroke-width="1" opacity=".38"/>
</svg>`)
addCard(sheet,96,96,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">
  <rect width="96" height="96" fill="#d3d1af"/>
  <path d="M46 0V96M0 48H96" stroke="#53777a" stroke-opacity=".76" stroke-width="37"/>
  <path d="M43 0V96M0 50H96" stroke="#2f555d" stroke-opacity=".77" stroke-width="7"/>
  <path d="M11 0V96M16 0V96M0 12H96M0 17H96" stroke="#a26651" stroke-width="2"/>
  <path d="M53 0V96M0 40H96M71 0V96M0 77H96" stroke="#e4d8aa" stroke-width="2"/>
</svg>`)

function swatch(f,uv,fallback,corners,shade,u=0,v=0,w=1,h=1){
  if(!uv)return f.face(...corners,M.cloth,fallback,shade)
  const [l,b,a,d]=uv
  f.face(...corners,M.sign,0xffffff,shade,[l+u*a,b+v*d,w*a,h*d])
}

function flowerQuilt(f,c,signs){
  const uv=cardUV(signs,'home-padded-quilt')
  const nx=22,nz=23,night=c.hour<7.5||c.hour>=21
  const point=(i,j)=>{
    const a=i-nx*.5,side=Math.max(0,abs(a)-8),foot=Math.max(0,3-j)
    const x=side?Math.sign(a)*(.672+[0,.054,.076,.086][side]+.006*sin(j*1.73)):a*.084
    const z=foot?-1-[0,.051,.083,.094][foot]+.012*cos(i*1.97):-1+(j-3)*.075
    const crest=j>nz-5?.049*cos((j-nz+2)*.84)+.009*sin(i*1.24):0
    const ripple=.014*sin(14*x+3*z)+.008*cos(23*z+9*x)+.013*sin(7*x-7*z)
    const drop=[0,.023,.112,.231][Math.max(foot,side)]+.008*foot*side
    const y=.602+ripple+crest+.018*cos(3*x)+(night?.026*sin(6*x-3*z):0)
    return [x+.004*side*cos(j*3.37),Math.max(.57,y)-drop,z+.011*cos(i*.49+j*.51)]
  }
  const rows=Array.from({length:nz+1},(_,j)=>Array.from({length:nx+1},(_,i)=>point(i,j)))
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const corners=[rows[j][i],rows[j][i+1],rows[j+1][i+1],rows[j+1][i]]
    const shade=corners.map(([x,y,z])=>Math.min(.99,.58+.62*y+.021*cos(32*x+18*z)))
    if(j>=nz-2)f.face(...corners,M.cloth,j===nz-1?0xc2a386:0xd6bf9d,shade)
    else swatch(f,uv,0x913b2b,corners,shade,i/nx,j/(nz-2),1/nx,1/(nz-2))
    if(j===nz-1){
      const hem=([x,,z])=>[x,.5635,z+.011]
      f.face(corners[3],corners[2],hem(corners[2]),hem(corners[3]),M.cloth,0xc4ad8e,.87)
    }
  }
}

export function bedding(f,c,signs){
  if(c.month<4||c.month>8)return flowerQuilt(f,c,signs)
  // The mattress ends at y=.5635. A summer reed mat stops at the pillows.
  const rush=cardUV(signs,mat),check=cardUV(signs,sheet)
  f.box(0,.5665,-.26,1.351,.006,1.476,M.wood,0x766142,1,2)
  swatch(f,rush,0xbf945b,[[-.6755,.5695,-.998],[.6755,.5695,-.998],[.6755,.5695,.478],[-.6755,.5695,.478]],[.77,.88,.94,.76])
  const night=c.hour<7||c.hour>=21,hot=c.month>=5&&c.month<=7
  const length=night?(hot?1.14:1.345):(hot?.388:.725)
  const nx=16,nz=night?12:8
  const point=(i,j)=>{
    const a=i/nx-.5,t=j/nz,x=a*1.309+.016*sin(j*.77)+.003*cos(i*4.1)
    const z=-.947+t*length+.032*sin(a*7.2+2*t)+.01*cos(i*1.17+j*.87)
    const ripple=.017*(1+sin(i*2.13+.54*j))+.006*(1+cos(j*2.34+4*a))
    const fold=night?.018:.037
    return [x,.5695+ripple+fold*(.35+.65*sin(t*PI)),z]
  }
  const ground=p=>[p[0],.5695,p[2]]
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const a=point(i,j),b=point(i+1,j),d=point(i,j+1),e=point(i+1,j+1)
    const shade=[a,b,e,d].map(p=>.79+.23*(p[1]-.57)/.06)
    if(!j||j===nz-1||!i||i===nx-1)f.face(a,b,e,d,M.cloth,0x58787c,shade)
    else swatch(f,check,0x91a5a2,[a,b,e,d],shade,(i%4)*.25,(j%4)*.25,.25,.25)
    const edge=(u,v)=>f.face(ground(u),ground(v),v,u,M.cloth,0x486766,[.62,.62,.92,.84])
    if(!j)edge(a,b)
    if(j===nz-1)edge(e,d)
    if(!i)edge(d,a)
    if(i===nx-1)edge(b,e)
  }
}

export function dishRag(f,drying){
  // Dry over the wall-side edge, then fold on the table after washing up.
  const rows=drying?[[-.622,-.118],[-.616,-.065],[-.606,-.012],[-.585,.011],[-.565,.017],
    [-.516,.022],[-.448,.008],[-.371,.018],[-.316,.009],[-.28,0]]:[
    [-.531,0],[-.519,.012],[-.49,.022],[-.43,.018],[-.369,.014],[-.315,.021],[-.282,.009],[-.256,0]]
  const u=[0,.049,.068,.116,.144,.177,.33,.51,.65,.78,.82,.863,.899,1]
  const dot=(i,j)=>{
    const [x,h]=rows[j],t=u[i]
    const flutter=.006*cos(3*j+t*11)+.006*sin(19*t+.74*j)
    const edge=j===rows.length-1||!drying&&!j
    const y=edge?0:h+(h<0?.011:.005)*sin(17*t+1.43*j)
    return [x+flutter,y,.182+t*.184+.008*cos(j*1.1+t*3)]
  }
  for(let j=1;j<rows.length;j++)for(let i=1;i<u.length;i++){
    const stripe=i===2||i===4||i===11
    const col=stripe?0x346b62:(j===1||j===rows.length-1?0xbaa78d:0xcebc9f)
    const shade=(i,j)=>.85+.13*sin(i*1.24+.61*j)
    f.face(dot(i-1,j-1),dot(i-1,j),dot(i,j),dot(i,j-1),M.cloth,tint(col,.99),
      [shade(i-1,j-1),shade(i-1,j),shade(i,j),shade(i,j-1)])
  }
}
