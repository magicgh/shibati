import { M, PI, cos, sin, rng, tint } from '../math.js'
import { pastryPrint as mark } from './pastryArt.js'

// One facing holds three narrow fifty-gram cartons. The rear group is a
// second row, not a block printed to look like six separate products.
export const size={w:.175,h:.134,d:.058}
export const riceSize={w:.174,h:.196,d:.065}
export const cartonSize={w:.054,h:.114,d:.023}

function carton(f,w,h,d,yellow,lite,rand){
  const col=yellow?0xf3cb24:0xc92b1b
  const a=w*.5,b=d*.5,trim=lite?0:w*.016
  const inner=a-trim,edge=b-trim,lid=h-(lite?0:.00012),top=lid-trim*.98
  const front=yellow?'pepper':'sweet'
  const scuff=rand(.88,1.015)
  mark(f,front,[[-inner,0,-b],[inner,0,-b],[inner,top,-b],[-inner,top,-b]],
    [.78*scuff,.88*scuff,1.054*scuff,.96*scuff])
  const rear=f.child(0,0,b,PI)
  const q=f.child(a,0,0,-PI/2),other=f.child(-a,0,0,PI/2)
  const stock=(side,x0,x1,y0,y1,s=1)=>{
    side.panel((x0+x1)*.5,(y0+y1)*.5,0,x1-x0,y1-y0,M.cloth,col,s)
  }
  // Print on the carton itself, including the ingredients block on the
  // back and the barcode on the side. No offset sign planes inside bundles.
  const y0=top*.318,y1=top*.764
  stock(rear,-inner,inner,0,y0,.78)
  stock(rear,-inner,inner,y1,top,.9)
  mark(rear,'ingredients',[[-inner,y0,0],[inner,y0,0],[inner,y1,0],[-inner,y1,0]],.84)
  stock(other,-edge,edge,0,top,[.69,.77,.95,.84])
  mark(f,yellow?'pepperLid':'sweetLid',[[-inner,lid,-edge],[inner,lid,-edge],[inner,lid,edge],[-inner,lid,edge]],.94)
  if(lite){
    stock(q,-edge,edge,0,top,[.79,.72,.92,.94])
    return
  }
  f.floor(0,0,0,w,d,M.cloth,tint(col,.67))
  const e=edge*.51,lo=h*.559,hi=h*.899
  stock(q,-edge,edge,0,lo,[.67,.73,.89,.86])
  stock(q,-edge,edge,hi,top,.96)
  stock(q,-edge,-e,lo,hi,.88)
  stock(q,e,edge,lo,hi,.9)
  mark(q,'code',[[e,lo,0],[e,hi,0],[-e,hi,0],[-e,lo,0]],.86)
  // Scored paper rolls over the lid and the four long edges. Each tiny
  // three-sided corner bridges both rolls and the flat top face.
  const strip=(u,v,s)=>{
    f.face([u[0],0,u[1]],[v[0],0,v[1]],[v[0],top,v[1]],[u[0],top,u[1]],M.plain,col,[s*.72,s*.77,s,s])
  }
  for(const k of [-1,1]){
    strip([k*inner,-b],[k*a,-edge],1.24)
    strip([k*a,edge],[k*inner,b],.99)
    f.face([-inner,top,k*b],[inner,top,k*b],[inner,lid,k*edge],[-inner,lid,k*edge],M.plain,col,1.14)
    f.face([k*a,top,-edge],[k*a,top,edge],[k*inner,lid,edge],[k*inner,lid,-edge],M.plain,col,1.17)
    for(const s of [-1,1]){
      const apex=[k*inner,lid,s*edge]
      f.face([k*inner,top,s*b],[k*a,top,s*edge],apex,apex,M.cloth,0xffdc9a,.91)
    }
    const flap=f.child(k*a,0,0,-k*PI/2)
    flap.panel(0,top-w*.007,-.00011,edge*1.86,w*.013,M.cloth,0x512e1c,.8)
  }
  other.panel(edge*.78,h*.487,-.00021,trim,h*.967,M.cloth,tint(col,.75))
  f.floor(0,h,-edge*.93,w*.936,d*.044,M.cloth,0xffdd9d,.77)
}

function slabs(f,w,h,d,r){
  // The ribbon of rice on the label sits behind the transparent outer film.
  // Only its two ends need volume. The middle carries the printed rose, so
  // it stays on the bag surface as the individually wrapped bars recede.
  for(const side of [-1,1])for(let k=0;k<2;k++){
    const q=f
    const near=k?.334:.209,far=k?.447:.333
    const a=(side<0?-far:near)*w,b=(side<0?-near:far)*w
    const z=d*r(-.354,-.336),y0=h*.336,y1=h*.519
    const patch=side<0?.062+r(-.021,.035):.793+r(-.015,.031)
    mark(q,'rice',[[a,y0,z],[b,y0,z],[b,y1,z],[a,y1,z]],
      [.76,.8,1.08,.98],patch,.356,.111,.139)
    for(const x of [a,b])q.face([x,y0,z],[x,y0,.14*d],[x,y1,.14*d],[x,y1,z],M.cloth,0xad8450,.77)
    for(let i=0;i<10;i++){
      const x=r(a+.012*w,b-.012*w),y=r(.372,.488)*h
      const sesame=i%4===0,rad=r(.004,.008)*w,tilt=r(-1.5,1.5)
      const vx=rad*cos(tilt),vy=rad*sin(tilt)
      const t=(l,s)=>[x+l*vx-s*vy*.54,y+l*vy+s*vx*.54,z-Math.abs(s)*rad*.31]
      q.face(t(-1,0),t(0,-1),t(1,0),t(0,1),M.plain,sesame?0x44281c:0xffe9b5,[.8,.56,1.08,1.2])
    }
    const x=a+.012*w
    q.face([x,y0,z],[x+.008*w,y0,z],[x+.025*w,y1,z],[x+.022*w,y1,z-.017*d],M.glass,0xd7c9a7,1.16)
  }
}

// A long rounded oblong is punched through both welded plies. The narrow
// edge on the cut joins the front and back skins, including the corner arcs.
function handle(f,w,h,d,phase,lite){
  const base=.838
  const xs=lite?[0,.393,.414,.5,.586,.607,1]:[0,.104,.283,.393,.401,.424,.5,.576,.599,.607,.745,.891,1]
  const verts=xs.map(u=>{
    const m=Math.abs(u-.5),hole=m<.109
    const centre=.91-.009*Math.min(1,(m/.095)**2)
    const spread=m>.106?0:m>.09?.016:.024
    function pin(v){
      const tilt=(v-base)/(1-base)
      const wrinkle=sin(phase+u*27)
      const x=(u-.5)*w*(.924+.033*tilt)
      const y=h*(v-tilt*(.014+.012*(1-4*m*m)+.004*wrinkle+.016*sin(phase)*(u-.5)))
      const z=d*(-.316+tilt*(.030*wrinkle+.021*sin(u*7+phase)))
      const t=d*(.008-.003*tilt)
      return {p:[x,y,z-t],b:[x,y,z+t],s:1.04+tilt*.121*wrinkle,v}
    }
    return {u,hole,foot:pin(base),lo:pin(centre-spread),hi:pin(centre+spread),head:pin(1)}
  })
  function edge(a,b,bright=.86){
    f.face(a.p,b.p,b.b,a.b,M.plain,0xf6e5d5,bright)
  }
  function strip(left,right,low,high){
    const a=left[low],b=right[low],c=right[high],e=left[high]
    const u=left.u,du=right.u-u
    const v=(a.v+b.v)*.5,dv=(c.v+e.v)*.5-v
    mark(f,'rice',[a.p,b.p,c.p,e.p],[a.s,b.s,c.s,e.s],u,v,du,dv)
    // Both flexible plies must triangulate along the same diagonal. The
    // mirrored UV span keeps the reverse readable without a twisting fold
    // showing the back ink through the crest.
    mark(f,'rice',[a.b,b.b,c.b,e.b],[a.s,b.s,c.s,e.s],1-u,v,-du,dv)
  }
  for(let i=1;i<verts.length;i++){
    const a=verts[i-1],b=verts[i]
    if(a.hole&&b.hole){
      strip(a,b,'foot','lo')
      strip(a,b,'hi','head')
      edge(a.lo,b.lo,1.18)
      edge(a.hi,b.hi,.71)
    }else if(a.hole||b.hole){
      strip(a,b,'foot','lo')
      strip(a,b,'hi','head')
    }else strip(a,b,'foot','head')
    if(!lite)edge(a.head,b.head,.97)
  }
  if(!lite){
    edge(verts[0].foot,verts[0].head)
    edge(verts.at(-1).foot,verts.at(-1).head)
  }
}

function rice(f,w,h,d,r,lite){
  const phase=r(0,PI*2)
  const front=lite?[0,.104,.521,.89,1]:[0,.032,.143,.254,.344,.461,.57,.664,.758,.897,.967,1]
  const rear=lite?[0,1]:[0,.16,.502,.84,1]
  // v, fraction of the full depth, width, and longitudinal offset. The
  // top seal is pulled forward, leaving the brand crest on the upright face.
  const profile=[
    [0,.76,.881,-.041], [.028,.862,.919,-.021], [.071,.826,.93,-.043],
    [.103,.911,.963,-.021], [.144,.971,.982,-.003], [.238,.97,.976,.004],
    [.354,.977,.985,.005], [.502,.964,.974,.009], [.613,.969,.975,.003],
    [.741,.94,.959,-.01], [.786,.853,.947,-.047], [.813,.574,.923,-.17],
    [.838,.016,.924,-.316]
  ]
  const rows=lite?[0,2,4,6,7,9,10,12].map(i=>profile[i]):profile
  const grid=rows.map(([v,depth,width,offset])=>{
    const seal=v===.838
    const point=(u,side)=>{
      const q=(u-.5)*2,edge=q**8
      const fold=sin(19*u+phase+9*v)*.009+sin(u*27-phase+44*v)*.005
      const y=h*(v+(!v||seal?0:fold*.466))
      const x=w*(q*.5*width*(seal?1:1-.048*edge)+(seal?0:.004*sin(phase+v*6)))
      const spread=seal?.008:depth*.472*(1-.238*edge)+fold*1.06
      const z=d*Math.max(-.494,Math.min(.494,offset+side*spread))
      const s=(seal?1.04:.97+fold*8.7-edge*.17+sin(16*u+.84*v)*.033)
      return {p:[x,y,z],s}
    }
    return {v,front:front.map(u=>point(u,-1)),back:rear.map(u=>point(u,1))}
  })
  const centre=[0,0,0]
  for(let j=1;j<rows.length;j++){
    const low=grid[j-1],high=grid[j],v=low.v,dv=high.v-v
    for(let i=1;i<front.length;i++){
      const u=front[i-1],du=front[i]-u
      const a=low.front[i-1],b=low.front[i],c=high.front[i],e=high.front[i-1]
      const open=!lite&&v===.354&&((u>=.03&&u<.25)||(u>.75&&u<.96))
      if(!open)mark(f,'rice',[a.p,b.p,c.p,e.p],[a.s,b.s,c.s,e.s],u,v,du,dv)
      if(j===1&&!lite)f.face(a.p,b.p,centre,centre,M.cloth,0x8e806c,.77)
    }
    for(let i=1;i<rear.length;i++){
      const u=rear[i-1],du=rear[i]-u
      const a=low.back[i],b=low.back[i-1],c=high.back[i-1],e=high.back[i]
      const pts=[a.p,b.p,c.p,e.p],brightness=[a.s,b.s,c.s,e.s]
      if(j===1&&!lite)f.face(a.p,b.p,centre,centre,M.cloth,0x8e806c,.77)
      if(v>=.144&&v<.741){
        if(lite)mark(f,'riceBack',pts,brightness,0,(v-.144)/.597,1,dv/.597)
        else if(u>=.16&&u<.84)mark(f,'riceBack',pts,brightness,(.84-rear[i])/.68,(v-.144)/.597,du/.68,dv/.597)
        else f.face(...pts,M.plain,0x221a64,brightness)
      }else mark(f,'rice',pts,brightness,1-rear[i],v,du,dv)
    }
    for(const side of [0,-1]){
      const a=low.front.at(side).p,b=low.back.at(side).p,c=high.back.at(side).p,e=high.front.at(side).p
      const clear=v<.103||v>=.813
      const col=clear?0xc8bfab:v===.354?0xc7ae8d:0x281c68
      const bend=(p,t,y)=>{
        const facet=sin(phase+y*19)
        const off=y===.838?0:y<.1?-.005:.010+.008*facet
        const x=p[0]+(side?1:-1)*w*off
        return [x,(p[1]+t[1])*.5,(p[2]+t[2])*.5+(y===.838?0:d*.068*facet)]
      }
      const m=bend(a,b,v),n=bend(e,c,high.v)
      const shine=.94+.37*sin(phase+v*31)
      if(v===.354){
        mark(f,'rice',[a,m,n,e],[.89,.69,.76,.97],.062,v,.099,dv)
      }else f.face(a,m,n,e,clear?M.cloth:M.plain,col,[shine,.62,.98,1.18])
      f.face(m,b,c,n,M.plain,col,[.6,.83,.89,.71])
      if(j===1&&!lite){
        f.face(a,m,centre,centre,M.cloth,0x8e806c,.72)
        f.face(m,b,centre,centre,M.cloth,0x8e806c,.75)
      }
    }
  }
  handle(f,w,h,d,phase,lite)
  if(!lite)slabs(f,w,h,d,r)
}

export default function pastry(f,options={}){
  const {variant,seed=1,lite=false}=options
  const single=variant==='single'
  const {w,h,d}=Object.assign({},variant==='rice'?riceSize:single?cartonSize:size,options)
  const rand=rng(seed^0xa94f805d)
  if(variant==='rice')return rice(f,w,h,d,rand,lite)
  if(single){
    // Retail packs tied together on a reserve shelf need exact end planes.
    // The printed fold projects slightly on the right and rear sides.
    return carton(f,w-.00058,h,d-.00058,(seed&1)===1,lite,rand)
  }
  const count=3,depth=d*.5,width=w/count
  for(let j=0;j<2;j++){
    for(let i=0;i<count;i++){
      const x=(i-(count-1)*.5)*width,z=(j-.5)*depth
      const yellow=variant==='pepper'||(variant!=='sweet'&&((seed&1)===1))
      const q=f.child(x,0,z+rand(-.04,.046)*depth,rand(-.035,.035))
      carton(q,width*.949,Math.min(h,width*2.035)*rand(.978,.999),depth*.791,yellow,lite,rand)
    }
  }
}
