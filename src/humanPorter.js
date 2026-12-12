// A Chongqing porter on a removal job. The bamboo pole, its handhold and
// the attachment points of the two slings share exactly the same curve.
import { abs, clamp, cos, floor, M, max, min, mix, PI, sin, smooth, TAU, tint } from './math.js'
import { line, oval, rings, surface } from './model.js'
import { colorMix, grid } from './humanMesh.js'

const hookDistance=.829
const polePoint=z=>[0,-.043*(z/hookDistance)**2,z]

// Narrow tracer in a weathered nylon hawser. Wind the turns in a helix
// so the loose ends enter and leave the coil on different sides.
function turns(f,z,r,n,cord,lod){
  if(lod>=2){
    f.bar(polePoint(z-.024),polePoint(z+.024),r+.005,M.cloth,cord,6)
    return
  }
  const m=lod===0?12:7,width=lod===0?.009:.014
  let prev
  for(let k=0;k<=n*m;k++){
    const a=TAU*k/m+1.16,t=z+width*(k/m-n*.5)
    const q=[r*cos(a),polePoint(t)[1]+r*sin(a),t]
    if(k)f.bar(prev,q,width*.554,M.cloth,tint(cord,.931+.081*cos(k*4)),lod===0?5:4)
    prev=q
  }
}
function spareRope(f,cord,lod){
  const z=.522,bend=polePoint(z)[1]
  const n=lod===0?6:lod===1?4:2,m=lod===0?20:10
  for(let i=0;i<n;i++){
    const dz=(i-(n-1)*.5)*(lod===0?.0104:.014)
    const length=.227+.0085*i+.01*sin(5.2*i)
    const path=[]
    for(let j=0;j<=m;j++){
      const a=TAU*j/m,h=.5-.5*cos(a)
      const spread=.033+.021*h-.021*Math.exp(-101*(h-.36)**2)
      const x=sin(a)*spread+.006*h*sin(3*a+i)
      path.push([x,bend+.033-length*h,z+dz+.022*h+.012*h*sin(a+1.5*i)])
    }
    line(f,path,lod===0?.0052:.0076,M.cloth,tint(cord,.84+.045*i),lod===0?5:4)
  }
  if(lod<=1){
    const path=[]
    for(let k=0;k<=32;k++){
      const a=k*TAU/12
      path.push([.023*cos(a),bend-.064+k*.0007,z+.008+.036*sin(a)])
    }
    line(f,path,.0048,M.cloth,tint(cord,.775),5)
    line(f,[path.at(-1),[-.026,bend-.052,z+.001],[-.039,bend-.087,z+.038],
      [-.029,bend-.167,z+.061],[-.011,bend-.201,z+.05]],.0045,M.cloth,cord,5)
  }
}

function bamboo(f,p,lod){
  const close=lod===0
  const color=p.variant<.45?0x7e552e:0x936a39
  const nodes=[-.865,-.626,-.308,-.061,.207,.477,.697,.861]
  const n=[16,10,7,5][lod]
  const stations=[-.905,...nodes.flatMap(z=>lod<=1?[z-.008,z-.004,z+.001,z+.006,z+.011]:[z]),.909]
  // A polished shaft with slightly darker, projecting nodes. Two raised
  // collars near the tips keep the suspension cords from sliding off.
  grid(f,n,stations.length-1,M.plain,color,(u,v,i,j)=>{
    const a=TAU*u,z=stations[j]
    const node=[.0001,.0019,.003,.0017,.0002][(j-1)%5]??0
    const hand=smooth(.321,.376,z)*(1-smooth(.455,.48,z))
    const r=.0244-.0016*z+node-.00272*hand+.0004*sin(a*5+z)
    const light=.973+.079*sin(a*7+.39)+.042*cos(a*4+8*z)-node*81
    const tone=tint(color,1+.182*hand+.1*cos(6*z+2.93))
    return [r*cos(a),polePoint(z)[1]+r*sin(a),z,light,tone,[cos(a),sin(a),.125*z*sin(a)]]
  },true)
  if(lod<=1)for(const s of [-1,1]){
    const z=s<0?-.905:.909,r=.0244-.0016*z
    const cy=polePoint(z)[1]
    grid(f,n,3,M.plain,0xc6a978,(u,v,i,j)=>{
      const a=u*TAU,w=r*[1,.715,.658,.001][j]
      return [w*cos(a),cy+w*sin(a),z+s*[0,.0003,-.012,-.014][j],
        [1,.97,.24,.17][j],j<2?0xc0a071:0x493119,[0,0,s]]
    },true)
  }
  if(close)for(let i=0;i<32;i++){
    const z=-.88+1.642*abs(sin(3.444*i)),a=i*2.391
    const finish=min(.893,z+.039+.067*cos(i)**2)
    if(z<.48&&finish>.313)continue
    const point=s=>{
      const r=.02453-.0016*s
      return [r*cos(a),polePoint(s)[1]+r*sin(a),s]
    }
    f.bar(point(z),point(finish),.00055,M.plain,tint(color,i%3?.682:1.41),3,.0001)
  }
  // A folded cloth between pole and shoulder. The lowest row is compressed
  // against the slope of the trapezius, just outside the shirt collar.
  const pad=p.wet?0x403c37:0x54483b
  grid(f,n,close?14:6,M.cloth,pad,(u,v)=>{
    const a=TAU*u,z=mix(-.118,.128,v)
    const r=.027+.007*sin(PI*v)**.38+.0018*cos(6*a+12*v)
    return [r*cos(a),polePoint(z)[1]+r*sin(a),z,.87+.087*cos(v*31+2*a),pad,[cos(a),sin(a),0]]
  },true)
  for(const sign of [-1,1]){
    turns(f,.098*sign,.034,2,0x68604b,lod)
    turns(f,hookDistance*sign,.03,close?4:3,p.trim,lod)
  }
  spareRope(f,p.trim,lod)
}

// Keep the sling on the load's pivot as it trails the shoulder. Both legs
// of the eye rise around the shaft and feed into the same knot.
function knot(f,cord,lod){
  const join=[0,-.068,.002]
  for(const s of [-1,1])line(f,[[.028*s,.002,0],[.02*s,-.032,0],join],.0058,M.cloth,cord,5)
  if(lod<=1){
    const path=[]
    for(let i=0;i<=28;i++){
      const a=i*TAU/12
      path.push([.011*cos(a),-.055-i*.00076,.008*sin(2*a)])
    }
    line(f,path,.0055,M.cloth,tint(cord,.847),5)
  }
  return join
}

function checkBag(f,p,lod,join){
  const n=[48,28,16,12][lod],rows=[16,10,7,5][lod]
  const black=p.variant<.413?0x383b3d:p.variant<.79?0x374a69:0x803937
  const pale=p.wet?0xb4afa0:0xbdb399
  const web=tint(black,.581),cord=p.trim
  const power=.517
  const square=t=>Math.sign(t)*abs(t)**power
  // A sagging, overstuffed woven bag with tightening under two straps.
  function shape(a,t,pad=0){
    // Re-space the divisions near each principal axis so the woven
    // checks keep a similar width through the rounded corners.
    const quadrant=2*a/PI,k=floor(quadrant),t0=quadrant-k
    const q=t0<.5?.5*(2*t0)**1.762:1-.5*(2-2*t0)**1.762
    const angle=(k+q)*PI*.5
    const u=square(cos(angle)),v=square(sin(angle))
    const taper=1-.175*t**4-.106*(1-t)**9
    const cinch=1-.057*Math.exp(-171*(abs(u)-.565)**2)
    const pucker=1+.027*sin(a*9+3*t)+.022*cos(6*a-26*t)+.009*sin(a*8+38*t)
    const x=u*((.161+.012*sin(PI*t))*taper*pucker+pad)
    const z=v*((.131+.016*sin(PI*t))*taper*pucker*cinch+pad)
    const y=-.682+.381*t-.014*cos(2*a+.24)*t**6+.006*sin(a*4+3*t)
    return [x,y,z,.847+.135*sin(PI*t)+1.49*(pucker-1)]
  }
  surface(f,rows+1,n,(j,a)=>[...shape(a,j/rows),j,Math.round(n*a/TAU)],M.cloth,(a,b)=>{
    const i=a[5],j=a[4],thin=lod<2&&(i%12===2||j===3)
    if(thin)return (i+j)%2?0x814c3f:0x9e7662
    return tint((i+j)%2?black:pale,.976+.072*sin(8.31*i+2.98*j))
  })
  for(const t of [0,1]){
    // All angular samples converge at each end. Give this one point
    // an explicit normal because its circumferential tangent is zero.
    grid(f,n,3,M.cloth,t?colorMix(black,pale,.458):web,(u,v)=>{
      const k=t?1-v:v
      const [x,y,z]=shape(TAU*u,t)
      return [x*k,mix(t?-.236:-.696,y,k),z*k,.73+.17*k,null,k?null:[0,t?1:-1,0]]
    },true)
  }
  if(lod<=1){
    const top=[]
    for(let i=0;i<=14;i++){
      const x=(i-7)/7
      top.push([x*.132,-.234-.08*abs(x),.001])
    }
    line(f,top,.0057,M.cloth,web,5)
    if(!lod){
      f.box(.078,-.281,.009,.018,.007,.018,M.metal,0x99845e)
      const seam=[]
      for(let j=0;j<=n;j++)seam.push(shape(TAU*j/n,1,.0015))
      line(f,seam,.0037,M.cloth,web,4)
    }
  }
  for(const side of [-1,1]){
    const a=PI*.5-.485*side
    const bottom=[]
    for(const sign of [-1,1]){
      const q=shape(a*sign,1,.002)
      const end=[q[0],q[1],q[2]]
      const lift=[.047*side,-.187,.013*sign]
      bottom.push(shape(a*sign,0,.003))
      const height=lod===0?16:7
      grid(f,2,height,M.cloth,web,(u,v)=>{
        const [x,y,z]=shape(a*sign+.19*(u-.5),v,.0065)
        return [x,y,z,.755+.218*sin(PI*u)]
      })
      line(f,[end,lift],.0071,M.cloth,web,4)
      line(f,[join,[.024*side,-.139,0],lift],.0055,M.cloth,cord,5)
    }
    line(f,[bottom[0],[.086*side,-.697,0],bottom[1]],.0064,M.cloth,web,4)
  }
}

// Irregular felt-tip strokes on reused corrugated cardboard.
function destination(f){
  const strokes=[
    [[.04,.15],[.47,.13]],[[.25,0],[.254,.296]],
    [[.09,.29],[.08,.623]],[[.09,.29],[.433,.267],[.421,.59],[.081,.623]],
    [[.104,.442],[.419,.429]],[[.022,.756],[.49,.732]],[[.264,.62],[.248,.993]],
    [[.55,.093],[.557,.548],[.534,.797],[.438,.963]],
    [[.55,.093],[.89,.068],[.91,.845],[.897,.953],[.774,.89]],
    [[.563,.335],[.891,.315]],[[.55,.579],[.887,.556]],
    [[1.22,.117],[1.826,.082]],[[1.111,.456],[1.915,.397]],
    [[1.528,.108],[1.464,.583],[1.347,.81],[1.091,.986]],
    [[1.528,.482],[1.706,.771],[1.979,.927]],
    [[2.171,.037],[2.311,.196]],[[2.156,.278],[2.111,.992]],
    [[2.447,.134],[2.938,.092],[2.924,.887],[2.893,.957],[2.76,.893]]
  ]
  for(const mark of strokes)line(f,mark.map(([x,y])=>[(x-1.5)*.055,(.5-y)*.057+x*.002,0]),
    .00191,M.plain,0x413328,4,.00131)
}
function shippingMark(f,w,h,d,lod){
  const brown=0x64442c
  // Handling arrows and a small gummed parcel slip.
  const x=-.058,y=-h*.5+.187,z=-d*.5-.0011
  for(const s of [-1,1]){
    const u=x+s*.015
    f.panel(u,y,z,.006,.043,M.plain,brown)
    f.face([u-.011,y+.019,z],[u+.011,y+.019,z],[u+.001,y+.037,z],[u-.001,y+.037,z],M.plain,brown)
  }
  f.panel(x,y-.025,z,.061,.005,M.plain,brown)
  const l=f.child(.077,-.024,z-.0002)
  l.panel(0,0,0,.099,.061,M.plain,0xceba93)
  l.panel(-.006,.019,-.0003,.069,.004,M.plain,0x875442)
  for(let j=0;j<3;j++)l.panel(-.018,-.011*j,-.0003,.048,.0014,M.plain,0x8d7960)
  if(lod===0)for(let j=0;j<8;j++){
    l.panel(.013+.003*j,-.007,-.00039,.001+.0007*(j%3),.027,M.plain,brown)
  }
  for(const side of [-1,1]){
    const panel=f.child(side*(w*.5+.001),0,0,-side*PI*.5)
    panel.panel(0,-h*.5+.01,0,d-.008,.01,M.plain,0x815b38)
    panel.panel(.01,h*.5-.016,0,d-.027,.023,M.plain,0x8b603b)
    // Dented fold, thumb opening, and two narrow scores at the corners.
    panel.panel(.001,.082,-.0007,.079,.022,M.plain,0x735137)
    panel.panel(.001,.08,-.001,.074,.015,M.plain,0x372b23)
    panel.panel(-.001,.07,-.001,.078,.004,M.plain,0xb89261)
    panel.panel(.126,.004,-.0001,.004,h-.063,M.plain,0x9a7149)
    if(lod===0){
      destination(panel.child(-.011,.003,-.0017))
      const lot=panel.child(.081,-.066,-.001)
      for(const mark of [
        [[-.033,.027],[-.026,.039],[-.027,-.018],[-.021,-.019]],
        [[-.01,.031],[.002,.038],[.023,.039],[.009,.013],[-.004,-.017]],
        [[-.008,.006],[.016,.009]]
      ])line(lot,mark.map(([x,y])=>[x,y,0]),.00185,M.plain,brown,4,.0014)
      for(let j=0;j<8;j++){
        const a=j*.014-.107
        panel.panel(a,-.091,-.0007,.009,.012,M.plain,j%3?0x8b6540:0x805435)
      }
      for(let j=0;j<16;j++){
        const a=sin(j*46.4)*.128,y=cos(j*46.4)*.119
        panel.face([a,y,-.00032],[a+.011,y+.002,-.00032],[a+.005,y+.004,-.00032],
          [a-.009,y+.003,-.00032],M.plain,j%2?0xb49262:0x906841)
      }
    }
  }
}

function carton(f,p,lod,join){
  const w=.341,h=.282,d=.309,y=-.509
  const c=p.wet?0x856443:0xa77c52
  const tape=tint(c,.78),cord=p.trim
  const g=f.child(0,y,0)
  g.box(0,0,0,w,h,d,M.cloth,c)
  for(const side of [-1,1]){
    g.panel(.002,.012,side*(d*.5+.00068),.05,h-.023,M.plain,tape)
    if(lod<=1){
      g.panel(.002,.013,side*(d*.5+.00096),.002,h-.033,M.plain,tint(tape,.59))
      g.panel(.002,-h*.5+.009,side*(d*.5+.00076),w-.006,.012,M.plain,tint(c,.87))
    }
  }
  g.floor(.002,h*.5+.00072,0,.05,d,M.plain,tape)
  if(lod<=1)shippingMark(g.child(0,0,0,PI),w,h,d,lod)
  const stacked=p.wet||p.variant>.63
  if(stacked){
    // A smaller, taped carton under a rain cover on wet days.
    const cover=p.wet?0x4c6570:tint(c,1.167)
    const k=f.child(.002,-.313,.004,-.029)
    k.box(0,0,0,.291,.11,.252,M.cloth,cover)
    k.floor(0,.0558,0,.041,.253,M.plain,tape)
    k.panel(0,.005,-.1267,.041,.10,M.plain,tape)
    if(lod<=1)for(const sign of [-1,1]){
      k.panel(sign*.086,.019,-.12684,.084,.018,M.plain,tint(cover,.751))
      k.panel(sign*.084,-.009,-.12684,.067,.004,M.plain,tint(cover,.621))
      const side=k.child(sign*.146,0,0,-sign*PI*.5)
      side.panel(.016,.014,0,.215,.025,M.plain,tint(cover,.741))
      side.panel(.006,-.011,0,.201,.005,M.plain,tint(cover,.751))
      side.panel(-.034,-.026,0,.018,.009,M.plain,tint(cover,.841))
    }
  }else{
    const red=p.variant<.23?0x215f59:0xa22d20
    // Inverted enamel washbasin, with rolled lip and inset base stamp.
    const n=[26,16,10,7][lod]
    rings(f,[[0,-.368,0,.137,.137,.74],[0,-.36,0,.138,.138,.96],
      [0,-.355,0,.128,.128,.9],[0,-.291,0,.097,.097],
      [0,-.277,0,.089,.089],[0,-.272,0,.076,.076],[0,-.271,0,.001,.001]],
      M.plain,red,n)
    if(lod<=1){
      rings(f,[[0,-.365,0,.139,.139],[0,-.36,0,.139,.139]],M.plain,0xd8be96,n)
      oval(f,0,-.271,0,.024,.002,.025,M.plain,0xc6aa79,10)
    }
  }
  // The two tightened slings contact the upper outside edges of both
  // cartons and wrap underneath. A third cross tie steadies the basin.
  for(const sign of [-1,1]){
    const x=.106*sign
    const path=[join]
    for(const s of [-1,1]){
      const top=stacked?[x*.879,-.253,.135*s+.004]:[x*.78,-.286,.096*s]
      const q=[top,[x,-.364,.159*s],[x,-.384,.16*s],
        [x,-.641,.16*s],[x,-.655,.153*s]]
      path.push(...(s>0?q.reverse():q))
    }
    path.push(join)
    line(f,path,.0061,M.cloth,cord,lod===0?7:4)
    if(lod===0)line(f,path.map(([x,y,z])=>[x+.004,y,z+.004*Math.sign(z)]),
      .0011,M.cloth,tint(cord,1.44),3)
  }
  if(!stacked){
    line(f,[[-.173,-.653,.002],[-.174,-.376,.001],[-.096,-.276,0],
      [-.054,-.265,0],[.054,-.265,0],[.096,-.276,0],[.174,-.376,.001],
      [.173,-.653,.002],[-.173,-.653,.002]],.0043,M.cloth,cord,5)
  }
}

function porterGear(part,p,lod){
  part('pole',f=>bamboo(f,p,lod))
  for(let i=0;i<2;i++)part('basket'+i,f=>{
    const join=knot(f,p.trim,lod)
    if(i===0)checkBag(f,p,lod,join)
    else carton(f,p,lod,join)
  })
}
// In hot weather a folded cotton towel lies over the shoulder opposite
// the pole. Fit each end to its own side of the shirt and gather the
// material more tightly where it turns across the trapezius.
function shoulderTowel(f,p,lod,sample){
  const dye=p.variant>.54?0x546b76:0x90544c
  const cotton=p.variant>.66?0xc4b599:0xb9b6a4
  const hem=0xa39a87
  // Local height, displacement towards the front or back, woven stripe.
  const rows=[
    [.212,1,hem],[.218,1],[.227,1],[.231,1,dye],[.236,1],
    [.24,1,dye],[.245,1],[.268,1],[.309,1],[.353,1],[.392,1],[.417,1],
    [.439,.854],[.451,.58],[.462,.244],[.464,-.057],[.46,-.399],
    [.449,-.719],[.432,-.917],[.408,-1],[.374,-1],[.336,-1],[.31,-1],
    [.303,-1,dye],[.298,-1],[.294,-1,dye],[.29,-1],[.276,-1],[.271,-1,hem]
  ]
  const width=lod===0?16:8
  const profile=lod?rows.filter((_,j)=>j%2===0):rows
  function point(u,j){
    const t=j/(profile.length-1),[y,side,col]=profile[j]
    const turn=1-abs(side)
    const free=1-smooth(.227,.433,y)
    const fold=sin(17*u+3*t+.721*sin(11*t))+.49*cos(24*u-4*t)
    const mid=-.117+.021*free+.006*sin(9*t+p.variant*4)
    const x=mid+(u-.5)*(.082+.006*fold-.019*turn)
    const face=sample(x,min(y,.416),side)
    const relief=.012+.0041*fold+.0034*sin(PI*u)+.007*free
    const py=mix(face[1],y,smooth(.412,.438,y))
      +free*(.008*sin(3*u+.53)+.014*(u-.5))+.0043*fold*turn
    const z=mix(-.004,face[2],abs(side))+side*relief
    const shade=.899+.111*fold+.047*turn-.072*free
    return [x,py,z,shade,col||cotton,null,u*.358,1.27*t]
  }
  grid(f,width,profile.length-1,M.cloth,cotton,(u,v,i,j)=>point(u,j))
  if(lod)return
  for(const side of [0,1]){
    const edge=profile.map((_,j)=>point(side,j).slice(0,3))
    line(f,edge,.00189,M.cloth,hem,4)
  }
  for(const j of [0,profile.length-1]){
    const end=[]
    for(let i=0;i<=width;i++){
      const p=point(i/width,j)
      end.push(p.slice(0,3))
      if(i%3)f.bar(end.at(-1),[p[0]+.0017*sin(i),p[1]-.0049+.0016*cos(i),p[2]+.0016],
        .00109,M.cloth,hem,3)
    }
    line(f,end,.0022,M.cloth,cotton,4)
  }
}

export { hookDistance, polePoint, porterGear, shoulderTowel }
