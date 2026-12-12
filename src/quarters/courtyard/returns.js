import { M, tint } from '../../math.js'
const rust=0x634c38

// A narrow galvanized weather hood. The nails and the two braces make
// contact with brick, leaving the last few centimetres of the reveal free.
function hood(g,r,x,y,w) {
  const q=g.child(x,y,0), n=Math.ceil(w/.083)
  const pitch=z=>.28*z
  q.box(0,.03,-.019,w+.07,.054,.059,M.concrete,0x88806e,.91,1)
  q.w.detail(2,()=>{
    for(let i=0;i<n;i++){
      const a=(i/n-.5)*w,b=a+w/n,v=(a+b)*.5,z=r(-.119,-.107)
      const p=(x,z,t)=>[x,pitch(z)+t,z],c=tint(0x777467,r(.82,1.08))
      q.face(p(a,z,0),p(v,z,.014),p(v,.009,.014),p(a,.009,0),M.metal,c)
      q.face(p(v,z,.014),p(b,z,0),p(b,.009,0),p(v,.009,.014),M.metal,c)
      q.panel(v,pitch(z)-.013,z,b-a,.028,M.metal,i%3?0x705e49:0x634731)
    }
    for(const s of [-1,1]){
      const x=s*(w/2-.058)
      q.bar([x,-.011,.014],[x,-.045,-.101],.009,M.metal,rust,4)
      q.bar([x,-.221,.009],[x,-.042,-.092],.007,M.metal,rust,4)
    }
  })
}

// Dissimilar repairs on the side and back faces. The service pipes and
// lintels stay within the reserved returned edge of the lot.
export function flank(g,r,s) {
  const center=s===1?-.693:-.367,top=s===1?4.941:4.815
  hood(g,r,center,top+.036,s===1?1.279:1.484)
  g.w.detail(2,()=>{
    const x=s*1.827
    g.bar([x,-.025,-.044],[x,5.354,-.044],.029,M.metal,s===1?0x7e7e70:0x756651,6)
    g.bar([x,5.341,-.044],[x,5.451,.015],.029,M.metal,0x77756d,6)
    for(const y of [.323,2.21,3.885,5.168]){
      g.box(x,y,-.02,.118,.026,.059,M.metal,rust,.73,1)
      g.bar([x,y-.03,-.044],[x,y+.028,-.044],.037,M.metal,0x665647,6)
    }
    g.wire([-2.501,2.73,-.039],[1.834,2.616,-.041],.155,.008,0x352c24,9)
    g.wire([1.834,2.616,-.041],[2.507,2.65,-.041],.029,.006,0x352c24,4)
    for(const x of [-2.49,1.834,2.49])g.box(x,x<0?2.729:2.64,-.031,.061,.157,.071,M.metal,0x4d4436,.9,1)
    // An old timber shutter below the passage window has a cracked corner.
    if(s<0) {
      const q=g.child(.38,.964,.055)
      q.panel(.225,.31,0,.454,.559,M.plank,0x835a3b,.89)
      for(const h of [.083,.542])q.box(.217,h,-.014,.474,.053,.031,M.wood,0x60452e,.94,1)
      for(const h of [.084,.541])for(const x of [.06,.373])q.panel(x,h,-.029,.019,.015,M.metal,0x3b3328)
    }
  })
}
export function rear(g,r) {
  const x=-.574
  g.bar([x,-.038,-.058],[x,5.46,-.058],.043,M.metal,0x736656,7)
  g.w.detail(1,()=>{
    g.bar([x,5.441,-.058],[x,5.502,.021],.042,M.metal,0x655849,6)
    for(const y of [.177,1.05,2.74,4.02,5.294]) {
      g.box(x,y,-.022,.161,.039,.057,M.metal,rust,.94,1)
      g.bar([x,y-.044,-.058],[x,y+.047,-.058],.05,M.metal,0x594736,6)
    }
    g.wire([-3.659,2.69,-.049],[x,2.564,-.056],.157,.012,0x372e24,9)
    g.wire([x,2.564,-.056],[3.633,2.834,-.049],.214,.012,0x382e25,9)
    for(const [x,h] of [[-3.659,2.684],[3.633,2.838]])g.box(x,h,-.029,.137,.179,.067,M.wood,0x594637,.92,1)
    const p=g.child(-1.741,1.04,.061)
    for(let i=-4;i<=4;i++)p.bar([.144*i,0,0],[.144*i+r(-.009,.019),1.15,0],.009,M.metal,0x4e4235,4)
    for(const y of [.16,.939])p.box(0,y,-.011,1.339,.042,.026,M.metal,0x514032,.85)
    const t=g.child(1.527,.965,.053)
    for(let i=-2;i<=2;i++)t.panel(.228*i,.326,r(-.007,.004),.226,.625,M.wood,tint(0x7d573c,r(.73,1.16)),.87)
    for(const h of [.136,.578])t.box(0,h,-.027,1.19,.063,.053,M.wood,0x564028,.94,1)
    t.box(0,.653,.001,1.21,.047,.102,M.concrete,0x70695b,.84)
  })
  hood(g,r,1.527,3.83+1.218,1.525)
}
export function roofPatches(f,r,height) {
  // Profiled salvage sheeting laid upslope over one failed band of tiles.
  // The upper section laps the first sheet and is held by a short batten.
  function sheet(x,w,z,u,dy,n,tone) {
    const y=v=>height(v)+dy
    f.w.detail(1,()=>{
      const ridge=.016
      for(let i=0;i<n;i++) {
        const a=x+w*i/n,b=x+w*(i+1)/n,m=(a+b)*.5,t=z+r(-.012,.013)
        const c=tint(tone,r(.88,1.07)),point=(x,z,a)=>[x,y(z)+a,z]
        f.face(point(a,t,0),point(m,t,ridge),point(m,u,ridge),point(a,u,0),M.metal,c)
        f.face(point(m,t,ridge),point(b,t,0),point(b,u,0),point(m,u,ridge),M.metal,c,.91)
        f.face(point(a,t,-.008),point(b,t,-.008),point(m+.008,t,ridge),point(m-.008,t,ridge),M.metal,0x69523e)
      }
      for(const a of [x,x+w])f.face([a,y(z),z],[a,y(u),u],[a,height(u)-.003,u],[a,height(z)-.003,z],M.metal,0x5f5041)
      f.panel(x+w*.5,y(z)-dy*.5,z,w,dy+.004,M.metal,0x574d40)
      const v=z+.124
      f.bar([x+.032,y(v)+.038,v],[x+w-.037,y(v)+.038,v],.026,M.wood,0x837052,4,.026,true)
    })
  }
  sheet(-2.864,1.423,-.518,1.174,.024,14,0x767771)
  sheet(-2.768,1.286,1.047,2.286,.045,13,0x6f706d)
  f.w.detail(2,()=>{
    // A handful of displaced replacement tiles. Do not extend the spacing
    // across the ridge or interrupt the lower row at the edge of the eave.
    const cells=new Set()
    for(let i=0;i<33;i++){
      const x=(Math.floor(r(-8,22))+.58)*.156,z=Math.floor(r(-2,9))*.198
      const key=x+','+z
      if(cells.has(key))continue
      cells.add(key)
      const v=z+r(.171,.193),a=r(.054,.074),c=tint(i%5?0x565047:0x745e4b,r(.83,1.08))
      for(const s of [-1,1]){
        f.face([x+s*a,height(z)+.005,z],[x,height(z)+.036,z],[x,height(v)+.03,v],[x+s*a,height(v)-.002,v],M.roof,c)
      }
      f.face([x-a,height(z)+.005,z],[x+a,height(z)+.005,z],[x+.014,height(z)+.036,z],[x-.014,height(z)+.036,z],M.concrete,0x514b41)
    }
  })
}
