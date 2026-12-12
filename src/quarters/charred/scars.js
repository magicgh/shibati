import { M, rng, sin, mix, tint } from '../../math.js'

// Footfall has lowered the middle of the sandstone step and rounded over its
// outer arris. The edge of the slab below the bevel is the collision line.
export function threshold(f){
  const half=.701,z=-.29
  const r=rng(92611)
  let prev
  const n=16
  for(let i=0;i<=n;i++){
    const t=i/n,x=mix(-half,half,t)
    const worn=sin(t*Math.PI)**2
    const h=.15-.026*worn+r(-.004,.003)
    const nick=i===12||i===3?.038:0
    const p=[[x,-.05,z],[x,h-.02-nick,z],[x,h-.005,z+.019+.021*worn+nick],
      [x,h,z+.058+.026*worn+nick],[x,.153,.013],[x,.153,.165]]
    if(prev){
      for(let k=0;k<5;k++){
        const a=.78+worn*.16
        f.face(prev[k],p[k],p[k+1],prev[k+1],M.stone,k===1?0xa6987a:0x968a74,
          k?[a,a,a+.04,a+.04]:[.38,.49,.85,.91],
          [prev[k][0],prev[k][2],x-prev[k][0],k===0?.164:p[k+1][2]-p[k][2]])
      }
    }
    if(i===0||i===n){
      for(let j=1;j<5;j++)f.face(p[j],p[j+1],[x,-.05,p[j+1][2]],[x,-.05,p[j][2]],
        M.stone,0x6d6857,.8)
    }
    prev=p
  }
  f.barrier(0,-.145,half*2,.29)
}

// Layers of old paste and paper have come off the timber in little strips.
// No surviving word or address is assumed here.
function paper(f,x,y,w,h,r){
  const z=-.0826
  const red=tint(0xa44837,r(.83,1.04)),n=Math.ceil(h/.021)+2
  let l=x-w*.16,j=x+w*.21,v=y-h*.5
  for(let i=1;i<=n;i++){
    const t=i/n,next=y+(t-.5)*h
    const scale=.17+.32*sin(t*Math.PI)
    const a=x-w*scale*r(.51,1.13),b=x+w*scale*r(.39,.98)
    const white=tint(0xbc9476,r(.8,1.01))
    f.face([l,v,z],[j,v,z],[b,next,z],[a,next,z],M.cloth,
      r()<.085?0xa5694e:red,[.87,.81,.81,.87],[l,v,j-l,next-v])
    f.face([l-.003,v,z+.001],[l,v,z],[a,next,z],[a-r(.002,.012),next,z+.002],
      M.cloth,white,.81)
    if(r()<.38){
      const u=r(.003,.011)
      f.face([j-u,v,z-.001],[j+.003,v,z-.002],[b+.002,next,z-.006],[b-u,next,z-.002],
        M.cloth,white,[.61,.7,.83,.74])
    }
    l=a;j=b;v=next
  }
}

function rub(f,x,y,z,r){
  for(let i=0;i<22;i++){
    const u=x+r(-.013,.013),v=y+r(-.077,.069),h=r(.008,.074)
    const q=z-.00009*i
    f.face([u,v,q],[u+.002,v-.002,q],[u+.007,v+h,q],[u+.003,v+h*.82,q],
      M.wood,r()<.32?0x5a4128:0xb28857,r(.56,.93))
  }
}

export function scars(f,axes,seed){
  const [a,b,c,d]=axes,r=rng(seed^0x75ab)
  f.w.detail(2,()=>{
    paper(f,c+.006,1.734,.107,.375,r)
    paper(f,c+.006,1.411,.086,.157,r)
    paper(f,c-.017,.884,.049,.221,r)
    paper(f,b+.018,1.801,.073,.134,r)
    paper(f,b-.008,.624,.096,.078,r)
    // Salt deposits and traces of the previous wash at individual courses.
    const begin=c+.106,end=d-.115
    let l=begin,height=.761
    for(let i=1;i<=57;i++){
      const x=mix(begin,end,i/57)
      const h=.751+.031*sin(x*10)+.017*sin(x*17.6)+r(-.022,.022)
      const k=-.0235
      const uv=[l/3.5,height/3.5,x/3.5,h/3.5,x/3.5,.818/3.5,l/3.5,.818/3.5]
      f.face([l,height,k],[x,h,k],[x,.818,k],[l,.818,k],M.peel,0xa99a82,
        [.61,.62,.75,.76],uv)
      f.face([l,.818,k],[x,.818,k],[x,.877,.019],[l,.877,.019],M.peel,0xa99a82,
        [.75,.76,.82,.81],[l/3.5,.818/3.5,(x-l)/3.5,.059/3.5])
      f.face([l,height,k],[x,h,k],[x,h,.007],[l,height,.007],M.render,0x8a755f,.51)
      if(r()<.38){
        const w=r(.003,.012)
        f.face([l,height,k-.002],[l+w,height+.008,k-.002],
          [l+w*.47,height-r(.034,.085),k-.002],[l-.002,height-.016,k-.002],
          M.render,0x9a8668,[.79,.72,.43,.57])
      }
      l=x;height=h
    }
  })
  f.w.detail(3,()=>{
    rub(f,.02,1.183,-.032,r)
    rub(f,.022,.922,-.032,r)
    for(const x of [a,b,c,d]){
      for(let i=0;i<13;i++){
        const u=x+r(-.074,.072),y=r(.016,.173),w=r(.004,.021),h=r(.003,.019),z=-.1214-r(0,.002)
        f.face([u-w,y,z],[u,y-h,z],[u+w*.7,y,z],[u-.002,y+h,z],
          M.render,r()<.41?0x4d493c:0x9a875f,[.59,.65,.83,.91])
      }
    }
  })
}
