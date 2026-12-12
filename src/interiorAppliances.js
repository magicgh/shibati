import { M, ink, tint } from './math.js'
import { anchor, pipe, cylinder, trim } from './interiorProps.js'

// Width is the outer plastic shell of the set. The CRT tube projects back
// toward +Z. The optional animated rectangle fits entirely inside the bezel.
function television(f,x,y,z,w=.754,c=0x585b58,active=false){
  const q=f.child(x,y,z),face=q.child(0,0,-.283*w)
  const dark=tint(c,.62),rubber=0x292929
  q.box(0,.067*w,0,.869*w,.125*w,.479*w,M.plain,rubber)
  q.box(0,.376*w,-.185*w,w,.677*w,.194*w,M.plain,c)
  q.box(0,.378*w,.156*w,.653*w,.438*w,.304*w,M.plain,dark)
  q.box(0,.367*w,-.071*w,.985*w,.623*w,.047*w,M.plain,dark)
  for(let t of [-1,1]){
    q.face([t*.484*w,.061*w,-.057*w],[t*.484*w,.675*w,-.057*w],[t*.321*w,.589*w,.121*w],[t*.321*w,.166*w,.121*w],M.plain,dark)
    if(t>0)q.face([-.482*w,.675*w,-.057*w],[.482*w,.675*w,-.057*w],[.321*w,.589*w,.121*w],[-.321*w,.589*w,.121*w],M.plain,c)
  }
  const px=-.041*w,py=.388*w
  face.panel(px,py,-.001,w*.817,w*.587,M.plain,rubber)
  trim(face,px,py,-.013,w*.811,w*.583,.016,tint(c,.79),M.plain)
  const width=w*.748,height=w*.532
  if(active)face.panel(px,py,-.021,width,height,M.glass,0x283133,[.6,.6,1.31,1.12])
  else{
    // The older sets in the repair shop still have convex faceplates.
    const point=(i,j)=>{
      const u=i/3-1,v=j/2-1
      return [px+u*width*.5*(1-.038*v**4),py+v*height*.5*(1-.046*u**4),-.026-.028*(1-.82*u*u)*(1-.64*v*v)]
    }
    for(let j=0;j<4;j++)for(let i=0;i<6;i++){
      const shade=[.62,.706,.79,1.12,.86]
      face.face(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),M.glass,0x2f3d40,[shade[j],shade[j],shade[j+1],shade[j+1]],[i/6,j/4,1/6,.25])
    }
  }
  face.panel(w*.419,py+.022*w,-.003,.106*w,.538*w,M.mesh,0x777b71,1,[0,0,.61,2.74])
  face.panel(0,.081*w,-.002,w*.096,.018*w,M.plain,0xb6ac8c)
  for(let i=0;i<5;i++){
    face.box(w*(.159+i*.035),.078*w,-.009,.026*w,.013*w,.015,M.plain,0x32332f)
  }
  face.box(.415*w,.114*w,-.01,.051*w,.044*w,.016,M.plain,dark)
  face.panel(.387*w,.171*w,-.004,.012,.005,active?M.night:M.plain,0xc73016)
  if(active)anchor(face,'home','tv',px,py,-.024,{width,height})
  f.w.detail(2,()=>{
    for(let j=0;j<10;j++)q.floor((j-4.5)*.03*w,.715*w,-.146*w,.014*w,.089*w,M.plain,rubber)
    q.wire([.204*w,.176*w,.252*w],[.461*w,.064,.091*w],.085,.006,ink,7)
    for(let t of [-1,1])face.panel(w*.419,py+w*(.022+.224*t),-.005,.092*w,.006*w,M.plain,0x252929)
  })
}

function radio(f,x,y,z,w=.586){
  const q=f.child(x,y,z),c=0x494948,b=0x232524,cream=0xbab4a5
  q.box(0,w*.239,0,w,.437*w,.305*w,M.plain,c)
  q.box(0,w*.067,0,.926*w,.129*w,.259*w,M.plain,b)
  q.panel(0,.238*w,-.155*w,.962*w,.401*w,M.plain,b)
  q.panel(0,.372*w,-.158*w,.898*w,.071*w,M.plain,cream)
  q.panel(-.16*w,.372*w,-.16*w,.004,.058*w,M.plain,0x992b21)
  q.box(0,.191*w,-.168*w,.306*w,.231*w,.032*w,M.plain,c)
  q.panel(0,.201*w,-.189*w,.226*w,.091*w,M.glass,0x504a40)
  for(let t of [-1,1]){
    const u=.317*w*t,h=.198*w
    q.bar([u,h,-.152*w],[u,h,-.184*w],.144*w,M.plain,c,14,.142*w,1)
    q.bar([u,h,-.183*w],[u,h,-.192*w],.127*w,M.mesh,0x252529,14,.127*w,1)
    q.bar([u,h,-.192*w],[u,h,-.198*w],.041*w,M.plain,0x42413e,9,.041*w,1)
    q.box(t*.392*w,.498*w,0,.029*w,.117*w,.035*w,M.plain,b)
    q.bar([t*.061*w,.201*w,-.19*w],[t*.061*w,.201*w,-.194*w],.022*w,M.plain,0xada795,8,.022*w,1)
  }
  q.box(0,.561*w,0,.81*w,.033*w,.043*w,M.plain,b)
  f.w.detail(2,()=>{
    for(let j=0;j<6;j++){
      q.box((j-2.5)*.052*w,.462*w,-.068*w,.042*w,.03*w,.095*w,M.plain,j===0?0x913522:cream)
    }
    for(let j=0;j<15;j++)q.panel((j-7)*.056*w,.362*w,-.164*w,.002,.024*w,M.plain,b)
  })
}

function taskLight(f,x,y,z,c=0x366459){
  const p=f.child(x,y,z)
  cylinder(p,0,0,0,.11,.039,c,M.plain,12,.083)
  for(let t of [-1,1]){
    pipe(p,[[t*.016,.032,0],[t*.016,.287,.048],[.215+t*.016,.454,-.06]],.007,0x67564a)
  }
  p.bar([-.029,.287,.048],[.029,.287,.048],.021,M.plain,ink,7,.021,true)
  p.bar([.205,.444,-.061],[.257,.361,-.121],.043,M.plain,c,12,.121,true)
  p.bar([.256,.362,-.12],[.266,.346,-.133],.109,M.light,0xffda96,12,.089,1,.71)
  p.lamp(.269,.25,-.138,.819,.726,1.25)
}

export { television, radio, taskLight }
