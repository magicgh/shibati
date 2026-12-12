import { M, PI, TAU, cos, sin, abs, clamp, tint, rng } from './math.js'
import { pipe, cylinder, turned } from './interiorProps.js'
import { grid } from './fruitSurface.js'
import { colorMix } from './humanMesh.js'
import { ticket } from './marketInk.js'

const ovenX=.321,ovenZ=.012,rack=.381,trayX=-.386,trayZ=-.049
const iron=0x50443b,steel=0x83786a,brass=0x897355,red=0x793225

function barrel(g){
  // The rolled seams and the return on the opening sit above the sides
  // of a full-height, repurposed drum. No table runs through the stove.
  const r=rng(166781),n=36
  const p=(i,y,k=.286)=>{
    const a=i/n*TAU
    return [k*cos(a),y,k*sin(a)]
  }
  for(let j=0;j<8;j++)for(let i=0;i<n;i++){
    const y=-.32+j*.085
    const tone=tint(j>5?0x695d4c:0x817663,.944+.054*cos(i*1.23)+r(-.045,.053))
    g.face(p(i,y),p(i+1,y),p(i+1,y+.085),p(i,y+.085),M.metal,tone,
      [.74,.856,.93,.83],[i/36,y,.0278,.079])
  }
  for(const y of [-.303,-.145,.087,.311]){
    turned(g,0,y,0,[[0,.285,.48],[.007,.296,.78],[.023,.297,1],[.029,.285,1.14]],
      y<0?iron:0x635547,M.metal,n)
  }
  turned(g,0,0,0,[[.333,.286,.58],[.349,.306,.71],[.377,.313,.98],[.386,.306,1.14],
    [.393,.297,.93],[.388,.292,.84],[rack,.289,.67],[rack,.138,.72],
    [.385,.126,.86],[.378,.123,.46],[.313,.117,.31]],0x594735,M.metal,n)
  cylinder(g,0,.304,0,.123,.009,0x2c1e15,M.plain,n)
  g.box(0,rack+.004,.15,.094,.012,.038,M.metal,iron)
  g.bar([-.044,rack+.01,.132],[.044,rack+.01,.132],.009,M.metal,steel,7,.009,true)
  const slot=g.child(.027,.182,-.282,-.095)
  slot.box(0,0,0,.165,.142,.032,M.metal,0x44342c)
  slot.box(0,.001,-.02,.149,.121,.019,M.metal,0x634b39)
  for(let i=-2;i<=2;i++)slot.panel(.021*i,.009,-.03,.012,.062,M.plain,0x261a14)
  slot.bar([-.074,-.048,-.031],[-.074,.047,-.031],.009,M.metal,iron,7,.009,true)
  slot.bar([.063,-.013,-.03],[.102,-.014,-.078],.006,M.metal,steel,6)
  slot.bar([.102,-.017,-.078],[.173,-.017,-.078],.012,M.wood,0x825234,8,.014,true)
  for(const t of [-1,1]){
    pipe(g,[[t*.266,.28,-.086],[t*.311,.285,-.086],[t*.313,.265,.082],[t*.266,.28,.089]],.009,iron,M.metal,7)
  }
  g.w.detail(2,()=>{
    for(let i=0;i<202;i++){
      const a=r(-36,0),y=r(-.294,.31),w=r(.049,.61),h=r(.003,.051)
      const spot=(k,v)=>p(a+k*w,y+v*h,.287)
      g.face(spot(0,0),spot(.91,.176),spot(.657,.549),spot(.414,1),M.metal,
        i%5===0?0x968367:i%3?0x5e4835:0x7d4628)
    }
    for(const i of [6.3,11.79,30.42]){
      for(let j=0;j<16;j++){
        const y=-.295+j*.0383
        const a=p(i,y,.29),b=p(i,y+.006,.29)
        g.bar(a,b,.0071,M.metal,brass,7,.008,1)
      }
    }
  })
}

// Low iron chassis. The axle runs under the oven while the other end
// rests on a separate folding prop. The two levels leave room for fuel.
export function roastFrame(f,s,wheel){
  const h=s.height
  for(const side of [-1,1]){
    const z=side*.263
    f.box(0,.344,z,1.527,.044,.061,M.metal,iron)
    f.bar([-.614,.349,z],[-.677,.018,z],.019,M.metal,iron,6)
    f.box(-.676,.014,z,.103,.027,.072,M.metal,red)
    f.bar([-.296,.339,z],[-.673,.087,z],.013,M.metal,0x60432f,5)
    for(const x of [-.69,-.063,.67]){
      const a=x<0?h+.018:h-.028
      f.bar([x,.348,z],[x,a,z],.021,M.metal,red,6)
      f.box(x,a-.067,z,.061,.055,.063,M.metal,iron)
    }
    f.bar([-.765,h-.061,z],[.756,h-.061,z],.021,M.metal,brass,7,.02,true)
    f.bar([-.792,h-.061,z],[-.562,h-.061,z],.027,M.wood,0x876240,9,.028,true)
    f.w.detail(1,()=>wheel(f.child(.186,.281,side*.342),side))
  }
  for(const x of [-.529,-.104,.578])f.box(x,.364,.002,.05,.027,.594,M.metal,iron)
  f.bar([.691,h-.061,-.271],[.691,h-.061,.271],.021,M.metal,brass,7,.02,true)
  f.bar([.186,.281,-.383],[.186,.281,.383],.028,M.metal,iron,9,.029,true)
  for(const z of [-.231,.231])f.box(.186,.303,z,.127,.063,.077,M.metal,red)
  f.box(0,.367,0,1.511,.018,.607,M.plank,0x77523c)
  f.box(trayX,h-.029,0,.728,.058,.681,M.wood,0x835936)
  f.box(trayX,h-.122,-.304,.698,.164,.022,M.plank,0x704730)
  f.box(trayX,h-.163,.273,.721,.261,.025,M.plank,0x503b29)
  for(const x of [-.705,-.059])f.box(x,h-.161,0,.029,.27,.539,M.wood,0x725340)
  f.w.detail(1,()=>{
    const r=rng(68222)
    for(let j=0;j<19;j++){
      const x=-.649+j%7*.087, y=.413+.06*Math.floor(j/7)
      f.bar([x,y,-.254+r(-.055,.035)],[x+.014,y+.019,.157],
        .039,M.bark,0x493c32,7,.037,true)
    }
  })
  ticket(f.child(-.414,h-.155,-.337),'roast',.476,.259,.025,.119,25132)
  f.box(-.427,h-.107,-.325,.419,.089,.028,M.wood,0x5b452f)
  barrel(f.child(ovenX,h,ovenZ))
}

function tuber(g,seed,cooked,split=false){
  const r=rng(seed),L=r(.113,.154),R=r(.035,.046),phase=r(0,TAU)
  const skin=cooked?colorMix(0xa14a25,0x55291c,r(0,.65)):colorMix(0x975235,0x87323e,r(.18,.78))
  const rings=[.028,.631,.862,.979,1,.924,.844,.55,.029]
  const n=14,point=(t,v,k=0)=>{
    const a=TAU*t,c=cos(a),s=-sin(a)
    const low=Math.min(7,Math.floor(v*8))
    const radius=R*(rings[low]+(rings[low+1]-rings[low])*(8*v-low))
    const q=radius*(1+.051*cos(a*3+phase+5*v)+.028*sin(a*5+v*19))+k
    return [q*c+.009*sin(PI*v+phase),R+q*s+.028*(v-.5)**2,(v-.5)*L]
  }
  grid(g,n,8,M.skin,skin,(u,v,i,j)=>{
    const p=point(u,v)
    const shade=.78+.34*(-sin(TAU*u))
    const black=cooked?clamp(.18+r(-.2,.49)+.16*cos(i*.7+j)):r(.04,.47)
    const raw=tint(skin,r(.92,1.05)),burn=colorMix(raw,0x28150d,black)
    return [...p,shade,(j===0||j===8)&&r()<.65?0xdf994b:burn]
  },true)
  g.w.detail(2,()=>{
    const rand=rng(5124+seed)
    for(let i=0;i<42;i++){
      const t=rand(.494,.996),v=rand(.08,.852)
      const p=(a,b)=>point(t+a,v+b,.0012)
      const w=rand(.005,.037),s=rand(.02,.125)
      g.face(p(0,0),p(.003,s),p(w,s*.74),p(w*.66,.014),M.skin,
        cooked?(i%4===0?0xce7730:0x382116):(i%3?0xa86542:0x5d2d23),[.76,.91,1.15,.64])
    }
  })
  if(!split)return
  // A ragged split exposes two planes of yellow flesh under the curled skin.
  const x=(i,k,d)=>{
    const v=.145+.071*i
    const t=.732+(.007+.069*sin(PI*i/10))*k+.018*sin(i*7+seed)
    const p=point(t,v,.002)
    p[1]+=d
    return p
  }
  for(let j=0;j<10;j++)for(const k of [-1,1]){
    const tip=(i,a,h)=>x(i,k*a,h*(.71+.29*sin(i*4+phase)))
    g.face(tip(j,0,.001),tip(j+1,0,.001),tip(j+1,1,.008),tip(j,1,.008),
      M.skin,tint(j%3?0xffaa27:0xffcf57,r(.88,1.19)),[.83,.91,1.18,1.05])
    g.face(tip(j,1,.008),tip(j+1,1,.008),tip(j+1,1.34,0),tip(j,1.34,0),
      M.skin,tint(0xa6411a,r(.7,1.17)))
  }
}

// Pale inner leaves fold back from roasted waxy maize. Kernel crowns are
// raised independently, with an occasional charred plaque on the hot side.
function cob(f,seed,husk){
  const r=rng(seed),phase=r(0,PI),R=r(.027,.032),l=r(.161,.185)
  const sections=husk?12:26,rows=husk?5:36
  const p=(u,v,extra)=>{
    const a=TAU*u+.17*v
    const k=R*(1.026-.327*v**3-.133*(1-v)**11)+extra
    return [k*cos(a)+.004*v*v,R+k*-sin(a)+.007*v*v,l*(v-.5)]
  }
  grid(f,sections,rows,M.skin,0xe9b45f,(u,v,i,j)=>{
    const crown=i%2&&j%2
    const tone=husk?0xd0ca7b:crown?(sin(i*.431+j*.35+phase)>.945?0x9b4d1f:0xffcf5b):0xe49b37
    const pt=p(u,v,husk?0:crown?.0018:-.0015)
    return [...pt,(husk?1:crown?1.16:.78)*(.866-.17*sin(TAU*u)),tint(tone,r(.91,1.105))]
  },true)
  for(const v of [0,1])for(let j=0;j<16;j++){
    const q=p(j/16,v,0),k=p((j+1)/16,v,0)
    const a=[.004*v,R+.007*v,l*(v-.5)]
    f.face(q,k,a,a,M.skin,v?0xd6b869:0xc9bb80)
  }
  const leaves=husk?7:2
  for(let i=0;i<leaves;i++){
    const t=husk?i/leaves:.263+i*.231,end=husk?r(.82,1.14):r(.16,.34)
    const base=tint(i%2?0xaeaf65:0xced17d,r(.82,1.12))
    const leaf=(j,k)=>{
      const v=j/7,h=v*end
      const span=.139*(1-v**2.84)
      const q=p(t+k*span+.044*sin(v*5+phase),h,.004+.00048*i-.002*abs(k))
      q[0]+=.027*v**5*cos(phase+i)
      q[1]+=.025*v**5
      return q
    }
    for(let j=0;j<7;j++)for(const side of [-1,1]){
      f.face(leaf(j,0),leaf(j+1,0),leaf(j+1,side),leaf(j,side),M.ficus,base,
        side>0?[1,1.18,.78,.61]:[.92,1.17,.97,.71])
    }
  }
  f.bar([0,R,-.47*l],[0,R,-.57*l],.019,M.wood,0xb6a469,8,.013,true)
  for(let i=0;i<6;i++){
    f.wire([0,R+.01,.47*l],[r(-.017,.017),R-.008,r(.09,.117)],-.019,.001,0x945f2c,4)
  }
}

// A continuous cotton liner, folded over the two long rails. The cloth
// clears the wood even at the lowest point of a wrinkle. The ends tuck
// inside the short rails so that no cloth faces pass through a corner.
function clothTray(g){
  const n=56
  g.box(0,.0395,0,.658,.079,.464,M.wood,0x705333)
  const width=.606
  const base=.085
  const thread=i=>[0x7a9791,0x839994,0x5f8584,0x688886,0x859c97,0x6c8b83][(i+Math.floor(i/4))%6]
  for(const s of [-1,1]){
    g.box(.318*s,.075,0,.026,.142,.422,M.wood,0x946a49)
    g.box(0,.076,s*.223,.656,.142,.023,M.wood,0x8b6442)
    // The inside shoulder crests before z=.2115, then falls only after
    // z=.2345. Folds become loose below the outside edge of the rail.
    const point=(i,j)=>{
      const u=i/n,x=width*(u-.5),a=TAU*u
      const wave=.64*sin(7*a+s)+.25*sin(13*a+.8)+.11*cos(19*a)
      const drop=.019*cos(3*a+1.5*s)+.007*sin(9*a+s)
      const rows=[[0,base],[.172,base],[.188+.002*wave,.087],
        [.196+.003*wave,.101],[.202+.003*wave,.138],
        [.206+.002*wave,.151+.002*wave],[.214,.154+.002*wave],
        [.232,.154+.002*wave],[.239+.001*wave,.151+.002*wave],
        [.244+.003*wave,.142],[.249+.006*wave,.112+.4*drop],
        [.256+.011*wave,.077+drop],[.254+.011*wave,.071+drop]]
      const [z,h]=rows[j]
      return [x,h,s*z]
    }
    const geometry=Array.from({length:n+1},(_,i)=>Array.from({length:13},(_,j)=>point(i,j)))
    const r=rng(s>0?11348:13629)
    for(let i=0;i<n;i++){
      const a=geometry[i],b=geometry[i+1]
      for(let j=0;j<12;j++){
        const hem=j===11
        const col=hem?0x809d95:i%14===2||i%14===3?0xb3b6a3:thread(i)
        const light=j===0?.75:j<4?.84:j<9?1:.89
        g.face(a[j],b[j],b[j+1],a[j+1],M.cloth,col,light,
          [i/n*2.2,.01+j*.076,2.2/n,.076])
      }
      if(s<0&&i%3===1)g.bar(a[12],[a[12][0]+r(-.003,.003),a[12][1]-r(.002,.008),a[12][2]-.002],.00056,M.cloth,0xbabdad,3)
    }
  }
  g.w.detail(2,()=>{
    const r=rng(11348)
    for(let i=0;i<59;i++){
      const x=r(-.28,.281),z=r(-.16,.148),l=r(.003,.019),w=r(.001,.009)
      g.face([x,.0858,z],[x+w,.088,z+l*.44],[x+.001,.087,z+l],[x-w,.086,z+l*.37],
        M.skin,i%3?0x5f341e:0xcbb777)
    }
  })
}

function tongs(f){
  const g=f.child(.718,0,.01,.09)
  const steel=0x8f8776
  // Pair of flat jaws hangs from a separate hook on the right side.
  g.bar([-.024,-.06,0],[.013,-.012,0],.007,M.metal,iron,6)
  g.bar([.013,-.012,0],[.013,.011,0],.007,M.metal,brass,6,.008,1)
  for(const k of [-1,1]){
    g.bar([0,0,0],[0,-.221,k*.028],.006,M.glass,steel,6)
    g.box(0,-.243,k*.028,.024,.051,.007,M.metal,steel)
    g.bar([0,-.024,k*.003],[0,-.109,k*.014],.009,M.wood,0x6d4122,6)
  }
}

function lid(g,open){
  const lid=g.child(0,rack+.006,open?.276:0)
  const p=(a,k,h)=>{
    const y=open?1.033:0,z=k*.148*sin(a)+.148
    return [k*.148*cos(a),z*sin(y)+h*cos(y),z*cos(y)-h*sin(y)-.148]
  }
  for(let j=0;j<28;j++){
    const a=TAU*j/28,b=TAU*(j+1)/28
    lid.face(p(a,1,0),p(b,1,0),p(b,1,.009),p(a,1,.009),M.metal,iron)
    lid.face(p(a,1,.009),p(b,1,.009),p(b,.001,.009),p(a,.001,.009),M.metal,
      tint(0x463126,1+.086*sin(j*2.48)))
  }
  const l=p(PI,.29,.009),u=p(0,.29,.009)
  const top=p(0,.29,.046),back=p(PI,.29,.046)
  pipe(lid,[l,back,top,u],.008,steel,M.metal,6)
  lid.bar(back,top,.013,M.wood,0x684028,8,.013,1)
}

export function roastStock(f,c,remaining,open,steam){
  const oven=f.child(ovenX,0,ovenZ)
  lid(oven,open)
  if(!open)return
  const maize=c.month>=5&&c.month<=8
  const r=rng(43812+c.index),tray=f.child(trayX,.001,trayZ)
  const amount=5+Math.round(remaining*10)
  clothTray(tray)
  for(let j=0;j<amount;j++){
    const upper=j>=10
    const dx=upper?[2,1,3,0,2][j-10]:j%5
    const x=(dx-(upper?1.5:2))*.112+r(-.007,.007)
    const z=(upper?j===14||j===13||j===11?-1:1:j<5?1:-1)*(maize?.089:.094)+r(-.003,.003)
    const lift=upper?maize?.046:.054:0
    const g=tray.child(x,.087+lift,z,(j%3===1?PI:0)+r(-.188,.196)+(upper?.136:0))
    if(maize&&j%5!==3)cob(g,c.index*53+j,true)
    else tuber(g,c.index*114+j,false)
  }
  tongs(f)
  cylinder(oven,0,.313,0,.118,.002,0xae4a18,M.night,23)
  for(let j=0;j<15;j++){
    const d=.026*Math.sqrt(j),a=j*2.4
    cylinder(oven,d*cos(a),.316,d*sin(a),r(.013,.031),r(.005,.016),j%3?0x4e3426:0x942b0c,M.plain,6,.016)
  }
  // Keep a gap for the lid hinge at the back of the drum.
  const n=4+Math.round(remaining*3)
  for(let j=0;j<n;j++){
    const a=PI*1.5+[0,-1,1,-2,2,-3,3][j]*.789+r(-.031,.031)
    const d=r(.208,.231),x=d*cos(a),z=d*sin(a)
    const g=oven.child(x,rack,z,-a+r(-.123,.126))
    if(maize&&(j===0||j===4))cob(g,c.index*73+j,false)
    else tuber(g,c.index*91+j,true,j<3)
  }
  steam.push({pos:oven.at(0,rack+.054,-.056),radius:.061,weight:.189,heat:'stove'})
}
