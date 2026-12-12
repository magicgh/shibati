import {M, rng, sin, cos, tint} from '../../math.js'
import {printUV} from './ink.js'

const old=0x546343,rim=0x6c7852,iron=0x534e3e,soot=0x272620
// Four beveled corners on the tapered container. The stencil follows
// the same plane as the slope of the front of the moulding.
function bin(f,r){
  const point=(s,t,y)=>[s*(.248+.04*y),y,t*(.247+.065*y)]
  const stage=[[.094,.927,old],[.927,.975,rim],[.975,1,0x505f3f]]
  const outer=[[-.86,-1],[.86,-1],[1,-.83],[1,.83],[.86,1],[-.86,1],[-1,.83],[-1,-.83]]
  for(const [y,h,c] of stage){
    for(let i=0;i<8;i++){
      const a=outer[i],b=outer[(i+1)%8]
      const panel=(bottom,top,m,col,uv)=>f.face(
        point(...a,bottom),point(...b,bottom),point(...b,top),point(...a,top),m,col,
        [.62+.31*bottom,.64+.27*bottom,.64+.27*top,.62+.31*top],uv)
      if(i===0&&y===.094){
        panel(y,.441,M.plain,c)
        panel(.441,.818,M.sticker,0xffffff,printUV(f.w,'bin'))
        panel(.818,h,M.plain,c)
      }else panel(y,h,M.plain,c)
    }
  }
  f.floor(0,.094,0,.491,.504,M.plain,old,.5)
  f.box(0,.971,0,.607,.047,.658,M.plain,rim,.84,0)
  f.box(0,1.003,0,.615,.041,.666,M.plain,0x77815c,.93,0)
  const top=(s,t,x,z,y)=>[s*x,y,t*z]
  const flange=[[.305,.327,1.021],[.258,.27,1.025],[.242,.238,1.041],[.196,.222,1.05]]
  f.w.detail(1,()=>{
    for(let j=1;j<flange.length;j++){
      const edge=i=>top(...outer[i%8],...flange[j-1])
      const lip=i=>top(...outer[i%8],...flange[j])
      for(let i=0;i<8;i++){
        f.face(edge(i),edge(i+1),lip(i+1),lip(i),M.plain,j===2?0x6a7b55:0x7c8d64,.87)
        if(j===3)f.face(lip(i),lip(i+1),[0,1.05,0],[0,1.05,0],M.plain,0x7c8d64,.89)
      }
    }
  })
  const at=(x,y,offset)=>[x,y,-.247-.065*y-offset]
  for(const s of [-1,1]){
    f.box(s*.157,.058,-.19,.067,.116,.059,M.plain,old,.75,2)
    f.box(s*.232,.136,.213,.038,.153,.052,M.metal,iron,.78,2)
    f.bar([s*.22,.097,.188],[s*.28,.097,.188],.1,M.plain,soot,9,.1,'end')
  }
  f.w.detail(2,()=>{
    f.box(0,.987,-.303,.243,.059,.097,M.plain,0x64764f,.9,1)
    f.panel(0,.981,-.353,.148,.018,M.plain,0x34402c)
    for(const s of [-1,1]){
      f.bar([s*.168,1.022,.254],[s*.203,1.056,.316],.023,M.plain,old,5)
      f.bar([s*.19,.096,.188],[s*.283,.096,.188],.052,M.metal,iron,8,.047,'end')
      for(let i=0;i<3;i++){
        const x=s*(.08+i*.071)
        f.face(at(x-.013,.832,.002),at(x+.013,.832,.002),at(x+.023,.959,.037),at(x-.029,.959,.03),M.plain,old,.76)
      }
    }
    f.bar([-.224,1.056,.313],[.224,1.056,.313],.021,M.plain,0x687449,7,.021,true)
    for(let i=0;i<37;i++){
      const x=r(-.196,.19),y=r(.141,.866),h=r(.014,.066),w=r(.001,.007),k=.0018+i*.000032
      f.face(at(x,y,k),at(x+w,y-.003,k),at(x+w*2,y+h*.8,k+.001),at(x+.005,y+h,k),M.detail,
        i%7?0x484938:0x7f8054,r(.6,1))
    }
    for(let i=0;i<12;i++){
      const x=r(-.217,.17),z=r(-.222,.242)
      f.floor(x*.82,1.051,z*.82,r(.011,.033),r(.003,.017),M.detail,0x635a45)
    }
    for(const s of [-1,1]){
      for(let i=0;i<3;i++){
        const z=-.19+i*.188
        const a=(y,k,extra)=>[s*(.248+.04*y+extra),y,z+k]
        f.face(a(.711,-.002,.001),a(.71,.009,.001),a(.961,.018,.012),a(.961,-.002,.012),
          M.plain,0x586848,[.64,.83,.96,.88])
      }
      for(let i=0;i<14;i++){
        const z=r(-.184,.19),y=r(.175,.704),len=r(.014,.113),x=h=>s*(.248+.04*h+.002)
        f.face([x(y),y,z],[x(y),y+.003,z+.007],[x(y+len),y+len,z+.016],[x(y+len),y+len,z+.007],M.detail,0x4c5335,.84)
      }
    }
  })
  f.barrier(0,-.009,.615,.685)
}

// Tilt the grain, square-cut ends and exposed edges together. Every plank
// meets both the ground and either a shutter or another board behind it.
function board(f,x,z,w,h,drift,lean,color,r){
  const p=(u,t,k)=>[x+u*w+drift*t,t*h-.009,z+lean*t+k]
  const thick=.036
  for(const k of [0,thick])
    f.face(p(-.5,0,k),p(.5,0,k),p(.5,1,k),p(-.5,1,k),M.wood,color,[.58,.53,.94,.92],[x/.67,0,w/.67,h/1.14])
  for(const u of [-.5,.5])f.face(p(u,0,0),p(u,0,thick),p(u,1,thick),p(u,1,0),M.wood,tint(color,.77))
  f.face(p(-.5,1,0),p(.5,1,0),p(.5,1,thick),p(-.5,1,thick),M.detail,tint(color,1.15))
  f.w.detail(2,()=>{
    for(let i=0;i<17;i++){
      const u=r(-.47,.43),v=r(.035,.881),a=r(.01,.044),b=r(.009,.102),k=-.0016
      f.face(p(u,v,k),p(u+a,v+.008,k),p(u+a+.009,v+b,k),p(u+.004,v+b+.007,k),
        M.wood,i%3?tint(color,.69):0xca9c6e,.8)
    }
    for(const t of [.13,.917])f.bar(p(.22,t,0),p(.22,t,-.008),.005,M.metal,0x765d47,5,.006,'end')
  })
  // Two short plan rectangles follow the diagonal stack, allowing the
  // passer-by to round the low end of each board.
  for(const t of [.25,.75])f.barrier(x+drift*t,z+lean*t+thick/2,w+Math.abs(drift)*.5,Math.abs(lean)*.5+thick)
}

// Twigs are swept up and tied dry-end up in the gap behind the boards.
function broom(f,r){
  const foot=[0,-.009,-.337],neck=[.026,1.194,-.108]
  f.bar(foot,neck,.019,M.wood,0x886445,7,.014,'end')
  f.barrier(.013,-.177,.063,.357)
  f.bar(neck,[.054,1.704,0],.011,M.wood,0x58442f,5,.004)
  f.bar([.022,.984,-.152],neck,.024,M.wood,0x473729,6,.057,'end')
  f.w.detail(2,()=>{
    for(let j=0;j<59;j++){
      const s=r(-1,1),spread=r(-1,1),h=r(1.527,1.827)-.18*s*s
      const point=(t,k)=>[.026+s*(.021+.153*t*t)+k*(.006-.004*t),
        1.064+(h-1.064)*t,-.132+.097*t+spread*(.022+.012*t*t)]
      const c=tint(0x644e34,r(.58,1.31))
      for(const t of [0,.43]){const v=t===0?.43:1
        f.face(point(t,-1),point(t,1),point(v,1),point(v,-1),M.wood,c,[.56,.67,.9,.86])
      }
    }
    for(let i=0;i<5;i++){
      const y=1.121+i*.011,z=-.12+i*.0022
      f.bar([.026,y,z],[.026,y+.009,z+.0022],.047+.003*i,M.cloth,i===2?0x58402c:0x9c7858,9,.049+.003*i,i===4)
    }
  })
}
export function frontage(f,b,seed){
  const r=rng(seed^89256)
  bin(f.child(b-1.331,0,-.418,-.067),r)
  const stack=f.child(b-.632,0,0)
  board(stack,-.098,-.371,.207,2.273,.259,.368,0x9b7253,r)
  board(stack,.148,-.413,.178,1.874,.189,.378,0x894a31,r)
  board(stack,-.239,-.459,.106,2.114,.282,.402,0xbc976f,r)
  board(stack,-.099,-.552,.138,1.546,.267,.407,0x8c5942,r)
  board(stack,.067,-.497,.048,2.097,.267,.493,0xba8b59,r)
  f.w.detail(1,()=>broom(f.child(b-.169,0,0),r))
  f.w.detail(2,()=>{
    for(let i=0;i<23;i++){
      const x=b-r(.486,1.167),z=r(-.671,-.052),k=r(.009,.034),y=.001+r(0,.002)
      f.face([x-k,y,z],[x+.011,y+.001,z-k],[x+.75*k,y+.009,z+.012],[x,y+.006,z+.019],
        i%3?M.detail:M.cloth,i%4?0x645c49:0xa99b7c,.78)
    }
  })
}
