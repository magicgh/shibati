import { M, PI, TAU, sin, cos, tint, mix, rng, scales } from '../../math.js'

const oxide=0x654635, rubber=0x373531
const pick=(r,a)=>a[Math.floor(r(0,a.length))]
const rod=(f,a,b,d,c,m=M.metal)=>f.bar(a,b,d,m,c,4)
function conduit(f,points,d,c){
  for(let i=1;i<points.length;i++)rod(f,points[i-1],points[i],d,c)
}

// A mineral trail fans out just below a sill before narrowing into uneven
// fingers. The plaster UVs stay locked to the neighbouring wall fragments.
function stain(f,r,x,y,w,h,shade,offset,z=-.005) {
  const scale=scales[M.render], n=6
  const width=w*.5
  let last
  for(let i=0;i<=n;i++){
    const j=i/n, u=x+w*(j-.5)
    const fall=h*(.54+.266*cos(6*j-3.3)+r(-.097,.181))
    const v=u+r(-.022,.022)*width
    const next={u,v,b:y-fall,q:.894-.291*sin(PI*j)+r(-.084,.083)}
    if(last) {
      f.face([last.v,last.b,z],[v,next.b,z],[u,y,z],[last.u,y,z],M.render,shade,
        [.93,.96,next.q,last.q],[offset+last.v/scale,last.b/scale,offset+v/scale,next.b/scale,offset+u/scale,y/scale,offset+last.u/scale,y/scale])
    }
    last=next
  }
}

// Peeling render breaks in small steps at horizontal mortar joints. Exposed
// patches do not continue through reveals or over the openings.
function broken(f,r,x,y,w,rows) {
  const pitch=2.45/32, phase=r(0,9), z=-.0095
  const edge=k=>{
    const center=x+w*.113*sin(phase+k*.63), t=k/rows
    const wide=w*(.14+.253*sin(PI*t)+.089*sin(2.8*k+phase))
    return [center-r(.59,1.109)*wide,center+r(.407,1.13)*wide,y+pitch*k]
  }
  let [a,b,h]=edge(0)
  for(let i=1;i<=rows;i++){
    const [l,u,v]=edge(i)
    const c=pick(r,[0x8b745c,0x90765f,0x926f52,0x836b5b])
    const uv=[a/2.45,h/2.45,b/2.45,h/2.45,u/2.45,v/2.45,l/2.45,v/2.45]
    f.face([a,h,z],[b,h,z],[u,v,z],[l,v,z],M.brick,c,[.77,.91,.87,.88],uv)
    f.face([a-.022,h,z+.006],[a,h,z],[l,v,z],[l-.03,v,z+.007],M.concrete,0x756955,.91)
    f.face([b,h,z],[b+.037,h,z+.006],[u+.022,v,z+.007],[u,v,z],M.peel,0xaa9d80,.93)
    if(i%3===1) {
      const p=r(.025,.109)+Math.max(b,u)
      f.face([p,v-.023,-.0073],[p+.037,v-.044,-.0073],[p+.047,v-.023,-.0073],[p+.021,v+.017,-.0073],M.peel,0x756550,.81)
    }
    a=l;b=u;h=v
  }
}

export function residue(f,id,x,y,w,r,offset){
  if(id>1)return
  f.w.detail(2,()=>{
    const side=r()<.5?-1:1
    for(const s of [-1,1]){
      const dx=x+s*(w*.5+r(.018,.057))
      const height=s===side?r(.46,.83):r(.184,.476)
      stain(f,r,dx,y-.091,r(.16,.33),height,id===0?0x8e826c:0x958671,offset)
    }
    if(r()<.34) {
      const dx=x+side*(w/2+.142)
      let p=[dx,y-.02,-.006]
      for(let j=0;j<5;j++) {
        const a=[p[0]+side*r(-.036,.069),p[1]-r(.046,.132),p[2]]
        const delta=.0035+.004*(1-j/5)
        f.face(p,[p[0]+delta,p[1],p[2]],[a[0]+delta*.8,a[1],a[2]],a,M.plain,0x655845,.83)
        p=a
      }
    }
  })
}

function pipeRun(f,r,x,top,front) {
  const foot=.117, z=front?-.063:-.09, out=front?-.169:-.091
  const pipe=front?0x887e6a:0x998e76
  const points=[[x,foot,z],[x,2.511,z],[x,2.739,out],[x,top-.279,out],[x,top-.24,.046]]
  conduit(f,points,.045,pipe)
  f.w.detail(2,()=>{
    const count=8
    for(let j=0;j<=count;j++){
      const y=mix(.351,top-.798,j/count)
      const d=y<2.59?z:out
      f.bar([x,y,d],[x,y+.094,d],.051,M.metal,j%4?0x675442:0x806954,6)
      f.box(x,y+.047,d*.5,.035,.041,-d,M.metal,oxide,.79,1)
      const side=j%2?1:-1
      const anchor=x+side*.069
      f.panel(anchor,y+.047,-.018,.109,.09,M.metal,0x79543c,.92)
      f.panel(anchor,y+.047,-.02,.021,.02,M.metal,0x56493a)
      f.panel(x+.017,y+.045,d-.04,.016,.075,M.metal,0x695341,.91)
      stain(f,r,anchor,y,.109,r(.159,.413),0x816348,0,-.019)
    }
  })
}

// Swept cable rings share the exact vertices at bends. The loose run dips
// towards its own centre without intersecting the parallel telephone line.
function dropWire(g,a,b,sag,d,c,n){
  const line=(u,i)=>{
    const angle=i*TAU/4
    return [mix(a[0],b[0],u),mix(a[1],b[1],u)-4*sag*u*(1-u)+d*sin(angle),mix(a[2],b[2],u)+d*cos(angle)]
  }
  for(let k=0;k<n;k++)for(let j=0;j<4;j++){
    const lo=k/n,hi=(k+1)/n
    g.face(line(lo,j),line(hi,j),line(hi,j+1),line(lo,j+1),M.plain,c)
  }
}
function wiring(f,r,left,right,end){
  const lines=[[-1.841,3.53],[1.361,3.406],[right-.173,3.514]]
  f.w.detail(2,()=>{
    for(let n=0;n<4;n++){
      const dz=-.231+n*.027
      for(let i=0;i<lines.length;i++){
        const [x,y]=lines[i]
        const [l,h]=i?lines[i-1]:[left+.025,3.441]
        const phase=.056*sin(n*.84+x)
        dropWire(f,[l,h+.056*sin(n*.84+l),dz],[x,y+phase,dz],.051+n*.031,.008+r(.001,.006),n===3?0x544534:rubber,6)
      }
    }
    for(const [x,y] of [[left+.052,3.441],...lines]){
      f.box(x,y,-.13,.037,.157,.275,M.metal,oxide,.92,1)
      f.box(x,y,-.241,.06,.146,.051,M.plain,rubber)
    }
    const side=f.child(right,0,0,-PI/2)
    for(let n=0;n<3;n++){
      const h=3.502+n*.023,d=-.172+n*.026
      const corner=[right-.173,3.514+.056*sin(n*.84+right-.173),-.231+n*.027]
      const arc=[right-d,h,-.181+n*.043]
      rod(f,corner,arc,.012,rubber)
      dropWire(side,[arc[2],h,d],[3.528,3.57,d],.097+n*.013,.012,rubber,7)
      dropWire(side,[3.528,3.57,d],[end-.142,3.532,d],.17-n*.03,.01,rubber,6)
    }
    side.box(end-.142,3.532,-.082,.121,.094,.192,M.metal,oxide,.89,1)
    const g=f.child(-1.841,3.28,-.286)
    g.box(.173,.084,.151,.257,.329,.122,M.metal,0x756a55,.97,1)
    g.panel(.174,.089,.085,.229,.28,M.metal,0x595540,.92)
    g.panel(.258,.077,.081,.016,.042,M.metal,0x322d27,.92)
    const loop=(t,j,d)=>[.094+cos(t)*(.117+d),-.116+(.162+d)*sin(t),.069-.027*j+.014*cos(2*t)]
    for(let j=0;j<3;j++)for(let i=0;i<15;i++){
      const a=i*TAU/15,b=(i+1)*TAU/15
      g.face(loop(a,j,0),loop(b,j,0),loop(b,j,.016),loop(a,j,.016),M.plain,rubber)
    }
    g.bar([.087,.04,-.005],[.087,.046,.139],.015,M.metal,oxide,4)
    conduit(g,[[.012,.267,.078],[-.04,.159,.033],[-.036,-.103,.019]],.01,rubber)
  })
}

function fanUnit(f,r,offset){
  const width=.786,h=.515,edge=-.387,dye=pick(r,[0xc1b699,0xb7b29f,0xa8a393])
  f.w.detail(1,()=>{
    f.box(0,h/2,edge*.55,width,h,-edge*.90,M.metal,dye,[.89,.91,.98,.97])
    for(const x of [-.272,.269]){
      f.box(x,-.021,edge*.5,.046,.045,-edge-.034,M.metal,oxide,1,1)
      rod(f,[x,-.249,0],[x,-.024,edge+.032],.017,oxide)
    }
    f.panel(-.125,.259,edge-.004,.432,.442,M.grate,0x655d4d,.82,[0,0,.99,.99])
    f.panel(.24,.417,edge-.006,.169,.053,M.metal,0x455961)
    f.w.detail(2,()=>{
      const p=(u,d)=>[-.125+d*cos(u),.259+d*sin(u),edge-.008]
      const q=(u,d)=>[-.125+d*cos(u),.259+d*sin(u),edge-.014]
      for(let i=0;i<16;i++){
        const a=i*TAU/16,b=(i+1)*TAU/16
        f.face(q(a,.207),q(b,.207),p(b,.246),p(a,.246),M.metal,dye,.95)
        f.face(q(a,.193),q(b,.193),q(b,.208),q(a,.208),M.metal,0xa69984,.93)
        for(const rad of [.119,.159])f.face(q(a,rad),q(b,rad),q(b,rad+.006),q(a,rad+.006),M.metal,0x9d937e,.92)
        if(i%2===0)rod(f,q(a,.025),q(a,.209),.005,0xada68f)
      }
      f.bar([-.125,.259,-.381],[-.125,.259,-.417],.052,M.metal,dye,8,.044,1)
      f.panel(.24,.243,-.392,.196,.217,M.metal,0xb0a98f,.83)
      for(let j=0;j<6;j++)f.panel(.24,.155+j*.035,-.396,.152,.013,M.metal,0x756a56,.81)
      conduit(f,[[.379,.082,-.129],[.478,.051,-.129],[.54,.112,-.11],[.599,.345,-.053],[.622,.389,.015]],.029,0xa29a86)
      conduit(f,[[.377,.199,-.129],[.434,-.081,-.116],[.518,-.122,-.092],[.605,.068,-.067],[.646,.321,0]],.012,rubber)
      for(const x of [-.272,.269])stain(f,r,x,-.23,.172,.237,0x82654b,offset)
    })
  })
}

function washing(f,r){
  const x=.886,z=-.718
  f.w.detail(2,()=>{
    for(const u of [-x,x]){
      rod(f,[u,0,z],[u,0,0],.014,oxide)
      rod(f,[u,-.348,0],[u,-.004,z+.047],.011,oxide)
    }
    rod(f,[-x-.086,0,z],[x+.079,.014,z],.02,0x996c41,M.wood)
    const dried=(x,w,h,c,phase)=>{
      const point=(u,t)=>{
        const wave=sin(14*u+phase+.41*t)+.43*cos(9*u+2*t)
        const q=(u-.5)*w
        return [x+q*(1-.035*t),.021+.008*x-h*t+.021*t*wave,z-.022-(.024*wave+.03)*t]
      }
      // V=1 fixes the peg line. At maximum exposure the shader can move a
      // point horizontally by .558 m per unit of (1-V). Keep 7 cm clear
      // of the front limit and the outermost sash or grille at z=-.43.
      const loose=.15*Math.sqrt(h/.913)
      const v=([,,depth],t)=>{
        const clearance=Math.min(.95+depth,-.43-depth)
        return 1-t*Math.min(loose,Math.max(0,clearance-.07)/.558)
      }
      const rows=[0,.32,.716,.762,.844,.864,1]
      for(let j=1;j<rows.length;j++)for(let i=0;i<8;i++){
        const a=i/8,b=(i+1)/8,t=rows[j],s=rows[j-1]
        const tone=j===3||j===5?tint(c,.66):c
        const A=point(a,t),B=point(b,t),C=point(b,s),D=point(a,s)
        f.face(A,B,C,D,M.laundry,tone,[.74,.94,.89,.85],[a,v(A,t),b,v(B,t),b,v(C,s),a,v(D,s)])
      }
      for(const i of [-1,1])f.box(x+i*w*.39,.02,z-.023,.022,.091,.038,M.wood,0x9c805b,.9,1)
    }
    dried(-.482,.645,.913,0x9d8871,r(0,5))
    dried(.219,.497,.639,0x8b9994,r(0,5))
    dried(.608,.207,.333,0x8e5343,r(0,5))
  })
}

function plants(f,r){
  f.w.detail(2,()=>{
    for(let n=0;n<3;n++){
      const x=-.57+n*.424,z=-.115,h=r(.112,.185),d=r(.076,.096)
      const g=f.child(x,-.008,z)
      const c=pick(r,[0x985e40,0x745b42,0x8a825e])
      g.bar([0,0,0],[0,h,0],d*.78,M.concrete,c,7,d,1)
      g.bar([0,h-.024,0],[0,h+.01,0],d*.947,M.concrete,tint(c,1.13),7,d+.008)
      g.bar([0,h,.001],[0,h+.006,.001],d,M.stone,0x4d3b27,7,d,1)
      for(let j=0;j<7;j++){
        const leaf=g.child(0,h+.006,0,TAU*j/7)
        const v=r(.109,.318),u=r(.117,.189)
        leaf.face([-.036,0,0],[.028,0,0],[.112,v,u],[-.12,v-.024,u*.91],M.leaf,pick(r,[0x687748,0x4b6336,0x536840]),[.52,.64,1,.89],[0,0,1,1])
      }
    }
  })
}

export function services(f,left,right,end,base,pitch,seed) {
  const r=rng(seed^0x37ffb), span=right-left, center=(left+right)/2
  const side=f.child(right,0,0,-PI/2),eave=base+pitch*4
  const x=p=>center+span*p
  pipeRun(f,r,-1.841,eave,true)
  pipeRun(side,r,3.534,eave+.78,false)
  wiring(f,r,left,right,end)
  fanUnit(f.child(x(-.352)+.18,base+pitch+.153,0),r,.36)
  fanUnit(f.child(x(.372)-.26,base+pitch*3+.178,0),r,.26)
  fanUnit(side.child(1.632,base+pitch*2+.161,0),r,.16)
  washing(f.child(x(.372),base+pitch+1.981,0),r)
  plants(f.child(x(.144),base+.876,0),r)
  f.w.detail(2,()=>{
    broken(side,r,3.238,4.056,.611,11)
    broken(side,r,5.958,.532,.51,14)
    broken(side,r,4.813,2.579,1.418,6)
    broken(f,r,-2.109,6.141,.793,12)
    broken(f,r,2.381,3.739,1.209,4)
    broken(f,r,4.263,10.134,.457,6)
    for(let i=0;i<8;i++)stain(f,r,x((i+r(.224,.733))/8-.5),eave-.034,r(.197,.588),r(.19,.464),0x796f5a,.12)
  })
}
