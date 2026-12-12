// Distinct inventories in the six small dry-goods windows. The backing
// and mullions stay outside the stock; nothing projects into the pavement.
import { M, PI, TAU, sin, cos, tint, rng } from '../math.js'
import { lining, shelf, ticket } from './windowWork.js'

const shades=[0x883a42,0x3e6064,0x304464,0x594839,0x69794d,0x493543,0xa2855c]
const paint=[0xe0d7b5,0x6f928b,0xa76654,0x487781,0xc7b793]
const twine=0xb89c67,iron=0x4b4738
const dark=0x383332

function foldedParasol(g,h,c){
  const n=9,t=.838*h
  g.bar([0,0,0],[0,.129,0],.006,M.metal,iron,4,.009)
  // The radial ribs gather at the strap, then open under the valance.
  const ring=(j,i)=>{
    const y=[.102,t*.694,t*.77,t][j]+(j===3?.01*sin(i*2.3):0)
    const a=TAU*i/n+j*.067,b=[.014,.041,.041,.054][j]
    return [b*sin(a),y,b*cos(a)]
  }
  for(let i=0;i<n;i++)for(let j=0;j<3;j++)
    g.face(ring(j,i),ring(j,i+1),ring(j+1,i+1),ring(j+1,i),M.cloth,j===1?tint(c,.67):c,
      [.78,1,.965,.747])
  g.bar([0,t-.012,0],[0,h-.036,0],.009,M.plain,iron,5,.011)
  const hook=i=>[.029*(1-cos(i*PI/5)),h-.036+.029*sin(i*PI/5),0]
  for(let j=0;j<5;j++)g.bar(hook(j),hook(j+1),.011,M.wood,0x8e603c,4)
}

// A knitted work glove with a ribbed cuff, held up by a clip.
function glove(g,w,col){
  const wr=w*.5
  g.box(0,-.153,0,w,.104,.023,M.cloth,col,.95)
  g.box(0,-.067,0,w*.879,.082,.021,M.cloth,tint(col,.866),1)
  for(const y of [-.049,-.037])g.panel(0,y,-.012,w*.88,.005,M.cloth,0x53686a)
  for(let i=0;i<4;i++){
    const x=w*((i+.5)/4-.5),len=.086-.012*Math.abs(i-1.56)
    g.bar([x,-.196,0],[x,-.185-len,0],w*.115,M.cloth,col,5,w*.109,1)
  }
  g.bar([-wr*.87,-.151,0],[-wr*1.51,-.197,0],.015,M.cloth,col,5,.013,1)
  g.box(0,-.018,-.011,.016,.061,.018,M.wood,0xb08a5f,.95,1)
}

function clothShoe(f,c,boot){
  // Section through the lasted upper, with the stitched sole below.
  const profile=[[-.124,.013,.061],[-.098,.046,.09],[-.036,.044,.093],[.058,.047,.057],[.115,.037,.038],[.131,.012,.024]]
  const at=(i,s,k)=>{
    const [x,z,h]=profile[i]
    const y=k===0?0:k===1?.016:k===2?h*.864:h
    return [x,y,z*s*(k===3?.79:1)]
  }
  for(let i=0;i<5;i++){
    for(const s of [-1,1])for(let k=0;k<3;k++)
      f.face(at(i,s,k),at(i+1,s,k),at(i+1,s,k+1),at(i,s,k+1),k?M.cloth:M.plain,
        k?k===1?c:tint(c,1.19):0xd2bd99)
    f.face(at(i,-1,3),at(i,1,3),at(i+1,1,3),at(i+1,-1,3),M.cloth,i<2?dark:c)
  }
  for(const i of [0,5]){
    f.face(at(i,-1,0),at(i,1,0),at(i,1,3),at(i,-1,3),M.cloth,c)
  }
  if(boot){
    f.bar([-.063,.063,0],[-.067,.191,0],.044,M.cloth,c,8,.049)
    f.bar([-.067,.19,0],[-.068,.199,0],.049,M.cloth,tint(c,1.22),8,.051,1)
    f.bar([-.068,.199,0],[-.068,.2,0],.042,M.plain,dark,8,.041,1)
  }else{
    for(let j=0;j<4;j++){
      const h=.085-j*.0046,x=-.018+.012*j
      f.bar([x,h,-.041],[x,h,.041],.002,M.cloth,0xd5c5a9,3)
    }
  }
}

// Nested enamel basins share one continuous visible wall. Interior
// bottoms are fully hidden by the next bowl and are never emitted.
export function enamel(g,c,mug,count=1,fill){
  const rim=mug?.045:.069,h=mug?.103:.061,n=9
  const finish=0x253c56
  for(let i=0;i<count;i++){
    const y=h+.025*i
    const tone=i%2?tint(c,.86):c
    g.bar([0,i?y-.025:0,0],[0,y-.004,0],rim*(mug?.976:i?.843:.593),M.glass,tone,n,rim)
    g.bar([0,y-.004,0],[0,y,0],rim+.0015,M.glass,finish,n,rim+.0015)
  }
  const top=h+.025*(count-1)
  g.bar([0,top,0],[0,top-.006,0],rim+.0015,M.glass,c,n,rim-.006)
  g.bar([0,top-.006,0],[0,top-(fill?.008:.024),0],rim-.006,fill?M.cloth:M.glass,fill??tint(c,.84),n,rim-.013,1)
  if(!mug)return
  const at=i=>[rim-.001+.026*sin(PI*i/5),h*.53+.029*cos(PI*i/5),0]
  for(let j=0;j<5;j++)g.bar(at(j),at(j+1),.005,M.glass,c,3)
  g.w.detail(2,()=>{
    const q=g.child(0,h*.519,-rim-.001)
    for(let j=0;j<5;j++){
      const t=j*TAU/5
      q.bar([0,0,0],[.011*cos(t),.012*sin(t),.001],.003,M.glass,0xbc4b32,3,.006,1)
    }
  })
}

// Woven fan of split bamboo. The circular rim hides the trimmed ends.
function sieve(g,r){
  g.bar([0,0,.027],[0,0,-.021],r*.879,M.mesh,0xbe955d,19,r,1)
  const p=(i,k)=>[k*r*sin(i*TAU/20),k*r*cos(i*TAU/20),-.024]
  for(let i=0;i<20;i++)g.face(p(i,1),p(i+1,1),p(i+1,.926),p(i,.926),M.wood,i%3?twine:0x946c42)
  g.w.detail(2,()=>{
    for(let i=-8;i<=8;i++){
      const x=i*r*.101,h=Math.sqrt((r*.924)**2-x*x)
      g.panel(x,0,-.022,.004,h*2,M.wood,0x856039)
      g.panel(0,x,-.023,h*2,.005,M.plank,0xc9ac74)
    }
  })
}

function soap(g,w,c){
  g.box(0,.027,0,w,.054,.076,M.cloth,c,.94,1)
  g.panel(0,.028,-.039,w*.436,.046,M.plain,0xe0d6a9)
  g.panel(0,.039,-.04,w*.397,.008,M.plain,0x8d3624)
  g.panel(0,.015,-.04,w*.353,.005,M.plain,0x587266)
}

export function dryGoods(f,w,n,ordinal,side){
  const r=rng(77841*ordinal+143*side),name=['','rain','cotton','soles','cups','wicker','soap'][ordinal]
  const c=[0,0x8b7353,0xc0b393,0x998875,0x699384,0xa5926b,0x83745e][ordinal]
  lining(f,w,ordinal===4?M.tile:ordinal===1||ordinal===5?M.plank:M.peel,c,ordinal*4)
  const tall=ordinal===1||ordinal===2||ordinal===5
  const levels=tall?[.84,1.114]:[.84,1.106,1.363,1.625]
  for(const y of levels.slice(1))shelf(f,w,y,ordinal===4?0x5c6e61:0x80583b)
  const noteAt=side>0?-1:1
  if(ordinal!==6||side<0)ticket(f,noteAt*w*.5*(1-1/n),name,.389,147+ordinal*27)
  f.w.detail(1,()=>{
    const across=(spacing,callback)=>{
      const count=Math.max(1,Math.floor((w-.091)/spacing))
      for(let j=0;j<count;j++)callback((w-.064)*((j+.5)/count-.5),j,count)
    }
    if(ordinal===1){
      across(.137,(x,j)=>{
        const g=f.child(x,1.114,-.109,r(-.174,.203))
        foldedParasol(g,r(.572,.786),shades[j%7])
      })
      // Two retaining strips keep the ferrules in their stand.
      for(const h of [1.165,1.502])f.box(0,h,-.169,w-.032,.019,.016,M.metal,iron,.87,9)
    }else if(ordinal===2){
      f.bar([-w*.494,1.751,-.116],[w*.494,1.751,-.116],.009,M.metal,iron,5)
      across(.268,(x,j)=>{
        if(j===2)return
        for(const s of [-1,1])glove(f.child(x+s*.061,1.749,-.11+s*.015,s*.036),.098,j%3?0xcec19e:0x7e8f8b)
      })
      across(.32,(x,j)=>clothShoe(f.child(x,1.114,-.109,r(-.055,.057)),shades[j%3+2],true))
    }else if(ordinal===5){
      across(.411,(x,j)=>{const r=.146+.019*sin(j)
        sieve(f.child(x,1.115+r,-.105),r)
      })
      shelf(f,w,1.526)
      across(.238,(x,j)=>{
        const g=f.child(x,1.526,-.114)
        g.bar([0,0,0],[0,.124,0],.052,M.wood,0x947044,9,.054,1)
        for(let k=0;k<9;k++)g.bar([cos(k)*.023,.124,sin(k)*.027],[cos(k)*.046,r(.255,.311),sin(k)*.04],.004,M.wood,j%2?twine:0xa97943,4)
      })
    }
    for(let i=0;i<levels.length;i++){
      const y=levels[i]
      if(ordinal===3){
        across(.319,(x,j)=>{
          const g=f.child(x,y,-.109,r(-.121,.117))
          clothShoe(g,(i+j)%3===0?0x364349:i%2===0?0x493c31:0x746056,i===1)
        })
      }else if(ordinal===4||ordinal===6&&i%2===1){
        across(.208,(x,j)=>{
          if((j+3*i)%9===1&&i>0)return
          const cup=(i+j)%3===0||i===1,count=cup?1:2+(j%2)
          enamel(f.child(x+r(-.008,.009),y,-.113,r(-.22,.29)),paint[(i+j)%5],cup,count)
        })
      }else if(ordinal===6){
        across(.184,(x,j)=>{
          for(let k=0;k<1+(i+j)%4;k++)soap(f.child(x+r(-.004,.004),y+k*.054,-.109),.129,shades[(j+k)%7])
        })
      }else if(i===0){
        across(.321,(x,j)=>{
          if(ordinal===5){
            for(let k=0;k<3;k++){
              const g=f.child(x,y+.039*k,-.11)
              g.bar([0,0,0],[0,.085,0],.048,M.mesh,twine,10,.069,1)
              g.bar([0,.085,0],[0,.094,0],.069,M.wood,0x947249,10,.069,1)
            }
          }else for(let k=0;k<2+(j%3);k++){
            const g=f.child(x,y+.022+k*.044,-.112)
            g.box(0,0,0,.267,.044,.125,M.cloth,shades[(j+3*k+2)%7],.92,1)
            g.panel(-.054,0,-.064,.04,.044,M.cloth,0xbda87d)
          }
        })
      }
    }
  })
}
