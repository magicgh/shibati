import { M, PI, TAU, sin, cos, abs, tint, ink } from './math.js'
import { oval } from './model.js'
import { lamp } from './props.js'
import { cylinder, trim, table, seat, cupboard, ceilingFan, thermos, mug, enamel, basin, drape, pottedFern } from './interiorProps.js'
import { receipt, cupRing } from './interiorWear.js'
import { television, taskLight } from './interiorAppliances.js'

function entry(f,a){
  const wood=0x63442f,door=.681
  for(let t of [-1,1]){
    const w=a-door,x=t*(a+door)/2
    f.barrier(x,.016,w,.329)
    f.box(x,.426,.006,w,.854,.131,M.plank,wood)
    f.box(x,2.173,0,w,.209,.138,M.wood,0x49392d)
    f.box(x,.844,-.018,w+.025,.086,.269,M.wood,0x755740)
    f.box(t*door,1.138,0,.112,2.273,.182,M.wood,0x533523)
    f.panel(t*door,1.354,-.093,.087,1.516,M.render,0x9d2d20)
    const span=w-.119
    for(let j=0;j<5;j++)f.box(x+(j/4-.5)*span,1.463,0,.047,1.211,.084,M.wood,wood)
    for(let h of [1.068,1.693,1.98])f.box(x,h,0,span,.054,.067,M.wood,wood)
    for(let j of [-1.5,-.5,.5,1.5]){
      const u=x+j*span/4
      f.panel(u,1.853,0,span/4-.033,.248,M.glass,0x657477)
      if(abs(j)>1)f.panel(u,1.278,.017,span/4-.029,.808,M.glass,0x48504e)
      f.bar([u,.873,-.052],[u,1.693,-.052],.009,M.metal,0x50463b,5)
    }
    // Parted faded curtains just inside the casements.
    drape(f,t*(a-.354),2.085,.117,.386,1.23,0xa98166)
    // Both wooden leaves are held open, protecting a clear central passage.
    const leaf=f.child(t*door,0,.079,t*1.729).child(-t*.321,0,0)
    f.barrier(t*.751,.387,.308,.766)
    leaf.box(0,1.061,0,.646,2.062,.056,M.plank,0x785034)
    for(let j of [0,PI]){
      const q=leaf.child(0,0,0,j)
      trim(q,0,.507,-.036,.553,.767,.04,wood)
      trim(q,0,1.475,-.036,.553,1.01,.041,wood)
      q.bar([t*.259,1.008,-.02],[t*.259,1.008,-.088],.024,M.metal,0x95733e,7,.033,1)
    }
    leaf.sign(0,1.502,-.041,.346,.351,'福',0xa92b18,0xe5b655,'seal')
  }
  f.box(0,2.197,0,1.378,.168,.152,M.wood,wood)
  f.sign(.023,2.192,-.083,.286,.139,'33',0x295279,0xf6f1da,'number')
  const mat=f.child(.022,.018,.317,.034)
  mat.box(0,0,0,.914,.014,.472,M.cloth,0x795939)
  for(let j=0;j<16;j++)mat.floor(0,.008,.027*(j-7.5),.849,.016,M.cloth,j%4?0x67482e:0x4e3d29)
}

// The quilt has a raised fold at the pillow end and a rounded drop at the
// sides. Map the same plaid continuously around the foot of the bed.
function quilt(f){
  const nx=24,nz=26
  const point=(i,j)=>{
    const side=i===0||i===nx,foot=j===0
    const x=(i-nx/2)*.063
    const z=-1.129+j*.061
    const ripple=.009*sin(14*x+3*z)+.007*cos(23*z+9*x)+.01*sin(7*x-7*z)
    const y=.574+ripple+.038*sin(3.15*i/nx)+.057*cos((j-24)*.977)*(j>22?1:0)
    return [x+(side?.012*sin(j*1.9):0),y-(side||foot?.204+.018*cos(j+i):0),z+(foot?.013*cos(i*1.7):0)]
  }
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const u=i%6,v=(j+3)%6
    let col=u===0||v===0?0x846556:u===1||v===1?0xb07767:0x984941
    if(u===v&&v<2)col=0xceb18a
    if(j===nz-1)col=0xc19a89
    f.face(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),M.cloth,col,j===0?.89:1,[i*.073,j*.071,.073,.071])
  }
}

function pillow(f,x,z,a,c){
  const p=f.child(x,.622,z,a)
  const curve=t=>Math.sign(t)*abs(t)**.48
  const point=(i,h,k)=>[.297*k*curve(cos(TAU*i/16)),h+.006*cos(i*3.2),.18*k*curve(sin(TAU*i/16))]
  let prior
  for(let [h,k] of [[-.06,.9],[-.017,1],[0,1.02],[.009,.987],[.059,.828],[.082,.358],[.086,.005]]){
    const row=Array.from({length:17},(_,i)=>point(i,h,k))
    row[16]=row[0]
    if(prior)for(let i=0;i<16;i++)p.face(prior[i],prior[i+1],row[i+1],row[i],M.cloth,h===0?tint(c,.818):c)
    prior=row
  }
}

function mosquitoNet(f){
  const c=0xd6c9ad
  for(let side of [-1,1]){
    for(let end of [-1,1]){
      const x=.714*side,z=1.018*end
      cylinder(f,x,.376,z,.016,1.866,0xa3764f,M.wood,6,.013)
      const point=(j,w,h)=>{
        const t=(j-2)/12
        const ripple=.028*sin(j*1.883+h)
        return [x-side*(t*w+ripple),h,z-end*(t*w*.412-ripple)]
      }
      for(let i=0;i<12;i++){
        let last
        for(let [w,h] of [[.227,.59],[.101,1.032],[.043,1.197],[.177,1.687],[.362,2.234]]){
          const edge=[point(i,w,h),point(i+1,w,h)]
          if(last)f.face(last[0],last[1],edge[1],edge[0],M.cloth,c,.778+.162*sin(i*1.88))
          last=edge
        }
      }
      cylinder(f,x,1.173,z,.058,.054,0xa97a63,M.cloth,8,.057,false)
    }
    f.bar([side*.716,2.243,-1.025],[side*.716,2.243,1.025],.013,M.wood,0xa77d46,6)
    f.bar([-.723,2.243,side*1.021],[.723,2.243,side*1.021],.013,M.wood,0xa77d46,6)
  }
  for(let j=0;j<4;j++){
    const q=f.child(0,0,0,j*PI/2),r=j%2?1.02:.718,w=j%2?.725:1.026
    const edge=(i,h)=>[(i/14-1)*r,h?2.25:2.136-.044*sin(i*PI/7)**2,-w+.009*sin(1.6*i)]
    for(let i=0;i<28;i++)q.face(edge(i,0),edge(i+1,0),edge(i+1,1),edge(i,1),M.cloth,c,.805+.083*cos(i*1.6))
  }
}

function bed(f,x,z){
  const q=f.child(x,0,z)
  q.barrier(0,0,1.552,2.289)
  q.box(0,.335,0,1.469,.156,2.066,M.wood,0x71432b)
  q.box(0,.488,0,1.387,.151,2.049,M.cloth,0xdac9b1)
  q.box(0,.557,1.028,1.512,.714,.082,M.plank,0x613a27)
  q.box(0,.932,1.028,1.529,.055,.114,M.wood,0x7b5335)
  for(let i of [-1,1]){
    for(let j of [-1,1])q.box(i*.682,.218,j*.948,.083,.416,.096,M.wood,0x562e1b)
    pillow(q,i*.321,.716,i*.079,i<0?0xdfc3ad:0xc3b58f)
  }
  quilt(q)
  mosquitoNet(q)
  for(let j=0;j<2;j++){
    const u=q.child(.683,.048,j*.145-.162,.098-j*.16)
    oval(u,0,0,0,.171,.029,.065,M.plain,0x885843,8)
    u.wire([.09,.012,-.059],[.09,.012,.059],-.076,.022,0xa46542,7)
  }
}

function wardrobe(f,x,z){
  const q=f.child(x,0,z)
  q.barrier(0,0,.989,.709)
  q.box(0,.981,0,.968,1.946,.648,M.plank,0x603c2a)
  q.box(0,1.979,0,1.009,.061,.702,M.wood,0x80523a)
  q.box(0,.208,-.326,.902,.214,.052,M.wood,0x764935)
  for(let t of [-1,1]){
    q.box(t*.229,1.141,-.336,.441,1.571,.044,M.wood,0x875632)
    trim(q,t*.229,1.141,-.357,.385,1.46,.023,0x643c2b)
    if(t>0){
      q.panel(t*.229,1.23,-.36,.328,1.181,M.glass,0x788287)
      trim(q,t*.229,1.23,-.369,.337,1.194,.017,0x503724)
      receipt(q,.302,1.661,-.388,.101,.142)
    }
    q.box(t*.089,1.046,-.398,.023,.156,.055,M.plain,0xbf914d)
    q.box(t*.256,.202,-.368,.096,.017,.038,M.plain,0xb39567)
  }
  for(let i=0;i<3;i++){
    const c=[0x505f54,0xb28e79,0x8c643e][i]
    const u=q.child(-.137,2.078+i*.118,.011,i*.032-.047)
    u.box(0,0,0,.551,.118,.481,M.cloth,c)
    u.bar([-.275,0,-.231],[.275,0,-.231],.059,M.cloth,c,8,.059,true)
    u.panel(.087,0,-.291,.096,.019,M.cloth,tint(c,1.34))
  }
}

function plumPrint(f,x,y,z){
  const q=f.child(x,y,z)
  q.box(0,0,0,1.146,.536,.039,M.wood,0x58331d)
  q.panel(0,0,-.023,1.095,.49,M.cloth,0xc7ad83)
  q.panel(0,0,-.025,1.031,.434,M.cloth,0xdac7a3)
  const branch=(a,b,r)=>{
    q.face([a[0],a[1]-r,-.026],[b[0],b[1]-r*.6,-.026],[b[0],b[1]+r*.6,-.026],[a[0],a[1]+r,-.026],M.plain,0x493b30)
  }
  const nodes=[[-.509,-.147],[-.26,-.059],[-.14,-.072],[.068,.028],[.172,.012],[.344,.093],[.471,.12]]
  for(let i=0;i<nodes.length-1;i++)branch(nodes[i],nodes[i+1],.018-.0025*i)
  for(let i=1;i<6;i++){
    const [u,v]=nodes[i],sign=i%2?1:-1
    branch([u,v],[u-.041,sign*.158],.007)
    for(let j=0;j<3;j++){
      const cx=u-.041+.054*sin(i+j*2),cy=.131*sign+.044*cos(i-j*.74)
      const center=[cx,cy,-.029]
      for(let k=0;k<5;k++){
        const point=(a,r)=>[cx+cos(a)*r,cy+sin(a)*r,-.029]
        const a=TAU*k/5
        q.face(center,point(a-.64,.018),point(a,.031),point(a+.64,.018),M.cloth,(i+j)%2?0x9f3e29:0xb47563)
      }
      q.panel(cx,cy,-.031,.011,.011,M.plain,0xe8b659)
    }
  }
  q.panel(.441,-.137,-.031,.033,.045,M.plain,0x9f3f27)
}

function home(f,a,d){
  entry(f,a)
  bed(f,-a+.926,d-1.328)
  const night=f.child(-a+2.008,0,d-.414)
  cupboard(night,0,0,.509,.523,.544,0x70442a,M.wood,2,[[-.116,.089,.094],[.103,-.086,.041]])
  taskLight(night,-.116,.545,.089,0x863624)
  mug(night,.103,.545,-.086)
  const screen=f.child(.594,0,d-.429)
  cupboard(screen,0,0,1.537,.746,.644,0x714630,M.wood,3,[[-.11,.026,.334,.191],[.509,-.103,.096,.141],[.507,.167,.102]])
  television(screen,-.11,.646,.026,.783,0x595d5c,true)
  screen.box(.509,.677,-.103,.191,.061,.29,M.cloth,0xb0a478)
  screen.box(.524,.719,-.12,.167,.024,.225,M.cloth,0x764236)
  screen.wire([.18,.817,.253],[.622,1.409,.377],.431,.007,ink)
  screen.box(.628,1.408,.384,.081,.113,.026,M.plain,0xdfd4b9)
  pottedFern(screen,.507,.648,.167,.128)
  const remote=screen.child(-.606,.65,-.088,-.251)
  remote.box(0,.011,0,.055,.024,.189,M.plain,ink)
  for(let i=0;i<6;i++)for(let t of [-1,1])remote.box(t*.012,.025,.022*(i-2.5),.014,.005,.011,M.plain,i===0&&t<0?0x942918:0x93948b)
  plumPrint(f,.331,1.897,d-.068)
  wardrobe(f,a-.629,d-.467)
  const x=a-.887,z=1.488
  table(f,x,z,1.139,.776,.75,0x835333)
  seat(f,x+.113,z+.627,.205,false,.319)
  seat(f,x-.629,z-.198,-.173,false,.281)
  // Faded check oilcloth, an enamel drinking mug and old glass-lined flask.
  f.box(x,.754,z,1.149,.012,.791,M.cloth,0x9e9275)
  for(let i=-4;i<=4;i++)f.floor(x+.119*i,.761,z,.024,.784,M.cloth,0x86785d)
  for(let i=-3;i<=3;i++)f.floor(x,.762,z+.117*i,1.138,.018,M.cloth,0x756954)
  thermos(f,x+.359,.765,z-.204,0xa13229)
  mug(f,x-.152,.765,z+.136,enamel,0x993624)
  const book=f.child(x+.117,.765,z+.067,-.194)
  book.box(0,.017,0,.208,.034,.271,M.plain,0xd0c4a2)
  book.box(0,.035,0,.218,.006,.279,M.cloth,0x455f54)
  book.floor(0,.039,-.037,.124,.063,M.plain,0xd0bea0)
  cupRing(f,x-.272,.764,z-.111,.037,0x6d5d45)
  const wash=f.child(-a+.473,0,.687)
  table(wash,0,0,.746,.582,.567,0x67452f)
  basin(wash,0,.568,0,.251,0x8c3c32)
  cylinder(wash,0,.642,0,.199,.003,0x6b7069,M.glass,14)
  mug(wash,.263,.569,.161,0xd5c49f,0x39664e)
  for(let t of [-1,1]){
    wash.bar([.263,.636,.161],[.263+t*.041,.776,.161],.005,M.plain,t>0?0x537461:0xb65338,5)
    wash.box(.263+t*.041,.776,.161,.023,.033,.012,M.plain,0xe2daba)
  }
  pottedFern(f,-a+.559,.888,.005,.121)
  const rail=f.child(a-.115,0,1.753,PI/2)
  rail.bar([-.617,1.831,0],[.593,1.831,0],.019,M.metal,0x897650,6)
  for(let t of [-1,1])rail.bar([t*.549,1.831,0],[t*.549,1.831,.113],.014,M.metal,0x83674a)
  const colors=[0x637e76,0xaf7970,0xc3ab82]
  for(let i=0;i<3;i++)drape(rail,-.37+i*.36,1.841,-.019,.302,.53+.072*sin(i),colors[i])
  ceilingFan(f,'home',.233,1.981,.532)
  lamp(f,x,2.949,z,.672)
  f.lamp(-.456,2.335,1.373,.602,1.646,3.721)
}

export { home }
