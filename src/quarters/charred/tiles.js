import { M, mix, sin, cos, PI, tint, rng } from '../../math.js'
import { beam } from './timber.js'

// Parallel sheets are assembled downslope, one crown over the next panel.
// The short upper course laps over the lower with a small battered lip.
export function tin(f,l,r,z0,z1,y0,y1,n,colour,random){
  let a,b
  const colour2=tint(colour,.93)
  for(let i=0;i<=4*n;i++){
    const x=mix(l,r,i/(4*n)),h=.0105*(1-cos(i*PI*.5))
    const p=[x,y0+h+random(-.003,.003),z0+random(-.005,.004)]
    const q=[x,y1+h,z1]
    if(i){
      const v=i%4
      f.face(a,p,q,b,M.metal,v<2?colour:colour2,
        [v===1?.61:.89,v===0?.62:1,v===0?.69:1,v===1?.64:.92])
    }
    a=p;b=q
  }
}

export const eave=5.01, ridge=6.55, front=-.773, backHeight=5.133
export const roofRise=(z,peak,back)=>z<=peak?
  mix(eave,ridge,(z-front)/(peak-front)):mix(ridge,backHeight,(z-peak)/(back-peak))

export function tiles(f,width,depth,peak,seed){
  const r=rng(seed^0xb757ce)
  const half=width/2-.015, count=Math.round(half*2/.188), dx=2*half/count
  const edge=depth-.052
  const height=z=>roofRise(z,peak,edge)
  const stone=0x756f63
  for(const z of [front,edge]){
    const y=height(z)
    const v=Math.hypot(peak-z,ridge-y)/1.63
    const face=(x,h)=>[x,y+h,z]
    const top=(x,h)=>[x,ridge+h,peak]
    const col=z===front?0x67625b:0x5b5b57
    f.face(face(-half,0),face(half,0),top(half,0),top(-half,0),M.roof,col,1,
      [.05,0,count/10,v])
    f.face(face(-half,-.074),face(half,-.074),top(half,-.074),top(-half,-.074),
      M.plank,0x685745,.62,[0,0,width/2,1.77])
    for(const x of [-half,half])
      f.face(face(x,-.079),face(x,0),top(x,0),top(x,-.079),M.concrete,stone,.86)
    beam(f,-half+.004,half-.004,y-.06,z-(z===front?0:.079),.117,.079,0x564332)
    if(z!==front)continue
    f.w.detail(1,()=>{
      // The thin crescents at the drip line are hollow. Lower roof planes
      // remain continuous behind them, including under the sheet repair.
      for(let i=0;i<count;i++){
        const left=-half+i*dx
        const ts=i>count*.28&&i<count*.46
        const patched=ts&&r()<.89
        const tile=tint(patched?0x828586:0x625e57,r(.81,1.13))
        const reach=r(.016,.072),zz=z-reach
        const bent=r(-.006,.008),rise=r(.035,.054)
        const n=6
        const arc=(t,dh)=>{
          const x=left+dx*t
          const pos=zz+bent*t
          return [x,height(pos)+.006+rise*sin(PI*t)+dh,pos]
        }
        const stick=(t,a)=>{
          const z1=mix(z,peak,a)
          return [left+dx*t,height(z1)+.005+rise*sin(PI*t),z1]
        }
        const lip=patched?r(.233,.518):1
        for(let k=0;k<n;k++){
          const a=k/n,b=(k+1)/n
          const c=.73+.33*sin(a*PI),d=.73+.33*sin(b*PI)
          f.face(arc(a,0),arc(b,0),stick(b,lip),stick(a,lip),
            M.roof,tile,[c,d,d,c],[.05+a*.1,0,.1/n,v*lip])
          if(patched)f.face(stick(a,lip),stick(b,lip),stick(b,1),stick(a,1),
            M.roof,col,[c,d,d,c],[.05+a*.1,v*lip,.1/n,v*(1-lip)])
          f.face(arc(a,-.014),arc(b,-.014),arc(b,0),arc(a,0),
            M.concrete,tint(tile,1.17),[.55,.62,.91,.96])
        }
        if(i%2===1){
          const x=left+dx*.5
          const a=z+.051,b=-.086
          const p=(u,v,h)=>[x+u,height(v)+h,v]
          const w=r(.029,.044)
          f.face(p(-w,a,-.14),p(w,a,-.14),p(w,b,-.14),p(-w,b,-.14),M.wood,0x594434,.57)
          for(const s of [-w,w]) f.face(p(s,a,-.14),p(s,b,-.14),p(s,b,-.072),p(s,a,-.072),
            M.wood,0x66513a,.74)
          f.face(p(-w,a,-.14),p(w,a,-.14),p(w,a,-.072),p(-w,a,-.072),M.wood,0x897055)
        }
      }
    })
  }
  // A field of older small tiles still shows below the patch on its right.
  // Match the number of ridges to the underlying pitch of the tile crests.
  const first=-half+.087
  const last=first+dx*9
  f.w.detail(1,()=>{
    for(const z of [-.684,.715,2.085]){
      const y=height(z)
      beam(f,first+.025,last-.023,y+.037,z-.026,.053,.052,0x74583e)
    }
    for(let j=0;j<2;j++){
      const a=mix(first,last,j*.5)
      const b=mix(first,last,(j+1)*.5)+.012
      const start=-.899+r(-.018,.023)
      const end=.91+r(-.021,.018),lap=end-.18,high=2.52-r(.04,.28)
      const color=j?0x8f8f83:0x7f827a
      tin(f,a,b,start,end,height(start)+.06,height(end)+.06,13,color,r)
      tin(f,a-.005,b-.004,lap,high,height(lap)+.085,height(high)+.058,13,0x94948a,r)
      for(const z of [start+.15,.54,lap+.19,high-.1]){
        const h=z<=.54?.06:mix(.085,.058,(z-lap)/(high-lap))
        f.w.detail(2,()=>{
          for(const i of [1,6,11]){
            const x=mix(a,b,(i+.5)/13),y=height(z)+h
            f.bar([x,y-.107,z],[x,y+.03,z],.009,M.metal,0x51443b,5,.014,1)
          }
        })
      }
    }
  })
  // Ridge bedding, with separate irregular lengths of the clay saddle.
  f.box(0,ridge+.02,peak,2*half-.044,.156,.22,M.concrete,0x635e54)
  const segments=Math.ceil(width/.337)
  f.w.detail(1,()=>{
    for(let i=0;i<segments;i++){
      const a=mix(-half+.01,half-.01,i/segments),b=a+(2*half-.02)/segments
      const c=tint(0x706961,r(.83,1.13)),h=r(.111,.14)
      const p=(x,j)=>[x,ridge+.028+h*sin(j*PI*.25),peak-.125*cos(j*PI*.25)]
      if(i===0||i===segments-1){
        const x=i===0?a:b
        f.face(p(x,0),p(x,1),p(x,2),[x,ridge+.028,peak],M.concrete,c,.92)
        f.face([x,ridge+.028,peak],p(x,2),p(x,3),p(x,4),M.concrete,c,.88)
      }
      for(let j=0;j<4;j++)
        f.face(p(a,j),p(b,j),p(b,j+1),p(a,j+1),M.concrete,c,[.79,.96,.98,.82])
    }
  })
}
