import { M, TAU, sin, cos, tint, blend, mix, unit, sub, plus, times, cross, uphill } from '../../math.js'
import { drive, steer, axle } from './running.js'

const pair=[-1,1], metal=M.metal, tarnish=0x77746a, steel=0xaaa493
const rust=0x724631, iron=0x413f39, tyre=0x292929
function tube(f,points,r,col,m=metal,n=5){
  // Project the previous section onto the bend's bisector. Sharing each
  // cross-section keeps even a tight turn seamless at hand level.
  let U,prev,norms,len=0
  for(let i=0;i<points.length;i++){
    const p=points[i],a=unit(sub(p,points[Math.max(0,i-1)]))
    const b=unit(sub(points[Math.min(i+1,points.length-1)],p))
    const axis=unit(plus(a,b)),V=unit(cross(axis,U||(Math.abs(axis[1])>.91?[1,0,0]:uphill)))
    U=cross(V,axis)
    const row=[],ns=[],d=i?Math.hypot(...sub(p,points[i-1])):0
    for(let j=0;j<=n;j++){
      const t=j*TAU/n,rad=plus(times(U,cos(t)),times(V,sin(t)))
      row.push(f.at(...plus(p,times(rad,r))))
      ns.push(f.dir(rad))
      if(i&&j)f.w.emit(prev[j-1],prev[j],row[j],row[j-1],m,col,1,
        [.423+r*TAU*(j-1)/n,.22+len,TAU*r/n,d],[norms[j-1],norms[j],ns[j],ns[j-1]])
    }
    len+=d;prev=row;norms=ns
  }
}

// A broad sprung leather saddle drawn in transverse sections, with a low
// saddle nose, a distinct rolled edge, and a raised rear cantle.
function saddle(f){
  const profile=[
    [-.017,.035,.956],[-.004,.083,.951],[.038,.103,.941],[.087,.095,.932],
    [.146,.058,.923],[.189,.033,.922],[.245,.026,.927],[.258,.012,.924]
  ]
  const row=(i,t)=>{
    const [z,w,h]=profile[i]
    return [w*cos(t),h+.022*sin(t)+.01*Math.pow(Math.abs(cos(t)),4),z]
  }
  const n=10
  for(let i=1;i<profile.length;i++)for(let j=0;j<n;j++){
    const a=TAU*j/n,b=TAU*(j+1)/n
    const c=j===0||j===4?0x543a2a:j<5?0x432e27:0x251e1b
    f.w.detail(j<5||i===6&&j>=7?0:1,()=>f.face(row(i-1,a),row(i-1,b),row(i,b),row(i,a),M.detail,c))
  }
  for(const s of pair)f.w.detail(s<0?1:0,()=>{
    tube(f,[[s*.068,.838,.048],[s*.014,.843,.116],[s*.022,.863,.196],[s*.014,.918,.226]],.0055,iron)
  })
  f.w.detail(1,()=>{
    for(const i of [0,profile.length-1])for(let j=1;j<n/2;j++){
      f.face(row(i,0),row(i,TAU*(2*j-1)/n),row(i,TAU*2*j/n),row(i,TAU*(2*j+1)/n),M.detail,0x3f2c24)
    }
    for(const s of pair){

      f.bar([s*.068,.831,.048],[s*.068,.839,.048],.022,metal,iron,8,.024,1)
      f.bar([s*.07,.927,.051],[s*.07,.914,.051],.023,metal,iron,8,.02,1)
      f.w.detail(2,()=>{
        let prev
        for(let i=0;i<=24;i++){
          const a=i*TAU/7.2,r=.018+.004*sin(i*.132)
          const p=[s*(.068+r*cos(a)),.836+.082*i/24,.049+r*sin(a)]
          if(prev)f.bar(prev,p,.0036,metal,tarnish,4)
          prev=p
        }
        for(const j of [1,2,4,6]){
          const [z,w,h]=profile[j]
          f.bar([s*(w-.006),h+.008,z],[s*(w+.002),h+.008,z],.0042,metal,0xa18764,6,.0038,1)
        }
      })
    }
    f.bar([-.048,.844,.11],[.048,.844,.11],.014,metal,tarnish,6,.014,true)
  })
}

function controls(f,paint){
  const top=[0,.924,.673],chin=[0,.718,.739],joint=[0,.996,.695]
  f.bar(chin,top,.027,metal,paint,8,.027,1)
  tube(f,[[0,.918,.675],[0,.997,.648],joint],.014,steel,metal,7)
  f.bar([-.101,.996,.695],[.101,.996,.695],.0125,metal,tarnish,7)
  for(const s of pair){
    const hub=[.05*s,.332,steer]
    tube(f,[hub,[s*.052,.394,.847],[s*.048,.506,.803],[s*.036,.698,.747]],.0135,paint,metal,7)
    f.bar([s*.036,.69,.747],chin,.018,metal,tarnish,6)
    tube(f,[[s*.1,.996,.695],[s*.173,1.018,.699],[s*.231,1.067,.67],[s*.259,1.077,.625]],.012,tarnish,metal,5)
    f.bar([s*.258,1.077,.628],[s*.31,1.074,.512],.018,M.detail,tyre,6,.02,true)
    f.w.detail(2,()=>{
      f.bar([s*.048,.332,steer],[s*.057,.332,steer],.022,metal,iron,8,.02,1)
      f.bar([s*.057,.332,steer],[s*.066,.332,steer],.011,metal,rust,6,.011,1)
      // Rubber ribs and brake levers, slightly different angles.
      for(let j=0;j<6;j++){
        const p=t=>blend([s*.258,1.077,.628],[s*.31,1.074,.512],t)
        f.bar(p(.12+.153*j),p(.145+.153*j),.019+.00032*j,M.plain,0x3e3832,7)
      }
      f.bar([s*.241,1.07,.66],[s*.257,1.076,.629],.016,metal,0x8f8c7e,7,.016,1)
      tube(f,[[s*.244,1.071,.657],[s*.27,1.048,.675],[s*.317,1.039,.601],[s*.334,1.042,.568+s*.009]],.0054,steel)
      f.bar([s*.331,1.041,.573+s*.009],[s*.335,1.043,.566+s*.009],.0065,metal,steel,5,.006,1)
      tube(f,[[s*.246,1.061,.663],[s*.218,1.052,.708],[s*.161,1.033,.749],[s*.092,.989,.773],[s*.049,.936,.78],[s*.031,.875,.763],[s*.025,.818,.74]],.003,tyre,M.plain,4)
    })
  }
  f.w.detail(1,()=>{
    f.bar([-.024,.996,.695],[.024,.996,.695],.02,metal,iron,8,.02,1)
    for(const t of [.031,.92]){
      f.bar(blend(chin,top,t-.032),blend(chin,top,t+.043),.03,metal,tarnish,8,.03,1)
    }
    // Old bell with a raised cap and a thumb striker.
    f.bar([-.187,1.022,.692],[-.187,1.057,.692],.007,metal,iron,6)
    f.bar([-.187,1.043,.692],[-.187,1.063,.692],.031,metal,tarnish,10,.028)
    f.bar([-.187,1.063,.692],[-.187,1.072,.692],.028,metal,steel,10,.01,1)
    f.bar([-.187,1.047,.692],[-.207,1.05,.645],.004,metal,iron,5)
    f.box(-.207,1.05,.644,.022,.009,.015,M.plain,tyre)
  })
  f.w.detail(2,()=>{
    // Cable stops on the calliper and on the outer side of the rear drum.
    tube(f,[[-.025,.818,.74],[-.043,.741,.77],[-.048,.682,.797]],.003,tyre)
    for(const s of pair){
      tube(f,[[.006*s,.72,.751],[s*.042,.684,.785],[s*.029,.618,.811]],.006,tarnish)
      f.box(s*.024,.611,.811,.012,.017,.035,M.plain,tyre)
    }
    tube(f,[[.025,.818,.74],[.033,.779,.682],[.026,.78,.455],[.022,.79,.178],[.043,.687,.101],[.12,.487,-.054],[.297,.4,-.176],[.356,.375,-.53],[.375,.326,axle]],.003,tyre,M.plain,4)
    // Stamped clip keeps the outer brake housing below the top tube.
    f.bar([.006,.799,.455],[.026,.781,.455],.005,metal,tarnish,4)
    f.bar([.026,.78,.448],[.026,.78,.461],.0052,metal,tarnish,6)
    f.bar([.351,.307,axle],[.388,.307,axle],.058,metal,iron,12,.057,true)
    f.bar([.392,.307,axle],[.392,.364,axle+.029],.008,metal,tarnish,4)
  })
}

export function chassis(f,paint,random){
  // The long lower truss is under the deck, inboard of the wheel flanges.
  f.bar([-.453,.307,axle],[.453,.307,axle],.019,metal,iron,8)
  for(const s of pair){
    f.box(s*.293,.424,axle,.047,.05,1.11,metal,paint)
    f.bar([s*.294,.307,axle],[s*.294,.413,axle-.28],.022,metal,iron,5)
    f.w.detail(1,()=>f.bar([s*.294,.307,axle],[s*.294,.413,axle+.268],.022,metal,iron,5))
    // Stay inside the chainring before flaring out to the wider deck.
    tube(f,[[s*.291,.404,-.113],[s*.02,.32,.112],[s*.02,.292,drive]],.0175,paint,metal,6)
    f.w.detail(1,()=>tube(f,[[s*.285,.307,axle],[s*.021,.286,.107],[s*.021,.292,drive]],.014,paint,metal,5))
    f.w.detail(1,()=>{
      f.bar([s*.266,.307,axle],[s*.319,.307,axle],.041,metal,iron,8,.041,1)
      f.bar([s*.293,.34,axle],[s*.293,.403,axle],.019,metal,iron,6,.025)
      f.box(s*.292,.38,axle,.056,.038,.158,metal,iron)
      f.bar([s*.204,.469,-.088],[s*.012,.717,.143],.013,metal,paint,6)
    })
  }
  f.w.detail(1,()=>{
    for(const z of [-1.169,-.651,-.135])f.box(0,.461,z,.783,.028,.044,metal,iron)
  })
  f.bar([0,.292,drive],[0,.744,.731],.023,metal,paint,8)
  f.bar([0,.292,drive],[0,.798,.134],.022,metal,paint,8)
  f.bar([0,.786,.133],[0,.813,.714],.018,metal,paint,8)
  f.bar([0,.786,.135],[0,.851,.111],.016,metal,tarnish,7)
  f.w.detail(1,()=>{
    f.bar([-.047,.292,drive],[.047,.292,drive],.034,metal,iron,9,.034,true)
    f.bar([0,.767,.14],[0,.805,.132],.026,metal,iron,7,.025,1)
    f.bar([-.02,.789,.111],[.037,.789,.111],.006,metal,steel,6,.007,1)
    // Worn paint at the clamp and along the old two-tone frame.
    for(const [a,b] of [[[0,.292,drive],[0,.744,.731]],[[0,.786,.133],[0,.813,.714]]]){
      const r=a[1]>.5?.0186:.0236
      for(const t of [.091,.115,.872])f.bar(blend(a,b,t),blend(a,b,t+.009),r-.00068,metal,tint(0xb79458,random(.76,1.01)),8,r)
      f.bar(blend(a,b,.909),blend(a,b,1),r+.0034,metal,paint,8)
      f.bar(blend(a,b,.139),blend(a,b,.33),r-.00064,metal,0x7f4939,8,r)
    }
  })
  f.w.detail(3,()=>{
    chips(f,[0,.292,drive],[0,.744,.731],.023,random,17)
    chips(f,[0,.786,.133],[0,.813,.714],.018,random,13)
    chips(f,[0,.292,drive],[0,.798,.134],.022,random,8)
  })
  controls(f,paint)
  basket(f,random)
  saddle(f)
}

// A bent galvanized carrier. Its feet bear on the fork ends, the two upper
// stays clamp to the stem. Trace each row around the chamfered wire corners.
function basket(f,random){
  const pt=(x,z,t)=>[
    x*mix(.15,.179,t)+.005*t,
    mix(.747,.956,t)+.003*x*t-.004*z*t,
    .908+z*mix(.111,.137,t)+.005*t
  ]
  const rim=[[-.88,-1],[.88,-1],[1,-.84],[1,.84],[.88,1],[-.88,1],[-1,.84],[-1,-.84]]
  f.w.detail(1,()=>{
    for(const s of pair){
      f.bar([s*.055,.332,steer],pt(.62*s,0,0),.0055,metal,tarnish,4)
      tube(f,[[s*.013,.93,.671],[s*.062,.939,.722],pt(s*.432,-1,.75)],.005,iron,metal,4)
      f.bar(pt(s*.62,-1,0),pt(s*.62,1,0),.0045,metal,iron,4)
    }
    for(const t of [0,.25,.5,.75,1]){
      const thick=t===1||t===0
      for(let i=0;i<8;i++){
        const a=rim[i],b=rim[(i+1)%8]
        const c=random()<.14?0x785a42:tint(0x817f6e,random(.81,1.13))
        f.w.detail(thick?1:2,()=>f.bar(pt(...a,t),pt(...b,t),thick?.0036:.0018,metal,c,thick?4:3))
      }
    }
    for(const s of pair)for(const x of [-.864,.864])f.bar(pt(x,s,0),pt(x,s,1),.00165,metal,tarnish,3)
    f.w.detail(2,()=>{
      for(const s of pair){
        for(let i=-3;i<=3;i++){
          const x=i*.216
          f.bar(pt(x,s,0),pt(x,s,1),.00165,metal,tarnish,3)
          if(s===1)f.bar(pt(x,-1,0),pt(x,1,0),.00165,metal,tarnish,3)
        }
        for(let i=-3;i<=3;i++){
          const z=i*.275
          f.bar(pt(s,z,0),pt(s,z,1),.0017,metal,tarnish,3)
          if(s<0)f.bar(pt(-1,z,0),pt(1,z,0),.00173,metal,tarnish,3)
        }
      }
    })
  })
}

// Chips follow one facet of the same eight-sided tube. Let the thinnest
// edge disappear into the paint and collect darker oxide by the lugs.
function chips(f,a,b,r,random,n){
  const axis=f.dir(unit(sub(b,a))),u=unit(cross(axis,Math.abs(axis[1])>.95?[1,0,0]:uphill)),v=cross(axis,u)
  const radial=i=>plus(times(u,cos(i*TAU/8)),times(v,sin(i*TAU/8)))
  for(let i=0;i<n;i++){
    const facet=Math.floor(random(0,8)),edge=radial(facet),next=radial(facet+1)
    const start=i%3===0?random(.029,.124):random(.345,.847)
    const w=random(.005,.036),q=random(.03,.69),d=random(.065,.244)
    const at=(t,h,dr=.00055)=>plus(f.at(...blend(a,b,start+t*w)),times(blend(edge,next,q+d*h),r+dr))
    const shade=[rust,0x8b7150,0x3b3430,0x8d6242][i%4]
    f.w.emit(at(0,.24,-.00009),at(.62,0),at(1,.66),at(.26,1),metal,shade)
  }
}
