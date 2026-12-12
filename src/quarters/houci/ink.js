import {addCard, cardUV} from '../../inkAtlas.js'
import {jot} from '../../handwriting.js'
import {rng, M, sin, cos} from '../../math.js'

// Four separated prints on one page. No printed phone numbers on the scraps.
const W=736,H=352,key='q6/houci/prints'
const pieces={name:[0,0,W,174],paper:[0,186,138,166],bin:[150,186,212,166],
  menu:[374,186,242,166],jar:[628,186,108,166]}

function distress(c,r,w,h,n){
  const wash=c.createLinearGradient(0,0,0,h)
  for(const [at,col] of [[0,'#241b1159'],[.12,'#55371f12'],[.67,'#f2eac00b'],[.96,'#592e1221'],[1,'#2a140d59']])
    wash.addColorStop(at,col)
  c.fillStyle=wash
  c.fillRect(0,0,w,h)
  for(let k=0;k<w/11;k++){
    const x=r(0,w),l=h*r(.07,.94),g=c.createLinearGradient(x,0,x+1,l)
    g.addColorStop(0,'#4c331d3b')
    g.addColorStop(1,'#57341800')
    c.fillStyle=g
    c.fillRect(x,0,r(.5,6),l)
  }
  for(let i=0;i<n;i++){
    const x=r(0,w),y=i%5?r(0,h):r(0,h*.09)
    c.fillStyle=i%3?'#1e100f27':'#fff0c33f'
    c.fillRect(x,y,r(.4,1.75),r(.4,1.76))
    if(i%57===0){
      c.beginPath()
      c.moveTo(x,y)
      c.lineTo(x+1,y-r(.7,3))
      c.lineTo(x+r(1,8),y+r(.3,3.1))
      c.lineTo(x+.5,y+r(2,7))
      c.fill()
    }
  }
}
function paint(c){
  const r=rng(102345)
  function tile(k,bg,run){
    const [x,y,w,h]=pieces[k]
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    c.fillStyle=bg
    c.fillRect(0,0,w,h)
    run(w,h)
    distress(c,r,w,h,.049*w*h)
    c.restore()
  }
  tile('name','#dbc7a0',(w,h)=>{
    c.lineWidth=9
    c.strokeStyle='#982e27'
    c.strokeRect(8,8,w-16,h-16)
    for(const a of [0,1])for(const b of [0,1]){
      c.save()
      c.translate(w*a,h*b)
      c.scale(a?-1:1,b?-1:1)
      c.strokeRect(8,8,33,32)
      c.fillStyle='#36221771'
      c.beginPath()
      c.arc(24,23,4.7,0,7)
      c.fill()
      c.restore()
    }
    const ink='#1d1d23'
    jot(c,'小',118,46,86,74,ink,'paint',107,.009,'pen')
    // 曾 is absent in the local subset. The right hand part of 增 has
    // the correct brush rhythm, copied into the second space by clipping.
    c.save()
    c.beginPath()
    c.rect(250,12,121,148)
    c.clip()
    jot(c,'增',198,43,146,85,ink,'paint',325,.008,'pen')
    c.restore()
    jot(c,'餐',385,41,93,86,ink,'paint',941,.006,'pen')
    jot(c,'馆',523,42,89,87,ink,'paint',124,.009,'pen')
    jot(c,'家常菜',585,131,59,14,'#7b3026','pen',471)
  })
  tile('paper','#d0c2a2',()=>{
    jot(c,'下班后',9,17,119,33,'#43392e','brush',98)
    jot(c,'请关好水电',8,68,123,24,'#403731','pen',326)
    jot(c,'谢谢',31,113,66,29,'#3a302b','paint',33)
    c.fillStyle='#a6844e84'
    c.fillRect(48,0,46,12)
  })
  tile('bin','#546343',(w,h)=>{
    const text='渝中区环卫'
    for(let i=0;i<text.length;i++){
      const a=(i-2)*.245
      c.save()
      c.translate(w*.5+154*sin(a),190-154*cos(a))
      c.rotate(a)
      c.globalAlpha=.79
      const word=(s,x,y,width,height)=>jot(c,s,x,y,width,height,'#e8e1c7','paint',101+i,.004,'paint')
      if(i===4){
        // The last stencil character is missing in the local subset.
        c.strokeStyle='#dddcc5'
        c.lineWidth=3.3
        c.lineJoin='round'
        c.stroke(new Path2D('M-13 4 L10 3 10 16 6 15 M-4 4 L-5 26 M-16 27 L14 26'))
      }else word(text[i],-15,0,31,30)
      c.restore()
    }
    jot(c,'清运',26,107,48,21,'#ceccad','pen',112)
    jot(c,'4071',130,107,55,21,'#ded8c2','pen',133)
    for(let i=0;i<210;i++){
      c.fillStyle=i%3?'#546345':'#4449336d'
      c.fillRect(r(0,w),r(0,h),r(.3,4),r(1,8))
    }
  })
  tile('menu','#cec3a7',()=>{
    c.strokeStyle='#9d4d3a'
    c.lineWidth=1.8
    c.strokeRect(4,5,234,157)
    jot(c,'今日菜单',55,11,135,33,'#8c2923','brush',98)
    for(const [i,txt] of ['豆花饭  三元','肉丝面  四元','鸡蛋炒饭 四元'].entries()){
      jot(c,txt,18,52+i*35,202,27,'#2d2928','pen',1841+i)
    }
  })
  tile('jar','#b83722',()=>{
    c.fillStyle='#e2c791'
    c.fillRect(8,15,92,129)
    jot(c,'陈',18,20,69,60,'#49271b','brush',92)
    jot(c,'醋',16,78,74,61,'#47291f','brush',60)
  })
}
const art={key,widthPx:W,heightPx:H,w:1,h:1,bg:0xddc390,fg:0x2b241c,kind:'vector',label:'小曾餐馆',paint}
addCard(key,W,H,paint)

export function printUV(w,k){
  let base=cardUV(w.printed,key)
  if(!base){
    let id=w.labels.indexOf(art)
    if(id<0)id=w.labels.push(art)-1
    base=[id,0,1,1]
  }
  const [x,y,a,b]=pieces[k]
  return [base[0]+base[2]*(x+.5)/W,base[1]+base[3]*(H-y-b+.5)/H,base[2]*(a-1)/W,base[3]*(b-1)/H]
}
export function slip(f,k,x,y,z,w,h){
  f.panel(x,y,z,w,h,M.sticker,0xffffff,.93,printUV(f.w,k))
}
