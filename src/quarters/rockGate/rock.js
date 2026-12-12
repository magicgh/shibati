import {M,abs,blend,clamp,cos,cross,dot,floor,max,min,mix,plus,rng,sin,sub,times,tint,unit} from '../../math.js'

// A low cut across the bedding. The thin and thick beds dip together. Their
// joints break in different places, with the softer beds recessed at the lip.
const layers=[
  [-2.57,.135],[-.05,.044],[.34,.073],[.81,.11],[.924,.056],[1.49,.078],
  [1.83,.166],[2.04,.117],[2.51,.074],[2.66,.204],[3.17,.223],[3.58,.142],
  [3.79,.248],[3.98,.045],[4.54,-.026],[4.75,.138],[5.29,.002],[5.45,.127],[5.83,.37]
]
const rocks=[0x877561,0x776756,0x726654,0x8a7c6a,0x776b5c,0x786d58,0x8d7963]
const mineral=(r)=>rocks[floor(r(0,rocks.length))]
const pick=(r,a)=>a[floor(r(0,a.length))]
const point=(p,z)=>[p[0],p[1],z]

function rockUV(corners,shift=0){
  return corners.flatMap(([x,y,z])=>[x*.474+shift+z*.21,y*.694+x*.041+z*.13])
}

// Sample exactly the two triangles used by the renderer, so a split or a
// plant can have its root on a slanted, non-planar piece of rock.
function sample([a,b,c,d],u,v){
  return a.map((n,i)=>n*(1-max(u,v))+c[i]*min(u,v)+(u>v?b[i]*(u-v):d[i]*(v-u)))
}

// A deeply folded quad has two distinct normals. Divide each triangular
// half at the far edge instead of asking one plane to describe both sides.
function fracture(f,q,mat,hue,ao,shift=0,uv=rockUV,normals){
  const [a,b,c,d]=q
  const u=sub(c,a),n=cross(u,sub(b,a)),m=cross(sub(d,a),u)
  if(dot(n,m)>.41*Math.sqrt(dot(n,n)*dot(m,m))){
    if(normals){
      const face=unit(plus(n,m))
      const smooth=q.map(p=>{
        const near=normals.get(p)
        let sum=times(face,.47)
        for(const k of near){
          const strength=clamp((dot(k,face)-.28)*1.65)
          sum=plus(sum,times(k,strength))
        }
        return f.dir(unit(sum))
      })
      f.w.emit(...q.map(p=>f.at(...p)),mat,hue,ao,uv(q,shift),smooth)
    }else f.face(...q,mat,hue,ao,uv(q,shift))
    return
  }
  for(let k=1;k<=2;k++){
    const face=[a,q[k],blend(q[k],q[k+1],.5),q[k+1]]
    const shade=[ao[0],ao[k],mix(ao[k],ao[k+1],.5),ao[k+1]]
    f.face(...face,mat,hue,shade,uv(face,shift))
  }
}

// A hollow below the harder lamina. The front edge bends back into the
// parent surface at both ends. Nearby shelves carry little shards of grit.
function ledge(f,r,cell,j,tone){
  const start=r(.003,.274),end=r(.721,.996),lo=r(.023,.39),top=r(.54,.973)
  const n=4,profile=[]
  const depth=min(r(.013,.043),abs(cell[3][1]-cell[0][1])*.116)
  for(let i=0;i<=n;i++){
    const u=mix(start,end,i/n)+(i>0&&i<n?r(-.055,.056):0)
    const t=sin(Math.PI*i/n)**.51
    const y0=lo+r(-.045,.071),y1=max(y0+.188,top+r(-.107,.059))
    const pos=(y,d)=>{
      const p=sample(cell,u,y)
      p[2]=max(p[1]<2.47?-.114:-.38,p[2]+.0043-t*d)
      return p
    }
    profile.push([pos(y0,0),pos(y0+(y1-y0)*r(.12,.35),depth*r(.71,1.17)),pos(y1-r(.04,.095),depth*r(.43,.96)),pos(y1,0)])
  }
  const hue=tint(tone,r(.87,1.14))
  for(let i=1;i<=n;i++){
    for(let k=0;k<3;k++){
      const q=[profile[i-1][k],profile[i][k],profile[i][k+1],profile[i-1][k+1]]
      const shade=k===0?[.58,.62,.77,.71]:k===1?[.81,.86,.97,.95]:[.96,1,.91,.8]
      fracture(f,q,k===2?M.concrete:M.stone,k===0?tint(hue,.91):hue,shade,j*.143)
    }
  }
  if(r()>.58)return
  f.w.detail(3,()=>{
    const k=floor(r(1,3))
    const q=[profile[k][1],profile[k+1][1],profile[k+1][2],profile[k][2]]
    const v=r(.28,.67),c=tint(hue,r()<.5?1.29:.66)
    for(let i=0;i<4;i++){
      const x0=r(.06,.8),x1=x0+r(.041,.16)
      const edge=(u,y)=>{const p=sample(q,u,y);p[2]-=.0032;return p}
      const y=v+r(-.085,.072)
      f.face(edge(x0,y),edge(x1,y-.017),edge(x1,y+.019),edge(x0,y+.04),M.stone,c,.91)
    }
  })
}

// Continue the bedding around both returns. The small inset alternates
// between recessed and resistant layers. No part crosses the property line.
function wrap(f,rows,width,depth,seed,base){
  const r=rng(seed^0x154611)
  const h=width/2
  const contours=rows.map((row,j)=>{
    const y=layers[j][0]
    const dent=k=>clamp(.067+layers[j][1]*.65+.062*sin(k*4.12+j*.21)+r(-.057,.053),.002,.36)
    const band=(x,z)=>[x,j===0?y:y-.041*x+.15*sin(.735*x+.28*j)-.057*z+r(-.019,.019),z]
    return [
      row.at(-1),band(h-dent(1),depth*(.442+.017*sin(j*.83))),
      band(h-dent(2),depth-dent(3)),band(width*.143+r(-.09,.091),depth-dent(4)),
      band(-width*.188+r(-.078,.065),depth-dent(5)),band(-h+dent(6),depth-dent(7)),
      band(-h+dent(8),depth*(.542+.032*sin(j*.7))),row[0]
    ]
  })
  for(let j=1;j<rows.length;j++){
    const a=contours[j-1],b=contours[j]
    for(let i=1;i<a.length;i++){
      const q=[a[i-1],a[i],b[i],b[i-1]]
      const side=i<3||i>5
      const uv=points=>points.flatMap(([x,y,z])=>[(side?z:x)*.451+.042*y+.037*cos(z+x),y*.91+.071*x-.061*z+j*.084])
      const oc=q.map(([x,y,z])=>clamp(.96-abs(x)*.018+.106*cos(x+z+y)-.41*layers[j][1],.59,1))
      fracture(f,q,M.stone,tint(base[j],r(.893,1.071)),oc,0,uv)
    }
  }
  // A shared middle ridge gives the crown a second slope. The rear row is
  // interpolated directly on the three back-wall edges including their corners.
  const last=rows[0].length-1
  for(const k of [0,rows.length-1]){
    const first=rows[k],a=contours[k],rear=[],middle=[]
    for(let i=0;i<=last;i++){
      const p=i<=5?blend(a[5],a[4],i/5):i<=11?blend(a[4],a[3],(i-5)/6):blend(a[3],a[2],(i-11)/(last-11))
      rear.push(p)
      const m=blend(first[i],p,.52)
      if(!k)m[0]=first[i][0]
      if(k)m[1]+=r(-.057,.163)
      m[2]=k?m[2]+r(-.12,.13):depth*.646
      middle.push(i===0?a[6]:i===last?a[1]:m)
    }
    for(const [s,t] of [[first,middle],[middle,rear]]){
      for(let i=1;i<=last;i++){
        const q=[s[i-1],s[i],t[i],t[i-1]]
        const uv=q.flatMap(([x,,z])=>[x*.58,z*.65])
        f.face(...q,M.stone,tint(0x786c52,r(.89,1.09)),[.88,.82,.91,.86],uv)
      }
    }
  }
}

export function bluff(f,width,depth,offset,seed){
  const r=rng(seed^0x0752a4c1)
  const l=-width/2,h=width/2
  const x0=offset-2.1,x1=offset+2.1
  const xs=[l,mix(l,x0,.32),mix(l,x0,.66),x0-.127,x0,
    offset-1.43,offset-.78,offset-.1,offset+.72,offset+1.39,x1,x1+.124,
    ...[.16,.37,.45,.63,.81,1].map(t=>mix(x1,h,t))]
  const ridge=xs.map(x=>.19*sin(1.075*x)+.069*cos(3.39*x)+r(-.044,.061)-.033*x)
  const rows=layers.map(([y,z],j)=>xs.map((x,i)=>{
    const boundary=i===0||i===xs.length-1
    const center=i>=4&&i<=10
    const lip=j===11
    const inset=clamp(.054+.52*z+.079*sin(.8*j+.61*i)+r(-.049,.028),.003,.216)
    const shift=boundary?(i===0?inset:-inset):abs(x-offset)<2.29&&j<13?0:r(-.032,.031)+.034*sin(.59*j+i*.71)
    const a=x+shift
    const tilt=-.061*x+.107*sin(x*1.5+j*.238)+.057*cos(x*2.16)
    const b=j===0?y:j===layers.length-1?y+ridge[i]:lip&&center?y:
      y+min(1,abs(y-3.57)*1.31)*tilt+r(-.023,.021)
    const joint=.095*sin(3.29*x+.27*j)+.071*sin(1.34*x-.1*j)+r(-.063,.074)
    const recess=center&&j<=11
    const cliff=z+joint+(j>12?.067*sin(j*1.65-1.95*x):0)
    const front=recess?2.134:i>=11&&j<=7?.432+joint*.45:max(b<2.45?-.061:-.282,cliff)
    return [a,b,front]
  }))
  // The veins run across a single bed. Share illumination along shallow
  // changes of slope while keeping the underside of a fault sharply cut.
  const normals=new Map()
  for(let j=1;j<rows.length;j++)for(let i=1;i<xs.length;i++){
    const q=[rows[j-1][i-1],rows[j-1][i],rows[j][i],rows[j][i-1]]
    const normal=unit(cross(sub(q[3],q[1]),sub(q[2],q[0])))
    for(const p of q){
      if(!normals.has(p))normals.set(p,[])
      normals.get(p).push(normal)
    }
  }
  const sites=[],base=[0x6f6551]
  const bottom=layers[0][0],top=layers[11][0]
  f.panel(offset,(top+bottom)/2,2.134,4.2,top-bottom,M.stone,0x594f42,.42)
  for(let j=1;j<rows.length;j++){
    const color=mineral(r),low=rows[j-1],up=rows[j]
    base.push(color)
    for(let i=1;i<xs.length;i++){
      if(i>4&&i<=10&&j<=11)continue
      const q=[low[i-1],low[i],up[i],up[i-1]]
      const hue=tint(color,r(.985,1.017))
      const wet=j<4?.73:j===13||j===16?.84:.97
      const ao=q.map(([x,y,z])=>max(.36,wet-.49*max(0,z-.07)+.096*cos(4*x)+.044*sin(y)))
      fracture(f,q,M.stone,hue,ao,0,rockUV,normals)
      if(j>1&&i!==4&&i!==11&&(i<11||j>5)){
        sites.push({q,i,j,hue,rank:r()})
      }
    }
  }
  // Break up a limited number of ledges, favouring neither edge of the lot.
  const facets=sites.filter(a=>a.j!==12).sort((a,b)=>a.rank-b.rank).slice(0,53)
  f.w.detail(2,()=>{for(const {q,j,hue} of facets)ledge(f,r,q,j,hue)})
  wrap(f,rows,width,depth,seed,base)
  return {sites,rows}
}

// The first bed darkens from below. The stone grain continues through
// the damp area, with a pale irregular rim left as the water recedes.
function tide(f,cell,color,shift){
  const r=rng(Math.floor(shift*171359))
  const phase=r(0,6.28),value=r(.16,.36)
  let last
  for(let j=0;j<=9;j++){
    const t=j/9
    const v=clamp(value+.164*sin(phase+5.8*t)+r(-.113,.152),.041,.613)
    const edge=(y,d)=>{
      const p=sample(cell,t,y)
      p[2]-=d
      return p
    }
    const row=[edge(.001,.0011),edge(v,.0023),edge(v+r(.008,.051),.0019)]
    if(last){
      const q=[last[0],row[0],row[1],last[1]]
      const h=[last[1],row[1],row[2],last[2]]
      f.face(...q,M.stone,tint(color,.79),[.6,.61,.82,.76],rockUV(q,shift))
      f.face(...h,M.stone,tint(color,1.017),.86,rockUV(h,shift))
    }
    last=row
  }
}

// Stonework knitted into a cast surround. Each course has its own joint
// positions. The exposed face is chipped at unequal distances from its bed.
function ashlar(f,r,l,h,b,t,c,project){
  const wide=h-l,high=t-b,cut=min(wide,high)
  const chip=()=>r(.101,.242)*cut
  const z=r(.028,.073)
  const outline=[[l+chip(),b],[h-chip(),b],[h,b+chip()],[h,t-chip()],
    [h-chip(),t],[l+chip(),t],[l,t-chip()],[l,b+chip()]]
  const pts=outline.map(([x,y])=>[
    x+clamp((l+h)*.5-x,-.02,.02)*r(.44,1.23),
    y+clamp((t+b)*.5-y,-.018,.018)*r(.43,1.14),z+r(-.009,.011)])
  for(const p of [...outline,...pts]){
    p[0]=project(...p)
    const [x,y]=p
    p[1]+=.009*sin(4.93*x+y*2.76)+.006*cos(8.41*x-y*3.11)+.006*sin(2.77*x+.2*y)
  }
  const shift=r()
  const ao=b<.47?.64:b<.88?.78:.94
  for(let i=0;i<8;i++){
    const a=pts[i],k=(i+1)%8,d=pts[k]
    const side=[point(outline[i],.126),point(outline[k],.126),d,a]
    // Near the crown, moving the front arris in by a few millimetres
    // can carry the corner across a steep change of slope in the arch.
    const shade=[.56,.51,.88*ao,.83*ao],diagonal=sub(d,side[0])
    if(dot(cross(sub(side[1],side[0]),diagonal),cross(diagonal,sub(a,side[0])))<=0)
      fracture(f,side,M.concrete,c,shade,shift)
    else f.face(...side,M.concrete,c,shade)
  }
  for(const ids of [[0,1,2,7],[7,2,3,6],[6,3,4,5]]){
    const q=ids.map(i=>pts[i])
    fracture(f,q,M.stone,c,ids.map(i=>ao*(i===0||i===1?.83:1)),shift)
  }
  f.w.detail(3,()=>{
    const main=[pts[7],pts[2],pts[3],pts[6]]
    if(b<0)tide(f,main,c,shift)
    for(let j=0;j<5;j++){
      const u=r(.06,.84),v=r(.07,.872),dx=r(.013,.09),dy=r(.019,.096)
      const at=(a,d)=>{const p=sample(main,a,d);p[2]-=.0034;return p}
      f.face(at(u,v),at(u+dx,v-.01),at(u+dx*.82,v+dy*.62),at(u+dx*.19,v+dy),M.stone,tint(c,r()<.64?.68:1.34),ao)
    }
  })
}

export function buttress(f,r,spring,rx,ry){
  const half=2.188,top=3.782,mortar=.101
  const rows=[-.054,.307,.62,.888,1.237,1.499,spring,2.127,2.492,2.741,3.022,3.29,3.515,top]
  for(const s of [-1,1]){
    f.face([s*half,-.078,mortar],[s*half,-.078,2.144],[s*half,top,2.144],[s*half,top,mortar],M.stone,0x665c4e,.78)
    f.panel(s*(half+rx-.08)*.5,(spring-.063)*.5,mortar,half-rx+.08,spring+.063,M.concrete,0x736b59,.74)
    for(let j=1;j<rows.length;j++){
      const bottom=rows[j-1],t=rows[j]
      const ext=y=>y<spring?rx:rx*Math.sqrt(max(0,1-((y-spring)/ry)**2))
      const a=ext(t)
      if(t>spring){
        // The radial reveals cover the inboard edge of these flat spandrels.
        const first=ext(bottom)-.098,last=a-.098
        f.face([s*max(0,first),bottom,mortar],[s*half,bottom,mortar],[s*half,t,mortar],
          [s*max(0,last),t,mortar],M.concrete,0x776f5f,.74)
      }
      f.w.detail(1,()=>{
        // Split the top courses on different bed lengths to avoid a running seam.
        const start=max(0,a-.067)
        const project=(x,y)=>s*mix(max(0,ext(y)-.067),half,(abs(x)-start)/(half-start))
        let pos=start
        while(pos<half-.016){
          let end=pos+r(.391,.955)
          if(end>half-.242)end=half
          const color=pick(r,[0x897a64,0x968971,0x867765,0x807660,0x817164,0x7b7465,0x766855])
          ashlar(f,r,min(s*pos,s*end),max(s*pos,s*end),bottom+.003,t-.004,color,project)
          pos=end
        }
      })
    }
  }
  f.floor(0,top,1.12,2*half,2.04,M.stone,0x8a7d66,.8)
}

export {sample,ashlar}
