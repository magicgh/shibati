import { addCard, cardUV } from '../../inkAtlas.js'
import { jot } from '../../handwriting.js'
import { rng, TAU, cos, sin } from '../../math.js'

const keys = new Map()
const prefix = 'q6/skewers/'
function card(id, label, w, h, seed, paint) {
  const key = prefix + id
  const artwork = c => {
    const r = rng(seed)
    c.save()
    c.lineCap = c.lineJoin = 'round'
    paint(c,r,w,h)
    for(let i=0;i<w*h*.057;i++){
      c.fillStyle=i%3?'#35140024':'#fff4d941'
      c.fillRect(r(-1,w),r(-1,h),r(.28,1.8),r(.29,1.6))
    }
    c.restore()
  }
  keys.set(id,{key,kind:'vector',label,bg:0xb9a480,fg:0x43261f,w:1,h:h/w,widthPx:w,heightPx:h,paint:artwork})
  addCard(key,w,h,artwork)
}

// The baked scene needs label indices. Restocking uses the resolved atlas UVs.
export function ink(f,id,signs){
  const plan=keys.get(id)
  if(signs)return cardUV(signs,plan.key)
  const {labels}=f.w
  let i=labels.indexOf(plan)
  if(i===-1)i=labels.push(plan)-1
  return [i+.001,.001,.998,.998]
}
function wash(c,w,h,stops){
  const gradient=c.createLinearGradient(0,0,0,h)
  for(const [t,col] of stops)gradient.addColorStop(t,col)
  c.fillStyle=gradient
  c.fillRect(0,0,w,h)
}
function spot(c,x,y,a,b,col,ang=0){
  c.fillStyle=col
  c.beginPath();c.ellipse(x,y,a,b,ang,0,TAU);c.fill()
}
function line(c,d,col,w){
  c.strokeStyle=col;c.lineWidth=w;c.stroke(new Path2D(d))
}
function splash(c,r,x,y,b){
  // A blot spreads along a grain valley. Shorter runs dry a darker red at the edge.
  for(let k=0;k<19;k++){
    const a=r(0,TAU),d=r(.26,1.5)*b
    spot(c,x+cos(a)*d,y+sin(a)*d*.68,r(.12,.86)*b,r(.065,.32)*b,
      k%3?'#50190536':'#c5833843',r(-.28,.37))
  }
}
card('lintel','三姐串串香',620,120,5018,(c,r,w,h)=>{
  wash(c,w,h,[[0,'#472418'],[.21,'#823625'],[.63,'#873929'],[.96,'#68271c'],[1,'#47291a']])
  // Painted directly on reclaimed scarlet sheet metal. A rubbed ridge survives at the bottom.
  line(c,'M0 110 Q256 113 620 109','#c98955a7',2.65)
  line(c,'M0 107 Q256 110 620 106','#431918af',1.62)
  for(let i=0;i<23;i++)splash(c,r,r(0,w),i%2?5:116,r(3,11))
  for(let k=0;k<320;k++){
    const x=r(0,w),y=r(-h*.4,h)
    c.fillStyle=k%4?'#4d251914':'#ffebbf21'
    c.fillRect(x,y,r(.35,3.67),r(4,81))
  }
  jot(c,'三姐',38,27,179,70,'#f1c17a','paint',3775,.012,'paint')
  jot(c,'串串香',231,16,350,80,'#f4dfad','paint',725,.011,'paint')
  for(const x of [14,168,559,602]){
    spot(c,x,9,3.1,3.1,'#3b2718')
    spot(c,x-.7,8,1.6,.84,'#d5b97f')
    line(c,'M'+x+' 10q-1 9 1 20v'+r(4,28),'#6132115c',1.35)
  }
  for(let i=0;i<1150;i++){
    const x=r(0,w),y=r()<.67?r(100,h):r(0,h)
    spot(c,x,y,r(.3,4.2),r(.12,.84),i%2?'#ebb88368':'#4d1c1597',r(-.38,.17))
  }
})
card('ticket','三角一串',136,94,4067,(c,r,w,h)=>{
  wash(c,w,h,[[0,'#b4ae8e'],[.28,'#dfd3aa'],[1,'#cab684']])
  for(let y=8;y<h;y+=20)line(c,'M0 '+y+'h136','#915c4e69',.8)
  jot(c,'三角',14,5,102,44,'#992711','pen',1095,.018,'pen')
  jot(c,'一串',32,48,84,36,'#322c21','pen',338,.016,'pen')
  splash(c,r,6,81,6)
})
function scorched(c,r,w,h,pot){
  wash(c,w,h,pot?
    [[0,'#5d4d3c'],[.04,'#b2a58b'],[.26,'#c3af86'],[.5,'#a9793e'],[.69,'#754625'],[.84,'#422b1d'],[1,'#1e1c1b']]:
    [[0,'#39281d'],[.21,'#86542e'],[.38,'#503423'],[.46,'#ac8451'],[.59,'#c2b898'],[.89,'#b3ab8e'],[1,'#584b36']])
  for(let k=0;k<490;k++){
    const x=r(0,w),y=r(-h,h)
    c.fillStyle=k%3?'#331e0e1d':'#f0dec12d'
    c.fillRect(x,y,r(.5,6),r(7,h))
  }
  for(let i=0;i<155;i++){
    const x=r(0,w),y=r(0,h)
    if(!pot && y>h*.5 && r()<.74)continue
    splash(c,r,x,y,r(.75,5.3))
  }
  for(let j=0;j<30;j++){
    const x=r(0,w),y=pot?r(-4,h*.25):r(7,h*.47)
    const d=r(4,h*(pot?.42:.56))
    const shift=r(-2.6,2.6)
    line(c,'M'+x+' '+y+' q'+r(-1.3,1.3)+' '+d*.57+' '+shift+' '+d,'#44200ca3',r(.66,2.31))
    spot(c,x+shift,y+d,1.28,1.79,'#481b0d90')
  }
  for(let i=0;i<w;i++){
    const x=r(0,w),y=(pot?.8:.41)*h+4*sin(x*.12)+2*sin(x*.45)+r(-4,8)
    spot(c,x,y,r(.36,2.42),r(.62,3.6),i%3?'#27201d50':'#f6b55762')
  }
}
card('jacket','炉皮',336,140,784,(c,r,w,h)=>scorched(c,r,w,h,false))
card('pot','铝锅',368,72,873,(c,r,w,h)=>scorched(c,r,w,h,true))
card('bench','旧案板',392,172,723,(c,r,w,h)=>{
  wash(c,w,h,[[0,'#6e5036'],[.36,'#93704c'],[.92,'#aa8053'],[1,'#65452d']])
  for(let k=0;k<880;k++){
    const x=r(-150,w),y=r(0,h)
    line(c,'M'+x+' '+y+' q42 '+r(-2,2)+' '+r(9,179)+' '+r(-2,2),k%3?'#5129102c':'#e2bf8626',r(.52,2.6))
  }
  for(const y of [46,114]){
    line(c,'M0 '+y+'q172 1 392 -1','#392616',1.8)
    line(c,'M0 '+(y+2)+'q172 1 392 -1','#d1a073',1.2)
  }
  for(let k=0;k<23;k++)splash(c,r,r(0,w),r(0,h),r(2,16))
  for(let k=0;k<4;k++){
    const x=r(285,389),y=r(26,158),d=r(12,28)
    for(let i=0;i<10;i++){
      c.strokeStyle=i%3?'#4a1d0a30':'#ad5a172f';c.lineWidth=r(.34,1.66)
      const start=r(0,TAU)
      c.beginPath();c.arc(x,y,d+r(-.86,1.11),start,start+r(.25,2.61));c.stroke()
    }
  }
  for(let k=0;k<72;k++)spot(c,r(258,w),r(0,h),r(.29,1.45),r(.32,1.56),'#682203ac')
})
card('pail','粉桶',204,76,4983,(c,r,w,h)=>{
  wash(c,w,h,[[0,'#a45b49'],[.07,'#db9281'],[.53,'#eea097'],[1,'#b56f60']])
  for(const x of [32,63,127,159]){
    line(c,'M'+x+' 45 q-9 -8 -3 -19M'+x+' 45q8 -1 11 -12','#3a706f',1.2)
    for(let k=0;k<6;k++)spot(c,x-3+cos(k)*6,27+sin(k)*5,3.1,2.5,'#2e656c',k)
    spot(c,x-3,27,2.64,2.3,'#e4bd85')
    spot(c,x+7,40,6,2.1,'#19625e',-.75)
    for(let i=0;i<116;i++)spot(c,x+r(-12,13),r(15,52),r(.34,1.69),r(.6,2.38),'#e89990a1')
  }
})

card('beef','牛肉片',84,124,2701,(c,r,w,h)=>{
  wash(c,w,h,[[0,'#783129'],[.31,'#ba5840'],[.73,'#a33724'],[1,'#ad6251']])
  for(let i=0;i<180;i++){
    const x=r(-18,82),y=r(-8,132)
    line(c,'M'+x+' '+y+'q9 5 21 -4',i%3?'#581e2034':'#e68d6b47',r(.64,1.77))
  }
  for(const d of ['M-1 114C9 98 36 113 49 94S68 95 88 70','M10 136Q4 104 35 65T68 -13','M-6 35Q28 44 65 19Q71 12 91 10']){
    line(c,d,'#ffc5986f',5.46)
    line(c,d,'#eebc9a',1.85)
  }
})
card('curd','豆干',84,124,5154,(c,r,w,h)=>{
  wash(c,w,h,[[0,'#a35e23'],[.11,'#d5983e'],[.26,'#e2b650'],[.91,'#d5a452'],[1,'#ad6f24']])
  for(let i=0;i<258;i++){
    const x=r(0,w),y=r(0,h),a=r(.32,1.26)
    spot(c,x,y,a,a*.66,'#82431093')
    spot(c,x,y-.65,a*.94,a*.4,'#fce2a37f')
  }
})
card('greens','青菜叶',70,132,954,(c,r,w,h)=>{
  wash(c,w,h,[[0,'#476523'],[.29,'#649238'],[.74,'#6e9835'],[1,'#a5b755']])
  for(let i=0;i<17;i++){
    const y=r(14,129),x=r()<.5?0:70
    const d='M35 '+y+' Q'+r(15,56)+' '+(y-4)+' '+x+' '+(y-r(7,28))
    line(c,d,'#34571978',2.8)
    line(c,d,'#cedf8ca9',1)
  }
  line(c,'M34 133 Q42 83 34 0','#bdc974',3.4)
  line(c,'M34 133 Q41 78 34 0','#e0e88b',1.1)
  for(let i=0;i<222;i++)spot(c,r(0,w),r(0,h),r(.43,1.3),r(.82,3),i%4?'#3550214a':'#c0db8549',r(-1,1))
})
card('jars','花椒 海椒 盐',136,42,311,(c,r,w,h)=>{
  wash(c,w,h,[[0,'#957c48'],[.17,'#dfcf9f'],[.82,'#d5bc81'],[1,'#a18b56']])
  for(const [i,text] of ['花椒','海椒','盐'].entries()){
    const x=i*50+2
    jot(c,text,x,7,text.length===1?30:45,28,'#4a2517','pen',561+i*24,.016,'pen')
  }
})
