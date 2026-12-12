import { M, sin, cos, tint, PI } from '../../math.js'
import { press } from './press.js'
import { fittings } from './furnishings.js'
import { door } from './doorstep.js'

const spruce=0x61513d,walnut=0x523a2c,brown=0x775840,leaf=0x4c645b
const steel=0x777268,rust=0x69513e,lead=0x433e36,pewter=0x968c72
const newsprint=0xc2bda8
const sides=[-1,1]
function strip(f,a,b,width,col,m=M.metal){
  const x=b[0]-a[0],y=b[1]-a[1],length=Math.hypot(x,y)||1
  const offset=(v,t)=>[v[0]+t*y/length,v[1]-t*x/length,v[2]]
  f.face(offset(a,-width),offset(b,-width),offset(b,width),offset(a,width),m,col)
}

// The front sheet is bent at the binding, pulled away at the fore-edge
// and allowed to curl down at the lower corners. The UV split follows it.
function cover(f,k,x,y,z,w,h,r,lean,anchor=0){
  const hang=anchor!==0
  const uv=press(f.w,k),shift=r(-.009,.009),bow=r(.003,.009),tilt=hang?r(-.08,.078):r(-.041,.041)
  const skew=hang?r(-.018,.017):0
  const thick=hang?.006:r(.012,.024)
  const p=(u,v,d=0)=>[x+(u-.5)*w+shift*(v-.5)+skew*(1-v),
    y+v*h+(u-.5)*w*tilt*(hang?1:v),z+lean*v+bow*sin(PI*u)-.009*u**4*(1-v)**2+d]
  const col=tint(newsprint,r(.86,1.12))
  for(let j=0;j<2;j++){
    const t=j*.5,q=t+.5
    f.face(p(t,0),p(q,0),p(q,1),p(t,1),M.sticker,0xffffff,
      [j?.94:.84,.96,1,.94],[uv[0]+uv[2]*t,uv[1],uv[2]*.5,uv[3]])
  }
  f.w.detail(2,()=>{
    for(const s of [0,1]){
      f.face(p(s,0),p(s,0,thick),p(s,1,thick),p(s,1),M.cloth,s?col:0x83755f)
      if(hang||s===1)for(let j=0;j<2;j++){
        const a=.5*j,b=a+.5
        f.face(p(a,s),p(b,s),p(b,s,thick),p(a,s,thick),M.cloth,col,s?.94:.58)
      }
    }
    f.face(p(1,0,thick),p(.5,0,thick),p(.5,1,thick),p(1,1,thick),M.cloth,col,.73)
    f.face(p(.5,0,thick),p(0,0,thick),p(0,1,thick),p(.5,1,thick),M.cloth,col,.76)
    const a=p(.032,0,-.001),b=p(.032,.99,-.001)
    strip(f,a,b,.00132,0xc7bfa7,M.cloth)
  })
  // The clamp and hook carry the cover at the same distance it is visible.
  if(hang){
    const [u,v,t]=p(.5,1)
    const g=f.child(u,v,t)
    g.box(0,-.006,.002,.029,.017,.016,M.metal,lead,.94,4)
    g.bar([0,.003,.004],[0,.007,anchor-t],.003,M.metal,pewter,3)
    f.w.detail(2,()=>{
      for(const s of sides)strip(g,[s*.012,.001,-.006],[s*.006,.021,.002],.0018,pewter)
      strip(g,[-.006,.021,.002],[.006,.021,.002],.0018,pewter)
    })
  }
}

function rack(f,r){
  // The steel side rails form two triangles. The shared shelf datum gives
  // each stack a bearing surface and keeps the restraining wire in front.
  const z=y=>-.654+.292*y
  const bottom=.167,step=.246,top=1.708
  const w=.94,a=w/2
  f.barrier(0,-.359,.982,.632)
  for(const s of sides){
    const x=s*a
    f.bar([x,-.019,z(0)],[x,top,z(top)],.015,M.metal,leaf,5)
    f.bar([x,-.022,-.064],[x,top,z(top)+.012],.014,M.metal,rust,5)
    f.bar([x,.129,z(.129)],[x,.129,-.063],.012,M.metal,lead,4)
    f.w.detail(2,()=>{
      for(const t of [z(0),-.064])f.box(x,.018,t,.041,.05,.042,M.metal,0x3b3830,.92,4)
      f.bar([x-.018,top-.022,z(top)],[x+.018,top-.022,z(top)],.022,M.metal,steel,5,.02,true)
    })
  }
  f.bar([-a,top,z(top)],[a,top,z(top)],.013,M.metal,leaf,5)
  for(let j=0;j<6;j++){
    const y=bottom+step*j,t=z(y)
    const paper=j===5
    const count=paper?3:j===0||j===2?4:5
    f.box(0,y-.009,t+.047,w,.018,.107,M.wood,tint(spruce,r(.83,1.17)),.9,1)
    f.box(0,y+.011,t-.004,w+.006,.037,.012,M.metal,leaf,.88,1)
    f.w.detail(1,()=>{
      f.bar([-a,y+.074,z(y+.074)-.013],[a,y+.074,z(y+.074)-.013],.005,M.metal,steel,4)
      f.bar([-a,y+.176,z(y+.176)+.042],[a,y+.176,z(y+.176)+.042],.006,M.metal,lead,4)
      for(const s of sides){
        const x=s*a
        f.bar([x,y+.074,z(y+.074)-.013],[x,y+.074,z(y+.074)+.059],.006,M.metal,steel,3)
        f.bar([x,y+.074,z(y+.074)+.059],[x,y-.009,t+.092],.006,M.metal,lead,3)
        f.bar([x,y+.176,z(y+.176)],[x,y+.176,z(y+.176)+.042],.006,M.metal,lead,3)
      }
    })
    for(let q=0;q<count;q++){
      if(j===1&&q===3)continue
      const u=(q-(count-1)*.5)*.918/count+r(-.005,.005)
      const width=.918/count*r(.896,.965),h=paper?r(.219,.25):Math.min(.239,width*r(1.234,1.353))
      const k=[[10,17,14,6],[20,4,9,0,7],[18,5,23,19],[8,13,21,6,11],[12,22,3,7,10],[2,0,1]][j][q]
      if(paper){
        const id=press(f.w,k)
        f.face([u-width*.5,y,t+.024],[u+width*.5,y,t+.024],[u+width*.5+.006,y+h,t+.085],
          [u-width*.5+.006,y+h,t+.085],M.sticker,0xffffff,[.92,.84,1,.97],
          id)
        f.w.detail(2,()=>{
          for(const s of sides){
            const x=u+s*width*.5
            f.face([x,y,t+.024],[x,y,t+.046],[x+.006,y+h,t+.107],[x+.006,y+h,t+.085],
              M.cloth,newsprint,.87)
          }
          f.floor(u+.006,y+h,t+.096,width,.022,M.cloth,0xb2ad9b)
          f.panel(u+.006,y+h-.005,t+.084,width,.003,M.cloth,0x938675)
        })
      }else cover(f,k,u,y,t+.017+(q%2)*.008,width,h,r,h*.281)
    }
  }
}

// Each cross-section belongs to two adjacent signatures. It is also used
// for the top print, the bowed fold and the thread, so the corners close.
function issue(f,r,k,number,bound){
  const width=.306,depth=.217,heights=[0],offset=[[0,0,0]]
  for(let i=1;i<=number;i++){
    heights.push(heights[i-1]+r(.011,.0165))
    const slack=bound?.17:1
    offset.push([r(-.006,.006)*slack,r(-.006,.007)*slack,r(-.029,.022)*slack])
  }
  const top=heights[number],lift=bound?.002:r(.006,.012),curl=r(-.006,.006)
  const p=(i,u,v)=>{
    const [dx,dz,skew]=offset[i],t=i/number
    const x=width*(u-.5),z=depth*(v-.5)
    const raised=lift*u**4*(1-v)**5+curl*(1-u)**5*(1-v)**4
    const wave=.005*cos((u+.066)*PI*2)+.003*sin(v*4.8)+raised
    return [x+dx+z*skew,heights[i]+wave*t,z+dz+.0026*cos(u*PI)-x*skew]
  }
  const [x,y,du,dv]=press(f.w,k)
  const us=[0,.24,.49,.73,.89,1],vs=[0,.18,.57,1]
  for(let j=0;j<us.length-1;j++){
    const u=us[j],v=us[j+1]
    for(let m=0;m<vs.length-1;m++){
      const a=vs[m],b=vs[m+1]
      f.face(p(number,u,a),p(number,v,a),p(number,v,b),p(number,u,b),M.sticker,0xffffff,
        [.916,.96,.975,.945],[x+du*u,y+dv*a,du*(v-u),dv*(b-a)])
    }
    for(let i=0;i<number;i++){
      const color=tint(newsprint,r(.88,1.042))
      const a=p(i,u,0),b=p(i,v,0),c=p(i+1,v,0),d=p(i+1,u,0)
      f.face(a,b,c,d,M.cloth,color,[.72,.74,.98,.95])
      f.face(p(i,v,1),p(i,u,1),p(i+1,u,1),p(i+1,v,1),M.cloth,color,.84)
      f.w.detail(2,()=>{
        const edge=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t-.0011]
        for(const t of [.08,.63])strip(f,edge(a,d,t),edge(b,c,t),r(.00042,.00091),0x897c65,M.cloth)
      })
    }
  }
  for(const u of [0,1])for(let j=0;j<vs.length-1;j++){
    const v=vs[j],w=vs[j+1]
    for(let i=0;i<number;i++){
      f.face(p(i,u,v),p(i,u,w),p(i+1,u,w),p(i+1,u,v),M.cloth,tint(newsprint,r(.81,1.01)),[.61,.76,.94,.98])
    }
  }
  if(bound)f.w.detail(2,()=>{
    const rope=(a,b)=>f.bar(a,b,.0033,M.cloth,0xa97d43,4)
    const at=(u,v)=>{
      const a=p(number,u,v);a[1]+=.0029
      return a
    }
    for(const u of [.24,.73]){
      for(const v of [0,1]){
        const front=(i)=>{
          const point=p(i,u,v)
          point[2]+=v?.002:-.002
          return point
        }
        for(let i=0;i<number;i++)rope(front(i),front(i+1))
      }
      for(let j=0;j<vs.length-1;j++)rope(at(u,vs[j]),at(u,vs[j+1]))
    }
    for(let j=0;j<us.length-1;j++)rope(at(us[j],.57),at(us[j+1],.57))
    const [u,v,w]=at(.73,.57)
    rope([u-.011,v+.002,w+.009],[u+.012,v+.005,w-.013])
    rope([u-.011,v+.002,w+.009],[u-.041,top+.003,w-.022])
  })
}
function mapPile(f,r){
  // A narrow concertina road atlas. The top copy is not quite closed.
  const folds=5
  for(let j=0;j<folds;j++){
    const t=f.child(r(-.006,.007),j*.007,0,r(-.066,.068))
    t.box(0,.0035,0,.159,.007,.239,M.cloth,j%2?0xc4ad7d:0xb29f73,.94,6)
    if(j<folds-1)t.floor(0,.007,0,.159,.239,M.cloth,0xc7b688,.91)
    else {
      const [u,v,du,dv]=press(f.w,9)
      const pos=(i,q)=>[(i/6-.5)*.159,.007+.0036*(i%2)+.005*(i/6)**4*(1-q),(q-.5)*.239]
      for(let k=0;k<6;k++)t.face(pos(k,0),pos(k+1,0),pos(k+1,1),pos(k,1),M.sticker,0xffffff,
        k%2?.89:1,[u+du*k/6,v,du/6,dv])
    }
  }
}
function frontage(f,w,r){
  const a=w/2
  // Recessed booth, deep work surface and ledge for passers-by.
  const shift=.424,span=w-2*shift
  f.box(shift,.433,.356,span,.862,.135,M.plank,spruce,[.46,.54,.91,.86],4)
  f.box(-a+.388,.48,.209,.777,.856,.273,M.plank,spruce,.74,5)
  f.box(shift,.881,.006,span+.046,.062,.813,M.wood,brown,.96,4)
  f.box(shift,.852,-.395,span+.025,.04,.018,M.metal,steel,.93,1)
  f.barrier(shift,-.206,span+.046,.412)
  for(const s of sides){
    const x=shift+s*(span/2-.111)
    f.box(x,.809,-.081,.071,.082,.599,M.wood,walnut,.89,5)
    for(const b of sides){
      f.bar([x+s*.049,-.009,-.076+b*.257],[x,.798,-.076+b*.161],.043,M.wood,walnut,4)
    }
    f.box(x+s*.033,.277,-.076,.049,.044,.466,M.wood,brown,.82)
  }
  for(const s of sides)f.box(s*(a+.024),1.338,.114,.074,2.576,.328,M.wood,walnut,.91,5)
  f.box(0,2.174,.043,w+.055,.135,.149,M.wood,spruce,.91,1)
  f.box(0,2.417,.005,w+.048,.401,.136,M.shutter,0x626257,.91,1)
  f.box(-.068,2.361,-.115,1.565,.379,.116,M.wood,walnut,.92,1)
  f.panel(-.068,2.361,-.175,1.525,.342,M.sticker,0xffffff,.98,press(f.w,15))
  for(const x of [-.801,.666]){
    for(const y of [2.236,2.49])f.panel(x,y,-.177,.014,.013,M.metal,pewter)
  }
  // Small wire squares are welded to the three sections of the display.
  function grid(x,y,z,span,h){
    f.w.detail(2,()=>{
      const n=Math.ceil(span/.063),m=Math.ceil(h/.073)
      for(let i=0;i<=n;i++)f.panel(x+(i/n-.5)*span,y,z,.004,h,M.metal,0x57574e)
      for(let j=0;j<=m;j++)f.panel(x,y+(j/m-.5)*h,z-.002,span,.0038,M.metal,0x777365)
    })
  }
  grid(shift,.68,-.359,span-.136,.296)
  grid(0,1.968,-.062,w-.052,.347)
  grid(a-.249,1.387,-.046,.446,.856)
  const frame=(u,v,z0,d,h)=>f.box(u,v,z0,d,h,.021,M.metal,0x4c5046,.9,1)
  for(const top of [2.108,1.781])frame(0,top,-.065,w-.034,.019)
  for(const u of [-a+.016,a-.016,a-.476])frame(u,1.527,-.053,.02,1.218)
  for(const v of [.826,.542])frame(shift,v,-.362,span-.081,.024)
  for(const s of sides)frame(shift+s*(span*.5-.045),.677,-.355,.028,.35)
  f.w.detail(1,()=>{
    const top=[11,19,5,4,6,20,0,8,18,13,3,9]
    for(let i=0;i<top.length;i++){
      if(!top[i])continue
      const x=((i+.5)/top.length-.5)*(w-.086)
      const h=r(.226,.314),dep=i%2?.022:0
      cover(f,top[i],x,2.101-h,-.102-dep,r(.178,.214),h,r,.012,-.065)
    }
    const side=[17,23,7,22,10,14]
    for(let i=0;i<3;i++)for(let j=0;j<2;j++){
      const h=r(.245,.316)
      cover(f,side[2*i+j],a-.357+j*.201,1.771-i*.28-h,-.155+.021*i+j*.014,.192,h,r,.019,-.063)
      if(j===0&&i>0)frame(a-.247,1.778-.28*i,-.063,.456,.013)
    }
    const lower=[4,17,12,9,6,20,11,5]
    for(let j=0;j<lower.length;j++){
      const x=shift+((j+.5)/lower.length-.5)*(span-.113)
      const h=r(.242,.302)
      cover(f,lower[j],x,.819-h,-.403+.013*(j%2),r(.178,.211),h,r,.013,-.362)
    }
  })
  fittings(f,w,r)
  f.w.detail(1,()=>{
    const x=a-.704
    f.box(x,1.579,-.079,.335,.184,.036,M.cloth,0xa79b7d,.86,1)
    f.face([x-.159,1.513,-.102],[x+.166,1.472,-.103],[x+.157,1.649,-.099],
      [x-.171,1.684,-.098],M.sticker,0xffffff,.92,press(f.w,16))
    for(const u of [x-.093,x+.089])f.bar([u,1.653,-.088],[u,1.792,-.063],.003,M.metal,rust,3)
    f.box(.037,2.091,.283,1.064,.045,.065,M.metal,steel,.84,1)
    for(const u of [-.392,.372]){
      f.box(u,2.358,.289,.014,.555,.015,M.metal,lead,.79,4)
      f.box(u,2.612,.289,.086,.025,.075,M.metal,steel,.85,2)
    }
    f.box(.032,2.056,.263,.988,.023,.038,M.light,0xe7d8b7,.96,2)
  })
  f.lamp(.03,1.976,.211,.74,.58,2.53)
  f.w.detail(1,()=>{
    for(const [i,x] of [-.266,.073,.408,.747,1.09].entries()){
      if(i===3)mapPile(f.child(x-.024,.912,-.178,.147),r)
      else issue(f.child(x,.912,[-.212,-.19,-.238,0,-.212][i],r(-.07,.071)),
        r,[0,2,1,0,24][i],[3,7,5,0,8][i],i===4)
    }
  })
}
export function newsagent(f,width,r){
  const left=-width/2+.402,right=width/2-1.339
  const w=right-left
  door(f.child(width/2-.777,0,0),r)
  frontage(f.child((left+right)/2,0,0),w,r)
  rack(f.child(left+.298,0,0),r)
}
