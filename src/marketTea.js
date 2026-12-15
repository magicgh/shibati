import { M, PI, TAU, cos, sin, rng, tint, clamp } from './math.js'
import { aluminium, cylinder, turned, pipe } from './interiorProps.js'
import { bowl, bowlStack, spoon, garnish, oilDrops, contact, innerRadius } from './noodlePottery.js'
import { hamper } from './marketWeave.js'

const potX=-.45,potZ=.05

// A lidded stockpot, insulated in the cut-down fibre drum used to carry it
// up the steps. The rope handles pull into eyelets below a green metal band.
export function ricePot(f){
  const g=f.child(potX,0,potZ),r=rng(120733)
  turned(g,0,0,0,[[.001,.174,.45],[.014,.182,.73],[.343,.184,.98],
    [.36,.187,1],[.402,.185,1.05],[.404,.172,.85]],0xca8a4a,M.cloth,32)
  for(const y of [.011,.32,.365]){
    cylinder(g,0,y,0,.187,.014,0x2a4f3c,M.metal,32,.188,false)
    cylinder(g,0,y+.014,0,.187,.005,0xd5a468,M.wood,32,.188,false)
  }
  aluminium(g,[[.311,.159,.72],[.405,.163,.76],[.414,.168,1.11],
    [.42,.179,1.06],[.421,.181,.8],[.415,.18,1.19],[.405,.176,.82]],0xb4b4a4,32)
  cylinder(g,0,.36,0,.16,.002,0x58452c,M.plain,32)
  for(const t of [0,PI]){
    const q=g.child(0,0,0,t)
    for(const s of [-1,1]){
      const x=s*.068
      q.bar([x,.298,-.16],[x,.298,-.176],.016,M.metal,0x67513d,8,.015,true)
      q.bar([x,.298,-.174],[x,.298,-.186],.011,M.cloth,0xcdad78,5)
    }
    for(let j=0;j<18;j++){
      const p=k=>[.068*cos(PI*k/18),.298-.123*sin(PI*k/18),-.187-.018*sin(PI*k/18)]
      q.bar(p(j),p(j+1),.0083,M.cloth,tint(0xc6a677,.96+.078*cos(j*3)),5)
    }
    pipe(q,[[-.047,.413,.172],[-.047,.447,.161],[-.024,.459,.157],[.033,.459,.156],[.051,.438,.164],[.051,.41,.172]],
      .0054,0x888982,M.glass,5)
  }
  g.w.detail(2,()=>{
    const p=(a,h)=>[.185*cos(a),h,-.185*sin(a)]
    for(let j=0;j<122;j++){
      const a=r(.3,3.1),h=j%3?r(.034,.144):r(.13,.315),w=r(.003,.062)
      g.face(p(a,h),p(a+w,h+.002),p(a+w*.23,h+r(.003,.028)),p(a-.026,h+.004),
        M.cloth,j%4?0xab6432:0xdcab75)
    }
    for(const a of [.54,.57,2.56]){
      g.face(p(a,.025),p(a+.009,.025),p(a+.011,.32),p(a-.001,.32),M.cloth,0x9e5b30)
    }
  })
}

// Fried rice strands stay in pale, crinkled bundles. Two narrow strips
// meet along the highlight on each strand, then disappear into the pile.
function crisps(f,R,base,height,r,portioned=false){
  const n=portioned?16:32,count=portioned?64:344
  const skin=(x,z)=>{
    const q=1-(x*x+z*z)/(R*R)
    return base+height*q*(.671+.127*cos(39*x-12*z)+.089*cos(43*z))+.002*cos(53*x+51*z)
  }
  const p=(i,k)=>{const a=TAU*i/n,x=R*k*cos(a),z=R*k*sin(a);return [x,skin(x,z),z]}
  for(let i=0;i<n;i++)for(let j=0;j<7;j++){
    const a=j/7,b=(j+1)/7
    f.face(p(i+1,b),p(i,b),p(i,a),p(i+1,a),M.skin,tint(0xe4912d,r(.819,1.173)),
      [.659,.61,.79,.861])
  }
  f.w.detail(1,()=>{
    for(let j=0;j<count;j++){
      const a=j*2.399+sin(j*.16)*.116
      const d=R*.889*Math.sqrt((j+.4)/count)
      const x=cos(a)*d,z=sin(a)*d
      const yaw=a+PI*.5+r(-1.079,1.14)*(1-.562*d/R)
      const c=cos(yaw),s=sin(yaw),phase=r(0,TAU)
      const width=r(.0037,.0053),span=r(.026,portioned?.049:.071)*(1-.529*d/R)
      const col=tint(j%4?0xf4aa39:0xd88023,r(.861,1.162))
      const lift=r(.0014,.012)
      const point=(i,k,h)=>{
        const t=i/5,u=span*(2*t-1)
        const w=.007*sin(t*6.9+phase)+.002*sin(t*21.3+phase)+k*width
        const X=x+u*c-w*s,Z=z+u*s+w*c
        const Y=skin(X,Z)-.0013+lift*sin(t*PI)+width*(h+.206*sin(t*17.4+phase))
        return [X,Y,Z]
      }
      for(let i=0;i<5;i++)for(const side of [-1,1]){
        f.face(point(i,side,-.48),point(i+1,side,-.48),point(i+1,0,.974),point(i,0,.974),
          M.skin,col,side>0?[.52,.653,1.12,1.04]:[.71,.86,1.19,1.17])
      }
    }
  })
}

// A helping meets the glaze of the bowl it is ladled into.
const brim=y=>innerRadius((y-.001)/(.103*.737),.22,.103*.737)*.103-.0004
function rice(g,y,R,hot,r,base=R){
  cylinder(g,0,y-.008,0,base,.008,hot?0xe2c898:0xf1e5c7,M.skin,28,R)
  g.w.detail(2,()=>{
    for(let i=0;i<104;i++){
      const a=TAU*.382*i,k=.954*R*Math.sqrt(i/104)
      const x=cos(a)*k,z=sin(a)*k,l=r(.002,.008)
      g.face([x-l,y+.0006,z],[x,y+.001,z-.002],[x+l,y+.0004,z+.001],[x,y+.0007,z+.003],
        M.skin,tint(hot?0xe2c288:0xf9efce,r(.86,1.062)))
    }
  })
}

function help(f,x,z,hot,r,phase){
  const g=f.child(x,0,z,phase)
  contact(g,0,.001,0,.077,0x827a64)
  bowl(g,0,.001,0,.103,'blue',.22,.71)
  rice(g,.066,brim(.066),hot,r,brim(.058))
  if(hot){
    oilDrops(g,0,.067,0,.081,phase)
    crisps(g,.063,.068,.021,r,true)
    garnish(g,-.044,.073,.035,.032,'scallions',3,31)
    garnish(g,-.018,.084,.011,.017,'scallions',1,24)
    for(let j=0;j<11;j++){
      const a=j*2.4,x=.039+.008*Math.sqrt(j)*cos(a),z=-.032+.008*Math.sqrt(j)*sin(a)
      const y=.0695+.016*Math.max(0,1-Math.hypot(x,z)/.064)
      g.bar([x,y-.004,z],[x,y+.003,z+.001],.006,M.skin,j%3?0x9d5123:0xc97d3a,6,.005,1)
    }
    garnish(g,.048,.069,-.027,.032,'peanuts',6,29)
    garnish(g,.066,.069,.029,.022,'oil',6,25)
  }else{
    garnish(g,.044,.067,.032,.029,'yaCai',5,33)
    garnish(g,-.015,.067,.04,.026,'scallions',7,21)
  }
  spoon(g,-.052,.063,.029,-.36,.148)
}

// A breakfast stand: the urn opens at half past six and is scraped low by
// half past ten. 油茶 is served from the urn; plain 稀饭 with 芽菜 goes out
// beside it through the rush.
export function teaStock(f,c,_,open,steam){
  const g=f.child(potX,0,potZ)
  if(!open){
    aluminium(g,[[.421,.172,.79],[.427,.181,1.23],[.433,.16,.78],[.444,.128,1.08],[.445,.001,.96]],0xb3b7af,24)
    pipe(g,[[-.053,.444,0],[-.046,.478,0],[.049,.478,0],[.053,.444,0]],.009,0x4f382b,M.wood,6)
    return
  }
  const r=rng(1314+91*c.index)
  const remaining=clamp(1.07-(c.hour-6.5)*.2+(c.day%3)*.035,.24,1)
  const y=.362+.038*remaining
  rice(g,y,.164,true,r)
  steam.push({pos:g.at(.033,y,0),radius:.102,weight:.43,heat:'stove'})
  pipe(g,[[.05,y-.02,-.037],[.15,.432,-.073],[.263,.554,-.095]],.008,0x918970,M.glass,7)
  g.bar([.219,.51,-.088],[.303,.595,-.104],.015,M.wood,0x6f4631,9,.017,1)
  const sieve=f.child(-.017,0,.069,-.15)
  hamper(sieve,.205,.095,.175,14006)
  cylinder(sieve,0,.016,0,.166,.065,0xb87e37,M.skin,22,.185)
  crisps(sieve,.178,.082,.042+.049*remaining,r)
  const bowls=3+Math.ceil(remaining*4)
  bowlStack(f,.505,.001,.127,bowls,.108,'blue',1.2)
  help(f,.238,-.191,true,r,-.287)
  steam.push({pos:f.at(.238,.078,-.191),radius:.046,weight:.19,heat:'bowl',offset:6})
  if(c.hour<9.5)help(f,.283,.091,false,r,.41)
  else bowlStack(f,.291,0,.128,2,.086,'cream',.745)
  f.w.detail(2,()=>{
    for(let j=0;j<58;j++){
      const a=r(-1.88,1.67),k=r(.215,.266)
      const x=cos(a)*k-.017,z=sin(a)*k+.069
      f.bar([x,.002,z],[x+r(-.013,.013),.002,z+r(-.015,.012)],.0019,M.skin,
        j%5?0xd29b47:0x9a4d23,3)
    }
  })
}
