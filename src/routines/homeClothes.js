// A bent wire hanger sits on a wall peg above the split-cane back basket.
import { M, TAU, sin, cos, abs, tint, clamp } from '../math.js'
import { pipe } from '../interiorProps.js'

export function peg(p){
  p.bar([0,0,.003],[0,0,-.099],.007,M.metal,0x7d6046,7,.006)
  p.bar([0,0,-.097],[0,0,-.107],.014,M.wood,0x74482a,8,.015,true)
  p.bar([0,0,.002],[0,0,-.006],.022,M.metal,0x64462c,8,.022,true)
}

export function garment(wall,c){
  const p=wall.child(0,-.1027,-.086)
  const winter=c.month<=1||c.month>=10,summer=c.month>=5&&c.month<=7
  const length=summer?.559:winter?.714:.643
  const color=summer?0xd3ceaf:winter?0x384557:c.month>7?0x815451:0x6b887d
  const thread=0x716450
  pipe(p,[[-.022,.099,0],[-.019,.108,0],[-.007,.111,0],[.008,.108,0],[.014,.098,0],
    [.012,.084,0],[0,.066,0],[0,0,0]],.003,thread,M.metal,4)
  for(const s of [-1,1])pipe(p,[[0,0,0],[s*.084,-.023,0],[s*.164,-.053,0],[s*.167,-.073,0],[0,-.086,0]],.003,thread,M.metal,4)
  const grid=[-1,-.92,-.74,-.55,-.38,-.21,-.073,-.043,.032,.062,.22,.37,.58,.77,.91,1]
  const rows=summer?[0,.018,.14,.32,.51,.78,.96,.981,1]:[0,.078,.173,.264,.398,.516,.629,.735,.819,.933,.978,1]
  const neckline=u=>summer?.127*Math.sqrt(1-clamp(abs(u)/.72)**2):.036*(1-clamp(abs(u)/.36))
  const point=(u,t)=>{
    const drift=.009*sin(t*4.7)-.007*t
    const width=.168+t*.014-(summer?.043:.009)*sin(Math.min(1,t*2)*Math.PI)
    const y0=-.054*abs(u)-neckline(u)
    const wave=.011*sin(11*u+4*t)+.009*cos(16*u-2*t)
    const y=y0*(1-t)-length*t+wave*t*t
    const z=-.009-.016*sin(Math.PI*t)+wave*(.43+.32*t)
      -(winter?.014*Math.abs(sin(9*TAU*t/2)):.001)-.009*(1-u*u)
    return [u*width+drift,y,z]
  }
  const edge=(a,d)=>[a[0],a[1],a[2]+d]
  for(let i=1;i<grid.length;i++)for(let j=1;j<rows.length;j++){
    const u=grid[i-1],v=grid[i],t=rows[j-1],h=rows[j]
    const a=point(u,t),b=point(v,t),d=point(u,h),e=point(v,h)
    let col=color
    if(summer&&(j===1||j===rows.length-1||j<=3&&(i===1||i===grid.length-1)))col=0x51666f
    if(!summer&&(i===7||i===9||j===rows.length-1))col=tint(color,.67)
    if(winter&&j%2===1)col=tint(col,.86)
    if(!summer&&!winter&&(i%4===2||j===5||j===8))col=tint(col,1.12)
    const shade=(x,k)=>.86+.145*cos(13*x-2*k)+.05*sin(3.91*k+4*x)
    p.face(d,e,b,a,M.cloth,col,[shade(u,h),shade(v,h),shade(v,t),shade(u,t)])
    if(j===1)p.face(a,b,edge(b,.025),edge(a,.025),M.cloth,tint(col,.87))
    if(j===rows.length-1)p.face(d,e,edge(e,.038),edge(d,.038),M.cloth,tint(col,.69))
    if(i===1||i===grid.length-1){
      const [q,r]=i===1?[d,a]:[b,e]
      p.face(q,r,edge(r,.041),edge(q,.041),M.cloth,tint(col,.71))
    }
  }
  if(summer)return
  for(const s of [-1,1]){
    // The sleeves hang back behind the chest, tapering into creased cuffs.
    const sleeve=(k,side)=>{
      const t=k/7
      return [s*(.155+.057*sin(t*2.41)+.003*cos(13*t)+side*(.037-.016*t)),
        -.042-(winter?.594:.392)*t-.018*side-.007*sin(11*t),
        -.012-.026*sin(t*5.2)+.014*side+.004*cos(16*t)]
    }
    for(let k=0;k<7;k++){
      const c=k===6?tint(color,.71):color
      const a=sleeve(k,-1),b=sleeve(k,1),d=sleeve(k+1,-1),e=sleeve(k+1,1)
      p.face(d,e,b,a,M.cloth,c,[.75,.89,.93,.72])
      p.face(b,e,edge(e,.032),edge(b,.032),M.cloth,tint(c,.63))
    }
    const neck=point(s*.38,0),fold=[s*.051,-.133,-.062]
    p.face(neck,[s*.096,-.057,-.045],fold,[0,-.072,-.046],M.cloth,tint(color,1.18))
    p.face(point(s*.37,.173),neck,[0,-.072,-.046],fold,M.cloth,tint(color,.81))
  }
  for(const j of [2,3,4,5,6,7,8,9]){
    const [x,y,z]=point(.004,rows[j])
    const button=i=>[x+.005*cos(i*TAU/8),y+.005*sin(i*TAU/8),z-.003]
    for(let i=0;i<8;i+=2)p.face([x,y,z-.004],button(i),button(i+1),button(i+2),M.plain,winter?0x887152:0xd7cba9)
  }
}
