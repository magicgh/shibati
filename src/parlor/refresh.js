import { M, PI, TAU, cos, sin, tint, rng } from '../math.js'
import { cylinder, pipe, turned } from '../interiorProps.js'
import { painted, sunflower } from '../routines/teaGlaze.js'
import { oval } from '../model.js'

// Small contact falloff for things which move between the cupboard and the
// felt. Its edge is confined to the baize, including the rotated table.
function shadow(f,r,col){
  const p=(k,s)=>[s*r*cos(k*TAU/12),.00032,s*r*sin(k*TAU/12)]
  for(let i=0;i<12;i++){
    f.face(p(i,.57),p(i,1),p(i+1,1),p(i+1,.57),M.cloth,col,[.46,1.04,1.04,.46])
  }
}

function tea(f,signs,steam,c,seed,glass,ground){
  const r=rng(seed)
  const phase=(Math.floor(c.hour*2)+seed)%4
  const level=[.91,.77,.49,.23][phase]
  const kind=c.month>=2&&c.month<5?0:(seed+c.day)%3
  const brew=[0xba802c,0x994926,0x966724][kind]
  const height=glass?.128:.103
  const base=glass?.029:.039,rim=glass?.04:.045
  const surface=height*level,rad=base+(rim-base)*level
  const body=glass?0xa1ac9b:seed%2?0xe7debf:0xc6d4ca
  const stripe=seed%3?0x234772:0x943524
  shadow(f,base*1.43,ground)
  if(glass){
    // Pressed, fluted tumbler. The amber underside tracks the remaining
    // tea instead of filling the entire glass after a drink.
    cylinder(f,0,0,0,base,.008,0xb3b0a1,M.glass,12,base)
    cylinder(f,0,.008,0,base,surface-.008,tint(brew,.91),M.glass,12,rad,false)
    cylinder(f,0,surface,0,rad,height-surface,0xbec1af,M.glass,12,rim,false)
    for(let i=0;i<6;i++){
      const a=TAU*(i+.08)/6
      const edge=(w,y,x)=>[(w+.0005)*cos(a+x),y,(w+.0005)*sin(a+x)]
      f.face(edge(base,.008,0),edge(base,.008,.057),edge(rim-.0013,height*.856,.039),
        edge(rim-.0013,height*.856,0),M.glass,0xe7dabd,[.61,.63,.98,.9])
    }
  }else{
    cylinder(f,0,0,0,.037,.007,stripe,M.plain,12,base)
    cylinder(f,0,.007,0,base,height-.007,body,M.plain,12,rim,false)
    pipe(f,[[.041,.086,0],[.066,.085,0],[.075,.073,0],[.074,.041,0],[.063,.029,0],[.041,.028,0]],.0053,body,M.plain,5)
    cylinder(f,0,.015,0,base+.0015,.003,stripe,M.plain,12,base+.002,false)
    // A little flower fired on the enamel, with a chipped petal.
    for(let i=0;i<5;i++){
      const a=TAU*i/5
      const x=.01*sin(a),y=.059+.01*cos(a)
      f.bar([x,y,-.038],[x,y,-.043],.005,M.plain,stripe,6,.005,1)
    }
    f.bar([0,.059,-.041],[0,.059,-.044],.004,M.plain,0xb5814a,7,.004,1)
  }
  cylinder(f,0,height-.003,0,rim+.0014,.005,glass?0xe4dbcd:stripe,glass?M.glass:M.plain,13,rim+.001,false)
  cylinder(f,0,surface-.001,0,rad-.002,height-surface+.002,tint(body,.81),glass?M.glass:M.plain,12,rim-.001,false)
  painted(f,signs,'brew'+kind,[[surface,rad-.001,.93],[surface,0,.94]],12,brew,r(0,TAU))
  for(let i=0;i<7;i++){
    const p=f.child(r(-.013,.013),surface+.0005,r(-.012,.012),r(0,TAU))
    p.face([0,0,-.007],[.0014,.0006,0],[.001,.001,.007],[-.002,0,.002],M.plain,i%2?0x51441a:0x766126)
  }
  if(phase===0)steam.push({pos:f.at(0,surface,0),heat:'bowl',radius:rad*.81,weight:c.temp>24?.145:.28,offset:1.41})
}

function sunflowerDish(f,signs,seed,ground,hour){
  const r=rng(seed),half=.058
  shadow(f,.065,ground)
  cylinder(f,0,0,0,.034,.006,0xc1b593,M.plain,13,.035)
  cylinder(f,0,.005,0,.036,.014,0xe1dac4,M.plain,13,half,false)
  painted(f,signs,'glaze'+seed%2,[[.02,half],[.008,.036,.87],[.008,0,.85]],16,0xbcae8a)
  const count=Math.max(6,30-Math.floor(hour*2)%4*6)
  for(let i=0;i<count;i++){
    const a=i*2.4,d=.031*Math.sqrt((i%19)/18)
    const p=f.child(d*cos(a),i>=19?.012:.0086,d*sin(a),a+r(-.83,.77))
    sunflower(p,signs,r(.008,.012),r(.0032,.0043),.0038,r(.78,1.17))
  }
  for(let j=0;j<Math.floor(hour*2)%4;j++){
    const p=f.child(.012+j*.017,.0007,-.067+r(-.008,.003),r(.15,1.72))
    sunflower(p,signs,.009,.003,.0021,.97)
  }
}

export function drinks(t,c,ready,signs,steam){
  const seed=26132+c.index*37+(t.automatic?8191:0)
  const count=ready?(c.hour>11?1:0):c.hour>=18?3:2
  const edge=t.automatic?.358:.333,ground=t.automatic?0x1c7162:0x326958
  const first=(seed+Math.floor(c.hour/3))%4
  for(let i=0;i<count;i++){
    const corner=t.f.child(0,t.height,0,(first+2*i+(i===2?1:0))*PI/2)
    const s=seed+i*307
    const cup=corner.child(edge+.006*cos(s),0,-edge+.009*sin(s),.81+.27*sin(s*1.19))
    tea(cup,signs,steam,c,s,s%2===0,ground)
  }
  if(!ready&&c.hour>=10&&c.hour<21){
    const p=t.f.child(0,t.height,0,(first+3)*PI/2)
    const dish=p.child(edge-.008,0,-edge+.008,PI)
    sunflowerDish(dish,signs,seed,ground,c.hour)
  }
}

function melon(f,seed){
  const r=rng(seed)
  // Upright wedges cut from the same striped rind. The bottom chord is
  // flattened to sit on the dish, with a white pith below the red flesh.
  const point=(k,t,s)=>{
    const a=k*.137
    return [.153*t*sin(a),.153*(1-t*cos(a)),s*.0125]
  }
  for(let i=-4;i<4;i++){
    const p=(j,v,s)=>point(i+j,v,s)
    for(let s of [-1,1])for(let [a,b,c] of [[0,.91,0xc93c29],[.91,.969,0xe6da98],[.969,1,0x627337]]){
      f.face(p(0,b,s),p(1,b,s),p(1,a,s),p(0,a,s),M.plain,c,r(.91,1.08))
    }
    f.face(p(0,1,-1),p(1,1,-1),p(1,1,1),p(0,1,1),M.plain,i%2?0x5f7436:0x344e23)
  }
  for(let i of [-4,4]){
    for(let [a,b,c] of [[0,.91,0xc63923],[.91,.97,0xe5dc98],[.97,1,0x657637]]){
      f.face(point(i,a,-1),point(i,b,-1),point(i,b,1),point(i,a,1),M.plain,c)
    }
  }
  for(let s of [-1,1])for(let i=0;i<9;i++){
    const [x,y,z]=point(r(-3.51,3.51),r(.45,.79),s)
    f.face([x,y-.002,z*1.023],[x+.0016,y,z*1.023],[x,y+.004,z*1.023],[x-.0017,y,z*1.023],M.plain,i%4?0x392116:0xedd48a)
  }
}

function mandarin(f,r){
  const radius=.033
  const colour=tint(0xe28622,r(.83,1.074))
  turned(f,0,0,0,[[0,.009,.64],[.006,.024],[.023,radius],[.041,.032],[.054,.024],[.058,.012],[.056,.001,.77]],colour,M.plain,11)
  cylinder(f,0,.055,0,.005,.006,0x6e732c,M.plain,5,.002)
  if(r()>.48){
    f.face([0,.061,0],[.017,.065,-.007],[.039,.059,.002],[.016,.068,.008],M.plain,0x526628)
  }
}

export function plate(f,c,open,signs){
  if(!open||c.hour<9||c.hour>=21)return
  const r=rng(321+c.index)
  cylinder(f,0,0,0,.077,.008,0xb3ba98,M.plain,16,.079)
  cylinder(f,0,.007,0,.076,.019,0xcfc6ae,M.plain,16,.12,false)
  painted(f,signs,'glaze1',[[.029,.121],[.012,.078,.94],[.012,0,.87]],18,0xccc2ac)
  // The keeper replenishes the plate in the morning and again at four.
  const amount=c.hour<12||c.hour>=16&&c.hour<18?4:c.hour>=19?1:3
  if(c.month>=5&&c.month<=7){
    for(let j=0;j<amount;j++)melon(f.child(0,.012,(j-1.5)*.03,.013*sin(j)),c.index+j)
  }else if(c.month>=9||c.month<2){
    for(let j=0;j<amount;j++)mandarin(f.child((j%2?1:-1)*.037,.012,(j<2?1:-1)*.037,r(0,TAU)),r)
  }else{
    for(let j=0;j<amount*5;j++){
      const a=j*2.39996,rad=.058*Math.sqrt(j/(amount*5))
      const p=f.child(rad*cos(a),.022,rad*sin(a),a)
      oval(p,0,0,0,.011,.01,.011,M.plain,tint(0xb12f1a,r(.69,1.04)),7)
      p.bar([.001,.008,0],[.016,.029,.004],.0008,M.plain,0x617033,3)
    }
  }
}
