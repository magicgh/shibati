import { M, PI, TAU, cos, cross, floor, max, mix, plus, sin, sub, times, tint, unit } from './math.js'
import { colorMix, grid } from './humanMesh.js'
import { line, oval } from './model.js'

// Form the button in the local tangent plane. The rim turns back into a
// shallow dish, leaving enough depth for the thread to go through the eyes.
function button(f,p,lod,front,x,y,r,offset=.008,heavy=false){
  const q=front(x,y,offset)
  const tone=heavy?(p.variant<.58?0x765036:0x423e3c):p.variant<.31?0x928e77:0xcfc5ad
  if(lod)return oval(f,...q,r,r,.0022,M.metal,tone,6)
  const a=unit(sub(front(x+.002,y,offset),front(x-.002,y,offset)))
  const b=unit(sub(front(x,y+.002,offset),front(x,y-.002,offset)))
  const n=unit(cross(a,b))
  const at=(u,v,w)=>plus(q,plus(times(a,u*r),plus(times(b,v*r),times(n,w*r))))
  const rows=[[.108,-.422,.43],[.825,-.317,.54],[1,-.123,.834],
    [.996,.091,1],[.889,.202,1.14],[.729,.19,.92],[.611,.041,.75],[.009,.028,.99]]
  grid(f,heavy?16:12,rows.length-1,M.tile,tone,(u,v,i,j)=>{
    const [rho,z,value]=rows[j],t=u*TAU
    const color=colorMix(tone,0x614732,.114*sin(t*3+y*45)**2)
    return [...at(rho*cos(t),rho*sin(t),z),value+.078*cos(t-1.39),color,null,.153+.045*u,.154+.043*v]
  })
  const thread=colorMix(p.shirt,tone,.41)
  const twist=p.variant*1.6+y*9.24
  const stitch=(u,v,h)=>at(cos(twist)*u-sin(twist)*v,sin(twist)*u+cos(twist)*v,h)
  for(const sign of [-1,1]){
    for(const side of [-1,1]){
      const target=z=>stitch(.235*side,.235*sign,z)
      f.bar(target(.006),target(.063),r*.139,M.plain,0x302621,6,r*.114,true)
    }
    line(f,[stitch(.235*sign,-.235,.056),stitch(0,0,sign<0?.148:.205),
      stitch(-.235*sign,.235,.067)],r*.061,M.cloth,thread,4)
  }
  // Keyhole and dense satin stitches around the slit in the facing.
  const hole=tint(p.shirt,.39)
  const side=heavy?.7:.43
  const p0=front(x-r*.31,y+r*side,offset-.0022)
  const p1=front(x-.0009,y-r*1.73,offset-.0022)
  f.bar(p0,p1,.00068,M.cloth,hole,4)
  for(const sign of [-1,1]){
    const d=.00103*sign
    const path=[p0,front(x+d-.0006,y-.001,offset-.0021),
      front(x+d-.0009,y-r*1.67,offset-.0021),p1]
    line(f,path,.00048,M.cloth,tint(p.shirt,1.143),3)
  }
}

// A pair of offset metal tooth rows interlock in the tape. The cast
// slider carries a bail and an open pull, with room for a fingertip.
function zipper(f,p,lod,front,hem,top){
  const y0=hem+.017
  const brass=p.variant<.54?0xae8d61:0xaaa8a2
  const path=Array.from({length:lod?10:32},(_,i)=>front(0,mix(y0,top,i/(lod?9:31)),.0079))
  line(f,path,lod?.00312:.0021,M.plain,lod?brass:0x544a41,4)
  if(lod)return
  const count=max(12,floor((top-y0)/.00425))
  for(const s of [-1,1]){
    const lip=Array.from({length:26},(_,i)=>front(s*.0054,mix(y0,top,i/25),.0072))
    line(f,lip,.00111,M.cloth,tint(p.shirt,.56),3)
    for(let i=0;i<count;i++){
      const y=mix(y0,top,(i+(s<0?.5:0))/count)
      const end=front(s*.0004,y,.0093)
      const root=front(s*.00436,y,.00783)
      f.bar(root,end,.00142,M.metal,brass,4,.00104,true)
    }
  }
  const [x,y,z]=front(0,top,.011)
  const pull=tint(brass,.838)
  f.box(x,y,z,.012,.014,.0048,M.metal,brass)
  f.box(x,y-.006,z,.008,.006,.004,M.metal,pull)
  line(f,[[x,y+.005,z],[x,y+.005,z+.005],[x,y-.005,z+.006],[x,y-.005,z]],.00158,M.metal,brass,5)
  const t=p.variant*.9-.41
  const at=(u,v,w)=>[x+.001*(cos(t)*u-sin(t)*v),y+.001*(sin(t)*u+cos(t)*v),z+.001*w]
  const frame=[[-3,-1,4.1],[3,-1,4.1],[4.3,-4,6.1],[4,-21,8],[3,-23,8],
    [-3,-23,8],[-4,-21,8],[-4.3,-4,6.1],[-3,-1,4.1]]
  line(f,frame.map(v=>at(...v)),.00147,M.metal,brass,6)
  for(let i=0;i<4;i++)f.bar(at(-3,-6-2*i,7),at(3,-6-2*i,7),.00129,M.metal,i%2?pull:brass,5)
  const stop=front(0,y0,.0088)
  f.box(...stop,.008,.005,.0029,M.metal,brass)
}

function loopButton(f,p,lod,front,y){
  const c=colorMix(p.shirt,0xe3d4b7,.376)
  const points=[[0,.001],[-.009,.004],[-.021,.006],[-.031,.004],[-.034,0],[-.03,-.004],
    [-.018,-.004],[-.008,-.003],[.003,-.002],[.022,-.003],[.03,0],[.021,.004],[0,.002]]
  line(f,points.map(([x,dy])=>front(x,y+dy,.0068)),lod?.00266:.0021,M.cloth,c,lod?3:5)
  oval(f,...front(.004,y,.0095),.0066,.005,.0044,M.cloth,tint(c,.79),lod?5:8)
  if(!lod){
    for(const x of [-.019,.02]){
      line(f,[front(x,y-.005,.007),front(x,y+.0009,.0091),front(x,y+.005,.007)],.00141,M.cloth,c,4)
    }
  }
}

function fastening(f,p,lod,front,hem,kind,scarf){
  const zip=kind==='zip',knot=kind==='knot',polo=kind==='polo'
  const heavy=p.jacket||p.look==='cardigan'||p.look==='pea'
  const top=polo?.451:zip?scarf?.411:.448:.424
  const lo=polo?.273:hem+.005
  const tab=zip?.0138:knot?.0057:heavy?.018:.013
  const count=lod?11:31
  const tone=tint(p.shirt,zip?.689:knot?.863:.954)
  const fold=(u,y)=>front((2*u-1)*tab,y,.0035+.00147*sin(PI*u)+.00133*(u<.26?1-u/.26:0))
  grid(f,lod?2:5,count,M.cloth,tone,(u,v)=>[
    ...fold(u,mix(lo,top,v)),.927+.077*sin(PI*u)-.094*(u>.94?1:0)
  ],false,[0,0,1])
  if(!lod){
    for(const sign of [-1,1]){
      const pos=sign*(tab-.0021)
      const seam=Array.from({length:24},(_,i)=>front(pos,mix(lo,top,i/23),.00523))
      line(f,seam,.00052,M.cloth,tint(p.shirt,.734),3)
      if(!knot)for(let i=0;i<(polo?25:52);i++){
        const y=mix(lo,top,i/(polo?25:52))
        f.bar(front(pos,y,.0057),front(pos,y+.0022,.0057),.00036,M.cloth,tint(p.shirt,1.24),3)
      }
    }
  }
  if(zip)return zipper(f,p,lod,front,lo,top)
  // Space buttons by the actual length of the folded cloth. The neckline
  // compresses the last few rows, particularly on a low open collar.
  const start=polo?.289:lo+.033,end=top-(polo?.041:heavy?.059:.046)
  const length=[0]
  let last=front(0,start,.007)
  for(let j=1;j<=24;j++){
    const now=front(0,mix(start,end,j/24),.007)
    length.push(length.at(-1)+Math.hypot(...sub(now,last)))
    last=now
  }
  const qty=polo?3:knot?5:heavy?5:6
  let k=1
  for(let j=0;j<qty;j++){
    const at=length.at(-1)*j/(qty-1)
    while(k<24&&length[k]<at)k++
    const fwd=(at-length[k-1])/max(.000001,length[k]-length[k-1])
    const y=mix(start,end,(k-1+fwd)/24)
    if(knot)loopButton(f,p,lod,front,y)
    else button(f,p,lod,front,.00074,y,polo?.0061:heavy?.0084:.00585,.0083,heavy)
  }
}

export { button, fastening }
