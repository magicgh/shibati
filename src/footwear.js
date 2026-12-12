import { M, PI, TAU, abs, clamp, cos, max, min, mix, sin, smooth, tint } from './math.js'
import { grid, colorMix } from './humanMesh.js'
import { line, oval } from './model.js'

// Lasts share the support plane used by the gait solver. Only the upper
// changes, so the tread contact point stays fixed through heel and toe roll.
function lowShoe(f,p,lod,n,row,layers,side,upper,rubber){
  const flat=p.footwear==='cloth',boot=p.footwear==='rubber'
  const cloth=flat?M.cloth:M.plain
  const c=flat?tint(upper,1.25):tint(upper,.765)
  function point(k,a,d=0){
    const j=Math.floor(k),t=k-j
    const one=row(layers[j],a),two=row(layers[min(j+1,11)],a)
    const q=one.map((x,i)=>mix(x,two[i],t))
    const rise=smooth(3,8,k)
    q[0]+=d*cos(a)
    q[2]+=d*sin(a)
    q[1]+=rise*((flat?-.016:boot?.012:-.008)*(.66+.34*max(0,sin(a)))+d)
    return q
  }
  const rows=lod===0?[3,4,5,6,7,8,9,10,11]:lod===1?[3,5,6,7,9,11]:[0,5,7,10]
  grid(f,n,rows.length-1,cloth,upper,(u,v,i,j)=>{
    const a=u*TAU,q=point(rows[j],a)
    const scuff=.116*max(0,sin(a))**4-.066*max(0,-sin(a))
    return [...q,tint(upper,1+scuff)]
  },true)
  if(lod>=2)return
  function bind(first,last,col,r=.0012){
    grid(f,n,1,cloth,col,(u,v)=>point(mix(first,last,v),u*TAU,r),true)
  }
  bind(2.67,3.53,flat?0xa8a087:tint(rubber,1.18))
  bind(8.23,9.47,c,.0016)
  if(boot){
    bind(4.1,4.59,tint(upper,1.48))
    bind(6.97,7.47,c)
    if(lod===0)for(let j=0;j<3;j++)bind(5.1+.51*j,5.29+.51*j,tint(upper,1.16))
    return
  }
  const vamp=t=>{
    const a=PI*(.099+.802*t)
    return point((flat?6.97:5.42)+1.32*cos(a)**2,a,.00165)
  }
  if(!flat){
    line(f,Array.from({length:17},(_,j)=>vamp(j/16)),.00174,M.plain,tint(upper,1.41),4)
    grid(f,12,3,M.plain,c,(u,v)=>point(6.994+.677*v+.25*sin(PI*u),PI*(.168+.664*u),.00283))
  }else if(p.feminine){
    grid(f,14,3,M.cloth,c,(u,v)=>point(7.4+.457*v+.26*sin(PI*u),PI*(.019+.962*u),.00323))
    if(!lod)oval(f,...point(7.77,side<0?2.78:.364,.005).slice(0,3),.0028,.005,.006,M.metal,0x968162,6)
  }
  if(lod)return
  const lineColor=tint(upper,1.38)
  for(const sign of [-1,1]){
    const a=sign<0?PI:0
    const heel=[point(3.2,a-.76*sign,.0016),point(5.18,a-.67*sign,.00175),
      point(7.16,a-.58*sign,.00179),point(8.75,a-.519*sign,.0019)]
    line(f,heel,.00092,cloth,lineColor,4)
  }
  for(let i=0;i<28;i++){
    const a=TAU*i/28
    f.bar(point(3.66,a,.00103),point(3.66,a+.106,.00106),.00059,cloth,lineColor,3)
  }
}

// A broad summer sandal. Lay the straps over the same asymmetric foot
// section that defines the heel, instep and ball. The outer toe is shortest.
function sandal(f,p,lod,n,row,layers,side,size){
  const leather=p.variant<.32?0x472b21:p.variant<.67?0x6c4228:0x393a34
  const bead=tint(leather,1.368)
  const skin=tint(p.skin,.956)
  const sole=tint(leather,.814)
  if(lod>1)grid(f,n,1,M.plain,sole,(u,v)=>row(layers[v?3:0],u*TAU),true)
  grid(f,n,1,M.plain,leather,(u,v)=>{
    const point=row(layers[3],u*TAU)
    const k=1-v*.999
    return [point[0]*k,point[1]+.0012*v,point[2]*k]
  },true)
  const sections=[[-.096,.022,.034,.057],[-.087,.03,.029,.084],[-.069,.034,.028,.102],
    [-.041,.034,.029,.12],[-.013,.035,.03,.106],[.011,.036,.034,.084],
    [.037,.04,.031,.068],[.059,.042,.03,.062],[.081,.041,.033,.056],
    [.094,.028,.037,.049],[.099,.008,.041,.044]]
  function arch(z,a,d=0){
    let j=1
    while(j<sections.length-1&&z>sections[j][0])j++
    const b=sections[j],h=sections[j-1],k=clamp((z-h[0])/(b[0]-h[0]))
    const w=mix(h[1],b[1],k)*size
    const low=mix(h[2],b[2],k),high=mix(h[3],b[3],k)
    const mid=low+.28*(high-low)
    const c=cos(a),s=sin(a)
    const x=Math.sign(c)*abs(c)**.83*(w+d)-side*.003*smooth(.023,.073,z)
    const y=mid+Math.sign(s)*abs(s)**.763*((s>0?high-mid:mid-low)+d)
    return [x,y,z*size]
  }
  const levels=lod<2?sections:[sections[0],sections[3],sections[6],sections[9]]
  grid(f,n,levels.length-1,M.skin,skin,(u,v,i,j)=>arch(levels[j][0],u*TAU),true)
  if(lod<=1){
    const toes=[[-.033,.099,.011,.016],[-.013,.099,.009,.015],[.003,.098,.008,.013],[.017,.096,.007,.011],[.029,.091,.0065,.009]]
    for(let k=0;k<5;k++){
      const [x,z,w,d]=toes[k]
      const y=.041+.003*(1-k*.25)
      oval(f,x*size*side,y,z*size,w*size,w,d*size,M.skin,skin,lod?5:8)
      if(!lod)oval(f,x*size*side,y+w*.856,(z+d*.282)*size,w*.625,.0012,d*.346,M.skin,
        colorMix(skin,0xe6c1a3,.66),6)
    }
  }
  const segments=lod===0?16:lod===1?9:5
  const band=(j,u,v)=>{
    const angle=PI*(1.166*u-.083)
    const z=(j?.019:.062)+.031*(v-.5)+.023*cos(angle)*(j?1:-.63)*side
    const q=arch(z,angle,.00413)
    if(u===0||u===1)q[1]=.0267
    return [...q,.941+.054*sin(PI*u)]
  }
  for(const j of [0,1]){
    grid(f,segments,lod===0?4:2,M.plain,leather,(u,v)=>band(j,u,v))
    if(!lod)for(const v of [.094,.906]){
      const edge=Array.from({length:segments+1},(_,i)=>band(j,i/segments,v).slice(0,3))
      line(f,edge,.00102,M.cloth,bead,4)
    }
  }
  if(lod<=1){
    const heel=(u,v)=>{
      const a=u*PI
      return [.039*size*cos(a),.047+.017*v+.016*sin(a),size*(-.019-.081*sin(a))]
    }
    grid(f,14,3,M.plain,leather,heel)
    for(const sign of [-1,1]){
      const end=sign<0?1:0
      grid(f,2,2,M.plain,leather,(u,v)=>{
        const a=heel(end,v),b=band(1,end,v)
        return [mix(a[0],b[0],u),mix(a[1],b[1]+.013,u),mix(a[2],b[2],u)]
      })
    }
    if(!lod)f.box(.04*side*size,.055,-.026*size,.004,.013,.022,M.metal,0xa08a5a)
  }
}

export { lowShoe, sandal }
