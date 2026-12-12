// Printed product bands, a barber's supply list and a used wash ticket occupy
// one atlas card. The labels and the handwritten stock list use different nibs.
import { addCard,cardUV } from '../inkAtlas.js'
import { M,rng,PI } from '../math.js'
import { lettering } from '../handwriting.js'

function words(c,r,s,x,y,w,h,col,weight=2,drift=.037){
  const step=w/s.length
  c.fillStyle=col
  const hand=drift>.05?'pen':'paint'
  for(let j=0;j<s.length;j++){
    c.save()
    c.translate(x+(j+.5)*step,y+h*(.5+r(-drift,drift)))
    c.rotate(r(-drift,drift))
    c.transform(1,r(-drift,drift),r(-drift,drift),1,0,0)
    lettering(c,s[j],hand,step*.951,h*.954,weight*.0037,hand,Math.floor(r(1,135311)))
    c.restore()
  }
}

const bottles=[
  ['青丝','洗发水','#d7dbbf','#24514b','#468456'],
  ['生姜','护发油','#dcb679','#803418','#ba6231'],
  ['桂花','头油','#deb575','#7f2820','#ab4824'],
  ['茉莉','洗发水','#d7ceb2','#42535c','#587775'],
  ['香粉','日用','#e4cdaa','#843635','#948056'],
]

const W=480,H=320
const tiles=[
  ...bottles.map((_,i)=>[i*80+4,4,72,112]),
  [404,4,72,112],[4,124,262,192],[274,124,202,94],[274,226,202,90]
]

// Original, deliberately different paper-cut motifs for each preparation.
// The small three-colour prints have a fractional registration error.
function emblem(c,id,pigment,accent){
  const line=(d,col,width=0)=>{
    const path=new Path2D(d)
    if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke(path)}
    else{c.fillStyle=col;c.fill(path)}
  }
  const leaf=(x,y,angle,k=1)=>{
    c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k)
    line('M0 0 Q-2 -10 13 -11 Q12 1 0 0',accent)
    line('M0 0 Q6 -4 11 -9',pigment,.81)
    c.restore()
  }
  const flower=(x,y,count,size,fill)=>{
    c.save();c.translate(x,y);c.scale(size,size)
    c.fillStyle=fill
    for(let k=0;k<count;k++){
      c.rotate(PI*2/count)
      c.fill(new Path2D('M0 0 Q-10 -10 -3 -16 Q4 -19 1 0Z'))
    }
    c.fillStyle=pigment;c.beginPath();c.arc(0,0,3,0,2*PI);c.fill()
    c.restore()
  }
  c.save()
  c.translate(36,26)
  if(id===0){
    line('M-25 12 Q0 15 16 -7 M-13 10 Q-16 -1 -18 -6',pigment,1.58)
    leaf(-16,1,-1.05,.83);leaf(-6,9,-.86,1.18);leaf(3,4,.84,1.12);leaf(9,-2,.29,1.15)
  }else if(id===1){
    leaf(-6,-7,-.41,.74)
    line('M-21 9 Q-27 -1 -13 -1 C-9 -3 -19 -8 -12 -12 Q-4 -14 -3 -5 Q1 0 7 -9 Q15 -12 13 -2 Q26 -4 24 5 Q24 12 13 10 Q7 18 1 11 C-7 7 -15 18 -21 9Z',accent)
    line('M-23 5 Q-22 14 -13 11 L-5 9 M-6 -8 Q-6 -4 0 0 M-11 7 Q-12 2 -15 0 M5 1 Q12 5 10 12 M14 0 Q18 5 15 9',pigment,1.21)
  }else if(id===2){
    c.rotate(-.218)
    line('M-28 9 Q-8 10 19 -5 M-6 7 Q-2 0 -3 -9',pigment,1.43)
    leaf(-16,8,-.873,.81);leaf(4,2,.852,.96)
    flower(-4,-6,5,.51,'#a8401e')
    flower(8,-6,5,.37,'#be6236')
    flower(21,-5,5,.54,'#b13617')
  }else if(id===3){
    leaf(-8,6,3.17,1.14);leaf(11,5,.5,1.06);leaf(-11,-3,4.46,.75)
    flower(0,0,7,.926,accent);flower(.5,.5,7,.828,'#eee8d1')
  }else{
    c.rotate(.16)
    flower(0,2,8,.89,accent)
    c.rotate(.373);flower(0,2,8,.67,'#e2af9b')
    flower(0,2,7,.39,pigment)
  }
  c.restore()
}

function paint(c){
  const r=rng(111453)
  const box=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)}
  c.save()
  c.lineJoin='round';c.lineCap='round'
  box(0,0,W,H,'#b8ab8a')
  for(let i=0;i<tiles.length;i++){
    c.save()
    const [x,y,w,h]=tiles[i]
    c.translate(x,y)
    c.beginPath();c.rect(-1,-1,w+2,h+2);c.clip()
    if(i<5){
      const [name,type,bg,ink,accent]=bottles[i]
      box(-1,-1,w+2,h+2,bg)
      box(0,3,w,3,ink);box(0,104,w,4,ink)
      box(0,8,w,1,accent);box(0,101,w,1,accent)
      if(i===1||i===3){
        c.strokeStyle=accent;c.lineWidth=1.05
        c.stroke(new Path2D('M4 29 L4 96 H68 V29 Q36 -7 4 29Z'))
      }
      emblem(c,i,ink,accent)
      if(i===4){
        words(c,r,name,9,42,54,35,ink,2.29)
        words(c,r,type,21,80,30,18,ink,1.72)
      }else{
        words(c,r,name,6,43,60,29,ink,2.33)
        if(i===2){box(8,75,56,20,ink);words(c,r,type,15,76,42,20,bg,1.94)}
        else words(c,r,type,10,78,52,17,ink,1.84)
      }
    }else if(i===5){
      box(-1,-1,w+2,h+2,'#d6cfad')
      words(c,r,'外用',8,12,56,26,'#484638')
      words(c,r,'取少量',8,45,56,19,'#564634')
      box(8,39,56,1.6,'#785647')
      for(let k=0;k<6;k++)box(8,69+6*k,r(37,56),1.5,'#63594c')
    }else if(i===6){
      box(-1,-1,w+2,h+2,'#ddcdaa')
      for(let k=0;k<5;k++)box(0,27+39*k,w,1.3,'#7e9288')
      box(21,0,1.4,h,'#b55b49')
      const lines=[['毛巾','六条'],['香皂','两块'],['头油','一瓶']]
      for(const [j,[goods,n]] of lines.entries()){
        const t=j*39+30
        c.save();c.translate(0,t);c.transform(1,-.028,-.117,1,0,0)
        words(c,r,goods,35,2,78,34,'#23354a',1.64,.096)
        words(c,r,n,155,2,67,33,'#253647',1.68,.1)
        c.restore()
      }
      c.strokeStyle='#373d59';c.lineWidth=2.25
      c.stroke(new Path2D('M231 49 L236 56 Q244 36 259 28 M58 152 L223 85'))
      box(0,111,w,2.7,'#75645326');box(0,114,w,1.3,'#f8e8c353')
    }else if(i===7){
      box(-1,-1,w+2,h+2,'#e0ad9b')
      c.strokeStyle='#8c4235';c.lineWidth=1.9
      c.strokeRect(5,5,w-10,h-10)
      words(c,r,'洗头票',15,14,111,39,'#752d28',2.2)
      words(c,r,'壹次',37,57,70,23,'#692b28',1.76)
      c.save();c.translate(161,45);c.rotate(-.157)
      c.strokeStyle='#8d302b';c.lineWidth=2.2;c.beginPath();c.arc(0,0,28,0,2*PI);c.stroke()
      words(c,r,'收讫',-23,-12,46,25,'#963629',1.92)
      c.restore()
    }else{
      box(-1,-1,w+2,h+2,'#d1c19b')
      c.strokeStyle='#735a42';c.lineWidth=1.6;c.strokeRect(4,4,w-8,h-8)
      words(c,r,'毛巾',29,9,141,72,'#3b3528',1.8,.063)
    }
    for(let k=0;k<w*h*.047;k++)box(r(0,w),r(0,h),r(.36,1.9),r(.27,1.7),k%3?'#f2e3c431':'#543c1e34')
    if(i<6){
      for(let j=0;j<14;j++){
        const k=r(1,h)
        box(j%2?0:w-3,k,r(1,4),r(1,2),'#79451c55')
      }
      box(4,0,2.7,h,'#b48d5022')
      box(6,0,1.2,h,'#ffe8ad44')
    }
    c.restore()
  }
  c.restore()
}

const card={label:'洗护纸签',kind:'vector',key:'barber-bottles-slip',bg:0xd1c099,fg:0x4f3521,w:.3,h:.2,widthPx:W,heightPx:H,paint}
addCard(card.key,W,H,paint)

// A single card index is shared between the four curved bottle labels, their
// instructions, the powder jar, the drawer tab, the memo and the wash ticket.
export function barberLabels(world){
  const printed=world.printed
  let atlas=printed&&cardUV(printed,card.key)
  if(!atlas){
    let index=world.labels.indexOf(card)
    if(index<0)index=world.labels.push(card)-1
    atlas=[index+.001,.001,.998,.998]
  }
  const [u,v,w,h]=atlas
  return (id,from=0,to=1)=>{
    const [x,y,a,b]=tiles[id]
    return [u+(x+a*from)*w/W,v+(H-y-b)*h/H,(to-from)*a*w/W,b*h/H]
  }
}
