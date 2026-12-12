// Printed product bands, a barber's supply list and a used wash ticket occupy
// one atlas card. The glyphs use a 24-unit writing box, with y down. Each
// quadratic or straight sweep is sampled to vary pen pressure along the stroke.
import { addCard,cardUV } from '../inkAtlas.js'
import { M,rng,PI,cos,sin,min } from '../math.js'

const writing={
  青:'5 5 19 4/6 8 18 7/2 11 22 10/12 1 12 10/6 14 6 22/6 14 18 13 18 21 15 20/7 16 17 15/7 19 17 18',
  丝:'8 2 -6 6 3 10 9 9/11 6 3 16 10 15/18 2 13 10 19 9/21 6 13 16 21 15/2 21 22 20',
  洗:'2 3 5 5/1 9 4 11/2 21 6 14/12 3 -11 7 8 9/11 6 20 5/15 1 15 11/7 12 22 11/12 12 -12 18 6 22/17 12 17 20 -22 23 22 17',
  发:'6 3 4 8 22 6/12 1 -10 16 1 20/9 11 19 10 -18 18 7 22/10 12 -14 19 22 21/17 1 20 3',
  水:'11 2 12 21 8 20/2 9 8 8 -7 15 1 19/21 5 15 11/12 6 -16 17 22 19',
  生:'7 4 -6 9 2 12/6 8 20 6/5 14 19 13/12 1 12 20/2 21 22 20',
  姜:'7 1 9 4/17 1 15 4/4 6 20 5/5 9 19 8/2 12 22 11/12 5 12 11/2 16 22 15/11 12 7 18 -15 19 20 22/17 16 -15 21 4 23',
  护:'2 7 8 6/6 1 6 21 3 20/1 15 8 11/13 1 17 4/11 6 -11 18 8 22/11 7 21 6 21 14/12 14 21 13',
  油:'2 2 5 5/1 8 5 11/2 21 6 14/9 7 9 22/9 8 21 7 21 22/9 15 21 14/9 21 21 20/15 1 15 21',
  桂:'1 8 9 7/5 1 5 22/5 8 1 17/5 10 9 14/11 6 20 5/10 10 22 9/16 1 16 9/11 16 21 15/16 12 16 20/9 21 22 20',
  花:'2 6 22 4/8 1 8 8/17 1 16 8/10 9 -6 14 2 17/7 13 7 22/14 8 14 19 -21 24 22 17/21 10 -17 15 10 17',
  头:'5 2 9 5/3 6 6 9/14 1 -15 18 2 22/1 13 22 11/13 15 21 21',
  茉:'2 5 22 4/8 1 8 7/17 1 16 7/2 10 22 9/5 14 19 13/12 7 12 22/12 14 -8 19 2 21/13 14 -17 18 22 20',
  莉:'2 5 22 4/8 1 8 7/17 1 16 7/12 8 3 10/2 14 13 13/8 9 8 22/8 14 2 20/8 15 13 18/15 10 15 17/20 8 20 21 17 20',
  香:'18 1 5 4/2 8 22 7/12 3 12 13/11 8 -8 12 1 14/13 8 -17 12 22 13/6 14 6 22/6 14 18 13 18 22/6 18 18 17/6 22 18 21',
  粉:'1 9 9 8/5 1 5 22/1 3 3 7/9 2 7 6/5 9 1 17/5 11 9 15/14 2 -13 7 9 11/17 2 -19 8 22 10/12 12 20 11 -20 23 16 21/15 12 -15 19 9 22',
  外:'7 1 -5 9 1 13/6 6 12 5 -11 16 3 22/4 11 8 15/15 1 15 22/15 9 22 14',
  用:'5 3 -6 18 2 22/5 3 20 2 20 21 17 20/5 9 20 8/5 15 20 14/12 4 12 21',
  日:'5 3 5 22/5 4 19 3 19 22/5 12 19 11/5 21 19 20',
  取:'1 4 12 3/4 4 4 18/10 4 10 22/4 9 10 8/4 13 10 12/1 19 12 16/12 6 21 5 -20 17 11 22/13 8 -15 17 22 21',
  少:'12 2 12 14 9 13/6 6 2 13/17 5 22 10/19 11 -15 20 4 22',
  量:'6 2 6 8/6 2 18 2 18 8/6 5 18 5/6 8 18 8/2 10 22 10/5 12 5 17/5 12 19 12 19 17/5 15 19 15/5 17 19 17/12 12 12 22/4 19 20 19/2 22 22 22',
  毛:'18 2 -12 5 4 6/4 11 20 8/2 16 22 13/11 5 11 19 -12 23 20 21 21 17',
  巾:'3 7 3 19/3 8 20 7 20 18 17 17/12 1 12 23',
  六:'10 2 13 6/2 10 22 8/9 13 -7 17 2 21/15 13 -19 16 21 21',
  条:'9 1 3 8/8 4 17 3 -14 9 2 12/7 6 -13 10 22 11/4 15 20 14/12 11 12 22 9 21/8 17 3 21/16 17 21 20',
  皂:'10 1 8 4/5 4 5 13/5 4 19 3 19 12/5 8 19 7/5 12 19 11/2 17 22 15/11 13 11 20 -20 24 21 18',
  两:'2 4 22 3/3 9 3 22/3 10 21 9 21 22 18 21/10 5 -10 16 5 19/9 13 12 17/16 4 -16 16 12 19/16 13 19 17',
  块:'1 9 9 8/5 2 5 17/1 19 8 16/10 7 19 6 19 13/8 14 22 13/14 2 -16 18 8 22/15 14 -17 19 22 21',
  一:'2 13 -13 11 22 11',
  瓶:'3 1 5 5/10 1 8 5/1 6 11 6/1 13 11 12/4 7 -5 18 1 22/9 6 9 22/12 4 22 3/15 4 12 21 17 19/14 9 19 8 18 19 -20 23 22 18/14 13 16 16',
  票:'2 3 22 2/5 5 5 10/5 6 19 5 19 10/9 3 9 10/15 3 15 10/5 10 19 9/5 13 19 12/2 16 22 15/12 16 12 22 9 21/7 18 3 21/16 18 21 20',
  壹:'3 5 21 4/12 1 12 8/5 8 19 7/3 10 3 14/3 11 21 10 20 13/7 13 17 13/7 15 7 18/7 15 17 15 17 18/7 18 17 18/8 19 9 21/16 19 14 21/3 22 21 21',
  次:'2 3 6 7/2 18 7 10/12 1 8 10/11 6 21 5 19 10/14 9 -14 20 6 22/14 13 -17 19 22 21',
  收:'2 6 2 17 8 14/8 2 8 22/14 1 10 10/13 6 22 5/19 6 -18 17 10 22/12 10 -15 18 22 21',
  讫:'3 2 6 5/1 10 6 9 6 20 10 17/13 1 9 10/12 6 22 5/11 11 19 10 -4 23 19 21 21 18',
}

// Every / lifts the brush. A negative x introduces a quadratic control point.
function glyph(c,ch,r,weight){
  for(const stroke of writing[ch].split('/')){
    const a=stroke.split(' ').map(Number),pressure=r(.86,1.12)*weight
    let x=a[0],y=a[1]
    for(let j=2;j<a.length;){
      const bend=a[j]<0
      const qx=-a[j],qy=a[j+1]
      if(bend)j+=2
      const tx=a[j++],ty=a[j++],ax=x,ay=y
      const samples=bend?8:4
      for(let i=1;i<=samples;i++){
        const t=i/samples,s=1-t
        const X=bend?s*s*ax+2*s*t*qx+t*t*tx:ax*s+tx*t
        const Y=bend?s*s*ay+2*s*t*qy+t*t*ty:ay*s+ty*t
        c.beginPath();c.moveTo(x,y);c.lineTo(X,Y)
        c.lineWidth=pressure*(.64+.45*sin(PI*(t-.058))+.097*t)
        c.stroke()
        x=X;y=Y
      }
    }
  }
}

function words(c,r,s,x,y,w,h,col,weight=2,drift=.037){
  const step=w/s.length
  c.strokeStyle=col
  for(let j=0;j<s.length;j++){
    c.save()
    c.translate(x+(j+.5)*step,y+h*(.5+r(-drift,drift)))
    c.rotate(r(-drift,drift))
    c.scale(step/25,h/25);c.transform(1,r(-drift,drift),r(-drift,drift),1,0,0)
    c.translate(-12,-12);glyph(c,s[j],r,weight)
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
