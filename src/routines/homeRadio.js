import { M, TAU, sin, cos, ink } from '../math.js'
import { pipe } from '../interiorProps.js'

// A silver portable beside the bed, after the Xiahuishuigou household
// portrait. The case rests on two rubber runners, 20 mm from the mug.
const frame=q=>q.child(-.094,.544,-.149,-.048)
export function radioBody(q){
  const p=frame(q)
  for(const x of [-.072,.072])p.box(x,.004,0,.043,.008,.073,M.plain,ink)
  const contour=(i,d,k)=>[
    Math.sign(cos(i))*.071+cos(i)*.051*k,.058+sin(i)*.05*k/cos(TAU/(2*n)),d
  ]
  const levels=[[-.052,.81],[-.047,.954],[-.038,1],[.035,1],[.046,.92]]
  const n=20
  for(let i=0;i<n;i++){
    const u=TAU*(i+.5)/n,v=TAU*(i+1.5)/n
    for(let j=1;j<levels.length;j++){
      const low=levels[j-1],high=levels[j]
      p.face(contour(u,...low),contour(v,...low),contour(v,...high),contour(u,...high),j===2?M.glass:M.plain,
        j===3?0x777c78:0xb8b4a7,[.86,.88,1.09,1.05])
    }
    for(const k of [0,4]){
      const t=levels[k],b=contour(v,...t)
      p.face([0,.058,t[0]],contour(u,...t),b,b,M.plain,k?0x504e49:0xb2afa5)
    }
  }
  for(const s of [-1,1]){
    const x=s*.072
    p.bar([x,.058,-.051],[x,.058,-.055],.044,M.metal,0x5e5c54,16,.042)
    p.bar([x,.058,-.055],[x,.058,-.058],.042,M.plain,0x252528,16,.04,1)
    for(let j=-6;j<=6;j++){
      const h=.006*j
      p.panel(x,.058+h,-.0584,2*Math.sqrt(.0015-h*h),.0018,M.plain,0x19191b)
    }
    p.bar([x,.058,-.058],[x,.058,-.061],.013,M.plain,0x17171a,10,.009,true)
    p.panel(x-.004,.063,-.0612,.005,.002,M.metal,0x8b877d)
  }
  const lip=[[-.03,.089,-.053],[.028,.089,-.053],[.014,.043,-.054],[-.014,.043,-.054]]
  p.face(...lip,M.plain,0x3a3c40)
  p.panel(0,.074,-.054,.044,.012,M.glass,0xb6a77e)
  for(let i=0;i<9;i++)p.panel((i-4)*.0045,.076,-.0543,.0007,i%2?.004:.006,M.plain,0x42342c)
  for(let i=0;i<6;i++)p.box((i-2.5)*.011,.111,-.008,.009,.007,.016,M.plain,i===4?0x77473a:0x343233)
  pipe(p,[[-.054,.104,.022],[-.054,.131,.022],[-.047,.139,.022],[.047,.139,.022],[.054,.131,.022],[.054,.104,.022]],.0045,ink,M.plain,5)
  p.bar([-.086,.103,.037],[-.086,.115,.037],.006,M.metal,0x4f504c,7,.005,true)
}

export function radioUse(q,h){
  const p=frame(q)
  const on=h>=6&&h<9.5||h>=14&&h<17.5
  const mast=t=>[-.086+(on?-.047:.148)*t,.115+(on?.273:.006)*t,.037+.003*t]
  for(let i=0;i<(on?3:1);i++){
    p.bar(mast(i/3),mast(on?(i+1)/3:1),.0027-.00055*i,M.metal,0xa6a397,5)
  }
  p.bar(mast(.982),mast(1.015),.0031,M.plain,ink,6,.0032,true)
  p.panel(h>=14?.009:-.006,.074,-.0546,.001,.012,M.plain,0x9a331d)
  p.panel(.006,.057,-.0548,.005,.003,on?M.light:M.plain,on?0xd06020:0x442822)
}
