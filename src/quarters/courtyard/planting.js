import { M, TAU, sin, cos, tint, rng } from '../../math.js'

// The wild plants do not radiate from one centre. A larger middle clump
// leans over an old low border, with new shoots at the wetter corners.
function flower(a,r,h,i) {
  const hue=i===4?0xe4bb84:i===0?0xbf5348:0xbd4b60
  const tilt=r(-.019,.021)
  for(let j=0;j<6;j++){
    const b=a.child(0,h,0,j*TAU/6)
    const p=r(.024,.042)
    b.face([0,0,0],[-p*.54,p*.35,p*.62],[.002,p*.6+tilt,p],[p*.49,.016,p*.653],
      M.flower,tint(hue,r(.86,1.1)),[.54,.95,1,.83],[.5,0,0,.12,.5,.22,1,.131])
  }
  // A small seed head stays on the stem when the seasonal petals fall.
  a.bar([0,h,0],[0,h+.021,0],.005,M.plain,0xb58d4c,4,.009,1)
}

function stem(q,r,i,root=null) {
  const x=(i-4)*.112+r(-.054,.054),z=r(-.113,.058)
  const a=root??q.child(x,.342,z,r(0,TAU))
  const h=r(.237,.592)+(i===4?.197:0),off=r(-.047,.061)
  const pos=t=>[off*t*t,h*t,0]
  a.bar(pos(0),pos(.54),.007,M.wood,0x5e6a3e,4,.005)
  a.bar(pos(.536),pos(1),.005,M.wood,0x51633a,4,.003)
  for(let j=0;j<11;j++){
    const t=(j+r(.11,.88))/11
    const k=a.child(...pos(t*.763+.109),j*2.393+r(-.56,.53))
    const len=r(.139,.247)*(1-t*.117),up=r(.038,.137)+.063*t
    const wing=r(.044,.089),drip=r(.031,.145)*(1-t*.632)
    const color=tint(i%2?0x54743b:0x748b44,r(.71,1.061))
    const tip=r(-.026,.026)
    const leaf=(v,s)=>[s*wing*(.69+.25*sin(v*3.7))+tip*v,up*v*1.534-drip*v*v+s*v*.011,len*v]
    const points=[0,.34,.682,1]
    for(let m=0;m<3;m++){
      const v=points[m],u=points[m+1]
      const low=.51+.44*v,high=.499+.452*u
      k.face(leaf(v,-1),leaf(v,1),leaf(u,1),leaf(u,-1),M.leaf,color,
        [low,low+.024,high+.047,high],[0,v,1,u-v])
    }
  }
  if(i%2===0)flower(a.child(off,0,0),r,h,i)
}
function blades(q,r,x,z,n,base){
  const sprout=q.child(x,.346,z,r(0,TAU))
  for(let i=0;i<n;i++){
    const k=sprout.child(0,0,0,i*2.426)
    const width=r(.013,.024),height=r(.096,.245),hang=r(.084,.185)
    const l=r(.086,.209)
    const bend=r(-.049,.034)
    const point=(t,s)=>[width*s*(1.11-.853*t*t)+bend*t*t,
      2*height*t-(height+hang*.36)*t*t,l*t**1.22]
    const color=tint(i===0?0x938647:base,r(.78,1.22))
    for(let j=0;j<4;j++){
      const a=j/4,b=a+.25
      k.face(point(a,-1),point(a,1),point(b,1),point(b,-1),M.creeper,color,
        [.61+.3*a,.64+.36*a,.61+.36*b,.65+.287*b],[0,a,1,.25])
    }
  }
}
function soil(q,r) {
  for(let j=0;j<61;j++){
    const x=r(-.666,.655),z=r(-.208,.215),u=r(.005,.029),v=r(.004,.021)
    const p=q.child(x,.348,z,r(0,TAU))
    const m=r(.001,.021),h=r(.001,.017)
    const c=tint(j%7===0?0x946849:j%4===0?0x74634d:0x544127,r(.71,1.073))
    p.face([-u,0,-v],[u,0,-v*.84],[u*.54,m,.004],[-u*.713,h,0],M.block,c,[.52,.54,.96,.86])
    p.face([-u*.713,h,0],[u*.54,m,.004],[u*.81,0,v],[-u,0,v*.51],M.block,c,[.93,.84,.56,.59])
  }
  // A few spent leaves cling next to the wall of the bed.
  for(let j=0;j<12;j++) {
    const x=r(-.646,.635),z=r(-.198,.196),w=r(.013,.036)
    const p=q.child(x,.3486,z,r(0,TAU)),c=tint(j%3?0xab864a:0x8f672c,r(.69,1.11))
    p.face([-w,0,-.035],[w,0,-.035],[w,.012,.003],[-w,.018,.003],M.leaf,c,.91,[0,0,1,.534])
    p.face([-w,.018,.003],[w,.012,.003],[w,.009,.049],[-w,.003,.049],M.leaf,c,.89,[0,.534,1,.466])
  }
}
export function garden(f,r,X) {
  const q=f.child(X-.868,0,-.417)
  q.barrier(0,0,1.623,.722)
  q.box(0,.166,0,1.604,.347,.692,M.brick,0x756955,.82,4)
  q.floor(0,.349,0,1.421,.484,M.block,0x4a3b2b,.65)
  for(const s of [-1,1]){
    q.box(s*.756,.364,0,.111,.082,.722,M.stone,s>0?0x827963:0x887c6c,.91,4)
  }
  q.box(0,.369,.298,1.407,.069,.119,M.concrete,0x91846d,.9,4)
  q.box(0,.35,-.299,1.397,.051,.105,M.concrete,0x4f5046,.72,4)
  for(const [x,w,h,c] of [[-.548,.303,.063,0x8c846c],[-.219,.346,.059,0x887c61],[.092,.264,.064,0x827964],[.467,.471,.068,0x918471]]) {
    q.box(x,.37,-.298,w,h,.123,M.concrete,c,.87,4)
  }
  q.w.detail(1,()=>{
    for(let i=0;i<9;i++){
      q.w.detail(i%2?2:1,()=>stem(q,r,i))
    }
  })
  q.w.detail(2,()=>{
    blades(q,r,-.549,-.113,13,0x667a38)
    blades(q,r,.561,-.108,15,0x707e46)
    blades(q,r,.144,-.158,12,0x718345)
    q.w.detail(3,()=>soil(q,r))
    const x=-.629
    q.bar([x,.128,-.341],[x,.128,-.361],.026,M.metal,0x665449,8,.026,1)
    q.bar([x,.128,-.361],[x,.128,-.363],.019,M.plain,0x211e17,8,.02,1)
    for(let i=0;i<7;i++){
      const a=r(-.021,.022),t=r(.018,.082),u=r(.004,.019),z=-.349-i*.00043
      q.face([x+a,t,z],[x+a+.007,t+.018,z],[x+a+u,.112,z],[x+a-u,.117,z],M.peel,0x4e5238,.67)
    }
  })
}

// No. 44-1. Family recollections record the planted figs, wildflowers and
// grasses together. This is seasonal vegetation, not a species inventory.
// https://epaper.cqrb.cn/cqrb/2021-01/01/016/content_rb_276830.htm
export function wildflowers(f,size,seed){
  const r=rng(seed^0x4311)
  f.w.detail(1,()=>{
    const start=r(0,TAU)
    for(let i=0;i<13;i++){
      const t=start+(i+r(-.23,.21))*TAU/13
      // The highest part of the 13-sided fill is at y = .028 and the
      // inner face of the kerb is at size - .111.
      const offset=size*r(.67,.757)
      const x=offset*cos(t),z=offset*sin(t)
      const root=f.child(x,.024,z,Math.PI/2-t)
      if(i%3===0||r()<.27)stem(f,r,(i+seed)%8,root)
      f.w.detail(2,()=>{
        const bed=root.child(0,-.322,0)
        blades(bed,r,0,0,8,i%2?0x6f8635:0x58753b)
        for(let j=0;j<5;j++){
          const fragment=root.child(r(-.09,.091),.006,r(-.054,.046),r(0,TAU))
          const d=r(.013,.032),rise=r(.004,.021)
          fragment.face([-d,0,-d],[d,-.003,-d],[d*.83,rise,.012],[-d*.67,rise*.78,.006],
            M.block,tint(0x574632,r(.68,1.58)),[.62,.55,.98,.89])
        }
      })
    }
  })
}
