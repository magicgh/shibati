import {M,PI,abs,cos,mix,rng,sin,tint} from '../../math.js'

// Small areas where a hollow shell of cement has fallen away. Each outline
// sits in its own plane, with a bevel of pale aggregate round the dark core.
function spall(f,r,x,y,z,w,h,c){
  const points=[],inner=[]
  for(let i=0;i<8;i++){
    const t=i*PI/4+r(-.14,.14),a=w*cos(t)*r(.61,1.23),b=h*sin(t)*r(.68,1.13)
    points.push([x+a,y+b,z+.0023])
    inner.push([x+.83*a,y+.87*b,z-.0017])
  }
  for(let i=0;i<8;i++){
    const k=(i+1)%8
    f.face(points[i],points[k],inner[k],inner[i],M.concrete,i<4?0x595042:0xb6a888,
      [.86,.88,.74,.78])
    if(!(i%2))f.face([x,y,z-.0021],inner[i],inner[k],inner[(i+2)%8],M.stone,tint(c,r(.93,1.07)),.87)
  }
}

// A cracked cold joint with a distinct mineral rim. The points are local
// to the surface, so the same construction follows a jamb or the crown.
function hairline(f,r,at,n,amount){
  let previous
  const phase=r(0,2*PI)
  for(let i=0;i<=n;i++){
    const t=i/n
    const drift=amount*(.43*sin(t*6+phase)+.31*sin(14*t)+r(-.22,.23))
    const depth=.0034+.0021*sin(PI*t)
    const p=[at(t,drift-depth),at(t,drift+depth*.35),at(t,drift+depth*.92)]
    if(i){
      f.face(previous[0],p[0],p[1],previous[1],M.concrete,0x52493b,.78)
      f.face(previous[1],p[1],p[2],previous[2],M.stone,0xa5997c,.93)
    }
    previous=p
  }
}

export function scaling(f,seed,rx,ry,spring){
  const r=rng(seed^0x713b25)
  f.w.detail(3,()=>{
    for(const s of [-1,1]){
      const origin=s*rx
      const count=s<0?5:3
      for(let j=0;j<count;j++){
        const x=origin+s*r(.089,.267)
        const y=j===0?1.391:j===1?.635:r(.12,.32)
        spall(f,r,x,y,-.0755-j*.0004,r(.012,.045),r(.023,.088),j===0?0x897862:0x766546)
      }
      const line=s<0?.622:1.106
      hairline(f,r,(t,d)=>[origin+s*(.031+.296*t),line+d+.112*t,-.0756],8,.04)
      // A small tide mark rising from the paving. The wick stops short
      // of the outside edge where the arris is more exposed to drying.
      let old
      for(let i=0;i<=12;i++){
        const u=i/12
        const x=origin+s*(.038+u*.287)
        const y=.063+r(.016,.069)+.113*sin(4*u)**2
        const z=-.075
        const q=[[x,.006,z],[x,y,z],[x,y+r(.006,.023),z]]
        if(i){
          f.face(old[0],q[0],q[1],old[1],M.stone,0x6a654e,[.54,.55,.84,.83])
          f.face(old[1],q[1],q[2],old[2],M.concrete,0x96876f,.77)
        }
        old=q
      }
    }
    for(const angle of [.374,1.945,2.273]){
      const a=angle===1.945?.046:.081
      hairline(f,r,(t,d)=>{
        const u=angle+t*a+d,dr=.033+.29*t
        return [(rx+dr)*cos(u),spring+(ry+dr)*sin(u),-.0758]
      },9,.014)
    }
    spall(f,r,-.573,3.035,-.076,.084,.038,0x756554)
    spall(f,r,1.292,2.452,-.076,.036,.076,0x746953)
  })
}

// Worn inner flags. The high ends take the hinges. The middle has a shallow
// hollow rather than the same straight edge continuing all the way across.
export function sill(f,rx,seed){
  const r=rng(seed^0x059613),xs=[-rx,-.513,.442,rx]
  f.w.detail(1,()=>{
    for(let j=1;j<xs.length;j++){
      const l=xs[j-1]+.006,h=xs[j]-.004,n=j===2?8:6
      const c=j===2?0x9e947f:0x8d846f
      let old
      for(let k=0;k<=n;k++){
        const u=k/n,x=mix(l,h,u)+(k&&k<n?r(-.027,.027):0)
        const bevel=k===0||k===n?r(.016,.029):r(.006,.016)
        const z=r(-.119,-.109)+.005*cos(x*2.91)
        const top=.057+.009*abs(x/rx)+r(-.002,.003)
        const q=[[x,.025,z],[x,top-.008,z],[x,top,z+bevel],[x,top-.002,.347]]
        if(old){
          for(let i=0;i<3;i++){
            const pts=[old[i],q[i],q[i+1],old[i+1]]
            const uv=pts.flatMap(([a,b,d])=>[a*.76+j*.4,(b+d)*.65])
            f.face(...pts,M.stone,i===1?tint(c,1.06):c,i===0?[.57,.62,.86,.9]:i===1?.97:[.99,.98,.74,.72],uv)
          }
        }
        if(k===0||k===n)f.face(q[0],q[1],q[3],[x,.02,.347],M.stone,c,.64)
        old=q
      }
    }
  })
  f.w.detail(3,()=>{
    // Dry leaf skeletons, a few stone splinters and grit caught against
    // the door jamb. Nothing on the walking line in front of the sill.
    for(let i=0;i<29;i++){
      const x=r()<.79?r(-rx+.061,-.83):r(.94,rx-.064)
      const z=r(-.028,.302),y=.0576+.009*abs(x/rx)
      const length=r(.009,.043)
      const col=tint(i%4===0?0xa78139:0x75694e,r(.75,1.14))
      f.face([x-length,y-.003,z],[x+.006,y+.009,z+.014],[x+length,y+.001,z+.003],[x-.002,y+.003,z-.008],M.stone,col,.91)
    }
    for(const [x,z,t] of [[-1.061,.15,.87],[-1.175,.116,-.216],[1.125,.248,-.54]]){
      const g=f.child(x,.066,z,t)
      for(const s of [-1,1]){
        g.face([0,.002,-.084],[s*.043,.011,-.084],[s*.043,.002,.071],[0,.013,.071],
          M.leaf,s===1?0x977539:0xa88a4a,[.84,.71,.97,.95],[.5,0,s*.5,1])
      }
      g.bar([0,-.003,-.106],[0,.007,-.051],.0015,M.wood,0x755537,3)
    }
  })
}
