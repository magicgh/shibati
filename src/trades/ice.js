// A downstairs tea hatch with a patched lime-and-timber dwelling above it.
// The tenant hung a flour-sack banner from the shade instead of a fascia.
import { M, PI, TAU, cos, sin, min, max, rng, tint, exp, unit, scales } from '../math.js'

const beam=0x503c2e, black=0x29251f, iron=0x514939, glaze=0xe2dec5, blue=0x324563
const pick=(r,list)=>list[Math.floor(r(0,list.length))]
const post=(f,x,y,z,w,h,d,c,m=M.wood)=>f.box(x,y,z,w,h,d,m,c,.96,7)
const rod=(f,a,b,t,c=iron,m=M.metal)=>f.bar(a,b,t,m,c,3)
// Use a local meridian for each vessel, so cap rims and paper labels
// line up on the same facets even after the whole building is rotated.
function wall(f,y0,y1,r0,m,c,n,r1){
  const slope=(r0-r1)/(y1-y0),scale=scales[m]
  const ring=j=>{
    const a=j*TAU/n,x=-sin(a),z=-cos(a)
    return [f.at(x*r0,y0,z*r0),f.at(x*r1,y1,z*r1),f.dir(unit([x,slope,z]))]
  }
  let row=ring(0)
  for(let i=0;i<n;i++){
    const next=ring(i+1)
    const [a,b,d]=row,[u,v,e]=next
    f.w.emit(a,u,v,b,m,c,1,[i/n,y0/scale,1/n,(y1-y0)/scale],[d,e,e,d])
    row=next
  }
}
// A cap split into strips, so two adjacent triangles share one draw quad.
function lid(f,y,radius,n,m,c,shade=1) {
  const p=j=>[-sin(j*TAU/n)*radius,y,-cos(j*TAU/n)*radius]
  for(let j=1;j<n-1;j+=2){
    const b=min(n-1,j+2)
    f.face(p(0),p(j),p(j+1),p(b),m,c,shade)
  }
}

// Local vector strokes, with separate brush pressure for each gesture.
// Paths are in a 100-unit square and deliberately keep the uneven baselines.
const ink={
  手:'M75 9 Q64 16 21 22 M20 39 L81 34 M7 60 Q27 58 94 54 M48 19 Q55 41 52 84 Q51 97 34 84',
  搓:'M5 32 L32 29 M17 8 L17 85 Q16 93 7 85 M4 64 L30 46 M43 9 L52 21 M79 7 L70 21 M35 27 L91 23 M44 39 L85 37 M32 54 L94 50 M62 25 Q59 70 26 88 M55 67 L86 64 M69 67 L66 86 M42 90 L96 86',
  冰:'M11 16 Q23 22 27 32 M7 78 Q22 65 33 46 M30 42 Q38 41 48 38 Q42 62 28 74 M55 6 Q60 33 57 83 Q56 95 39 82 M87 20 Q82 30 63 42 M59 34 Q66 63 93 76',
  粉:'M6 20 L14 32 M40 15 L30 31 M4 42 L40 38 M22 8 L20 91 M19 44 Q13 62 3 71 M26 48 L37 59 M56 12 Q53 33 40 46 M70 9 Q76 28 94 39 M44 49 L85 45 Q84 83 78 88 Q74 92 64 82 M61 50 Q59 76 36 90',
  红:'M31 9 Q18 31 7 40 L31 36 M39 25 Q19 56 10 64 L37 56 M6 84 L39 71 M43 23 L89 19 M66 22 L62 79 M36 83 Q63 80 95 80',
  糖:'M5 20 L12 34 M33 19 L25 31 M4 42 L34 38 M18 8 L17 92 M15 47 L3 72 M23 49 L31 57 M62 6 L68 16 M42 23 L93 19 M41 23 Q44 58 30 88 M49 34 L84 31 L84 54 L49 57 M39 46 L96 42 M65 24 L64 65 M49 68 L51 92 M50 68 L87 65 L86 91 M52 87 L84 85',
  老:'M18 28 L69 22 M47 7 L45 42 M7 48 L92 40 M82 9 Q56 51 6 70 M34 58 Q32 86 39 88 Q52 92 78 86 Q83 85 85 73 M74 53 Q59 65 37 69',
  荫:'M7 22 L92 17 M31 8 L34 31 M70 5 L62 29 M12 40 L12 90 M13 40 L41 36 L30 55 Q51 78 21 74 M53 36 Q56 78 41 92 M54 36 L86 31 L86 85 Q84 95 73 86 M55 51 L83 49 M55 68 L82 66',
  茶:'M9 22 L93 17 M30 8 L35 32 M71 6 L65 30 M48 30 Q32 49 7 58 M50 30 Q72 48 93 50 M20 66 L80 61 M49 51 L49 92 M33 73 L14 88 M67 72 L85 84',
  二:'M23 30 L78 24 M9 77 Q39 73 91 72',
  元:'M20 21 L78 16 M8 45 L92 40 M38 45 Q35 79 10 91 M60 46 Q56 77 60 84 Q62 90 81 86 Q89 85 91 71',
  五:'M17 17 L84 13 M46 18 L32 82 M21 48 L75 42 L69 79 M6 85 L94 80',
  角:'M39 7 Q27 28 10 37 M31 19 L73 15 L56 35 M26 36 Q29 74 10 92 M26 36 L83 33 L82 85 Q80 94 65 86 M27 54 L81 51 M23 72 L80 69 M53 37 L51 88',
}
function paintCard(type) {
  return (g,W,H)=>{
    const r=rng(3162+type)
    const ground=type===0?'#d9c598':type===1?'#e4ceb1':type===3?'#dfd5b8':'#dfdac1'
    const oxide=type===0?'#9d3527':'#903529'
    g.save()
    g.fillStyle=ground
    g.fillRect(0,0,W,H)
    const write=(s,x,y,w,h,color,vertical=false,pressure=1)=>{
      for(let j=0;j<s.length;j++){
        const c=s[j]
        g.save()
        g.translate(x+(vertical?0:j*w)+r(-.03,.03)*w,y+(vertical?j*h:0)+r(-.03,.03)*h)
        g.transform(w*.0095,r(-.00055,.00028)*h,-w*.00064,h*.00968,w*.049,0)
        g.strokeStyle=color
        g.lineCap='round'
        g.lineJoin='round'
        for(const d of ink[c].split(' M')){
          const p=new Path2D(d.startsWith('M')?d:'M'+d)
          const k=((c==='糖'||c==='搓')?.74:1)*pressure*r(6,9.8)
          g.lineWidth=k
          g.globalAlpha=.91
          g.stroke(p)
          g.save()
          g.globalAlpha=.55
          g.translate(k*.28,r(-.28,.28)*k)
          g.lineWidth=k*.55
          g.stroke(p)
          g.restore()
        }
        g.restore()
      }
    }
    if(type===0){
      g.fillStyle='#2d4857'
      for(const x of [12,19,W-14,W-23])g.fillRect(x,0,x===19||x===W-23?2:4,H)
      write('手搓',35,45,101,92,'#2f4656')
      write('冰粉',29,163,W-61,(H-208)*.5,oxide,true,1.17)
    }else if(type===1){
      g.strokeStyle='#9d4434'
      g.lineWidth=1.9
      g.strokeRect(7,7,W-14,H-14)
      g.stroke(new Path2D('M18 119 L501 114'))
      write('红糖冰粉',21,30,75,72,'#302922')
      write('二元',349,22,72,76,oxide)
      write('老荫茶',32,147,83,78,'#302922')
      write('五角',341,137,76,80,oxide)
    }else if(type===2){
      write('老荫茶',9,7,96,98,'#942e26')
    }else{
      // Faded red peony transfer on the brown-sugar enamel mug.
      const fill=(d,c)=>{
        g.fillStyle=c
        g.fill(new Path2D(d))
      }
      g.strokeStyle='#466848'
      g.lineWidth=2.7
      g.stroke(new Path2D('M77 46 Q69 88 21 89 M76 53 Q141 62 159 19 M135 42 L165 73 M55 77 L13 52'))
      fill('M34 85 Q38 56 9 50 Q13 70 34 85 M34 85 Q20 74 3 90 Q17 98 34 85 M38 84 Q50 110 69 90 Q55 76 38 84','#557352')
      fill('M127 43 Q110 17 124 9 Q141 25 127 43 M128 43 Q145 36 156 53 Q140 62 128 43 M142 33 Q140 10 169 6 Q161 28 142 33','#365846')
      fill('M71 15 Q77 0 89 16 Q105 6 110 25 Q113 48 80 56 Q65 38 71 15 M68 25 Q45 3 34 30 Q14 44 60 58 L80 60 Q85 41 68 25','#aa382c')
      fill('M31 47 Q37 68 64 69 Q83 78 103 64 Q127 58 116 39 Q115 34 97 46 Q81 55 62 43 Q39 30 31 47','#be4538')
      fill('M121 71 Q148 58 154 81 Q151 103 131 94 Q111 93 121 71','#aa362b')
      fill('M56 24 Q95 5 98 42 Q89 61 66 48 Q52 39 56 24','#cd5942')
      fill('M67 38 Q82 27 87 39 Q88 48 63 44 M128 84 Q136 73 144 81 L136 86','#dfba6a')
    }
    if(type<2){
      const wash=g.createLinearGradient(0,0,0,H)
      wash.addColorStop(0,'#46220551')
      wash.addColorStop(.118,'#492c1d08')
      wash.addColorStop(.89,'#81441906')
      wash.addColorStop(1,'#50311a31')
      g.fillStyle=wash
      g.fillRect(0,0,W,H)
      if(!type){
        for(const y of [13,23,H-22,H-12]){
          g.fillStyle='#70503788'
          g.fillRect(0,y,W,2)
        }
        for(let i=0;i<108;i++){
          const x=r(0,W),y=r(0,H)
          g.fillStyle=i%2?'#efdba930':'#291e1125'
          g.fillRect(x,y,r(.42,2),r(25,153))
        }
      }
    }
    for(let i=0;i<min(4100,W*H*.043);i++){
      g.fillStyle=i%2?'#5f3626':'#e5cda5'
      g.globalAlpha=r(.012,.18)
      const x=r(0,W),y=r(0,H)
      g.fillRect(x,y,r(.34,2.1),i%6?1:r(1,21))
    }
    g.restore()
  }
}
function card(f,type,w,h) {
  const [label,widthPx,heightPx]=[['手搓冰粉',272,690],['红糖冰粉二元 老荫茶五角',520,256],['老荫茶',304,110],['牡丹',176,112]][type]
  const id=f.w.labels.length
  f.w.labels.push({label,key:'ice:'+type,kind:'ink',bg:0xddd3ac,fg:0x91332a,
    w,h,widthPx,heightPx,paint:paintCard(type)})
  return (u=0,v=0,du=1,dv=1)=>[id+.001+.998*u,.001+.998*v,.998*du,.998*dv]
}

// Depth remains fully closed beyond the serving recess. The end walls are
// lime over brick with cloudy marks below the cills and a clay-tile gable.
function shell(f,width,depth,r){
  const w=width-.054,d=depth-.058,a=w*.5,b=d*.5
  const lime=pick(r,[0xb8a583,0xc4b69a,0xbeb198,0xb1a785])
  const e=r(5.52,5.9),peak=r(.44,.6)*d,h=e+r(.91,1.27),ridge=0x554e43
  f.box(0,-1.19,b,w,2.62,d,M.block,0x7e7768,[.48,.41,.86,.78])
  f.box(0,1.223,(1.18+d)/2,w,2.206,d-1.18,M.brick,0x785340,[.62,.57,.87,.74],6)
  f.box(0,2.598,b,w,.544,d,M.plank,beam,.75,2)
  f.box(0,(2.87+e)/2,b,w,e-2.87,d,M.peel,lime,[.82,.95,.71,.77],6)
  f.box(0,2.867,.014,w,.16,.267,M.wood,beam,.87,5)
  for(const s of [-1,1]){
    const g=f.child(s*a,0,b,-s*PI/2)
    const t=s*(peak-b)
    g.face([-b,e,0],[b,e,0],[t,h,0],[t,h,0],M.brick,0x76604c,.83)
    g.panel(0,.385,-.002,d,.53,M.render,0x706857,.87)
    g.panel(0,2.868,-.004,d,.136,M.wood,beam,.84)
    g.panel(t,e+.233,-.002,.38,.33,M.plank,black)
    for(let j=-1;j<=1;j++)g.panel(t+j*.105,e+.233,-.005,.035,.335,M.wood,beam)
    for(const z of [-.22,.196])sideWindow(g.child(z*d,3.62,0),1.17,r)
    sideWindow(g.child(s*.062*d,.913,0),.84,r)
  }
  const rear=f.child(0,0,d,PI)
  for(const u of [-.22,.21]){
    sideWindow(rear.child(w*u,3.635,0),1.27,r)
    if(u<0)sideWindow(rear.child(w*u,.827,0),1.026,r)
  }
  rear.panel(.21*w,1.129,-.003,1.262,2.014,M.plank,0x533a29)
  rear.panel(.21*w,1.532,-.008,1.064,.555,M.glass,0x454639,.57)
  for(let j=-2;j<=2;j++)rear.panel(.21*w+j*.193,1.532,-.012,.028,.58,M.metal,iron)
  rear.box(.21*w,.159,-.028,1.36,.137,.055,M.stone,0x9a917c)
  rear.bar([a-.35,.14,-.024],[a-.35,e,-.024],.028,M.metal,0x796d5b,5)
  const front=e-.456*(h-e)/peak
  f.face([-a,front,-.456],[a,front,-.456],[a,h,peak],[-a,h,peak],M.roof,ridge,.93)
  f.face([-a,h,peak],[a,h,peak],[a,e,d],[-a,e,d],M.roof,0x514f46)
  f.box(0,h+.032,peak,w,.145,.195,M.roof,0x6c6357)
  f.box(0,front-.048,-.415,w,.121,.106,M.wood,beam,.89)
  f.floor(0,front-.058,-.19,w,.395,M.plank,beam,.72)
  for(const s of [-1,1]){
    const x=s*a
    f.face([x,front-.061,-.453],[x,front-.061,0],[x,e,0],[x,front,-.453],M.wood,beam)
  }
  const n=w>6.58?3:2,unit=w/n
  for(let j=0;j<n;j++){
    const x=(j+.5)*unit-a
    post(f,x-unit/2+.061,(e+2.87)/2,-.041,.12,e-2.87,.11,beam)
    upstairs(f.child(x,0,0),min(2.31,unit-.41),r,j===0,j===n-1)
  }
  post(f,a-.061,(e+2.87)/2,-.041,.12,e-2.87,.11,beam)
  f.w.detail(1,()=>{
    const count=Math.ceil(w/.161)
    for(let i=0;i<count;i++){
      const x=(i+.5)*w/count-a
      f.panel(x,front+r(-.008,.017),r(-.47,-.46),w/count-.005,.058,M.stone,tint(ridge,r(.79,1.31)))
      if(i%3===1)f.box(x,front-.102,-.212,.072,.098,.396,M.wood,beam,.87,3)
    }
    for(let j=0;j<2;j++){
      const y=3.203+.119*j,z=-.185-.069*j
      f.wire([-a+.13,y,z],[a-.156,y+.058,z],r(.149,.25),j?.009:.017,0x282521,8)
      for(const s of [-1,1]){
        const x=s<0?-a+.13:a-.156,t=s<0?y:y+.058
        rod(f,[x,t,-.021],[x,t,z-.022],.013)
        f.bar([x,t,z+.024],[x,t,z-.011],.029,M.glass,0x817462,5,.033)
      }
    }
  })
}
function sideWindow(g,w,r){
  const h=w>.9?1.21:.84
  g.panel(0,h*.5,-.004,w,h,M.wood,beam)
  g.panel(0,h*.5,-.008,w-.12,h-.135,M.glass,0x434c43,[.89,.84,.38,.49])
  g.panel(0,h*.5,-.011,.061,h,M.wood,0x715942)
  g.panel(0,h*.65,-.014,w,.052,M.wood,0x69543f)
  g.panel(0,-.026,-.018,w+.136,.079,M.concrete,0x8c806b)
  g.w.detail(1,()=>{
    for(let j=0;j<3;j++){
      const x=r(-.427,.391)*w,y=r(-.546,-.11),u=r(.037,.121)
      g.face([x,y,-.007],[x+u,y*.827,-.007],[x+u*1.29,-.041,-.007],[x-.006,-.041,-.007],
        M.peel,0x756853,[.96,.98,.71,.65])
    }
  })
}
function pottedFern(f,r){
  const n=9
  // Narrow board braced on the sill ledge.
  f.box(0,-.021,0,.283,.041,.211,M.wood,0x574537,.91,5)
  wall(f,0,.17,.071,M.cloth,0x924e32,n,.115)
  wall(f,.16,.192,.123,M.render,0xab6947,n,.124)
  lid(f,.192,.124,n,M.plain,0x382a1f,.81)
  for(let j=0;j<27;j++){
    const t=2.398*j,x=sin(t),z=cos(t),k=j/27
    const reach=r(.16,.349)*(1-.73*k),w=r(.031,.069)
    const px=x*reach,pz=min(.155,z*reach),h=.24+.32*k+r(-.106,.13)
    const cc=pick(r,[0x63763a,0x617948,0x506d46,0x788843,0x586535])
    f.face([x*.024-z*w,.188,z*.024+x*w],[x*.024+z*w,.188,z*.024-x*w],
      [px+z*w,h,pz-x*w],[px-z*w,h,pz+x*w],j%3?M.leaf:M.creeper,cc,[.36,.47,1.18,1],[0,0,1,1])
  }
}
function upstairs(g,w,r,blind,repaired){
  const c=pick(r,[0x536a60,0x746041,0x6a5843])
  g.panel(0,4.245,-.012,w+.158,1.594,M.plank,beam)
  g.panel(0,4.245,-.021,w,1.454,M.wood,0x26231d,.51)
  g.box(0,3.445,-.09,w+.266,.111,.247,M.wood,0x73614d,.9,5)
  g.box(0,5.034,-.061,w+.231,.107,.126,M.wood,beam,.85,5)
  const a=w*.5
  for(const s of [-1,1]){
    const turn=s===1&&!blind?r(.147,.311)*(repaired?1:.32):.013
    const u=g.child(s*a,4.243,-.069,-s*turn).child(-s*a*.5,0,0)
    post(u,0,0,0,a-.009,1.442,.055,c)
    u.panel(0,0,-.031,a-.095,1.344,M.glass,0x4c5146,[.93,.85,.54,.46])
    u.panel(0,0,-.037,.042,1.382,M.wood,c)
    for(const y of [-.193,.281])u.panel(0,y,-.041,a-.081,.045,M.wood,c)
    if(s>0&&repaired){
      const panel=a*.5-.075
      u.panel(a*.25-.008,.478,-.035,panel,.364,M.night,0x866c49,.57)
      u.w.detail(1,()=>{
        const x=.25*a-.018
        u.face([x-.181,-.641,-.036],[x+.202,-.628,-.036],[x+.183,-.294,-.036],[x-.167,-.268,-.036],
          M.cloth,0xb8a484,.66)
        u.panel(x-.104,-.277,-.039,.068,.043,M.cloth,0xa8885c)
        u.panel(x+.114,-.294,-.039,.073,.033,M.cloth,0x938262)
        for(let j=0;j<8;j++){
          const y=-.324-j*.027
          u.panel(x+.037,y,-.04,.238-.037*(j%3),.009,M.cloth,0x695c41)
        }
      })
    }
    if(turn>.1)g.face([-.013,3.514,-.046],[a*.694,3.514,-.045],[a*.411,4.96,-.038],[-.144,4.96,-.035],
      M.laundry,0xc0b294,[.5,.44,.53,.67],[0,.89,1,.11])
  }
  if(blind){
    // Reed screen, lower slats trapped inside a hand-rolled hem.
    const y=r(4.023,4.362),z=-.154,l=w*.78
    g.face([-a,y,z-.038],[l-a,y+.047,z-.019],[l-a,4.99,z],[-a,5.007,z],M.shutter,0xad8353,.95)
    g.bar([-a-.033,y,z-.04],[l-a+.031,y+.047,z-.02],.067,M.bark,0xb48c55,8,.064,true)
    g.w.detail(1,()=>{
      for(const u of [.12,.39,.65,.903]){
        const x=u*l-a
        g.face([x,y+.047*u,z-.112],[x+.016,y+.047*u,z-.112],[x+.016,5.031,z-.01],[x,5.031,z-.01],
          M.wood,0x58452c)
      }
      const x=l-a-.124
      const pot=g.child(-a*.488,3.541,-.22)
      pottedFern(pot,rng(1579+Math.floor(y*1000)))
      g.wire([x,y+.046,z-.026],[x+.052,y+.046,z-.026],.283,.005,0x9d7d58,6)
    })
  }
}

function door(f,w,r){
  // The household gate next to the stall is shut. One side has a vent of
  // old mottled glass and an iron grille behind a chipped green casement.
  const span=min(1.434,w-.213),cut=w-span,a=span*.5
  const paint=pick(r,[0x4d6258,0x62624e,0x526c6a])
  const g=f.child(cut*.5-.041,0,0)
  f.box(0,1.223,.601,w,2.206,1.168,M.peel,0x95805e,[.51,.63,.89,.83],7)
  g.panel(0,1.231,.009,span+.069,2.19,M.wood,black)
  g.box(0,.13,-.005,span+.078,.087,.119,M.stone,0x9e947d,.96,5)
  for(const s of [-1,1]){
    const x=s*(a-.044)
    post(g,x,1.222,-.012,.091,2.2,.091,beam)
    const k=g.child(s*(a-.084)*.5,0,0)
    k.panel(0,1.234,.004,a-.089,2.122,M.plank,paint,[.61,.65,.91,.9])
    k.panel(0,1.635,-.003,a-.206,.934,M.glass,0x415250,[.85,.62,.55,.73])
    k.panel(0,1.646,-.009,.029,.938,M.wood,paint)
    for(const y of [1.516,1.885])k.panel(0,y,-.013,a-.19,.031,M.wood,paint)
    for(const y of [.263,1.093,2.16])k.panel(0,y,-.012,a-.088,.085,M.wood,tint(paint,1.075))
    k.panel(0,.683,-.003,a-.207,.626,M.wood,tint(paint,.82))
    post(g,s*.058,1.039,-.024,.057,.157,.037,iron,M.metal)
    g.w.detail(2,()=>{
      for(let j=0;j<12;j++){
        const x=(r(-.39,.384))*(a-.16),y=r(.182,.66),t=r(.005,.021),z=-.015
        k.face([x-t,y,z],[x+t,y-r(.012,.064),z],[x+t*.56,y+r(.009,.057),z],[x-t*.48,y+.013,z],
          M.wood,tint(0x6f6652,r(.55,1.01)))
      }
    })
  }
  const hood=(j,t)=>[(j/12-.5)*(span+.124)-.036,2.522-.164*t+.028*(j%2)-.013*t*sin(2*j),.005-.388*t]
  for(let i=0;i<12;i++){
    g.face(hood(i,1),hood(i+1,1),hood(i+1,0),hood(i,0),M.metal,i%4?0x716c60:0x716756,.88)
  }
  for(const s of [-1,1]){
    const x=s*(a-.083)
    rod(g,[x,2.265,-.022],[x,2.364,-.352],.013,0x654735)
  }
  g.bar([-.77,2.365,-.342],[.739,2.365,-.342],.021,M.metal,iron,5)
  g.box(0,1.092,-.053,.202,.042,.028,M.metal,0x706249)
  g.bar([-.036,1.022,-.057],[-.036,1.097,-.057],.007,M.glass,0x897959,4)
  g.box(-.037,1.015,-.057,.057,.062,.037,M.metal,0x967445)
  if(cut>.41){
    const q=f.child((cut-w)*.5-.016,0,0)
    q.panel(0,.609,.007,cut-.081,.984,M.peel,0x746b5a)
    q.panel(0,1.625,.006,cut-.196,1.094,M.wood,beam)
    q.panel(0,1.631,.002,cut-.27,.981,M.glass,0x414b40,.71)
    for(let j=1,n=Math.ceil((cut-.218)/.153);j<n;j++){
      const x=(cut-.229)*(j/n-.5)
      q.panel(x,1.631,-.008,.019,.991,M.metal,iron)
    }
    q.panel(0,1.52,-.012,cut-.232,.031,M.metal,0x6a5341)
    q.panel(0,1.058,-.013,cut-.166,.073,M.wood,beam)
  }
}
function hatch(f,w,r){
  const a=w/2
  f.floor(0,.121,.585,w,1.17,M.concrete,0x727062,.76)
  f.panel(0,1.176,1.174,w,2.069,M.peel,0xae9b75,[.61,.56,.79,.7])
  f.panel(0,1.022,1.163,w,1.064,M.tile,0xaaa68e,[.47,.49,.88,.8])
  f.panel(0,1.553,1.158,w,.083,M.tile,0x37665d)
  f.panel(0,.466,.327,w,.743,M.plank,beam,.61)
  f.floor(0,2.238,.561,w,1.125,M.plank,beam,.59)
  f.box(0,2.236,.014,w,.196,.125,M.wood,beam,.87,1)
  f.box(0,1.5,.968,w-.14,.043,.404,M.wood,0x836039,.91,1)
  for(const s of [-1,1]){
    const x=s*(a-.079)
    f.box(x,1.226,.583,.158,2.21,1.18,M.plank,0x594533,[.55,.49,.88,.81],7)
    post(f,x,1.229,-.026,.128,2.207,.13,0x674632)
    f.box(x,.218,-.021,.171,.206,.149,M.block,0x796f5b,.93,5)
    f.box(x*.848,1.37,1.045,.059,.231,.242,M.wood,beam,.93,5)
  }
  const x=.16
  f.box(x,2.096,.427,1.21,.061,.093,M.metal,0x857d6e,.96,5)
  f.bar([x-.548,2.048,.418],[x+.55,2.048,.418],.019,M.light,0xe5e0bf,6)
  for(const s of [-1,1])rod(f,[x+s*.47,2.109,.426],[x+s*.47,2.245,.427],.006,black)
  f.lamp(x,1.955,.312,.462,1.14,2.83)
  f.w.detail(1,()=>{
    const n=min(8,Math.floor((w-.66)/.28))
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*.262+r(-.043,.042),z=r(.876,1.061),h=r(.096,.269)
      if(j%5===3)continue
      const c=pick(r,[0x785833,0x864329,0xbba775,0x545b47,0xc2bca3])
      const rad=r(.059,.079)
      const jar=f.child(x,1.521,z,r(-.4,.32))
      const bottle=j%4===0
      const t=bottle?.021:rad-.011
      const y=h+(bottle?.062:.027)
      wall(jar,0,h,rad,M.glass,c,7,rad)
      wall(jar,h,y,rad,M.glass,c,7,t)
      if(bottle)wall(jar,y,y+.053,t,M.glass,c,7,t)
      const hcap=y+(bottle?.053:0),lidColor=j%2?0x932821:0x837053
      wall(jar,hcap,hcap+.023,t+.005,M.metal,lidColor,7,t+.004)
      lid(jar,hcap+.023,t+.004,7,M.metal,lidColor)
      if(j%4!==2){
        // Transfer paper pressed down over two facets of the glass.
        const mark=(a,b,d,y,ink,fc)=>{
          const q=(u,k)=>{
            const x=(rad+d)*sin(TAU/7)*u
            const z=-(rad+d)*(1-(1-cos(TAU/7))*Math.abs(u))
            return [x,h*k,z]
          }
          for(const s of [-1,1]){
            const u=s*(s<0?a:b)
            jar.face(q(0,y),q(u,y),q(u,y+fc),q(0,y+fc),M.cloth,ink)
          }
        }
        mark(.83,.96,.001,.285,0xe0c596,.364)
        mark(.42,.64,.003,.487,0xa73e30,.058)
        mark(.73,.53,.003,.383,0x645235,.032)
      }
    }
    f.wire([-a+.08,2.114,.254],[-.432,2.114,.423],.087,.006,0x27271f,5)
    for(let i=0;i<9;i++){
      const x=r(-a+.224,a-.216),u=r(.008,.047),h=r(.011,.072)
      f.face([x-u,2.139,-.054],[x,2.136,-.054],[x+u*.4,2.127+h,-.054],[x-.019,2.134+h*.42,-.054],M.wood,0x73533e,.89)
    }
  })
}
function shade(f,w,r){
  // Oiled canvas over two steel stays. Lighter stitch lines and a doubled
  // selvage keep the underside visible when looking up the stairs.
  const a=w/2,n=Math.ceil(w/.228),wave=r(0,TAU)
  const p=(j,t,edge=0)=>{
    const x=w*(j/n-.5)
    const v=t*(.021*sin(4.8*x+wave)+.027*sin(1.79*x+wave)-.032+.009*sin(7.49*x))
    return [x,2.701-.221*t+v-edge,.006-.512*t-.017*sin(4.24*x)*t+.017*edge]
  }
  const c=pick(r,[0x53695d,0x5f7271,0x516467,0x806c4a])
  for(let j=0;j<n;j++){
    const k=tint(c,r(.888,1.118))
    f.face(p(j,1),p(j+1,1),p(j+1,0),p(j,0),M.cloth,k,[.95,.98,.73,.61])
    f.face(p(j,1,.091),p(j+1,1,.091),p(j+1,1),p(j,1),M.cloth,k,[.8,.88,.99,.92])
    f.w.detail(1,()=>{
      const u=p(j,1,.074),v=p(j+1,1,.074)
      u[2]-=.003;v[2]-=.003
      f.face(u,v,[v[0],v[1]+.009,v[2]],[u[0],u[1]+.009,u[2]],M.cloth,0xb9b392,.9)
    })
  }
  f.bar([-a,2.41,-.451],[a,2.41,-.451],.019,M.metal,iron,5)
  for(const s of [-1,1]){
    const x=s*(a-.106)
    rod(f,[x,2.382,-.457],[x,2.633,-.053],.017)
    rod(f,[x,2.393,-.454],[x,2.16,-.028],.014)
  }
  const g=f.child(-a+.314,2.384,-.423,.077)
  const uv=card(g,0,.371,.944)
  const point=(j,t)=>{
    const x=(j/7-.5)*.371
    return [x-.025*t,-.944*t+.012*t*sin(j*1.7),.015*sin(j*2.84+t*3)-.039*t+.012*sin(t*4+j)]
  }
  // Two ties on a bamboo rod and vertical folds in the hand lettered sack.
  g.bar([-.205,.016,0],[.205,.016,0],.014,M.wood,0xab8251,6,.013,true)
  for(const s of [-1,1])rod(g,[s*.134,.023,-.038],[s*.134,-.032,.004],.007,0x887044)
  for(let j=0;j<7;j++)for(let i=0;i<4;i++){
    const t=i/4
    g.face(point(j,t+.25),point(j+1,t+.25),point(j+1,t),point(j,t),M.sticker,0xffffff,
      [.9,.97,.91,.88],uv(j/7,.75-t,1/7,.25))
  }
  g.bar(point(0,1),point(7,1),.008,M.wood,0x99764b,5)
}

// A salvaged tiled counter with small stoneware pieces sitting directly on
// its wood cap. Local contact values are baked into that cap's vertices.
function counter(f,w,r,contacts){
  const a=w/2
  f.barrier(0,-.273,w+.01,.548)
  f.box(0,.402,-.039,w-.043,.804,.79,M.plank,0x594130,[.5,.54,.98,.89],7)
  f.box(0,.422,-.067,w,.756,.758,M.tile,0xb9b59e,[.66,.69,.98,.94],7)
  f.box(0,.065,-.061,w,.13,.771,M.stone,0x716d5c,.91,5)
  f.box(0,.809,-.056,w+.008,.063,.842,M.wood,0x927055,.96,3)
  f.panel(0,.722,-.449,w,.087,M.tile,0x40746c,.96)
  f.panel(0,.812,-.481,w,.022,M.metal,0x8e8471)
  const k=Math.ceil(w/.159),h=.841
  const ao=(x,z)=>{
    let a=.913-.26*(z+.477)**3
    for(const [u,v,s,t] of contacts)a-=t*exp(-((x-u)**2+(z-v)**2)/(s*s))
    return max(.187,a)
  }
  for(let i=0;i<k;i++)for(let j=0;j<5;j++){
    const x=(i/k-.5)*(w+.008),y=x+(w+.008)/k,z=-.477+j*.1684,b=z+.1684
    f.face([x,h,z],[x,h,b],[y,h,b],[y,h,z],M.wood,0x937051,[ao(x,z),ao(x,b),ao(y,b),ao(y,z)],
      [z/1.1,x/1.1,(b-z)/1.1,(y-x)/1.1])
  }
  f.w.detail(1,()=>{
    // Broken tile corners and old hard-water stains beneath the tap.
    for(let i=0;i<16;i++){
      const x=r(-a+.092,a-.11),y=r(.132,.576),d=r(.008,.039)
      f.face([x,y,-.449],[x+d,y+.004,-.449],[x+d*.72,y+d,-.449],[x-d*.45,y+d*.43,-.449],
        M.concrete,tint(0x746349,r(.76,1.31)))
    }
    for(let j=0;j<7;j++){
      const x=contacts[0][0]-.131+j*.043+r(-.004,.004),h=r(.183,.514),u=r(.007,.032)
      f.face([x,h,-.45],[x+u,h,-.45],[x+u,.674,-.45],[x,.674,-.45],
        M.tile,0xb6b197,[.72,.684,.57,.46],[x/1.36,h/1.36,u/1.36,(.674-h)/1.36])
    }
  })
  const receipt=f.child(.185,.526,-.459)
  const uv=card(receipt,1,.734,.362)
  const p=(i,v)=>{
    const x=i*.367-.367
    return [x,.362*(v-.5)+.048*x,-.006*sin(i*1.9+v)-.008*(1-v)]
  }
  for(let j=0;j<2;j++)
    receipt.face(p(j,0),p(j+1,0),p(j+1,1),p(j,1),M.sticker,0xffffff,.99,uv(j/2,0,.5,1))
  for(const u of [-.306,.317]){
    const y=.177+.048*u
    receipt.panel(u,y-.008,-.011,.071,.031,M.cloth,0xb8ab83)
    receipt.face([u-.035,y+.007,-.011],[u+.035,y+.007,-.011],[u+.035,y+.041,.009],
      [u-.035,y+.041,.009],M.cloth,0xb6a981)
  }
}
function urn(f){
  // Teahouse enamel cooler, brass push tap, folded handles and lid knob.
  const n=18
  const tube=(a,b,u,v,c)=>wall(f,a,b,u,M.glass,c,n,v)
  tube(0,.024,.173,.177,blue)
  tube(.023,.413,.176,.184,glaze)
  tube(.413,.428,.189,.188,blue)
  tube(.427,.467,.183,.132,glaze)
  lid(f,.467,.132,n,M.glass,glaze)
  f.bar([0,.466,0],[0,.503,0],.023,M.plain,black,7,.037,1)
  const uv=card(f,2,.244,.087)
  const p=(j,y)=>{
    const a=(j/5-.5)*1.34
    return [.185*sin(a),y,-.185*cos(a)]
  }
  for(let j=0;j<5;j++)
    f.face(p(j,.214),p(j+1,.214),p(j+1,.304),p(j,.304),M.sticker,0xffffff,1,uv(j/5,0,.2,1))
  f.w.detail(1,()=>{
    for(const s of [-1,1]){
      const x=s*.218
      for(const z of [-.046,.046])rod(f,[s*.164,.361,z],[x,.389,z],.009)
      rod(f,[x,.389,-.05],[x,.389,.05],.012,black,M.plain)
    }
    f.bar([0,.092,-.163],[0,.092,-.253],.021,M.metal,0xb89554,7,.019,1)
    f.bar([0,.106,-.236],[0,.049,-.236],.019,M.metal,0xb99559,6,.016,1)
    rod(f,[0,.091,-.223],[0,.144,-.22],.008,0xb39552)
    rod(f,[-.036,.146,-.218],[.037,.146,-.219],.011,0x88332b)
  })
}
function jelly(f,r){
  // Crystal jelly set in a deep glass basin, the scoop left against the rim.
  const n=20
  wall(f,0,.039,.136,M.glass,0x859693,n,.167)
  wall(f,.039,.206,.167,M.glass,0xacc1b6,n,.205)
  wall(f,.206,.224,.21,M.glass,0xc9d6c4,n,.208)
  wall(f,.224,.193,.208,M.glass,0xb5cac1,n,.192)
  lid(f,.193,.192,n,M.glass,0xb5cac1)
  f.w.detail(2,()=>{
    for(let j=0;j<29;j++){
      const a=j*2.406,l=.169*Math.sqrt((j+.53)/29)
      const x=l*sin(a),z=l*cos(a),y=r(.197,.217),u=r(.013,.032),v=r(.014,.032)
      const c=pick(r,[0xd9dcc1,0x9db4a0,0xe0e4d8,0xafbfad])
      const d=a+r(-.41,.51)
      const point=(dx,height,dz)=>[x+dx*cos(d)+dz*sin(d),height,z-dx*sin(d)+dz*cos(d)]
      const A=point(-u,.193,-v),B=point(u,.195,-v*.53)
      const C=point(u*.74,y,v),D=point(-u*.73,y+.003,.39*v)
      f.face(A,B,C,D,M.glass,c,[.72,.89,1.15,.98])
      f.face(D,C,point(.57*u,.193,v),point(-.45*u,.193,v),M.glass,tint(c,.86))
      if(j%2)f.face(B,C,point(.57*u,.193,v),point(.92*u,.192,-v*.67),M.glass,0xbdd0be,[1.21,1.27,.65,.8])
      else f.face(A,D,point(-.45*u,.193,v),point(-u,.192,-v),M.glass,0xb6c7b7,[.93,1.07,.87,.79])
    }
    // Uneven translucent glints and small bubbles along the near glass wall.
    for(let i=0;i<17;i++){
      const a=r(-1.22,1.34),y=r(.052,.186),u=r(.005,.018)
      const p=(t,y)=>[sin(t)*(.16+y*.227),y,-cos(t)*(.16+y*.227)]
      f.face(p(a-u,y),p(a+u,y),p(a+u,y+.009),p(a-u,y+.006),M.glass,0xd1dfd2)
    }
  })
  f.bar([.092,.177,.011],[.251,.391,.053],.008,M.glass,0xb5b5a8,5,.012)
  f.bar([.205,.33,.041],[.277,.426,.059],.013,M.wood,0x873426,6,.014,1)
}
function bowls(f){
  const n=12
  for(let j=0;j<3;j++){
    const y=.021*j
    wall(f,y,.064+y,.049,M.glass,glaze,n,.095)
    wall(f,.064+y,.071+y,.095,M.glass,blue,n,.094)
  }
  wall(f,.113,.063,.094,M.glass,0xcfcfb8,n,.048)
  lid(f,.063,.048,n,M.glass,0xd7d5ba)
}
function syrup(f){
  const h=.151,n=12
  wall(f,0,h,.071,M.glass,glaze,n,.079)
  wall(f,h,h+.009,.084,M.glass,blue,n,.082)
  wall(f,h+.009,.123,.082,M.glass,0x74331d,n,.069)
  lid(f,.123,.069,n,M.plain,0x79381c)
  const uv=card(f,3,.158,.101)
  const q=(j,y)=>{
    const a=(j-2)*TAU/n,r=.073+y*.053
    return [r*sin(a),y,-r*cos(a)]
  }
  for(let j=0;j<4;j++)
    f.face(q(j,.022),q(j+1,.022),q(j+1,.124),q(j,.124),M.sticker,0xffffff,1,uv(j/4,0,.25,1))
  rod(f,[.013,.119,.025],[.101,.248,.008],.006,0xb1b3a7,M.glass)
  rod(f,[.067,.033,0],[.113,.051,0],.009,0xbfb89f)
  rod(f,[.113,.051,0],[.119,.123,0],.009,0xbfb89f)
  rod(f,[.119,.123,0],[.068,.132,0],.009,0xbfb89f)
}
function serving(f,r){
  // Small porcelain bowl, hand cut flakes in dark syrup and crushed peanuts.
  const n=16
  wall(f,0,.014,.048,M.glass,blue,n,.049)
  wall(f,.014,.068,.049,M.glass,glaze,n,.107)
  wall(f,.068,.074,.107,M.glass,blue,n,.106)
  wall(f,.074,.058,.106,M.glass,0xd0c3a4,n,.089)
  lid(f,.058,.089,n,M.plain,0x9c4b27)
  for(let j=0;j<19;j++){
    const a=2.398*j,l=r(.01,.076),x=l*cos(a),z=l*sin(a),u=r(.005,.013)
    const c=pick(r,[0xbd762e,0xe5bf6e,0x8d4a22,0xe3c794,0xb79f6a])
    const A=[x-u,.057,z],B=[x+r(-.48,.21)*u,.057,z-u],C=[x+u,.058,z+.31*u],D=[x-.31*u,.057,z+u]
    const p=[x+u*.08,.058+u*r(.38,1.07),z]
    f.face(A,B,p,D,M.glass,tint(c,.88),[.78,.93,1.23,.72])
    f.face(p,B,C,D,M.glass,c,[1.23,.93,.79,.72])
  }
  for(let j=0;j<5;j++){
    const x=r(-.054,.021),z=r(-.046,.043)
    const p=[x-.013,.058,z],q=[x+.018,.058,z-.011],a=[x+.021,.071,z+.009],b=[x-.016,.069,z+.024]
    f.face(p,q,a,b,M.glass,0xcd995e,[.53,.61,1,.96])
    f.face(b,a,[x+.016,.058,z+.012],[x-.017,.058,z+.027],M.glass,0xa65b2a,.86)
  }
  f.bar([-.044,.057,0],[-.152,.115,-.048],.005,M.glass,0xb9b69f,5,.009)
}
function rag(f,r){
  // The cloth folds around the nosing. It is pinned flat by its own weight.
  const point=(i,j)=>{
    const u=i/6-.5
    const y=[0,.002,-.021,-.317+.019*sin(i*7)][j]
    const z=[.281,-.007,-.022,-.04+.018*sin(i*2.4)][j]
    return [.246*u+.021*j,y,z]
  }
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
    f.face(point(i,j+1),point(i+1,j+1),point(i+1,j),point(i,j),M.cloth,
      i===1||i===5?0x909987:tint(0xd9cfae,r(.92,1.05)),[.83,.88,.98,1],[i/6,j*.31,.166,.31])
  }
}
function cup(f){
  const n=10
  wall(f,0,.105,.043,M.glass,0xc5bf9f,n,.057)
  wall(f,.105,.111,.058,M.glass,blue,n,.058)
  wall(f,.111,.091,.058,M.glass,0xa47443,n,.05)
  lid(f,.091,.05,n,M.plain,0x75421b)
  rod(f,[.043,.022,0],[.084,.041,0],.008,glaze,M.glass)
  rod(f,[.084,.041,0],[.077,.089,0],.008,glaze,M.glass)
  rod(f,[.077,.089,0],[.046,.081,0],.008,glaze,M.glass)
}
function rings(f,r){
  for(const [x,z,a,k] of [[.161,-.214,.068,2.1],[.249,-.291,.061,.61]]){
    const q=(j,d)=>[x+(a+d)*cos(j*.412+k),.0015+k*.0005,z+(a+d)*sin(j*.412+k)]
    for(let i=0;i<15;i++){
      if(r()<.26)continue
      f.face(q(i,0),q(i+1,0),q(i+1,-.003),q(i,-.005),M.wood,0x755238,.86,
        [x,z,.042,.009])
    }
  }
}
export default function ice(f,width,depth,seed=0) {
  const r=rng(Math.imul(27987+seed,0x61c88647)^0x143419)
  shell(f,width,depth,r)
  const w=width-.054,bay=2.97+(width-5)*.394
  const g=f.child((bay-w)*.5,0,0)
  hatch(g,bay,r)
  door(f.child(bay*.5,0,0),w-bay,r)
  shade(g,bay,r)
  const u=bay*.5-.602
  const contacts=[[-u,-.079,.212,.91],[-.166,-.088,.168,.84],[.268,.015,.101,.86],
    [.515,-.321,.112,.84],[u,.109,.144,.8],[-u-.29,-.24,.119,.9]]
  counter(g,bay-.111,r,contacts)
  const t=g.child(0,.841,0)
  urn(t.child(-u,0,-.079,-.095))
  jelly(t.child(-.166,0,-.088),r)
  t.w.detail(1,()=>{
    syrup(t.child(.268,0,.015,.163))
    bowls(t.child(u,0,.109,.021))
    serving(t.child(.515,0,-.321,-.114),r)
    rag(t.child(-.508,.002,-.468),r)
    cup(t.child(-u-.292,0,-.236,.279))
    t.w.detail(2,()=>rings(t,r))
  })
}
