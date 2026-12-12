// Open stock on a working hardware counter. These share a shelf datum with
// the original paper stock, but have their own footprints and materials.
import { M, PI, TAU, cos, sin, rng, min, unit } from '../math.js'
const oxide=0x754533,iron=0x534a3e,zinc=0xaaa798,steel=0x898579,brass=0xb49052
const rod=(f,a,b,u,c,n=4)=>f.bar(a,b,u,M.metal,c,n)

function washbasins(f,d,count,blue){
  const radius=min(.123,d*.5)
  const tones=blue?[0x61838a,0x9f4231,0x487269]:[0x963723,0x487165,0x376189]
  const r=.619*radius
  for(let j=0;j<count;j++){
    const bottom=j*.031,h=bottom+radius*.514
    f.bar([0,bottom,0],[0,h,0],r,M.tile,j%2?0xaab994:0xd2cbaa,16,radius)
    f.bar([0,h,0],[0,h+.009,0],radius+.003,M.glass,tones[j%3],16,radius+.003)
    f.bar([0,h+.009,0],[0,h+.01,0],radius+.003,M.tile,0xddd3b9,16,radius-.007)
    if(j===count-1){
      f.bar([0,h+.01,0],[0,bottom+.006,0],radius-.007,M.tile,0xb8b69e,16,r,1)
      // A faded flower painted on the inside of the top enamel basin.
      for(let i=0;i<8;i++){
        const a=i*TAU/8
        const p=(v,u)=>[r*v*sin(a+u),bottom+.007,r*v*cos(a+u)]
        f.face(p(.126,0),p(.37,-.32),p(.597,.043),p(.419,.35),M.tile,0xa64939)
      }
    }
  }
}

function strainer(f,d){
  const r=min(d*.448,.101)
  const n=16,at=(i,t)=>[r*t*sin(i*TAU/n),.083*t*t,r*t*cos(i*TAU/n)]
  for(let i=0;i<n;i++){
    f.face(at(i,1),at(i+1,1),at(i+1,.53),at(i,.53),M.mesh,0xa69f8c)
    f.face(at(i,.53),at(i+1,.53),[0,0,0],[0,0,0],M.mesh,0x786c55)
    rod(f,at(i,1),at(i+1,1),.0034,zinc,3)
  }
  for(const k of [-1,1])rod(f,[k*.024,.083,r-.002],[k*.009,.135,r+.019],.0032,iron)
  f.bar([0,.135,r+.018],[0,.288,r+.006],.013,M.wood,0xac7b49,8,.02,1)
}

// Two sizes of brass and blued steel padlock, hung through their own staple.
// Leave an actual opening inside the shackle rather than painting a U-shape.
function locks(f,d,j){
  const col=j%2?brass:0x618184
  f.box(0,.121,.021,d-.014,.242,.028,M.plank,0x94714a,.84,1)
  f.box(0,.01,-.011,d,.02,.123,M.wood,0x785738,1,4)
  for(let i=-1;i<=1;i++){
    const g=f.child(i*d*.28,.213-Math.abs(i)*.046,-.034,i*.063)
    rod(g,[0,0,.045],[0,0,-.019],.0048,iron,5)
    rod(g,[0,0,-.019],[0,.009,-.019],.0042,iron,4)
    const R=i?.014:.0175
    const p=j=>[R*cos(PI*j/6),.008-R+R*sin(PI*j/6),-.004]
    for(let k=0;k<6;k++)g.bar(p(k),p(k+1),.0038,M.glass,zinc,4)
    for(const s of [-1,1])rod(g,[s*R,.008-R,-.004],[s*R,-.034,-.004],.0038,zinc,5)
    g.box(0,-.054,-.004,3.38*R,.046,.029,i?M.metal:M.glass,i?col:0xca9c4d)
    g.panel(0,-.054,-.0197,.031,.019,M.metal,0x675234)
    g.panel(0,-.054,-.0207,.028,.015,M.metal,0xcdab70)
    g.panel(0,-.054,-.0216,.021,.003,M.wood,0x69503a)
    g.floor(0,-.0777,-.004,.011,.008,M.plain,0x3c342e)
  }
}

function wireCoil(f,d,colour){
  const n=16,r=min(.104,d*.475)
  const p=(i,j,front)=>{
    const reach=r*(.446+j*.138)*(1+.028*sin(2.14*i+.3*j))
    const a=TAU*i/n
    return [reach*cos(a),r+.004+reach*sin(a),-.059+(front?-.01:.048)+.006*sin(a*2)+.002*(j%2)]
  }
  for(let i=0;i<n;i++){
    for(let j=0;j<4;j++)f.face(p(i,j,true),p(i+1,j,true),p(i+1,j+1,true),p(i,j+1,true),
       M.metal,colour,[.75,.86,1.17,1.1],[i*.114,.137,.114,.016])
    for(let j of [0,4])f.face(p(i,j,true),p(i+1,j,true),p(i+1,j,false),p(i,j,false),M.metal,colour)
  }
  for(const i of [1,5,9,13]){
    const at=(j,k)=>{const x=p(j,k,true);x[2]-=.005;return x}
    f.face(at(i,0),at(i+.379,0),at(i+.379,4),at(i,4),M.cloth,0xcba96d)
  }
  f.box(0,.011,.027,d*.896,.022,.038,M.wood,0x957553,1,4)
  f.box(0,.009,-.098,d*.896,.018,.024,M.wood,0x957553,1,4)
  f.box(0,.004,-.037,d*.869,.008,.111,M.wood,0x806042,1,4)
}

function cans(f,d,j){
  const r=.203*d
  const c=j===0?0x83422b:0x397267
  for(const s of [-1,1]){
    const g=f.child(s*.236*d,0,s*.029-.019,s*.123)
    const h=s===-1?.136:.17
    g.bar([0,0,0],[0,h,0],r,M.metal,0xa8a088,10,r,true)
    g.bar([0,.016,0],[0,h-.015,0],r+.001,M.cloth,c,10)
    g.bar([0,h-.005,0],[0,h+.004,0],r+.003,M.glass,zinc,10,r+.001,1)
    g.bar([0,h+.004,0],[0,h+.005,0],r*.891,M.metal,steel,10,r*.89,1)
    g.bar([0,.026,0],[0,.037,0],r+.0017,M.plain,0xdbb970,10)
    g.panel(0,h*.59,-r-.0016,r*1.17,.039,M.cloth,0xdac598)
    for(let i=0;i<3;i++)g.panel((i-1)*r*.317,h*.596,-r-.0023,r*.18,.018,M.plain,0x863c29)
  }
}

export function stock(f,row,j,d){
  // Open samples alternate with wrapped boxes of spare stock.
  const id=row*10+j
  switch(id){
    case 0: case 14: case 26: washbasins(f,d,id===26?3:4,id===14);return true
    case 1: case 17: locks(f,d,j+row);return true
    case 2: case 16: case 21: wireCoil(f,d,id===2?0xa56436:id===16?0x77897d:0xa64533);return true
    case 5: case 12: case 23: cans(f,d,row);return true
    case 7: case 20: strainer(f,d);return true
    default: return false
  }
}

// Nested galvanized pails. A rolled lip bridges each wall thickness,
// and the inner pail is supported at the previous rim by its swivel lugs.
export function pails(f){
  const n=22
  const r=rng(819)
  for(let j=0;j<3;j++){
    const g=f.child(0,.049*j,0,-.47+.49*j)
    const c=[0x9e9f93,0x818d86,0xb2b3a3][j]
    const point=(i,y,d)=>[d*sin(i*TAU/n),y,-d*cos(i*TAU/n)]
    const body=(i,y)=>point(i,y,.117+.051*y/.302)
    for(let i=0;i<n;i++){
      const a=i*TAU/n,b=(i+1)*TAU/n
      const u=g.dir(unit([sin(a),-.17,-cos(a)])),v=g.dir(unit([sin(b),-.17,-cos(b)]))
      const light=r(.85,1.01)
      for(const [low,high] of (j?[[.245,.302]]:[[0,.033],[.033,.289],[.289,.302]])){
        g.w.emit(g.at(...body(i,low)),g.at(...body(i+1,low)),g.at(...body(i+1,high)),g.at(...body(i,high)),
          M.metal,c,[.67*light,.71*light,1.05*light,light],[.67+i*.015,.313+low,.016,high-low],[u,v,v,u])
      }
      const P=(i,k)=>point(i,[.295,.301,.308,.305,.296][k],[.166,.174,.171,.164,.163][k])
      for(let k=0;k<4;k++)g.face(P(i,k),P(i+1,k),P(i+1,k+1),P(i,k+1),
        k===1||k===2?M.glass:M.metal,k===2?0xc1bca8:c,[.75,.79,.98,1.06])
      if(j===2){
        const p=t=>point(t,.006,.114)
        g.face(P(i,4),P(i+1,4),p(i+1),p(i),M.metal,0x787969,[.836,.94,.31,.26])
        g.face(p(i),p(i+1),[0,.006,0],[0,.006,0],M.metal,0x625c4f,.57)
      }
    }
    if(!j){
      g.bar([0,.001,0],[0,.013,0],.121,M.metal,0x5a5c53,22,.123)
      g.bar([0,.063,0],[0,.068,0],.131,M.glass,0x969583,22,.132)
      const p=(i,y)=>point(i,y,.12+.051*y/.302)
      g.face(p(1,.013),p(1.18,.013),p(1.18,.296),p(1,.296),M.metal,0x70664e)
    }
    for(let s of [-1,1]){
      g.box(s*.167,.269,0,.016,.039,.033,M.metal,steel,.97,1)
      g.bar([s*.173,.273,0],[s*.184,.273,0],.01,M.glass,zinc,7,.007,1)
    }
    const lift=j===2
    const pos=i=>{
      const a=PI*i/16
      return [.181*cos(a),.273+(lift?.186:-.153)*sin(a),-.166*sin(a)*(lift?.29:1)]
    }
    for(let i=0;i<16;i++){
      const grip=i>=6&&i<10
      g.bar(pos(i),pos(i+1),grip?.008:.0028,grip?M.wood:M.metal,grip?0x77502c:0x5d5b51,5)
    }
  }
}

// The back of the forge is a separate tiled splashback. Heat stains are
// concentrated under the hood while the pale mortar survives around it.
export function forgeWall(g){
  const r=rng(44764)
  g.panel(0,1.413,1.117,1.117,2.343,M.peel,0xc2b69d,[.67,.69,.91,.84])
  const ash=[0xb4ac8c,0xbbac85,0x9e9c89,0xc0b79c]
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
    const x=(i-2)*.211,y=.825+j*.2
    const shade=1-.59*Math.exp(-x*x/.072-((y-.951)**2)/.125)
    g.panel(x,y,1.109,.207,.196,M.tile,ash[(i+j*2)%4],shade*r(.83,.99))
  }
  for(let s of [-1,1]){
    g.bar([s*.463,.75,.096],[s*.463,.75,.996],.013,M.metal,0x77725d,6)
    g.bar([s*.463,.751,.989],[s*.463,.93,.991],.014,M.metal,0x886243,6)
  }
  const base=g.child(.575,0,.952)
  base.box(0,1.551,.086,.139,.083,.167,M.wood,0x806047)
  for(let j=0;j<2;j++){
    const h=1.536,down=j===0?.588:.734
    const hook=base.child(j*.081-.036,h,0,j?-.083:.07)
    rod(hook,[0,0,.061],[0,0,-.038],.005,zinc,5)
    const p=i=>[.022*sin(TAU*i/8),-.016+.021*cos(TAU*i/8),-.017]
    for(let k=0;k<8;k++)rod(hook,p(k),p(k+1),.003,iron,4)
    rod(hook,[0,-.036,-.017],[0,-down,-.028],.006,steel,5)
    hook.bar([0,-.058,-.017],[0,-.179,-.02],.012,M.wood,0x9f7148,6,.01)
    hook.box(0,-down,-.026,.043,.082,.009,M.metal,iron,.87)
  }
}

export function enamelSign(f,w,h){
  for(const s of [-1,1]){
    f.box(0,s*(h*.5-.002),-.042,w+.033,.009,.018,M.metal,s===1?0x968361:0x6d5a3d,1,1)
    f.box(s*(w*.5+.011),0,-.038,.014,h,.022,M.metal,oxide,.94,1)
    for(const k of [-1,1]){
      const x=s*(w*.5-.022),y=h*.357*k
      f.bar([x,y,-.047],[x,y,-.056],.012,M.metal,0x816a51,8,.009,1)
      f.panel(x,y,-.0567,.012,.002,M.plain,0x3e3b2e)
      f.face([x-.007,y-.007,-.0504],[x+.004,y-.007,-.0504],[x+.007,y-.041,-.0504],
        [x+.002,y-.031,-.0504],M.metal,0x83543b)
    }
  }
}
