import { M, rng, sin, cos, TAU, tint, min } from '../math.js'
import { addCard,cardUV } from '../inkAtlas.js'

// The paper comes from a ruled account book. These are centre-lines of the
// individual pen strokes in a fifteen-unit square, including the Arabic prices.
// Lay down progressively narrower strips so that a stroke ends on its tip.
const writing={
  改:'136368 1868 172c2d6b 918577 84f3 d4c8ac6e 86aacfef',
  裤:'1132 0444270a 272e 47395b 91b2 63f3 6369584d 76e6 a48ae9 7cfb b8bf',
  脚:'12180e 12424e3d 1545 1848 5393 7177 5796 776a5c9b 8a9c b2bf b2e2e9dbca',
  缝:'410645 452a59 0d5b b192 92d2c4a586 93b4f5 96e6 98e8 8afa b5bc 6173 56666a5c 4b8dddfe',
  补:'2143 05552a0c 373e 57394a6b 919e 96c7e9',
  换:'0464 312d1d 0957 9264 83c3a6 666b 66d6db 5beb a6a98c5e aaedef',
  拉:'0464 313d1e 0957 91b3 64f4 778b d7bcef 5ded',
  链:'2153 3206 2444 2656 0868 343d6b 6173 65757a6c 5c8ddeef 93f3 b198e7 9afa c5cc',
  鞋:'0373 22255451 171a 17666919 0b7b 353e 93e3 b1b6 86f6 99e9 b7bd 8ded',
  打:'0464 313e1d 0957 62e2 a2ae8d',
  掌:'2133 7174 b3d1 1614e4e6 4547 45b5b747 b839 3aba 1cec 787e6f5e',
  带:'13d3 3135 7075 b1b5 1716d6d8 383d 38b8bcad 767f',
  袜:'1132 0445260a 272e 47394b 64e3 77d7 a1af a66c a8cbee',
  子:'32c278 777d6e4d 18e7',
  脸:'12180e 12424d3d 1545 1848 9156 91c4f6 77c7 697b 98ab d8cbba 5ded',
  盆:'613415 91c4e5 3595a989 655839 3a3d 3ababd 6a6d 9a9d 1ded',
  肥:'12180e 12525d4d 1555 1858 7282d2d778 727d8bedec a2a7',
  皂:'8153 3338 33b3b838 35b5 19d9 1bda 797d8eceed',
  理:'0252 323b 1656 0c5a 6168 61d1d868 65d5 a1ae 6bdb 4eee',
  发:'4125e4 8167462a0d 6797c7996c3e 689bcedf b1d3',
  洗:'1234 0527 1d48 7356 74d4 58f7 a1a8 888b6d4e b7bdcefdfb',
  头:'3153 2346 19e8 91967b4d1e 89bbee',
  刮:'7213 0565 4148 181d 18787d1d a3aa d1ddbd',
  元:'33b2 17e6 665b2e 969daddeec',
  角:'613326 43b284 454a3d2e 45c5cdae 48c8 4bca 858e',
  1:'45717d 3dbd',
  2:'24427192a495884b2dcd',
  3:'24427292a4856757 5787a9ab8d5d2b',
  5:'b33227467798aa9c7d4d2b',
}
const prices=['改裤脚2元','缝补1元','换拉链3元','补鞋2元','打掌3元','鞋带5角','袜子2元','脸盆5元','肥皂2元','理发3元','洗头2元','刮脸1元']
const tones=['#ddcea2','#d5b574','#b0704e','#cdc5aa']
function letter(c,ch,r,colour){
  c.fillStyle=colour
  const strokes=writing[ch].split(' ')
  for(const path of strokes){
    const p=[]
    for(let k=0;k+1<path.length;k+=2)p.push([parseInt(path[k],16)+r(-.14,.14),parseInt(path[k+1],16)+r(-.17,.17)])
    let pressure=r(.39,.59)
    for(let j=1;j<p.length;j++){
      const [x,y]=p[j-1],[u,v]=p[j],len=Math.hypot(u-x,v-y)
      const nx=(y-v)/len,ny=(u-x)/len
      const load=r(.61,.89),tip=j===p.length-1?r(.116,.39):r(.43,.69)
      const a=(u+x)*.5,b=(v+y)*.5
      c.beginPath()
      c.moveTo(x+nx*pressure,y+ny*pressure)
      c.quadraticCurveTo(a+nx*load,b+ny*load,u+nx*tip,v+ny*tip)
      c.lineTo(u-nx*tip,v-ny*tip)
      c.quadraticCurveTo(a-nx*load,b-ny*load,x-nx*pressure,y-ny*pressure)
      c.closePath();c.fill()
      pressure=tip
    }
  }
}
const tw=224,th=68,key='alley:repair-tickets'
function sheet(c){
  const r=rng(81087)
  for(const [i,text] of prices.entries()){
    c.save()
    c.translate(0,i*th)
    c.fillStyle=tones[i%4]
    c.fillRect(0,0,tw,th)
    c.fillStyle='#66351b40'
    for(let j=0;j<240;j++)c.fillRect(r(0,tw),r(0,th),r(.4,2.3),r(.36,1.4))
    c.fillStyle='#8e523c69'
    c.fillRect(6,8,tw-12,1);c.fillRect(8,th-8,tw-15,1)
    const n=text.length,m=(tw-19)/(n-.34)
    for(let j=0;j<n;j++){
      const digit=j===n-2
      c.save()
      c.translate(10+m*(j-(j===n-1?.34:0)),r(12,17))
      c.rotate(r(-.095,.049))
      c.transform(m*(digit?.047:.061),-.127,-.154,j===n-1?2.28:2.63,0,0)
      letter(c,text[j],r,digit?'#8c211a':i%2?'#2b3436':'#32241a')
      c.restore()
    }
    c.fillStyle='#eddaa5af'
    for(let j=0;j<41;j++)c.fillRect(r(0,tw-4),r(0,th-1),r(.3,4.61),r(.24,1.23))
    c.restore()
  }
}
const card={key,widthPx:tw,heightPx:th*prices.length,label:prices.join(''),bg:0xcbb98f,fg:0x28231b,kind:'vector',w:1,h:3,paint:sheet}
addCard(key,tw,card.heightPx,sheet)
function ticketUV(w,i){
  let base=w.printed?cardUV(w.printed,key):null
  if(!base){
    const idx=w.labels.indexOf(card)
    base=[(idx<0?w.labels.push(card)-1:idx)+.001,.001,.998,.998]
  }
  return [base[0]+base[2]*.017,base[1]+base[3]*(prices.length-i-.943)/prices.length,base[2]*.966,base[3]*.885/prices.length]
}

function ticket(f,r,i,x,y,z,w){
  const g=f.child(x,y,z),h=w*.26,lean=r(-.092,.052)
  const p=(u,v,d)=>[(u-.5)*w,(v-.5)*h+lean*w*(u-.5),d]
  const uv=ticketUV(f.w,i)
  g.face(p(-.014,-.04,0),p(1.01,-.043,0),p(1.01,1.024,0),p(-.015,1.02,0),M.cloth,0x736047,.87)
  const col=0xbf9f6e,k=r(.766,.871)
  const point=(u,v)=>p(u,v,-.004-.002*sin(u*5.43)-.008*(u>k?1-v:0))
  for(const [a,b] of [[0,.37],[.37,k],[k,1]]){
    g.face(point(a,0),point(b,0),point(b,1),point(a,1),M.sticker,0xffffff,1,[uv[0]+a*uv[2],uv[1],uv[2]*(b-a),uv[3]])
  }
  g.face(point(k,0),point(1,0),point(1,.43),p(.91,.167,-.013),M.cloth,col,[.92,.77,1.11,.86])
  for(const t of [.091,.873]){
    const a=point(t,.941)
    g.panel(a[0],a[1],-.011,.042,.025,M.cloth,0xb69a65,.92)
    g.panel(a[0],a[1]-.006,-.012,.009,.011,M.metal,0x554634)
  }
  for(let j=0;j<4;j++){
    const a=point(r(.06,.69),.034)
    g.panel(a[0],a[1],-.007,r(.004,.021),.004,M.cloth,col)
  }
}

// The old fascia remains as a patchwork of unpainted slats. Little offers
// and changes of rate are pinned where the worker can see them.
export function placard(f,w,t,r,offer){
  const half=w*.5
  for(let j=0;j<3;j++){
    const y=(j-1)*.113
    f.panel(0,y,-.033,w-.01,.109,M.wood,tint([0x604132,0x654432,0x724937,0x685748][t],r(.84,1.12)))
    for(let i=0;i<6;i++){
      const x=r(-.422,.422)*w,h=y+r(-.039,.034),len=r(.012,.077)
      f.face([x-len,h,-.035],[x+len*.37,h,-.035],[x+len,h+.004,-.035],
        [x-len*.67,h+.008,-.035],M.wood,i%2?0xa47b55:0x38271b)
    }
  }
  const span=min(.629,w*.767)
  ticket(f,r,t*3+offer,r(-.39,.39)*(w-span),r(-.041,.038),-.035,span)
  for(const q of [-1,1]){
    const x=q*(half-.049)
    f.panel(x,.146,-.035,.071,.033,M.metal,0x725034)
    f.panel(x,.145,-.037,.012,.012,M.metal,0xa08a70)
    for(let j=0;j<4;j++)f.panel(x+r(-.045,.045),-.13+r(-.021,.021),-.036,r(.012,.045),.006,M.wood,0x9a7454)
  }
}

export function counterWear(f,w,t,r,offer){
  const h=[.866,.733,.783,1.025][t],z=t===3?.784:.108
  const x=t===3?w*.279:w*(t===0?.292:r(-.28,.232))
  const mount=t===3?.849:.122
  f.box(x,h-.105,mount+.012,.268,.064,.021,M.wood,0x745536,.88,1)
  ticket(f,r,3*t+(offer+1+Math.floor(r(0,2)))%3,x,h-.105,mount,.259)
  for(let j=0;j<13;j++){
    const x=r(-.43,.43)*w,y=h-r(.011,.033),d=r(.008,.048)
    f.face([x-d,y,z-.003],[x+d,y,z-.003],[x+d*.52,y+.005,z-.004],[x-d*.65,y+.008,z-.003],
      M.wood,tint(0xb2976e,r(.63,1.13)))
  }
  if(t===0){
    // Waxed tape caught under a length of cloth, with a nicked brass tip.
    const g=f.child(-w*.257,h+.006,.074)
    g.floor(0,0,.083,.025,.166,M.cloth,0xca9e52)
    g.face([-.012,0,0],[.012,0,0],[.025,-.039,-.056],[0,-.039,-.056],M.cloth,0xc9a552)
    g.panel(.012,-.149,-.056,.025,.225,M.cloth,0xd9b263)
    for(let k=0;k<22;k++)g.panel(.007,-.044-.01*k,-.057,k%5?.013:.021,.0018,M.plain,0x543626)
    g.panel(.012,-.261,-.058,.026,.013,M.metal,0x906739)
  }else if(t===1){
    const g=f.child(w*.323,h+.001,.173)
    g.bar([0,0,0],[0,.029,0],.049,M.metal,0x66553a,9,.048)
    g.bar([0,.026,0],[0,.031,0],.051,M.metal,0xab844a,9,.05)
    g.bar([0,.029,0],[0,.032,0],.043,M.plain,0x211d19,9,.043,1)
  }else if(t===2){
    // The glazed inner rim meets the last of the nested washbasins.
    const g=f.child(-w*.295,h+.228,.341)
    const point=(j,r,y)=>[cos(TAU*j/10)*r,y,sin(TAU*j/10)*r]
    for(let j=0;j<10;j++){
      g.face(point(j,.227,0),point(j+1,.227,0),point(j+1,.219,.006),point(j,.219,.006),M.glass,0xe1d4b6)
      g.face(point(j,.219,.006),point(j+1,.219,.006),point(j+1,.211,.001),point(j,.211,.001),M.glass,0x67503c)
    }
  }else{
    const g=f.child(.026,1.057,.857)
    for(let i=0;i<3;i++){
      const q=g.child(r(-.011,.012),i*.036,0,r(-.069,.069))
      q.box(0,.018,0,.233,.036,.131,M.cloth,i===1?0x847e5c:0xb8ac89,.94,5)
      q.panel(.012,.018,-.067,.208,.003,M.cloth,0x655c49)
      for(let x of [-.071,.061])q.panel(x,.018,-.068,.012,.033,M.cloth,0x744335)
    }
  }
  if(t!==3){
    // A thumbed order book, folded blue carbon and the exposed paper edges.
    const g=f.child(w*(t===0?.065:t===1?-.143:.063),h+.001,t===0?.178:.193,r(-.147,.076))
    g.box(0,.009,0,.161,.018,.105,M.cloth,0x886841,1,5)
    g.floor(0,.019,0,.158,.103,M.cloth,0x35445e)
    g.floor(-.005,.02,0,.157,.099,M.cloth,0xcfbb89)
    for(let j=0;j<5;j++)g.floor(r(-.02,.013),.021,.016*j-.03,r(.064,.117),.003,M.plain,0x554339)
    for(let j=0;j<5;j++)g.panel(.003,.003*j+.003,-.053,.156,.0018,M.cloth,0xc4ae89)
  }else{
    const g=f.child(w*.308,1.058,.826)
    g.box(0,.007,0,.189,.014,.042,M.cloth,0x745132,.94,5)
    for(let i=0;i<11;i++)g.panel(-.079+i*.015,.018,-.017,.006,.028,M.metal,0x422f21)
  }
}
