import { M, PI, sin, cos, tint } from '../../math.js'
import { press } from './press.js'
const ecru=0xc7bc9f,paper=0xb8af93,wood=0x6d5540
const bindings=[0x734239,0x736b58,0x706951,0x836d42,0x564735,0x484b44,0x3e544c,0x9a845e,0x93422e]
const sides=[-1,1]

// A returned bundle. Several layers shift sideways; the bale is wrapped
// in waste paper, with a string around both axes.
function parcel(f,r,h,w,d,tag){
  const a=w/2,b=d/2
  f.box(0,h/2,0,w,h,d,M.cloth,paper,[.69,.65,.97,.88],4)
  for(let j=0;j<8;j++){
    const y=h*(j+.47)/8
    f.panel(r(-.002,.003),y,-b-.001,w*r(.95,.997),r(.002,.006),M.cloth,tint(paper,r(.52,1.12)))
  }
  f.box(0,h*.85,0,w+.006,.301*h,d+.006,M.cloth,0x967e57,.9,4)
  for(const t of [-.27,.198]){
    f.panel(t*w,h*.5,-b-.005,.007,h,M.cloth,0x584332)
    f.floor(t*w,h+.001,0,.007,d+.011,M.cloth,0x987c4c)
  }
  for(const t of sides)f.face([a*t+t*.004,0,-.011],[a*t+t*.004,0,0],
    [a*t+t*.004,h,0],[a*t+t*.004,h,-.011],M.cloth,0x6c5746)
  f.floor(0,h+.0023,-.006,w+.009,.012,M.cloth,0x6b4f32)
  if(tag){
    const [u,v,du,dv]=press(f.w,0)
    f.panel(.012,h*.821,-b-.004,w*.41,h*.268,M.sticker,0xffffff,.75,
      [u+du*.58,v+dv*.81,du*.4,dv*.17])
  }
}
function crate(f,r){
  const W=.575,D=.39,h=.341
  f.box(0,.027,0,W-.046,.052,D-.037,M.cloth,0x958670,.8,4)
  f.w.detail(1,()=>{
    f.box(0,.094,0,.409,.098,.287,M.cloth,0x827762,.71,4)
    parcel(f.child(.014,.143,.008,.031),r,.11,.37,.27,true)
    parcel(f.child(-.028,.253,.012,-.11),r,.102,.357,.224,false)
  })
  for(let i=0;i<4;i++){
    const face=f.child(0,0,0,i*PI/2),w=i%2?D:W,depth=i%2?W:D
    const at=(u,v,z=0)=>[(u-.5)*(w-.036*(1-v)),v*h,-(depth-.036*(1-v))*.5-z]
    // The handle is a deliberate opening in the top third of each end.
    const band=(u,v,du,dv,k=0,col=ecru)=>{
      face.face(at(u,v,k),at(u+du,v,k),at(u+du,v+dv,k),at(u,v+dv,k),M.cloth,col,
        [.65+.29*v,.64+.26*v,.73+.27*v,.69+.31*v])
    }
    band(0,.013,1,.117)
    band(0,.898,1,.095,.003)
    band(0,.725,1,.045,.002)
    face.box(0,h,-depth/2,w+(i%2?-.024:.014),.019,.024,M.cloth,ecru,.95)
    for(const t of sides){
      const x=t*w*.5
      face.bar([x-t*.019,.013,-depth/2+.018],[x,h,-depth/2],.011,M.cloth,0xbcb097,4)
    }
    face.w.detail(2,()=>{
      const n=i%2?14:21
      for(let j=0;j<n;j++){
        const u=(j+.5)/n,k=i%2&&j>=4&&j<=9
        band(u-.0042/w,.123,.0084/w,k?.614:.784,.001)
      }
      if(!(i%2))band(0,.836,1,.019,.002)
      for(let j=1;j<6;j++)band(0,.12+.102*j,1,.021,.002,tint(ecru,r(.82,1.01)))
      for(const v of [.11,.46,.727,.923]){
        const q=at(.5,v,.003)
        face.box(0,q[1],q[2],w-.036*(1-v)-(i%2?.015:0),.012,.014,M.cloth,ecru,.93,1)
      }
    })
  }
}
function enamel(f){
  const base=0xd1c3a1,edge=0x2a4649
  f.bar([0,.001,0],[0,.099,0],.042,M.metal,base,12,.046,0)
  f.bar([0,.097,0],[0,.106,0],.047,M.metal,edge,12,.047)
  f.bar([0,.097,0],[0,.101,0],.045,M.metal,0x4f4230,12,.044,1)
  for(let i=0;i<6;i++){
    const p=k=>[.04+.034*sin(PI*k/6),.056+.034*cos(PI*k/6),.001]
    f.bar(p(i),p(i+1),.006,M.metal,base,4)
  }
  for(const [u,v,col] of [[-.052,.237,0x52544f],[.026,.191,0x953929],[-.002,.219,0xd8b46a]]){
    f.bar([u*.36,.097,.01],[u,v,0],.004,M.wood,col,5,.004,1)
  }
  f.panel(0,.062,-.046,.024,.009,M.metal,0xa23323)
}
function accounts(f,r){
  const cover=0x635449
  f.box(0,.008,.002,.274,.016,.171,M.cloth,cover,.95,4)
  for(const s of sides){
    f.box(s*.064,.019,0,.126,.011,.161,M.cloth,ecru,.95,4)
    for(let j=0;j<8;j++){
      const z=-.062+.016*j
      f.floor(s*.064,.025,z,.112,.001,M.cloth,0x706d63)
      if(j<6)for(let k=0;k<4;k++){
        const x=.064*s-.036+k*.021
        f.floor(x,.0256,z+.004,r(.005,.017),.002,M.cloth,0x394344)
      }
    }
    f.floor(s*.093,.026,.002,.001,.14,M.cloth,0x96554a)
  }
  f.bar([.033,.03,-.052],[.125,.03,.066],.005,M.wood,0x775032,5)
}
function spines(f,r){
  let x=0
  for(let j=0;j<10;j++){
    const w=r(.014,.047),h=r(.168,.272),z=r(-.026,.014)
    const tone=bindings[Math.floor(r(0,bindings.length))]
    f.box(x+w*.5,h*.5,z,w-.001,h,.163,M.cloth,tone,[.69,.73,.83,.89],j===9?5:13)
    f.panel(x+w*.5,h*.732,z-.083,w*.79,r(.023,.067),M.cloth,tint(ecru,r(.67,.98)))
    f.panel(x+w*.5,h*.223,z-.083,w*.94,.007,M.cloth,tint(tone,1.39))
    x+=w
  }
}
function shelves(f,w,r){
  const a=w/2
  for(let i=0;i<3;i++){
    const y=1.084+.348*i
    f.box(0,y-.013,.428,w,.026,.271,M.wood,wood,.76,1)
    for(const s of sides)f.box(s*(a-.032),y-.037,.414,.047,.025,.288,M.wood,0x493d32,.82,1)
    for(let j=0;j<6;j++){
      const x=(j-2.5)*.401
      if(i<2&&j===3)continue
      if((j+2*i)%4===1){
        f.w.detail(2,()=>spines(f.child(x-.162,y,.411),r))
      }else if((i+j)%3===0){
        f.w.detail(2,()=>parcel(f.child(x,y,.431,.022),r,r(.092,.197),.326,.194,true))
      }else{
        const n=Math.floor(r(4,10))
        let h=0
        for(let k=0;k<n;k++){
          const d=r(.015,.027),dx=r(-.017,.012)
          const g=f.child(x+dx,y+h,r(.412,.437),r(-.063,.052))
          g.box(0,.5*d,0,.297,d,.195,M.cloth,tint(paper,r(.64,.92)),[.59,.64,.85,.94],7)
          f.w.detail(2,()=>{
            g.panel(0,d*.5,-.099,.295,d*.913,M.cloth,bindings[(j+k*5)%bindings.length],.86)
            g.panel(-.076,d*.48,-.1,.075,d*.346,M.cloth,tint(ecru,r(.46,.91)))
          })
          if(k===n-1)g.floor(0,d,0,.297,.195,M.sticker,0xffffff,.75,press(f.w,(j+i)%3))
          h+=d
        }
      }
    }
  }
  for(const x of [-a+.045,.65,a-.041])f.box(x,1.547,.515,.051,1.332,.09,M.wood,wood,.72,1)
}
export function fittings(f,w,r){
  f.w.detail(1,()=>{
    crate(f.child(.158,0,-.148,-.065),r)
    shelves(f,w,r)
    f.w.detail(2,()=>{
      const place=f.child(.804,0,-.118,.061)
      place.box(0,.143,0,.492,.294,.355,M.cloth,0x92744f,[.56,.59,.83,.85],4)
      place.box(0,.302,0,.502,.029,.361,M.cloth,0xaf935e,.92,4)
      place.panel(0,.177,-.179,.039,.286,M.cloth,0x674928)
      place.floor(0,.318,0,.039,.361,M.cloth,0x755637)
      place.face([-.218,.134,-.181],[-.051,.145,-.181],[-.055,.187,-.18],
        [-.221,.178,-.18],M.sticker,0xffffff,.94,press(f.w,26))
      enamel(f.child(.121,.912,.102,-.33))
      accounts(f.child(.475,.912,.096,.142),r)
    })
  })
}
