import { addCard,cardUV } from '../../inkAtlas.js'
import { jot } from '../../handwriting.js'
import { rng, PI } from '../../math.js'
import { illustrations } from './illustration.js'

const key='q6/papers/press',W=510,H=536
// Slots include bleed margins. Print the whole run once, including the folded
// sections used for the piles at the shop window.
const boxes=[[4,4,162,136],[174,4,162,136],[344,4,162,136]]
for(let i=0;i<12;i++)boxes.push([4+i%6*85,226+110*Math.floor(i/6),77,102])
boxes.push([4,446,294,86],[306,446,103,55])
for(let i=0;i<7;i++)boxes.push([4+i*56,148,49,70])
boxes.push([396,148,106,70],[417,446,89,86],[306,509,103,23])
const yellow='#dfa02e',red='#a32822',blue='#214450',type='#242422',pulp='#e2ddc8',cream='#f7edcf'

// Extra type sorts for browsers without Chinese fonts and characters outside
// the game's three local brushes. Coordinates use the project's 12-unit grid.
const sorts={
  刊:'1252 0666 323b 7378 a1ab89',志:'13b3 6166 25a5 280a 474a5b9baa 6779 97ba',
  庭:'5162 22b2 22270b 336455 3556583a 487aba a374 9499 66b6 79b9',
  故:'0343 2126 161a 16464a1a 8164 74b4 a4885b 76799aba',
  者:'12a2 5155 05b5 a1640a 474b 47a7ab4b 49a9',
  摘:'0242 212b1a 0845 7182 52b2 6374 9365 565b 55b5bbab 6878 8689 696b 69a9ab6b',
  博:'0444 212b 52b2 8186 91a1 5357 53b3b7 55b5 56b6 58b8 989b8a 697a',
  岩:'1235a5a2 6164 06b6 56672b 484b 48a8ab4b',秋:'4112 0545 222b 2508 2547 81885b 6577 b495 879aba',
  科:'4112 0545 222b 2508 2547 6273 6576 58b7 919b',末:'12b2 25a5 616b 650b 65bb',
  微:'2103 2407 263b 4244 5354 7274 4155 4575 4777 494b 676b8a 9175 83b3 a3886b 8689bb',
  算:'2103 1242 3243 7153 72b2 8393 3437 34a4a737 35a5 36a6 09b9 47491b 878b',

}
function paint(c){
  const r=rng(194605),rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  function line(p,col,w=1,fill=false){
    c.beginPath();c.moveTo(p[0],p[1])
    for(let k=2;k<p.length;k+=2)c.lineTo(p[k],p[k+1])
    if(fill){c.closePath();c.fillStyle=col;c.fill()}
    else {c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  }
  function disc(x,y,a,b,col,t=0){
    c.beginPath();c.ellipse(x,y,a,b,t,0,2*PI);c.fillStyle=col;c.fill()
  }
  c.font='32px sans-serif'
  // A missing font can render two different characters as the same tofu box.
  const fingerprint=ch=>{
    c.clearRect(0,0,44,44);c.fillStyle='#333';c.fillText(ch,0,33)
    return c.getImageData(0,0,44,44).data
  }
  const sample=fingerprint('山'),other=fingerprint('报')
  const hasType=sample.some((v,j)=>v!==other[j])
  const font='"Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif'
  function text(s,x,y,w,h,col,brush=false){
    c.save()
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=col
    const dx=w/s.length
    for(let j=0;j<s.length;j++){
      const ch=s[j],u=x+j*dx
      if(!brush&&hasType){
        c.font='bold '+h+'px '+font
        c.fillText(ch,u+dx*.5,y+h*.531,dx*1.025)
      }else if(sorts[ch]){
        c.save();c.translate(u+dx*.047,y+h*.04);c.scale(dx/13,h/13)
        for(const path of sorts[ch].split(' '))line(Array.from(path,k=>parseInt(k,16)),col,1.14)
        c.restore()
      }else jot(c,ch,u,y,dx,h,col,'paint',132+37*j,.017,'paint')
    }
    c.restore()
  }
  function columns(x,y,w,h,n,col){
    const b=w/n
    for(let j=0;j<n;j++){
      const u=x+j*b
      for(let k=0;k<h-1;k+=2){
        const end=r()<.14?r(.32,.78)*b:b-2
        c.globalAlpha=r(.31,.64)
        for(let a=0;a<end;a+=1.65)rect(u+a,y+k,r(.65,1.61),r(.69,1.51),col)
      }
      c.globalAlpha=1
    }
  }
  const art=illustrations(c,r,rect,line,disc)
  function daily(i){
    const col=[red,'#194779','#b3312e'][i],title=['重庆商报','重庆晚报','重庆晨报'][i]
    const second=['山城菜价','两江新景','长江大桥'][i]
    const width=[92,84,121][i]
    rect(0,0,162,136,pulp)
    rect(0,0,width,25,col)
    if(i===0){
      rect(2,3,14,18,'#33281e');rect(4,13,9,6,'#dfa22e')
      columns(4,4,10,8,1,cream)
      text(title,17,1,74,22,cream,true)
    }else if(i===1){
      text(title,1,.3,81,24,cream,true)
      text('生活周末',104,3,53,9,type)
      rect(101,13,57,.86,blue);columns(99,15,61,9,3,type)
    }else{
      text(title,26,1,88,23,cream,true)
      columns(4,4,18,18,1,cream)
      text('地图',127,5,28,11,type)
      rect(125,19,33,2,type)
    }
    if(i===0)columns(96,4,65,20,3,type)
    rect(0,26,162,1.4,type);rect(0,28,162,.7,col)
    if(i===2){
      rect(0,30,162,106,'#1a2736')
      text(second,16,31,130,24,cream)
      columns(9,58,143,9,1,cream)
      art.daily(7,69,148,65,i)
    }else{
      rect(1,31,160,21,i===0?blue:pulp)
      text(second,3,32,i===0?93:116,19,i===0?cream:blue)
      columns(i===0?100:121,34,i===0?58:40,17,1,i===0?cream:type)
      const y=i===0?55:65,lane=i===0?123:115
      if(i===1)columns(4,52,155,11,4,type)
      art.daily(2,y,lane-5,129-y,i)
      for(let j=0;j<3;j++){
        const v=y+23*j
        rect(lane,v,160-lane,5,j%2?type:col)
        columns(lane+1,v+1,157-lane,4,1,cream);columns(lane,v+7,161-lane,16,2,type)
      }
      rect(2,130,lane-5,1.3,col)
      columns(2,132,lane-5,4,1,type)
    }
  }
  function journal(i){
    const title=['读者','青年文摘','故事会','博物','知音','家庭','重庆地图','微型计算机','小学生作文','读者','红岩春秋','故事会',
      '电脑报','故事大王','中国国家地理','特别关注','知音','红岩','青年文摘'][i]
    const paper=['#ede9dc','#4d8b90','#a3332d','#193c46','#d4a7ac','#ddd4c3','#f1d48f','#306379','#e18943','#f1ede0','#7f3021','#628349',
      '#3c5792','#c76d36','#b23326','#d1bb76','#d0e7da','#393a34','#785d68'][i]
    const ink=[blue,cream,cream,'#f7d648','#872637','#5a2819',red,cream,cream,'#243d31',cream,cream,
      cream,cream,cream,red,blue,cream,cream][i]
    rect(-3,-3,83,108,paper)
    if(i===6){
      rect(4,24,69,76,'#dfd5ae')
      c.save();c.beginPath();c.rect(3,25,71,75);c.clip()
      for(let j=0;j<67;j++){
        const a=r(2,70),b=r(25,94)
        line([a,b,a+r(-14,9),b+12,a+7,b+17],j%5?'#90784a':'#f2dfba',.72)
      }
      for(let j=0;j<12;j++)disc(r(5,72),r(29,93),r(2,7),r(1,4),'#6c9751',r(-1,1))
      line([-2,103,7,79,26,77,32,66,56,59,70,43,84,44],'#5189a2',5)
      line([1,36,4,58,31,51,38,55,56,59],'#5189a2',3)
      line([3,40,31,67,61,57,49,39,29,45,34,89],red,1.1)
      text('重庆',28,54,21,8,type)
      c.restore()
    }else if([0,5,9,15].includes(i)){
      art.journal(6,32,65,58,i)
    }else{
      art.journal(i%2?2:0,23,i%2?73:77,79,i)
      if(i%3===1||i===10){
        rect(3,74,39,16,paper);columns(5,76,36,13,2,cream)
      }
    }
    const titleWidth=title.length===2&&i%2===0?54:69
    text(title,(77-titleWidth)/2,2.4,titleWidth,title.length>3?16:20,ink,i===0||i===9)
    columns(6,23,42,4,1,ink)
    if(i%3!==0)columns(45,61,28,12,1,cream)
    rect(3,92,21,8,'#e6dec8')
    for(let j=4;j<23;j+=r(1,2))rect(j,93,r(.35,1.06),5,type)
    if(i!==0&&i!==9){
      rect(66,19,8,7,i%2?cream:yellow)
      columns(67,20,7,5,1,type)
    }
  }
  for(const [i,[x,y,w,h]] of boxes.entries()){
    c.save();c.translate(x,y)
    c.beginPath();c.rect(-3,-3,w+6,h+6);c.clip()
    rect(-3,-3,w+6,h+6,pulp)
    if(i<3)daily(i)
    else if(i===24){
      rect(0,0,w,1,type);rect(0,2,w,.7,red)
      text('生活周末',3,4,38,10,type)
      columns(2,16,42,52,3,type);columns(47,4,59,63,4,type)
      rect(48,31,41,23,blue);art.daily(49,32,39,21,1)
    }else if(i===25){
      rect(-3,-3,w+6,h+6,'#d8cbac')
      for(let j=0;j<11;j++){
        c.globalAlpha=r(.02,.08)
        disc(r(1,w),r(3,h),r(8,26),r(1,9),'#766036',r(-.74,.52))
      }
      c.globalAlpha=1
      jot(c,'单间',11,5,64,24,'#2e3a45','pen',631,.021)
      jot(c,'出租',12,29,65,25,'#2d3544','pen',362,.019)
      line([7,58,57,57,80,56],'#953c2c',1.4)
      jot(c,'内洽',24,62,47,17,'#733624','brush',413,.014)
    }else if(i===26){
      rect(-3,-3,w+6,h+6,'#d1c09c')
      rect(2,1,98,1,red);rect(2,21,98,1,red)
      text('过期报纸',8,2.5,85,16,'#4d382b')
    }else if(i<15||i>=17){
      c.save();c.scale(w/77,h/102)
      journal(i<15?i-3:i-5)
      c.restore()
    }
    else if(i===15){
      c.save();c.scale(w/342,h/86)
      rect(-3,-3,348,92,'#34564f')
      rect(5,5,332,76,'#cfc298');rect(7,7,328,72,'#355952')
      text('书报杂志',19,11,300,62,'#e9dfbf')
      for(let j=0;j<63;j++){
        const u=r(0,340),v=r()<.63?r(74,86):r(0,15)
        disc(u,v,r(.6,7),r(.9,3.1),j%2?'#644732':'#80765b',r(-.5,.5))
      }
      for(let j=0;j<30;j++){
        const x=r(4,337),y=r(3,83)
        c.globalAlpha=r(.066,.26)
        line([x,y,x+r(-17,12),y+r(-1,3)],j%2?'#453524':'#c8bea2',r(.5,1.9))
      }
      c.restore()
    }else{
      rect(-3,-3,w+6,h+6,'#dbceaa');rect(5,44,91,1.4,'#84644b')
      jot(c,'地图有售',4,9,94,27,'#91251d','brush',4183,.023)
    }
    for(let j=0;j<w*h*.058;j++){
      c.globalAlpha=r(.043,.19)
      rect(r(0,w),r(0,h),r(.29,1.34),r(.4,1.72),j%2?'#513829':'#fff7de')
    }
    c.restore()
  }
}
const sheet={key,widthPx:W,heightPx:H,kind:'vector',label:'书报杂志',bg:0xddd4bd,fg:0x35332b,w:.51,h:.536,paint}
addCard(key,W,H,paint)
export function press(world,index){
  let base
  if(world.printed)base=cardUV(world.printed,key)
  else{
    let id=world.labels.indexOf(sheet)
    if(id<0)id=world.labels.push(sheet)-1
    base=[id,0,1,1]
  }
  const [x,y,w,h]=boxes[index]
  return [base[0]+base[2]*(x+.5)/W,base[1]+base[3]*(1-(y+h-.5)/H),base[2]*(w-1)/W,base[3]*(h-1)/H]
}
