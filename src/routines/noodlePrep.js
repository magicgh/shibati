import { M, TAU, PI, sin, cos, rng, tint, clamp, smooth } from '../math.js'
import { cardUV } from '../inkAtlas.js'

// A paper cuff, wrapped around the bundle rather than a rectangular block
// through its centre. The bottom and top flats carry the next tied bundle.
export function freshBundle(f,x,y,z,i,key,signs){
  const g=f.child(x,y,z,.097*sin(i*3.91+.27))
  const rnd=rng(95831+i*9113)
  const n=13
  for(let k=0;k<n;k++){
    const a=TAU*k/n
    const dz=.0203*cos(a),dy=.0187*sin(a)
    const l=rnd(.121,.142),r=rnd(.124,.141),radius=rnd(.00284,.00363)
    const side=rnd(-.02,.019),tip=rnd(-.013,.014)
    const point=(j)=>{
      const t=j/6,x=t<.5?l*(t*2-1):r*(t*2-1)
      const envelope=sin(t*PI)**1.8
      return [x,.024+.0016*envelope+dy+.0016*sin(6*t+k)*envelope,
        dz+(.5-t)*side+tip*(1-envelope)]
    }
    for(let j=0;j<6;j++){
      const a=point(j),b=point(j+1)
      const warm=k%4===1?0xe5bc78:k%3?0xebce86:0xf2dcad
      if(j===0)g.bar(b,a,radius,M.plain,warm,3,radius,1)
      else g.bar(a,b,radius,M.plain,warm,3,radius,j===5?1:false)
    }
  }
  const edge=[[-.022,0],[.022,0],[.027,.0055],[.027,.0445],[.021,.05],
    [-.021,.05],[-.027,.0445],[-.027,.0055]]
  const corners=(j,side)=>{
    const [z,y]=edge[j%edge.length]
    return [.022*side+.00127*sin(j%edge.length),y,z]
  }
  for(let j=0;j<edge.length;j++)g.face(corners(j,-1),corners(j,1),corners(j+1,1),corners(j+1,-1),
    M.cloth,i%2?0xb3996e:0xa07c4b,[.81,.91,1,.95])
  const uv=cardUV(signs,key)
  if(uv)g.panel(0,.025,-.02745,.034,.038,M.sign,0xffffff,1,uv)
}

// Root ends settle on a 164 mm enamel basin's inner floor. The stems lean
// in a shared direction; only the soft upper blades spill past their veins.
export function rinsedGreens(f,count,day,season){
  const rand=rng(day*377+497)
  const winter=season===0
  const hue=winter?[0x437432,0x558037,0x44782c,0x608934]:[0x457628,0x436a34,0x64923e,0x487d2a]
  const stalk=winter?0xc0cd8e:0x8eb251
  for(let j=0;j<count;j++){
    const x=rand(-.059,.055),z=rand(-.072,-.038)
    const stem=rand(.0034,.0077),angle=rand(-.684,.779)-x*1.9
    const q=f.child(x,.01465,z,angle)
    const length=rand(.112,.163),height=rand(.077,.139),w=rand(.016,.033)
    const bend=rand(-.042,.041),twist=rand(-.55,.66),fold=rand(.01,.028)
    const point=(side,t)=>{
      const body=clamp((t-.184)/.816)
      const half=w*sin(PI*(.015+.971*body))**.72
      const edge=side*half*(.945+.139*sin(t*23+j*.89))
      const u=edge+bend*(.89*t*t+.114*sin(t*7))
      const y=height*(.71*t+.384*sin(PI*t*.84))+.5*stem*(1-t)
        +twist*edge+side*side*(fold*.51*sin(t*9+j)*body+.0051*body)
      const v=t*length+.008*side*sin(PI*t)*body
      const radius=Math.hypot(x+u*cos(angle)+v*sin(angle),z-u*sin(angle)+v*cos(angle))
      const rim=.080*smooth(.099,.142,radius)
      return [u,Math.max(.002,y,rim),v]
    }
    const stemPoint=point(0,.29)
    q.bar([0,0,0],[0,.0078,0],stem*.84,M.plain,stalk,5,stem*.94)
    q.bar([0,.0075,0],stemPoint,stem*.91,M.plain,stalk,5,stem*.61)
    let a=.29
    for(let k=0;k<6;k++){
      const b=.29+.71*(k+1)/6
      for(const side of [-1,1]){
        q.face(point(0,a),point(side,a),point(side,b),point(0,b),M.plain,
          tint(hue[j%4],side===1?.93:1),[1.18,.723,.869,1.08])
        if(k===1||k===3){
          const mid=point(0,a),out=point(side*.76,b)
          q.face([mid[0]-.0006,mid[1]+.00025,mid[2]],[mid[0]+.0007,mid[1]+.00025,mid[2]],
            out,out,M.plain,j%2?0x95ae58:0x81a043)
        }
      }
      q.bar(point(0,a),point(0,b),stem*.73*(1-a),M.plain,stalk,3,stem*.67*(1-b)+.00008)
      a=b
    }
  }
}

export function choppedShallots(p,n,day){
  const rand=rng(38547+day*4617)
  // Stagger the white bulbs. A few bent and split tips lie across the pile.
  for(let j=0;j<n;j++){
    const q=p.child(rand(-.017,.011),.0001,-.057+j*.0133,rand(-.113,.15))
    const length=rand(.093,.158)
    const d=rand(.0039,.0061)
    const k=rand(-.008,.009),b=rand(-.008,.009)
    q.bar([-.042,d,0],[.024,d+.00067,k],d,M.plain,0xe1d6a7,5,d*.73,true)
    q.bar([.024,d+.00067,k],[.057,d,k+b],d*.73,M.plain,j%2?0xb1c36a:0xa8b457,5,d*.894)
    for(const side of [-1,1]){
      const y=d*(1.11+.28*side)
      q.bar([.057,d,k+b],[length,y,k+b+side*rand(.006,.019)],d*.613,M.plain,
        j%2?0x648735:0x779d38,4,d*.447,1)
    }
  }
}
