import { addCard, cardUV, specialCards } from '../../inkAtlas.js'
import { jot } from '../../handwriting.js'
import { rng, sin, TAU } from '../../math.js'

const name='q6/buns/'
const ivory='#f3e3bf'
const rows=['鲜肉汤包','酱肉包','芝麻糖包','玫瑰豆沙包','青椒青菜包','酸菜包','白面馒头','高粱馒头','北方馒头','葱油花卷','红糖花卷','豆浆']
function board(c,w,h,kind){
  const red=kind!=='burn'
  const rand=rng(16137+61*w)
  const fill=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(x,y,a,b)}
  const base=c.createLinearGradient(0,0,w,h*.18)
  base.addColorStop(0,red?'#772516':'#746453')
  base.addColorStop(.37,red?'#a33520':'#bfb69f')
  base.addColorStop(1,red?'#902419':'#8d927e')
  fill(0,0,w,h,base)
  for(let i=0;i<w*2;i++){
    const x=rand(0,w),y=rand(-70,h)
    fill(x,y,rand(.12,1.8),rand(3,h*.27),rand()<.6?'#401d1018':'#ead49f28')
  }
  if(kind==='front'){
    for(const [i,ch] of [...'手工包子'].entries()){
      jot(c,ch,[15,14,11,12][i],17+105*i,105,94,ivory,'brush',7151+857*i,.015,'brush')
    }
  }else if(kind==='menu'){
    for(const [i,dish] of rows.entries()){
      const y=11+i*37+rand(-1,1),x=10+(5-dish.length)*7
      jot(c,dish,x,y,123-(5-dish.length)*14,29,ivory,'paint',9181+31*i,.009,'paint')
      jot(c,'五角',143,y+.4,65,29,ivory,'paint',817+157*i,.006,'paint')
    }
  }else{
    jot(c,'小心',11,5,130,48,'#9a261b','paint',248,.021,'paint')
    jot(c,'烫手',11,55,130,48,'#8e251c','paint',727,.026,'paint')
  }
  for(let i=0;i<w*h*.038;i++){
    const edge=rand()<.23
    const x=edge?(i%2?rand(0,8):rand(w-9,w)):rand(0,w)
    fill(x,rand(0,h),rand(.21,edge?3:2),rand(.25,edge?5:2.5),rand()<.54?'#3f1a0e64':'#edc89663')
  }
  for(let j=0;j<9;j++){
    const x=rand(0,w),y=j%3?rand(0,h*.25):h-rand(0,h*.16),a=rand(9,w*.52)
    const wet=c.createRadialGradient(x,y,1,x,y,a)
    wet.addColorStop(0,'#2e160d55')
    wet.addColorStop(1,'#29130f00')
    fill(x-a,y-a,a*2,a*2,wet)
  }
  if(kind==='menu'){
    // The lower corner has pulled away from the column.
    c.fillStyle='#c3ac8e'
    c.beginPath();c.moveTo(0,h-89);c.lineTo(29,h);c.lineTo(0,h);c.fill()
    c.fillStyle='#43241692'
    c.beginPath();c.moveTo(0,h-92);c.lineTo(28,h-33);c.lineTo(30,h);c.fill()
  }
}

addCard(name+'front',132,444,(c,w,h)=>board(c,w,h,'front'))
addCard(name+'menu',218,462,(c,w,h)=>board(c,w,h,'menu'))
addCard(name+'burn',160,112,(c,w,h)=>board(c,w,h,'burn'))

// Twill base and narrow, steam-darkened bamboo strips. The pattern is
// sampled radially on the base and circumferentially around the hoops.
addCard(name+'tray',176,176,(c,w,h)=>{
  const r=rng(727)
  c.fillStyle='#71452d'
  c.fillRect(0,0,w,h)
  c.translate(w*.5,h*.5);c.rotate(-.35)
  for(let j=-23;j<=23;j++){
    const y=j*6
    for(let i=-23;i<=23;i++){
      c.fillStyle=(i+j)%2?'#c69056':'#d6aa6e'
      c.globalAlpha=r(.63,1)
      const x=i*6
      if((i+j)%2)c.fillRect(x+.3,y-.2,5.4,6.55)
      else c.fillRect(x-.3,y+.2,6.3,5.3)
      c.fillStyle='#58452f52'
      c.fillRect(x,y,4.2,.82)
    }
  }
  c.globalAlpha=1
  const rim=c.createRadialGradient(0,0,44,0,0,89)
  rim.addColorStop(0,'#52300e00');rim.addColorStop(1,'#491c0bbb')
  c.fillStyle=rim;c.fillRect(-135,-135,270,270)
})
addCard(name+'hoop',370,44,(c,w,h)=>{
  const r=rng(171)
  c.fillStyle='#b9844f';c.fillRect(0,0,w,h)
  for(let k=0;k<300;k++){
    c.fillStyle=k%3?'#66321147':'#ecc27a66'
    c.fillRect(r(-32,w),r(0,h),r(3,83),r(.25,1.1))
  }
  for(const y of [3,6,35,39]){
    c.fillStyle='#5a321dac';c.fillRect(0,y,w,1.76)
    c.fillStyle='#e5b67eaa';c.fillRect(0,y-1.1,w,1.11)
  }
  for(let j=0;j<4;j++){
    const x=21+j*92+5*sin(j*5)
    c.fillStyle='#533422';c.fillRect(x,0,8,h)
    for(let i=0;i<2;i++){
      c.fillStyle='#d5af71';c.fillRect(x+i*3+.5,1,2.1,h)
    }
  }
  for(let i=0;i<150;i++){
    c.fillStyle='#53281047';c.beginPath()
    c.ellipse(r(0,w),r(0,h),r(.23,3),r(.2,1.1),0,0,TAU);c.fill()
  }
})

export function paint(f,id,text,x,y,z,w,h){
  const key=name+id
  const {widthPx,heightPx,artwork}=specialCards.get(key)
  f.sign(x,y,z,w,h,text,0x8d3023,0xe8d6ad,'vector')
  Object.assign(f.w.labels.at(-1),{key,widthPx,heightPx,paint:artwork})
}

export function texture(signs,id){
  return cardUV(signs,name+id)
}

addCard(name+'flour',120,54,(c,w,h)=>{
  const r=rng(9181)
  c.fillStyle='#c2b48f';c.fillRect(0,0,w,h)
  for(let i=0;i<h;i+=2){
    c.fillStyle='#75623e33'
    c.fillRect(0,i,w,.68)
  }
  jot(c,'面粉',9,6,102,43,'#8d3323','paint',1351,.008,'paint')
  for(let i=0;i<470;i++){
    c.fillStyle='#eee1b657';c.fillRect(r(0,w),r(0,h),r(.4,1.7),r(.3,2.1))
  }
})

// The number is visible above the long red board in the October 2009 view.
addCard(name+'number',134,84,(c,w,h)=>{
  const r=rng(776)
  const coat=c.createLinearGradient(0,0,w,h)
  coat.addColorStop(0,'#304457');coat.addColorStop(.75,'#375569');coat.addColorStop(1,'#223e4a')
  c.fillStyle=coat;c.fillRect(0,0,w,h)
  c.lineWidth=1.8;c.strokeStyle='#d0cfaf';c.strokeRect(4,4,w-8,h-8)
  jot(c,'十八梯',29,8,77,21,'#e8dfc6','paint',113,.014,'paint')
  jot(c,'168号',14,32,105,41,'#efe0c1','paint',77291,.012,'paint')
  for(let i=0;i<328;i++){
    c.fillStyle=i%2?'#2c201348':'#fcf1d35b'
    c.fillRect(r(0,w),r(0,h),r(.31,1.47),r(.21,2))
  }
  for(let i=0;i<22;i++){
    c.fillStyle=i%3?'#693711bc':'#cfa16bdc'
    c.fillRect(r(103,w),r(77,h),r(.77,3.31),r(.61,2.37))
  }
})
