import { dyes, fleck } from './surfaces.js'
import { M, PI, TAU, sin, cos, tint, rng } from '../../math.js'

const bronze=0x86683c,iron=0x584333
// Dried rust fan or salt bloom. The strips share a grain origin with the
// underlying wall. The narrowest runnels have their own crooked ends.
function leak(f,r,x,y,w,h,c,mat) {
  const scale=mat===M.brick?2.45:3.5
  for(let i=0;i<16;i++){
    const a=r(-.5,.5),d=h*r(.21,1)*(1-Math.abs(a)*1.31)
    const b=x+a*w,depth=-.00113-i*.000104,dx=r(-.026,.031)
    const k=w*r(.005,.034),u=y-d
    const coords=[[b+dx-k*.46,u],[b+dx+k*.37,u+r(.008,.039)],[b+k,y],[b-k,y]]
    f.face(...coords.map(([X,Y])=>[X,Y,depth]),mat,tint(c,r(.94,1.056)),[.98,.97,.66,.71],coords.flatMap(p=>p.map(v=>v/scale)))
  }
}
function flake(f,r,x,y,a,b) {
  // Trace adjacent strips of damaged lime down the brick courses. Short
  // ledges occur on mortar boundaries. One edge keeps traces of old putty.
  const n=23,kink=r(-.44,.51),phase=r(0,TAU)
  let left=.81,right=.7
  const row=i=>{
    const t=i/n,p=sin(PI*t)**.64,offset=(t-.5)*kink+.087*cos(phase+t*7.1)
    const span=a*(.07+.761*p)
    const cx=x+offset*a
    left=.621*left+.379*r(.49,1.16)
    right=.57*right+.43*r(.45,1.09)
    return [cx-span*left,cx+span*right,y+b*(1-2*t),r(.002,.011)]
  }
  const lay=(coords,m,c,ao)=>{
    const d=m===M.brick?2.45:3.5
    f.face(...coords,m,c,ao,coords.flatMap(v=>[v[0]/d,v[1]/d]))
  }
  let prev=row(0)
  for(let i=1;i<=n;i++){
    const next=row(i),z=-.00217
    const [l,u,v]=prev,[a,b,h]=next
    lay([[a,h,z],[b,h,z],[u,v,z],[l,v,z]],M.brick,0x876950,[.67,.76,.77,.68])
    for(const s of [-1,1]) {
      const x=s<0?a:b,t=s<0?l:u
      lay([[x,h,z],[x+s*next[3],h,z-.00057],[t+s*prev[3],v,z-.00057],[t,v,z]],
        M.concrete,i%4?0x887a63:0x6b6352,i<9?.61:.77)
      if(r()<.7) {
        const e=r(.011,.034),d=r(.002,.014)
        lay([[x+s*e,h,z-.00072],[x+s*(e+d),h,z-.00072],[t+s*(e+d),v,z-.00072],[t+s*(e+d*.58),v,z-.00072]],
          M.peel,r()<.28?0xa89d81:0x71634e,r(.64,.96))
      }
    }
    prev=next
  }
}
function hairline(f,r,x,y,len,s) {
  let a=[x,y,-.00281]
  for(let j=0;j<13;j++) {
    const u=j/13,v=(j+1)/13,k=.0058-.003*u
    const b=[a[0]+r(-.039,.033)+s/13,y-v*len,-.00281]
    f.face(a,[a[0]+k,a[1],a[2]],[b[0]+k*.94,b[1],b[2]],b,M.plain,0x574c3d,[.82,.72,.77,.82])
    a=b
  }
}

function tap(g,r) {
  const main=0x716752,w=g.w
  g.bar([-.719,.319,-.049],[0,.319,-.049],.018,M.metal,main,6)
  g.bar([-.719,.306,-.049],[-.719,.306,.057],.022,M.metal,iron,6)
  g.bar([0,.301,-.049],[0,.778,-.049],.018,M.metal,main,7)
  g.bar([0,.761,-.033],[0,.761,-.244],.021,M.metal,0x796e58,7)
  g.bar([0,.761,-.197],[0,.761,-.262],.029,M.metal,bronze,8)
  g.bar([0,.761,-.249],[0,.761,-.308],.018,M.metal,bronze,7)
  g.bar([0,.778,-.304],[0,.707,-.304],.017,M.metal,bronze,8,.019,1)
  w.detail(2,()=>{
    g.bar([0,.744,-.229],[0,.837,-.229],.011,M.metal,bronze,7,.009)
    g.bar([0,.779,-.229],[0,.806,-.229],.021,M.metal,main,6)
    g.bar([-.055,.836,-.239],[.056,.836,-.219],.012,M.metal,0x8b412f,6,.012,true)
    g.bar([0,.724,-.304],[0,.721,-.304],.017,M.metal,0x887354,9,.023)
    g.bar([0,.721,-.304],[0,.713,-.304],.023,M.metal,0x887354,9,.018)
    g.bar([0,.707,-.304],[0,.706,-.304],.013,M.plain,0x201f1b,7,.013,1)
    for(const x of [-.593,-.248,0]) {
      const y=x===0?.613:.319
      g.box(x,y,-.021,.061,.082,.047,M.metal,iron,.84,1)
      const a=x===0?[0,y-.014,-.049]:[x-.014,y,-.049],b=x===0?[0,y+.014,-.049]:[x+.014,y,-.049]
      g.bar(a,b,.024,M.metal,0x8a816e,6)
    }
    leak(g,r,-.728,.328,.214,.313,0x82725d,M.brick)
  })
}
function bucket(g,r) {
  // A chipped plastic pail inside an old stone splash tray. Leave a thin
  // return under the rolled lip. The bail pivots around the trunnions.
  const color=0xb5715b,H=.334
  const wall=(y,t,b,d,c,m=M.plain,cap=false,ao=1)=>g.bar([0,y,0],[0,t,0],b,m,c,18,d,cap,ao)
  wall(.004,H,.125,.168,color,M.plain,false,[.68,.69,.93,.97])
  wall(0,.012,.129,.1255,0x814634)
  wall(.307,.338,.175,.178,0xc2876d)
  wall(.338,.345,.178,.162,0xd59e7f)
  wall(.345,.147,.162,.137,0x8e5443)
  wall(.146,.148,.137,.137,0x474b3d,M.glass,1)
  g.w.detail(2,()=>{
    wall(.318,.329,.18,.177,0xb27059)
    wall(.286,.292,.164,.166,0xb97c61)
    for(const s of [-1,1]){
      g.bar([s*.146,.287,0],[s*.185,.287,0],.02,M.plain,0x99523d,6,.018,1)
      g.bar([s*.178,.287,0],[s*.188,.287,0],.009,M.metal,0x5d5e50,6,.009,1)
    }
    const p=t=>[.187*cos(t),.287-.113*sin(t),-.153*sin(t)]
    for(let i=0;i<14;i++) {
      const a=i*PI/14,b=(i+1)*PI/14,k=i===6||i===7
      g.bar(p(a),p(b),k?.008:.0035,M.metal,k?0x805138:0x59564c,4)
    }
    // Fine chalky scratches and flecks around the sun-bleached face.
    g.w.detail(3,()=>{
      for(let i=0;i<42;i++) {
        const y=r(.015,.306),a=r(PI*1.191,PI*1.76)
        const l=r(.004,.035),h=r(.002,.018)
        const pt=(u,v)=>fleck(g,u,v,.125+.043*(v-.004)/.33,18)
        g.face(pt(a,y),pt(a+l,y),pt(a+l*2.78,y+h),pt(a+l*2.4,y+h),M.plain,i%3?0xd29976:0x86402f,.803)
      }
    })
  })
}
function wash(g,r) {
  g.barrier(-.056,-.357,.813,.688)
  g.w.detail(1,()=>{
    g.box(-.056,.009,-.357,.81,.067,.685,M.stone,0x675d49,.79,4)
    g.floor(-.056,.044,-.357,.698,.591,M.concrete,0x4e4d43,.62)
    for(const s of [-1,1]){
      g.box(-.056+s*.373,.074,-.359,.067,.086,.697,M.block,0x7f7763,.84,4)
      g.box(-.055,.07,-.358+.31*s,.686,.074,.068,M.block,s<0?0x756e5d:0x686557,.82,4)
    }
    tap(g,r)
    g.w.detail(2,()=>bucket(g.child(.037,.044,-.365,-.17),r))
    g.w.detail(2,()=>{
      // Broken bar of yellow laundry soap resting on the end of the curb.
      const q=g.child(-.42,.117,-.286,.064)
      q.box(0,.013,0,.057,.026,.134,M.cloth,0xbda760,.91,4)
      q.box(.001,.028,0,.043,.005,.117,M.cloth,0xb09b56,.87,4)
      for(let j=0;j<4;j++)q.floor(0,.031,-.028+j*.018,.031,.003,M.cloth,0x948044,.9)
      for(let j=0;j<6;j++)g.box(-.297,.045,-.253-.036*j,.116,.003,.014,M.metal,0x282722)
    })
  })
}

function meter(f,r){
  const q=f.child(.658,1.506,-.029)
  q.w.detail(1,()=>{
    q.box(0,0,.004,.274,.404,.104,M.metal,0x505248,.93,1)
    q.box(0,.008,-.049,.242,.369,.031,M.metal,0x747769,.86,1)
    q.panel(0,.076,-.067,.147,.118,M.glass,0x34362d,.91)
    q.box(0,.214,-.016,.303,.022,.151,M.metal,0x736452,.88)
    const bends=[[.039,.19,.011],[.04,.742,.011],[-.048,.918,.01],[-.515,1.157,-.031]]
    for(let i=1;i<bends.length;i++)q.bar(bends[i-1],bends[i],.011,M.metal,0x635a4d,5)
    q.wire([-.033,.199,.011],bends[2],.017,.006,0x302c28,3)
    q.wire(bends[2],bends[3],.039,.007,0x312a25,4)
    q.w.detail(2,()=>{
      q.panel(0,.078,-.07,.134,.091,M.sign,0xffffff,.9,dyes(q,'meter')())
      for(const s of [-1,1])for(const h of [-.142,.132]) {
        const x=.103*s
        q.bar([x,h,-.063],[x,h,-.07],.005,M.metal,iron,5,.005,1)
        if(s===-1)q.box(x-.019,h,-.064,.032,.027,.027,M.metal,0x584136)
      }
      for(let i=0;i<4;i++)q.panel(-.018,-.036-i*.024,-.0662,.128,.008,M.plain,0x312d23)
      q.box(.076,-.069,-.075,.028,.082,.019,M.metal,0x4a3d2b)
      q.bar([.07,-.108,-.081],[.082,-.174,-.087],.0027,M.metal,0x624f35,4)
      q.box(.083,-.165,-.088,.016,.014,.018,M.metal,0x877460)
      leak(f,r,.68,1.311,.246,.336,0x927865,M.peel)
    })
  })
}

export function traces(f,seed,X){
  const r=rng(seed^810788)
  wash(f.child(-2.617,0,0),r)
  meter(f,r)
  f.w.detail(2,()=>{
    leak(f,r,-X+.176,5.541,.331,2.534,0x827d6a,M.peel)
    leak(f,r,-1.288,5.501,.496,1.441,0x92866b,M.peel)
    leak(f,r,3.377,2.691,.647,1.781,0x909080,M.peel)
    leak(f,r,2.104,.901,1.367,.454,0x948f7e,M.peel)
    flake(f,r,3.34,1.349,.251,.368)
    flake(f,r,.514,.713,.185,.226)
    hairline(f,r,2.905,2.3,.687,.231)
    hairline(f,r,.817,1.021,.452,-.11)
  })
}
