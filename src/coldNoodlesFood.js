import { M, PI, TAU, clamp, cos, floor, max, min, rng, sin, sqrt, tint } from './math.js'
import { aluminium, cylinder, pipe, turned } from './interiorProps.js'
import { bowl, chopsticks, contact, garnish, spoon } from './noodlePottery.js'
import { grid, colorMix } from './humanMesh.js'
import { bambooSieve, noodles, sprouts } from './coldNoodlesStrands.js'
import { paperArt } from './coldNoodlesInk.js'
import { counterY } from './coldNoodlesFan.js'

function bottles(f,signs){
  const print=paperArt(f.w,signs??{})
  const palette=[0x4f290e,0x32261a,0xa4651b]
  for(let i=0;i<3;i++){
    const p=f.child(-.299+i*.128,0,i===1?.327:.298,[.149,-.028,-.262][i])
    const h=[.27,.29,.223][i],r=[.044,.048,.039][i]
    const c=palette[i],seal=i===2?0xc39130:i?0x20261c:0xa7341b
    contact(p,0,.001,0,r*1.15,0x514938)
    const glass=[[0,.76,.63],[.004,.958,.78],[.017,1,1.11],[h*.568,1,.78],
      [h*.604,1,.94],[h*.65,.957,1.34],[h*.766,.466,1.17],[h*.8,.368,1.25],
      [h-.024,.353,1.23],[h-.019,.409,1.32],[h,.409,1]]
    grid(p,28,glass.length-1,M.plain,c,(u,v,k,j)=>{
      const [y,width,shade]=glass[j],a=u*TAU
      const shine=max(0,cos(3*a+.78-v))**17+.43*max(0,cos(5*a+v))**14
      return [r*width*cos(a),y,r*width*sin(a),shade,colorMix(c,0xccdbd6,shine*.32)]
    },true)
    cylinder(p,0,h-.016,0,.019,.019,seal,M.plain,14,.019,1)
    cylinder(p,0,h-.022,0,.019,.005,tint(seal,.82),M.plain,14,.019,false)
    const point=(u,v)=>{
      const a=(u-.5)*2.39
      return [(r+.001)*sin(a),h*.243+.055*v+.004*(u-.5),(r+.001)*-cos(a)]
    }
    for(let j=0;j<10;j++){
      const u=j/10,v=(j+1)/10
      p.face(point(u,0),point(v,0),point(v,1),point(u,1),print?M.sticker:M.cloth,
        print?0xffffff:0xbca875,.99,print?.(i+1,u,0,.1,1))
    }
    p.w.detail(3,()=>{
      for(let j=0;j<18;j++){
        const x=.019*cos(j*TAU/18),z=.019*sin(j*TAU/18)
        p.bar([x,h-.011,z],[x,h+.001,z],.00081,M.plain,tint(seal,1.12),3)
      }
      const a=.013*sin(12*i)
      p.bar([a,h-.024,-.017],[a*.61,h-.046,-.018],.0019,M.plain,0x4e240e,4,.003,1)
    })
  }
}

function steelPot(f,r,h){
  aluminium(f,[[0,r*.89,.52],[.009,r*.951,.79],[h-.009,r,.91],[h-.005,r*1.041,1.25],
    [h,r*1.026,.92],[h+.001,r*.943,1.216],[h-.007,r*.928,.54],[.019,r*.903,.48]],0xb4b4a9,28)
  cylinder(f,0,.016,0,.91*r,.003,0x47463e,M.plain,20)
}

// Three mismatched bowls and three battered containers. Keep chilli oil
// still at ambient temperature and catch small reflections along the rim.
function dressings(f,r,amount){
  f.box(.45,.012,.186,.591,.024,.405,M.wood,0x875a34)
  f.box(.45,.049,.287,.591,.056,.202,M.plank,0x794827)
  for(const z of [-.015,.185,.385]){
    f.box(.45,z<.1?.03:.077,z,.599,.018,.008,M.metal,0x9d8355)
  }
  f.w.detail(2,()=>{
    for(const y of [.03,.077])for(let i=0;i<5;i++){
      const z=y===.03?-.018:.182,x=.19+.13*i
      f.bar([x,y,z],[x,y,z-.0037],.0034,M.plain,0xb0a384,6,.0029,1)
    }
  })
  const spices=[
    ['oil',0x761104,false],['garlic',0xc4a365,true],['scallions',0x3a581d,true],
    ['pepper',0x6d4122,false],['peanuts',0xc8964c,false],['soy',0x37180a,true]
  ]
  for(const [i,[kind,col,steel]] of spices.entries()){
    const g=f.child(.253+.196*(i%3),i<3?.024:.077,i<3?.084:.284)
    const rad=i===0?.092:i===4?.082:.085
    const h=steel?.084:.737*rad,level=clamp(.52+.338*amount+r(-.081,.081),.5,.936)
    const top=h*level,edge=rad*(steel?.925:.25+1.111*level-.409*level*level)
    contact(g,0,.00076,0,rad*(steel?1.074:.746),0x735437)
    if(steel)steelPot(g,rad,h)
    else bowl(g,0,0,0,rad,i===4?'enamel':'blue',.249,i*1.83,24)
    const wet=i===0||i===1||i===5
    const material=wet?M.plain:M.cloth
    cylinder(g,0,top-.006,0,edge*.92,.006,col,material,20,edge,1)
    const spin=r(-.39,.43)+.337*(i%3-1)
    const phase=r(1,573)
    g.w.detail(2,()=>{
      garnish(g,0,top,0,edge*.993,kind,phase,i===5?6:i===2?96:70)
      if(i===2){
        garnish(g,.007,top+.005,.007,.05,'scallions',phase+3,43)
      }
      if(i===2||i===3||i===4){
        const food=rng(phase*379)
        for(let j=0;j<37;j++){
          const a=j*2.4,d=edge*.823*sqrt(j/37)
          const x=d*cos(a),z=d*sin(a)
          const y=top+.006*(1-d/edge)
          if(i===2&&j%3===0)onion(g,x,y+.003,z,food(.003,.006),a)
          else if(i===4)kernel(g,x,y,z,food(.003,.006),a,j%2?0xc78d47:0xddaf66)
          else nugget(g,x,y,z,a,food(.003,.008),i===2?0x567328:0x65351e)
        }
        if(i!==3)return
      }
      const ladle=g.child(.003,top-.005,-.004,spin)
      spoon(ladle,0,0,0,0,[.159,.129,0,.112,0,.155][i])
      turned(ladle,0,0,.003,[[.001,.013],[.005,.02],[.008,.022],[.009,.019]],0xb6b9ab,M.glass,8)
      if(wet){
        for(let k=0;k<9;k++){
          const a=phase+k*TAU/9
          const at=(s,u)=>[edge*u*cos(a+s),top+.00075,edge*u*sin(a+s)]
          g.face(at(.03,.916),at(.16,.924),at(.136,.964),at(.017,.976),
            M.glass,tint(col,1.68),[.87,1.3,1.16,.91])
        }
        garnish(g,-.028,top+.001,.013,.025,i?'garlic':'oil',phase+1,i===5?1:27)
        if(!i)for(let j=0;j<45;j++){
          const a=j*2.4,d=edge*.886*sqrt(j/25)
          if(j<25)nugget(g,d*cos(a),top+.0007,d*sin(a),a,.0048,j%5?0x952309:0xe0b264)
          else{
            const x=.68*d*cos(a),z=.68*d*sin(a)
            g.face([x-.003,top+.001,z],[x,top+.001,z-.0012],[x+.004,top+.001,z+.001],
              [x,top+.001,z+.001],M.plain,j%4?0xba4307:0xfbae32)
          }
        }
      }
    })
  }
}

function paperBowls(f,n){
  // Nested takeaway bowls with a turned-in lip, a side seam and a second
  // layer of paper still visible on the last bowl in the stack.
  const cream=0xe3d9be,red=0xa4361c
  contact(f,0,.0006,0,.069,0x68492b)
  for(let i=0;i<n;i++){
    const p=f.child(.0011*sin(i*7),.0081*i,-.0014*sin(i*9),1.16*i)
    if(!i){
      turned(p,0,0,0,[[0,.048,.53],[.007,.051,.89],[.069,.083],[.075,.084]],cream,M.cloth,18)
      turned(p,0,0,0,[[.012,.054],[.016,.056]],red,M.plain,18)
      turned(p,0,0,0,[[.054,.076],[.059,.079]],red,M.plain,18)
      for(let j=0;j<11;j++){
        const q=p.child(0,0,0,j*TAU/11)
        const point=(x,y)=>[x,.033+y,-.0659-.51*y]
        q.face(point(-.009,0),point(0,-.009),point(.009,0),point(0,.01),M.plain,0xa54020)
        q.face(point(.009,.007),point(.013,.012),point(.017,.006),point(.011,.003),M.plain,0x3c6553)
      }
    }else turned(p,0,0,0,[[.063,.078,.48],[.073,.084,.96]],cream,M.cloth,16)
    turned(p,0,0,0,[[.071,.084,.87],[.074,.087],[.076,.083,1.12]],cream,M.plain,18)
    if(i===n-1){
      turned(p,0,0,0,[[.008,.048,.66],[.076,.083]],cream,M.cloth,18)
      cylinder(p,0,.006,0,.048,.002,0xc4b899,M.cloth,18)
    }
  }
}

// Broken peanuts, roughly chopped garlic and the hollow cross section of
// a spring onion are still individually visible from the customer side.
function nugget(f,x,y,z,a,r,col){
  const p=(u,v,k)=>[x+r*(u*cos(a)-v*sin(a)),y+r*k,z+r*(u*sin(a)+v*cos(a))]
  const l=p(-1,-.36,0),m=p(.73,-.47,.15),t=p(.28,.76,.67),d=p(-.72,.56,.11),b=p(.06,-.32,1)
  f.face(l,m,b,d,M.plain,col,[.69,.934,1.231,.85])
  f.face(d,b,m,t,M.plain,col,[.82,1.136,.67,.918])
}
function kernel(f,x,y,z,r,a,col){
  const p=(u,v,k)=>[x+r*(u*cos(a)-v*sin(a)),y+r*k,z+r*(u*sin(a)+v*cos(a))]
  const ends=[p(-1.23,0,.07),p(-.74,-.81,.13),p(.69,-.74,.04),p(1.18,.08,.15),
    p(.63,.79,.04),p(-.69,.78,.036)]
  const u=p(-.523,0,.93),v=p(.397,0,1)
  f.face(ends[0],ends[1],u,ends[5],M.plain,col,[.57,.98,1.091,.721])
  f.face(ends[1],ends[2],v,u,M.plain,col,[.8,.911,1.203,1.03])
  f.face(u,v,ends[4],ends[5],M.plain,col,[1.11,1.24,.671,.69])
  f.face(v,ends[2],ends[3],ends[4],M.plain,col,[1.163,.78,.574,.838])
}
function onion(f,x,y,z,r,a){
  const p=(j,d,h)=>[x+d*r*cos(a+j*TAU/6),y+r*(h+.32*cos(j*TAU/6)),z+d*r*sin(a+j*TAU/6)]
  for(let j=0;j<6;j++){
    f.face(p(j,1,-.12),p(j+1,1,-.12),p(j+1,1,1),p(j,1,1),M.plain,0x37731d,[.65,.74,1,.96])
    f.face(p(j,1,1),p(j+1,1,1),p(j+1,.52,1),p(j,.52,1),M.plain,0x93bc55,[.913,1.072,.92,.94])
  }
}

function portion(g,phase,signs){
  contact(g,0,.00075,0,.084,0x785a39)
  bowl(g,0,0,0,.126,'blue',.286,.5,32)
  const h=noodles(g,.109,.074,.038,phase,signs,true)
  // The red oil pools against the inside glaze and clings in short streaks.
  g.w.detail(2,()=>{
    const r=rng(phase)
    for(let j=0;j<28;j++){
      const angle=r(0,TAU),radius=r(.014,.094),length=r(.22,.75)
      const p=(u,v)=>{
        const a=angle+u*length,d=radius+.00196*v*sin(u*PI)+.004*cos(u*6.2+j)
        const x=d*cos(a),z=d*sin(a)
        return [x,h(x,z)+.0046+.0017*sin(u*3),z]
      }
      for(let i=0;i<4;i++){
        const a=i/4,b=(i+1)/4
        g.face(p(a,-1),p(a,1),p(b,1),p(b,-1),M.plain,j%4?0x9f2907:0x691b06,[.91,1.06,1,.938])
      }
    }
    for(let j=0;j<7;j++){
      const x=.048*cos(2.47*j),z=.047*sin(2.47*j)
      garnish(g,x,h(x,z)+.003,z,.028,j%3?'oil':'peanuts',phase+j,21)
    }
    sprouts(g.child(-.038,0,-.007),h(-.038,-.007)+.002,.046,18,phase)
    function mound(x,z){
      const d=(x*x+z*z)/(.069*.069)
      return h(x,z)+.002+.022*max(0,1-d)**.82
    }
    grid(g,19,5,M.plain,0x8d2005,(u,v)=>{
      const a=TAU*u,d=.068*v*(1+.146*sin(7*a))
      const x=d*cos(a),z=d*sin(a)
      return [x,mound(x,z)-.003+.003*cos(a*8.3+v*21),z,.76+.27*sin(a*4.4)]
    },false,[0,1,0])
    for(let j=0;j<143;j++){
      const a=j*2.4,d=.065*sqrt(j/143)
      const x=d*cos(a),z=d*sin(a)
      const y=mound(x,z)-.003+.003*sin(3.12*j)
      if(j%9===0)kernel(g,x,y,z,r(.004,.007),a,j%2?0xe2ad58:0xd8893c)
      else if(j%11===0)onion(g,x,y+.001,z,r(.004,.0067),a)
      else nugget(g,x,y,z,a,r(.003,.007),[0xa53709,0x671404,0xbf4215,0x741903,0xe69748,0x8d1c02][j%6])
    }
    for(let j=0;j<39;j++){
      const a=j*2.41,d=.043*sqrt(j/39)
      const x=d*cos(a),z=d*sin(a)
      const y=mound(x,z)+.002
      if(j%4===0)onion(g,x,y,z,r(.0042,.006),a)
      else nugget(g,x,y,z,a,r(.004,.007),j%3?0x488827:0xa1bc5a)
    }
    for(let j=0;j<34;j++){
      const a=2.4*j,d=r(.013,.071),x=d*cos(a),z=d*sin(a)
      const y=mound(x,z)+.0043
      const p=(u,v,k)=>[x+.0019*u*cos(a)-.001*v*sin(a),y+k,z+.0019*u*sin(a)+.001*v*cos(a)]
      g.face(p(-1,0,0),p(-.44,-1,.0007),p(1,0,0),p(.41,1,.0007),M.plain,0xf3cb7a)
    }
    // A pair of bamboo chopsticks laid across the back of the rim.
    const rest=g.child(0,.097,0,-.108)
    for(const side of [-1,1]){
      const z=.106+.0056*side
      rest.bar([-.146,-.001,z],[.116,.001,z+.005*side],.00274,M.wood,
        side<0?0x966130:0xb78045,6,.0042,true)
    }
  })
}

function wipingCloth(f){
  const sample=(i,j)=>{
    const u=i/18,v=j/9,t=sin(i*.93+v*.53)
    return [-.598+.208*(u-.5)+.005*sin(8*v),j<3?.006+.0033*t:
      -.217*(v-1/3)+.007*sin(i*.79)+.016*(u-.5),j<3?-.326-.059*j:-.452+.0063*t]
  }
  for(let i=0;i<18;i++)for(let j=0;j<9;j++){
    const worn=cos(i*.83+j*.81)*sin(j*2.17-i*.327)
    const col=i===2||i===4||i===15?0x4c6874:colorMix(0xc0b396,0x995020,max(0,worn-.47))
    f.face(sample(i,j),sample(i+1,j),sample(i+1,j+1),sample(i,j+1),M.cloth,col,
      [.88,1,.947,.87])
  }
  f.w.detail(3,()=>{
    for(let i=0;i<18;i++){
      const [x,y,z]=sample(i,9)
      f.bar([x,y,z],[x+.0013,y-.006+.002*sin(i),z-.001],.0007,M.cloth,0xd0c1a8,3)
    }
  })
}

function crumbs(g,seed){
  const r=rng(seed)
  for(let i=0;i<21;i++){
    const x=i<13?r(.361,.446):r(.189,.287)
    const z=i<13?r(-.359,-.272):r(-.393,-.349)
    const d=r(.0008,.0035)
    const a=r(-PI,PI)
    const p=(u,v)=>[x+d*(u*cos(a)-v*sin(a)),.00072,z+d*(u*sin(a)+v*cos(a))]
    g.face(p(-.93,-.14),p(.36,-.839),p(1.13,.041),p(.09,.77),M.plain,
      i%3?0x832b0b:0xb95e12,[.731,.87,1.156,.964])
    if(i%6===1)nugget(g,x+.002,.00055,z+.003,a,.0042,i%2?0x528627:0xcbaa60)
  }
  for(let j=0;j<37;j++){
    const x=r(.201,.584),z=r(-.38,-.073),w=r(.021,.095)
    g.face([x,.00045,z],[x+w,.00045,z+.029],[x+w,.00045,z+.03],
      [x,.00045,z+.00059],M.plain,j%3?0x785131:0xa77c52,.75)
  }
}

function spread(f,c,signs){
  const slot=floor(c.hour*2),seed=6031+c.index*897+slot*43
  const r=rng(seed)
  // A second batch arrives for the school gates opening in the afternoon.
  const batch=slot<30?clamp((31-slot)/11):clamp((42-slot)/12)
  const amount=clamp(.217+.776*batch-r(0,.093)-(c.temp>30?.052:0))
  const g=f.child(0,counterY,0)
  g.w.detail(1,()=>{
    const tray=g.child(-.163,0,-.075,r(-.09,.09))
    bambooSieve(tray)
    noodles(tray,.23,.049,.047+.095*amount,seed,signs)
    const dish=g.child(-.613,0,-.171,-.171)
    contact(dish,0,.00092,0,.084,0x70634b)
    bowl(dish,0,0,0,.126,'enamel',.251,.617,28)
    sprouts(dish,.067+.026*amount,.101,113,seed+1034)
    bottles(g,signs)
    dressings(g,r,amount)
    g.box(.453,.009,-.219,.587,.018,.363,M.wood,0x915d34)
    const board=g.child(0,.018,0)
    board.w.detail(3,()=>crumbs(board,seed))
    portion(board.child(.273,0,-.217),seed+19,signs)
    paperBowls(board.child(.628,0,-.242,-.18),4+floor(8*amount))
    chopsticks(board,.47,0,-.234,'blue',2.847)
    wipingCloth(g)
  })
}

function packed(f){
  const g=f.child(.133,counterY,0)
  // An oilcloth tied down across the cleared worktop. A low timber box
  // underneath holds the folded stand and the washed bamboo tray.
  g.box(.01,.061,0,1.128,.122,.716,M.plank,0x775332)
  const n=32
  const point=(i,j)=>{
    const u=i/n,k=sin(i*1.716+.2*j)
    const edge=j<3?-1:j>11?1:0
    const y=j===0||j===14?-.161+.024*k+.026*sin(u*9):
      j===1||j===13?.014+.006*k:j===2||j===12?.115+.007*k:.137+.004*k
    const z=edge?edge*((j===2||j===12?.396:.446)+.006*k):.09*(j-7)
    const x=.022+.59*(2*u-1)+.005*cos(j*.91+i)
    return [x,y,z]
  }
  for(let i=0;i<n;i++)for(let j=0;j<14;j++){
    const col=[1,3,14,27,30].includes(i)?0xbbad92:i%7===0?0x404d55:0x536973
    g.face(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),
      M.cloth,col,[.824,.984,.965,.824])
  }
  for(const s of [-1,1]){
    for(let j=0;j<14;j++){
      const a=point(s>0?n:0,j),b=point(s>0?n:0,j+1)
      const end=([x,y,z])=>[x+.009*s,min(y-.011,-.045+.01*cos(j*2.6)),z*.995]
      g.face(a,b,end(b),end(a),M.cloth,0x49636d,[1,.938,.73,.76])
    }
    const rope=Array.from({length:15},(_,j)=>{
      const [x,y,z]=point(s>0?28:5,j)
      return [x,y+(j>1&&j<13?.004:0),z+(j<3?-.004:j>11?.004:0)]
    })
    pipe(g,rope,.004,0x876d47,M.wood,4)
    const [x,y,z]=rope[0]
    g.bar([x-.009,y,z],[x+.009,y,z],.008,M.wood,0x775638,6,.006,1)
    pipe(g,[[x,y,z],[x+.014*s,y-.019,z-.004],[x+.01*s,y-.044,z+.005]],.0037,0x866338,M.wood,4)
  }
}

export function coldNoodleStock(f,c,open,signs){
  if(open)spread(f,c,signs)
  else packed(f)
}
