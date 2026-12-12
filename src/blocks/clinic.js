import { M, PI, TAU, clamp, cos, mix, rng, sin, tint } from '../math.js'
import { shanguo35 } from './shanguoSurvey.js'
import { doorLife, meterLife, sillLife } from './doorstep.js'

// Adapted to an infill plot from the pre-restoration photographs of the
// Shanguo Lane courtyard house. The tall ventilated stairwell, patched upper
// course and offset gable are the identifying features of the street wall.
const sides = [-1, 1]
const floorHeight = 2.77
const floorAt = i => i === 0 ? 0 : 2.97 + (i - 1) * floorHeight
const eaves = floorAt(4)
const oxide = 0x734032
const sill = 0x938b7b
const slate = 0x524f46
const red = 0x8a4733
const soot = 0x372c23

// A small proportion of repointed courses and projecting brick faces are
// individually set in mortar. The rest use the matching running-bond texture.
function oldCourses(f,left,right,lo,hi,paint){
  const seed=Math.floor((left+6)*47231+(lo+.8)*343513+paint.color)
  const r=rng(seed)
  const w=paint.u/10, h=paint.v/32
  const tintBrick=[0x99907b,0x655b51,0x6d665b,0x8a806e,0x635d55,0x817b70]
  const threshold=lo>2?.065:.148
  for(let j=Math.ceil(Math.max(.287,lo)/h);j<Math.floor(hi/h);j++){
    const y=h*j
    const offset=(j%2)*.5+.093
    const split=r()<.39
    if(split){
      const z=r(-.0043,-.0033)
      f.panel((left+right)*.5,y,z,right-left,.0046,M.concrete,
        tint(0x675c50,r(.67,1.13)),[.87,.72,.96,.81])
    }
    for(let i=Math.floor(left/w+offset);i*w-w*offset<right-.01;i++){
      if(r()>threshold)continue
      const a=Math.max(left+.002,w*(i-offset))+r(.003,.006)
      const b=Math.min(right-.002,w*(i+1-offset))-r(.002,.004)
      if(b-a<.046)continue
      const z=r(-.012,-.005)
      const c=tintBrick[Math.floor(r(0,tintBrick.length))]
      const ll=[a,y+.005,z],lr=[b,y+.004,z+.001]
      const tr=[b-.002,y+h-.006,z+.002],tl=[a+.002,y+h-.004,z]
      f.face(ll,lr,tr,tl,M.concrete,c,[.75,.87,.97,.91])
      if(z<-.0103) {
        f.face(tl,tr,[b,y+h,0],[a,y+h,0],M.concrete,tint(c,.83))
        f.face(ll,tl,[a,y+h,0],[a,y,0],M.concrete,tint(c,.74))
      }
    }
  }
}

// The masonry courses continue uninterrupted around the deeply inset openings.
function masonry(f, left, right, lo, hi, paint, dark = 1, detail=false) {
  if (hi <= lo || right <= left) return
  const { mat, color, u, v } = paint
  const a = dark * (lo < .01 ? .55 : .92)
  const b = dark * (hi >= eaves - .05 ? .64 : 1)
  const w = right - left
  const h = hi - lo
  f.panel((left+right)/2, (lo+hi)/2, 0, w, h, mat, color, [a,a,b,b], [left/u,lo/v,w/u,h/v])
  if(detail) f.w.detail(3,()=>oldCourses(f,left,right,lo,hi,paint))
}

function reveal(f, w, h, d) {
  for (const side of sides) {
    const x = side*w/2
    f.face([x,0,0],[x,0,d],[x,h,d],[x,h,0],M.concrete,0x7c6d5b,[.83,.41,.38,.72])
    f.floor(0,side < 0 ? 0 : h,d/2,w,d,M.concrete,0x877f70,side < 0 ? .89 : .54)
  }
}

function rainVisor(f, w, r) {
  const edge = -r(.36,.55)
  const upper = .148
  const l = -w/2-.084, m = -r(.11,.16), h = r(.082,.139)
  const tone = r() < .6 ? 0x65665d : 0x636d63
  const front = t => [l*(1-2*t),.028+.068*sin(t*PI)-.028*t,edge+.018*cos(t*PI*2)]
  const back = t => [l*(1-2*t),upper+.046*sin(t*PI),.008]
  const lip = t => {
    const [x,y,z]=front(t)
    return [x,y-.029,z+.003]
  }
  for(let i=0;i<4;i++){
    const a=i*.25,b=a+.25
    f.face(front(a),front(b),back(b),back(a),M.metal,tone,.84)
    f.face(lip(a),lip(b),front(b),front(a),M.metal,tint(tone,.78),.81)
  }
  f.w.detail(1,()=>{
    for(const side of sides) {
      const x = side*w*.44
      const anchor=front(side<0?.11:.89)
      f.bar([x,m,.004],anchor,.014,M.metal,0x5d4934,3)
      f.panel(x,.028+h*.25,-.013,.057,upper-m,M.metal,soot)
    }
  })
}

// Each sash rotates around its own hinge. Upper windows can stand ajar without
// opening a walkable room. The inner bay remains sealed behind the curtain.
function casement(f, w, h, shade, hinge, count) {
  const dx = w*.5
  const glassTone = tint(0x697276,shade)
  f.panel(0,h/2,.003,w,h,M.glass,glassTone,[.69,.6,.91,.83])
  for (const side of sides) {
    f.panel(side*(dx-.022),h/2,-.012,.044,h,M.wood,oxide)
    f.panel(0,h*(.5+.5*side)-side*.023,-.016,w-.082,.046,M.wood,tint(red,.82))
  }
  for(let i=1;i<count;i++) f.panel(0,h*i/count,-.013,w-.078,.027,M.wood,oxide)
  if(hinge) f.box(dx*hinge,h/2,.003,.024,h,.043,M.wood,oxide,.84,7)
}

function windowSet(f, w, h, level, front, r, warm, survey) {
  const close = front && level === 0
  const d = front ? .162 : .113
  const wood = tint(oxide,r(.75,1.16))
  const glow = !close && (r()<.082 || warm)
  const glass = glow ? 0xa1835a : tint(r()<.6 ? 0x485052 : 0x525551,r(.67,1.19))
  const open = front && level > 0 && r()<.28 && !glow
  reveal(f,w,h,d)
  f.panel(0,h/2,d,w,h,M.wood,tint(wood,.63),.86)
  const innerW = w-.09, innerH = h-.109
  const mask = open ? M.cloth : glow ? M.night : M.glass
  f.panel(0,h/2,d-.012,innerW,innerH,mask,open ? 0x27251f : glass,[.73,.76,.91,.83])
  if(front)f.box(0,-.047,.018,w+.096,.094,.205,M.concrete,sill,[.63,.69,.91,.82],1)
  else f.w.detail(1,()=>{
    f.panel(0,-.044,-.047,w+.076,.088,M.concrete,sill,[.51,.58,.87,.82])
    f.floor(0,0,-.023,w+.076,.046,M.concrete,tint(sill,.92))
  })
  const upper = front ? .118 : .091
  f.w.detail(1,()=>f.panel(0,h+upper/2,-.007,w+.177,upper,M.concrete,0x847662,[.7,.69,.97,1]))
  if (open) {
    const side = r()<.5 ? -1 : 1
    const angle = r(.71,1.44)
    const jamb = f.child(side*innerW/2,.054,d-.07,-side*angle)
    casement(jamb.child(-side*innerW/4,0,0),innerW/2,innerH,r(.6,.98),-side,4)
    casement(f.child(-side*innerW/4,.054,d-.043),innerW/2,innerH,r(.51,.88),0,4)
    const curtain = r()<.56 ? 0xc1af92 : 0x7f938c
    const x = side*innerW*.441
    f.face([x-.082,.061,d-.024],[x+.07,.061,d-.023],
      [x+.057,h-.048,d-.026],[x-.106,h-.048,d-.022],M.cloth,curtain,[.55,.72,.43,.69])
  } else {
    // Sparse distant mullions give way to a rebated timber frame up close.
    f.w.detail(front?0:1,()=>{
      f.panel(0,h/2,d-.034,.062,h,M.wood,wood,.92)
      f.panel(0,h*.73,d-.038,w,.045,M.wood,wood,.93)
    })
    f.w.detail(1,()=>{
      for(const k of [.261,.503]) f.panel(0,h*k,d-.032,innerW,.029,M.wood,wood)
      if (close) {
        const side = r()<.5 ? -1 : 1
        const cloth=tint(r()<.5 ? 0xb4a588 : 0x779392,r(.66,.97))
        const edge=side*(w*.5-.051)
        const border=side*r(-.192,.248)*w
        const c0=side*r(.153,.353)*w
        for(let k=0;k<4;k++){
          const a=k/4,b=a+.25
          const u=t=>[mix(edge,c0,t),.061+t*.021,d-.022+.005*cos(t*4*PI)]
          const v=t=>[mix(edge,border,t),h*.72,d-.024+.005*cos(t*4*PI)]
          f.face(u(a),u(b),v(b),v(a),M.cloth,cloth,k%2?[.63,.98,.72,.54]:[.98,.63,.54,.72])
        }
        for(const s of sides) {
          f.box(s*(w/2-.031),h/2,d-.043,.057,h,.079,M.wood,wood,.86,7)
          f.panel(s*w*.25,h*.853,d-.024,innerW/2-.03,h*.197,M.glass,tint(glass,r(.61,1.41)))
          f.box(s*w*.25,.037,d-.042,innerW/2,.064,.068,M.wood,tint(wood,1.3),.92,9)
        }
        f.box(0,h*.49,d-.058,.051,innerH,.062,M.wood,wood,.81,7)
        f.panel(0,.1,d-.088,w,.021,M.wood,tint(wood,.77))
      } else {
        const x=(r()<.5?-1:1)*innerW*.25
        if(r()<.48 || glow) {
          const c=glow?0xa7774d:r()<.51?0x473c31:0x81817e
          const b=x>0 ? innerW*.5 : -innerW*.5
          f.face([b,.072,d-.021],[x*.48,.08,d-.021],
            [x*.21,h*.728,d-.023],[b,h*.728,d-.023],glow?M.night:M.cloth,
            c,[.57,.81,.73,.37])
        }
        if(r()<.61) f.panel(-x,.627*h,d-.023,innerW*.44,.197*h,
          M.glass,tint(glass,glow?.43:.61))
      }
    })
  }
  if (front) {
    // Vertical headers under a row of rebedded lintel bricks.
    f.w.detail(2,()=>{
      if(level===0){
        const n = Math.ceil((w+.158)/.099)
        for(let i=0;i<n;i++){
          const u = (w+.158)*((i+.5)/n-.5)
          f.panel(u,h+.063,-.012,(w+.158)/n-.006,.108,M.stone,tint(0x8f806d,r(.71,1.03)))
        }
        for(let i=-2;i<=2;i++) {
          const k = i*w*.168
          f.box(k,h/2,.025,.015,h,.021,M.metal,0x5b5049,.77,7)
        }
        f.box(0,h*.58,.024,w,.024,.035,M.metal,0x63564b,.84,9)
      }
      for(const s of sides) {
        const x=s*(w/2-.053), streak=r(.083,.338)
        const k=r(.009,.027)
        f.face([x-.031,-.09-streak,-.019],[x+.033,-.09-streak*.78,-.019],
          [x+.041,-.091,-.019],[x-.036,-.091,-.019],M.brick,0x8c8068,[1.06,1.08,.56,.62])
        if(k>.021) f.panel(x+k*1.91,-.093-streak*.283,-.017,k,.54*streak,M.brick,
          0x847151,[1.04,1.01,.58,.67])
      }
    })
    if (survey ? survey.covered : level>0 && level<3 && r()<.39) rainVisor(f.child(0,h+.065,0),w,r)
  }
}

// Thin masonry blades enclose an unlit stairwell. Their returns cast a real
// shadow across the slits, especially when seen from the bottom of a flight.
function screen(f, w, h, color, surveyed=false) {
  const depth = .217
  const n = surveyed?8:Math.max(6,Math.round(w/.267))
  const pitch = w/n
  f.panel(0,h/2,depth,w,h,M.plain,0x211e1b,.43)
  for (let i=0;i<=n;i++) {
    const l = i===0 || i===n
    const t = l ? (surveyed?.052:.077) : pitch*(surveyed?.393:.473)
    const x = w*(i/n-.5)+(l ? (i===0?1:-1)*t/2 : 0)
    f.box(x,h/2,.079,t,h,.242,M.brick,tint(color,i%3===1?1.06:.96),.92,7)
  }
  const steps = surveyed?8:7
  for(let i=0;i<=steps;i++){
    const thick = i===0 || i===steps
    f.box(0,h*i/steps,.058,w,thick?.115:surveyed?.068:.052,.161,M.brick,tint(color,thick?.79:.94),.94,9)
  }
}

function ring(f,x,y,r) {
  const k=.046
  const point=a=>[x+k*cos(a),y+k*sin(a),.057+.011*sin(a)]
  const tone=tint(0x987653,r(.86,1.17))
  f.panel(x,y+.03,.094,.112,.124,M.metal,0x4d3a26)
  for (const s of sides){
    const h=y+.03+s*.062
    f.face([x-.056,h,.094],[x+.056,h,.094],[x+.025,h+s*.031,.094],
      [x-.025,h+s*.031,.094],M.metal,0x4d3a26)
    f.panel(x,h+s*.008,.092,.012,.011,M.metal,0x9e8660)
  }
  f.box(x,y+k,.078,.033,.029,.051,M.metal,tone,1,1)
  let q=point(0)
  for(let j=1;j<=12;j++){
    const a=point(TAU*j/12)
    f.bar(q,a,.0074,M.metal,tint(tone,1-.15*sin(j*TAU/12)),3)
    q=a
  }
}

function porchLight(f, w, h) {
  // A wired porcelain lampholder and chipped green enamel reflector. Light is
  // outside the recess so it also catches the rain streaks beside the door.
  const g=f.child(-.047,h+.168,-.21)
  g.bar([0,.022,0],[0,-.068,0],.033,M.tile,0xbaaf8c,6,.025)
  g.bar([0,-.048,0],[0,-.113,0],.039,M.metal,0x3f6350,10,.138)
  g.bar([0,-.113,0],[0,-.12,0],.138,M.metal,0x564237,10,.137)
  g.bar([0,-.115,0],[0,-.134,0],.106,M.tile,0xb39d73,8,.036)
  g.bar([0,-.129,0],[0,-.197,0],.031,M.light,0xffd490,7,.041,false,1.12)
  g.bar([0,-.197,0],[0,-.226,0],.041,M.light,0xffcd80,7,.009,false,.96)
  // The reflector largely shields the wall above it. Offset the light bake
  // down the axis of the shade to concentrate illumination on the threshold.
  g.lamp(0,-.741,-.145,.68,.39,2.17)
  f.w.detail(1,()=>{
    f.bar([0,h+.154,-.117],[-w*.494,h+.112,-.11],.008,M.plain,soot,3)
    f.bar([-w*.494,h+.112,-.11],[-w*.525,3.079,-.317],.008,M.plain,soot,3)
  })
}

function entrance(f,w,h,r,numbered) {
  const half=w/2, top=h-.306
  reveal(f,w,h,.221)
  f.panel(0,h/2,.221,w,h,M.wood,0x29221d,.58)
  f.panel(0,top+.151,.189,w-.091,.27,M.glass,0x444442,.69)
  for(let j=-2;j<=2;j++)f.panel(w*j/6,top+.151,.147,.029,.27,M.wood,soot)
  for (const s of sides) {
    const paint=tint(red,r(.84,1.05))
    const bw=half-.079
    const x=s*(.002+bw*.5)
    f.box(s*(half-.034),h/2,.103,.076,h,.172,M.wood,0x553022,.89,7)
    f.panel(x,top/2,.157,bw,top-.012,M.plank,paint,[.55,.59,.85,.81])
    for(const [y,height] of [[.308,.344],[.844,.529],[1.651,.904]]){
      const t=bw/2-.085
      const h=height/2
      const faded=tint(0x8b4a34,r(.71,1.02))
      f.panel(x,y,.139,t*2,height,M.wood,faded,[.94,.93,.68,.66])
      f.w.detail(2,()=>{
        for(const k of sides){
          f.face([x-t,y+k*h,.132],[x+t,y+k*h,.132],
            [x+t-.031,y+k*(h-.031),.109],[x-t+.031,y+k*(h-.031),.109],
            M.wood,tint(faded,k<0?.84:1.29))
          f.face([x+k*t,y-h,.132],[x+k*t,y+h,.132],
            [x+k*(t-.031),y+h-.031,.109],[x+k*(t-.031),y-h+.031,.109],
            M.wood,tint(faded,k<0?1.06:.79))
        }
        f.panel(x,y,.11,t*2-.062,height-.062,M.wood,faded,[.71,.93,.81,.74])
      })
    }
    for(const j of sides) f.box(x+j*(bw/2-.043),top/2,.121,.079,top,.078,M.wood,paint,.94,7)
    for(const y of [.088,.532,1.148,top-.069]) f.box(x,y,.131,bw-.141,.116,.067,M.wood,paint,.9,9)
    f.w.detail(2,()=>{
      for(const y of [.34,top-.26]){
        f.box(s*(half-.131),y,.063,.159,.046,.028,M.metal,0x524334,.88,9)
        for(const u of [.108,.179]){
          f.panel(s*(half-u),y,.045,.011,.011,M.metal,0x8f7958)
        }
        f.bar([s*(half-.071),y-.061,.045],[s*(half-.071),y+.059,.045],.014,M.metal,0x6e5340,5)
      }
      ring(f,x-s*(bw/2-.116),1.31,r)
      for(let j=0;j<16;j++){
        const u=x+r(-.397,.397)*bw,y=r(.085,.161),d=r(.002,.018)
        f.face([u-d,y,.092],[u+d,y,.092],[u+d*.84,y+r(.004,.028),.092],
          [u-.4*d,y+r(.007,.048),.092],M.wood,j%3?0x8d663f:0x644737,r(.59,.91))
      }
      for(let j=0;j<9;j++){
        const u=x-r(.312,.488)*s*bw,y=r(.73,1.74),d=r(.001,.016)
        f.face([u-d,y,.077],[u+d,y,.077],[u+d*.3,y+r(.006,.018),.077],
          [u-.7*d,y+r(.005,.037),.077],M.wood,j%2?0x7e5a43:0xb4855a,.86)
      }
    })
  }
  f.box(0,top,.079,w,.097,.143,M.wood,0x5c3224,.91,9)
  f.box(0,.043,.082,w+.108,.086,.329,M.stone,sill,.9,1)
  f.box(0,h+.097,-.023,w+.291,.194,.144,M.stone,0x807462,.89,1)
  // Two projecting courses, confined to headroom above the traffic envelope.
  f.box(0,h+.221,-.102,w+.407,.071,.339,M.concrete,0x797567,.9,1)
  f.box(0,h+.277,-.103,w+.474,.049,.366,M.stone,0x978c79,1,1)
  porchLight(f,w,h)
  f.w.detail(1,()=>{
    const x=-half-.11
    if(numbered){
      f.box(x,2.141,-.014,.218,.183,.028,M.metal,0x959083,.95,1)
      f.sign(x,2.146,-.031,.204,.164,'35',0x235173,0xeeeade,'number')
      for(const s of sides)for(const j of sides) {
        f.panel(x+.091*s,2.146+.071*j,-.033,.009,.009,M.metal,0x999178)
      }
    }
    f.box(.019,.916,.061,.282,.038,.043,M.metal,0x564735,1,9)
    for(const s of sides) {
      f.box(s*.108,.917,.052,.026,.067,.028,M.metal,0x896952,.84,1)
      f.bar([.028+s*.021,.91,.013],[.028+s*.021,.956,.024],.006,M.metal,0x837257,4)
    }
    f.bar([.007,.956,.024],[.049,.956,.024],.006,M.metal,0xb1a180,4)
    f.box(.028,.872,.027,.071,.088,.048,M.metal,0x90764c,1,1)
    f.panel(.028,.863,.001,.009,.022,M.plain,0x201d19)
  })
}

function elevation(f, span, front, paint, r, numbered, seed, measured=null) {
  const street=front||measured?.street
  const half=span/2
  const doorWidth=clamp(span*.198,1.41,1.76)
  const portal=doorWidth+.68
  const count=measured ? measured.cols.length/2 : front ? (span<7.63?1:2) : Math.max(2,Math.round(span/3.19))
  const wings=front ? 2 : 1
  const step=(front?half-portal/2:span)/count
  const cols=measured?.cols??[]
  if(!measured)for(let j=0;j<wings;j++)for(let i=0;i<count;i++){
    const x=(j===0?-half:portal/2)+(i+.5)*step
    cols.push({x,w:clamp(step*(front?.624:.425),.83,1.16)})
  }
  for(let level=0;level<4;level++) {
    const lo=floorAt(level), hi=floorAt(level+1)
    const mat=level===3 ? paint.stone : paint.brick
    const openings=cols.map(({x,w})=>({
      x,w,y:lo+(level===0?.809:.753),h:level===0?1.489:1.397,
    }))
    if(front) {
      const inside=level>0
      openings.splice(count,0,{
        x:0,w:inside?(measured?.grille??doorWidth*.919):doorWidth,y:inside?lo+.045:0,
        h:inside ? hi-lo-.09 : 2.517, center:true
      })
    }
    let edge=-half
    for(const {x,w,y,h,center} of openings) {
      const l=x-w/2,b=x+w/2
      const frame=f.child(x,y,0)
      const detail=street&&level===0
      masonry(f,edge,l,lo,hi,mat,r(.91,1.08),detail)
      masonry(f,l,b,lo,y,mat,.91,detail)
      masonry(f,l,b,y+h,hi,mat,.88,detail)
      if(center) {
        if(level===0){
          entrance(frame,w,h,r,numbered)
          doorLife(frame,w,seed,true)
        }
        else screen(frame,w,h,paint.brick.color,!!measured)
      } else {
        // Old southeast view. Visors exist on individual openings and are
        // conspicuously absent on the adjacent windows in the same row.
        const survey=measured&&{covered:measured.visors?.[level]?.includes(x)}
        windowSet(frame,w,h,level,street,r,front&&level===1&&x===cols[0].x,survey)
        if(front && level===0 && x===cols[seed&1?count:count-1].x)
          sillLife(frame,w,h,seed^0x35dcd6,true)
      }
      edge=b
    }
    masonry(f,edge,half,lo,hi,mat,1,street&&level===0)
    if((!front&&level===1)||level===3||measured&&level===1){
      if(front&&measured){
        const width=(span-doorWidth-.25)/2
        for(const s of sides)f.box(s*(span-width)/2,lo-.17,-.029,width,.067,.059,M.stone,0xb2a187,.86,1)
      }else f.panel(0,lo-.17,-.006,span,.069,M.stone,0x9a8a77,.78)
    }
  }
  // Retaining courses and capstones extend down the hillside behind the lane.
  f.panel(0,-1.29,0,span,2.58,M.block,0x756a5a,[.4,.43,.79,.8])
  for(const s of sides) {
    const w=front?half-doorWidth/2:half
    const x=s*(half-w*.5)
    f.box(x,.112,-.023,w,.224,.062,M.stone,0x695e50,[.52,.55,.78,.79],9)
    f.panel(x,.246,-.033,w,.044,M.concrete,0x796f5c,.76)
  }
  if(front){
    for(const s of sides){
      const x=s*((measured?.grille??doorWidth)*.5+.072)
      f.box(x,6.974,-.033,.101,8.316,.124,M.brick,tint(paint.brick.color,.71),.91,7)
    }
  }
}

function roof(f,width,depth,paint,r,plan) {
  const l=-width/2, e=width/2
  const split=plan?.nose??width*.184
  const peak=(split+e)*.5
  const y=eaves, top=y+clamp(width*.091,.72,1.19)
  const tiles=tint(slate,r(.81,.97))
  for(const back of [false,true]) {
    const z=back?depth:0
    const over=back?.037:-.337
    // The gable has a small patch of diamond ventilation holes below the ridge.
    const c=paint.brick.color
    f.face([split,y,z],[e,y,z],[peak+.023,top,z],[peak-.023,top,z],M.brick,c,.82)
    f.w.detail(1,()=>{
      for(let i=-1;i<=1;i++){
        const dx=.124*i
        for(let j=0;j<(i===0?3:2);j++){
          const v=y+.226+(i===0?0:.063)+j*.128
          const d=z+(back?.007:-.007)
          f.face([peak+dx-.059,v,d],[peak+dx,v-.053,d],
            [peak+dx+.059,v,d],[peak+dx,v+.053,d],M.plain,0x281e1d,.67)
        }
      }
    })
    for(const x of [split,e]){
      f.bar([x,y,z+over],[peak,top+.002,z+over],.067,M.wood,0x543c26,5)
    }
  }
  for(const x of [split,e]) {
    const w=peak-x
    const dz=depth+.42
    f.face([x,y,-.345],[x,y,depth+.075],[peak,top,depth+.075],[peak,top,-.345],
      M.roof,tiles,1,[0,0,dz/1.41,Math.abs(w)/1.36])
    f.box(x,y-.081,depth*.5-.118,.089,.148,depth+.256,M.wood,soot,.76,1)
    f.w.detail(1,()=>{
      const n=Math.ceil(Math.abs(w)/.187)
      for(let i=0;i<n;i++){
        const u=(i+.42)/n, v=mix(x,peak,u), h=mix(y,top,u)
        f.bar([v,h+.012,r(-.448,-.345)],[v,h+.027,.013],.052,M.roof,tint(tiles,r(.74,1.23)),4,.057)
      }
    })
  }
  f.bar([peak,top+.033,-.422],[peak,top+.033,depth+.049],.094,M.roof,tiles,6)
  // Roof pitches drain into a small sealed lightwell. It is seen from above
  // only, with no collision changes, walkable floor or additional room.
  const middle=(l+split)*.5
  const [a,b,front,rear]=plan?.court??[middle-width*.115,middle+width*.115,depth*.34,depth*.646]
  const mid=(a+b)/2
  const rim=y-.44
  const panel=(x1,z1,x2,z2,u,v,p,q,w)=>{
    f.face([x1,y,z1],[x2,y,z2],[p,rim,q],[u,rim,v],M.roof,tiles,.97,[0,0,w/1.45,1.55])
    f.face([u,rim-1.52,v],[p,rim-1.52,q],[p,rim,q],[u,rim,v],M.brick,paint.brick.color,[.18,.23,.67,.69])
  }
  panel(l,0,split,0,a,front,b,front,split-l)
  panel(split,depth,l,depth,b,rear,a,rear,split-l)
  panel(l,depth,l,0,a,rear,a,front,depth)
  panel(split,0,split,depth,b,front,b,rear,depth)
  f.floor(mid,rim-1.49,(front+rear)/2,b-a+.03,rear-front+.03,M.plain,0x292620,.54)
  for(const x of [a,b]){
    f.box(x,rim-.059,(front+rear)/2,.085,.134,rear-front,M.wood,0x413527,.64)
  }
  for(const z of [0,depth]){
    const face=z===0?-1:1
    f.box(middle,y+.118,z,(split-l),.276,.078,M.brick,tint(paint.brick.color,.86),1,4)
    f.box(middle,y+.29,z+face*.023,split-l+.048,.089,.129,M.concrete,0x71695f,.92,4)
    f.box(middle,y+.37,z+face*.009,split-l+.093,.067,.128,M.stone,0x796f60,.86,4)
  }
  f.box(l,y+.134,depth/2,.098,.302,depth-.068,M.brick,paint.brick.color,.89,4)
  f.box(l,y+.327,depth/2,.137,.093,depth-.036,M.stone,0x777163,.97,4)
}

// Unmatched runs of drain pipe, brackets and telephone wire accumulated over
// successive repairs. The lowest fittings stay behind the projecting stone sill.
function fixtures(f, width, r, seed) {
  const x=width/2-.093
  const end=eaves-.029
  const m=0x62584a
  f.bar([x,.146,-.041],[x,end,-.045],.039,M.metal,m,6,.043)
  f.w.detail(1,()=>{
    for(let i=0;i<5;i++){
      const y=.374+i*2.371
      f.bar([x,y,-.043],[x,y+.079,-.043],.051,M.metal,tint(m,.72),6,.049)
      f.panel(x,y+.051,-.01,.156,.061,M.metal,0x594937,.77)
    }
    for(let i=0;i<2;i++){
      const h=3.17+i*.041
      f.wire([-x,h+.236,-.047],[0,h+.032,-.129],r(.119,.29),.009,0x2a2420,8)
      f.wire([0,h+.032,-.129],[x,h+.263,-.089],r(.134,.225),.009,0x2a2420,8)
    }
    f.box(0,3.242,-.066,.047,.198,.139,M.metal,0x52453a,.87,1)
    for(const y of [3.202,3.254]) {
      f.bar([0,y,-.131],[0,y,-.16],.026,M.tile,0xafa487,5)
    }
    f.box(-x+.047,1.67,-.038,.191,.303,.075,M.metal,0x6b756c,.88,1)
    f.panel(-x+.047,1.706,-.077,.148,.105,M.glass,0x36302c,.72)
    meterLife(f.child(-x+.047,1.67,0),seed,true)
    f.bar([-x+.051,1.796,-.035],[-x+.018,3.417,-.039],.012,M.metal,0x575143,4)
  })
}

// This smaller related facade occurs on the stair. It has neither the
// numbered address nor the survey plan of the preserved courtyard house.
export default function clinic(f,width,depth,seed=35) {
  const r=rng(seed ^ 0x35dcd6)
  const paint={
    brick:{mat:M.brick,color:tint(0x8d847a,r(.91,1.08)),u:2.49,v:2.431},
    stone:{mat:M.brick,color:tint(0xbda78c,r(.91,1.07)),u:4.35,v:7.04}
  }
  const w=width-.172,d=depth-.111
  elevation(f,w,true,paint,r,seed===35,seed)
  elevation(f.child(0,0,d,PI),w,false,paint,r,false)
  for(const s of sides)elevation(f.child(s*w/2,0,d/2,-s*PI/2),d,false,paint,r,false)
  fixtures(f,w,r,seed)
  roof(f,w,d,paint,r)
}

// Shanguo Lane 35. The central three bays stand 900 mm proud of the
// two wings. Keep the returns, west and east window chains and the
// laterally offset rear openings in the same coordinate system.
export function measuredHouse(f,width,depth,seed){
  const p=shanguo35
  if(Math.abs(width-p.width)+Math.abs(depth-p.depth)>.0001)throw Error('Invalid footprint for No. 35')
  const r=rng(seed^0x35dcd6)
  const paint={
    brick:{mat:M.brick,color:0x897f70,u:2.49,v:2.431},
    stone:{mat:M.block,color:0xd6b78d,u:3.66,v:3.66}
  }
  const {half,nose,lip,frontOpen:row}=p
  const middle=[row[2],row[4]]
  elevation(f,2*nose,true,paint,r,true,seed,{cols:middle,grille:row[3].w,visors:{1:[row[4].x],3:[row[4].x]}})
  function wall(g,length,cols,street=false,visors){
    cols.sort((a,b)=>a.x-b.x)
    elevation(g,length,false,paint,r,false,seed,{cols,street,visors})
  }
  const middleZ=(depth+lip)/2
  for(const s of sides){
    const x=s*(half+nose)/2
    const cells=(s===1?row.slice(-2):row.slice(0,2)).map(o=>({x:o.x-x,w:o.w}))
    wall(f.child(x,0,lip),half-nose,cells,true,s>0?{1:[cells[0].x],2:[cells[1].x]}:undefined)
    wall(f.child(s*nose,0,lip/2,-s*PI/2),lip,[])
    wall(f.child(half*s,0,middleZ,-s*PI/2),depth-lip,
      p.sideOpen.map(o=>({x:s*(o.x-middleZ),w:o.w})))
    // The stone shoulder continues behind the ends of the lane walls.
    f.box(x,-2.687,lip/2,half-nose,5.304,lip,M.block,0x756958,.75,4)
    f.box(x,-.024,lip/2,half-nose,.039,lip+.004,M.stone,0x807561,.84,4)
    f.w.detail(1,()=>{
      for(let i=0;i<8;i++){
        const u=nose+(i+.5)*(half-nose)/8
        f.floor(s*u,-.003,lip*.5,(half-nose)/8-.013,lip-.009,M.stone,tint(0x867e6c,r(.82,1.12)),.88)
      }
    })
    // Close the underside of the overhanging eave on both set-back wings.
    f.box(x,eaves-.076,lip/2,half-nose,.15,lip+.011,M.plank,0x5d4936,.75,2)
  }
  wall(f.child(0,0,depth,PI),width,p.rearOpen.map(o=>({x:-o.x,w:o.w})))
  fixtures(f,nose*2,r,seed)
  roof(f,width,depth,paint,r,p)
}
