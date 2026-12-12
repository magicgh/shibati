import { addCard, cardUV } from '../inkAtlas.js'
import { M, TAU, rng, sin, cos, tint } from '../math.js'

// Pen centrelines drafted on a 16 by 16 grid. Each pair of hexadecimal
// coordinates is a point. A blank lifts the brush before its next stroke.
const pen={
  山:'252c 2cdc 717c d5dc',
  城:'0444 212b 0d5b 635a4e 63e3 66868b7a 9197accefeec b1c2 d69c6d',
  开:'22d1 07f6 52594c2e 929e',
  水:'717d6e4c 16453a0c d376 74789bed',
  炉:'0316 32391d 6346 377b 91a2 838b6e 83e3e787',
  容:'6172 2325 23d3d5 5538 94c7 764a0c 7799ec 5babbf5f5b',
  量:'31b1b43431 33b3 16e6 38b8bb3b38 39b9 787e 3dcd 1fee',
  三:'33c2 46b6 1ddc',
  百:'13e2 7355 35c4cd3d35 39c8',
  升:'8113 53583c1e a1ae 07e6',
  票:'12d1 5155 9195 2426c6c324 48b8 1ada 7a7e5d 5b1e abde',
  一:'27e6',
  壶:'22d2 7175 45b5 1719 17d7d9 395b c9ab 6a6d 9a9d 2eed',
  花:'13e2 4144 b1a4 650a 484e 858b9dece9 e69a6c',
  白:'7154 24c4cd2d24 28c8',
  云:'32c1 16d5 665a2ccc a8ed',
  当:'7176 1325 c2a5 26d6de2e 39d9',
  心:'290c 555caeedeb 6375 c6ea',
  手:'c124 25d5 08e7 727e5d',
  烫:'1022 0314 2508 42c175e5d99a 765948 b68969 797b5d1f 7b9dee 3a4c dbac'
}

// Closed brush contours for the running script on the ticket stock.
const script={
  开:'M1 2Q4 2 12 1L13 2Q8 2.3 2 3ZM0 7Q3 6.4 14 5.7L15 6.9L1 8ZM4.6 2L6.3 2.5Q5.8 13 1 15Q5 10 4.6 2ZM9.4 2L10.9 2.5L10.5 13.8L9.7 15Z',
  水:'M6.5 .5Q8 .4 8.4 1.8Q8.7 11 8.1 13.6L7 15L4.5 12.4L6.7 12.8ZM.5 6L5.6 4.8L6.2 5.8Q4.6 10 .1 12.2Q3 9.4 4.3 6.3L1.7 7ZM12 2.3L13.3 3.6L8.2 7.6Q10.4 5 12 2.3ZM7.8 4Q10 8.3 15.3 11.5L13.4 12.9Q9.5 10.1 7.8 4Z',
  一:'M.6 7.9Q8 6.3 13.5 6.1L15 7.5L2.3 8.9Z',
  壶:'M1.6 2L13.5 1.2L14 2.5L2 3.3ZM6.1 .1L7.8 .4L7.6 5.1L6.5 5.2ZM3.7 4.9L11 4.1L11.8 5.1L4 6ZM1 6.7L2.3 7.3Q2 9.9 .6 10.1ZM2 7L13.7 6.4L14.6 7.4L12.7 9.9L13 7.7L2.1 8.2ZM3 9.6L5.4 11.1L4.3 12.2ZM11.6 9.4L13.2 10L9.9 12ZM5.5 8.7L6.9 8.9L6.8 13.6L5.5 13.7ZM8.1 8.6L9.6 8.8L9.4 13.3L8.3 13.6ZM1.1 13.6L14.1 12.8L14.9 14L2 14.9Z'
}

// Pressure varies along each stroke. Small overlaps keep the bends filled
// after the drawing is reduced to the size of a paper ticket.
function write(text,x,y,w,h,colour,weight,skew=1,hand=false){
  const step=w/text.length
  let out=''
  for(let i=0;i<text.length;i++){
    const paths=pen[text[i]].split(' ')
    let data=''
    for(const [j,path] of paths.entries()){
      const p=[]
      for(let k=0;k<path.length;k+=2) p.push([parseInt(path[k],16),parseInt(path[k+1],16)])
      for(let k=1;k<p.length;k++) {
        const [x0,y0]=p[k-1],[x1,y1]=p[k]
        const dx=x1-x0,dy=y1-y0,n=Math.hypot(dx,dy)
        if(!n) continue
        const r=weight*(text[i]==='量'?.68:1)*(1+.096*sin(5*j+3*i)),s=r*(k===p.length-1?.82:1)
        const xy=(x,y,a,b)=>[x+(a*dx-b*dy)/n,y+(a*dy+b*dx)/n].map(t=>t.toFixed(2)).join(' ')
        data+='M'+xy(x0,y0,-.12,r*.79)+'Q'+xy(x0+dx*.41,y0+dy*.41,0,r*1.17)+' '+xy(x1,y1,.21,s)
          +'L'+xy(x1,y1,.37,-s*.68)+'L'+xy(x0,y0,-.18,-r)+'Z'
      }
    }
    const tilt=skew*sin(i*4.18+2)
    // Separate brush marks can run in opposite directions without cancelling.
    const mark=hand&&script[text[i]]?script[text[i]].split(/(?=M)/):[data]
    out+='<g fill="'+colour+'" transform="translate('+(x+(i+.065)*step)+' '+(y+h*(.055+.027*tilt))+') scale('+step*.056+' '+h*.058+') rotate('+tilt*2+' 8 8)">'
    out+=mark.map(d=>'<path d="'+d+'"/>').join('')+'</g>'
  }
  return out
}
const page={key:'water-enamels',kind:'vector',w:1,h:1,label:'开水票',
  widthPx:400,heightPx:224,bg:0x8d7955,fg:0x33271e}
const cream='#e2c78c',red='#9a3125',ink='#34372e'
function drawing(){
  let art='<svg xmlns="http://www.w3.org/2000/svg" width="400" height="224" viewBox="0 0 400 224">'
  const box=(x,y,w,h,c,stroke)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="2"/>'
  art+=box(0,0,400,224,'#917651','#917651')
  art+=box(3,3,194,106,'#282f2a','#be9861')+box(10,11,180,90,'none','#caac79')
  art+=write('山城开水炉',16,15,168,35,cream,.73,.3)
  art+='<path d="M10 57H189M69 57V101" stroke="#b79763" stroke-width="2"/>'
  art+=write('容量',13,65,53,28,cream,.62)+write('三百升',77,60,104,37,cream,.62)
  art+=box(204,4,192,104,'#c9ba8c',red)+box(211,11,178,90,'none',red)
  art+=write('开水票',226,14,143,48,ink,.77,1.34,true)
  art+=write('一票一壶',226,64,142,34,red,.69,1.41,true)
  for(let i=0;i<2;i++){
    const x=4+i*103
    art+=box(x,116,95,104,i?'#335452':'#973422',cream)
    if(i) art+='<path fill="#e5c890" d="M119 152Q114 139 138 140Q150 112 171 139Q188 134 192 148Q154 160 119 152ZM117 159Q135 155 184 158L142 163Z"/>'
    else art+='<path fill="#e5c890" d="M12 158L36 137L46 144L62 125L92 156Z"/><path fill="#af4124" d="M48 145L52 138L56 143L63 142L59 148L62 154L53 151L48 155L47 149L41 144Z"/>'
    art+=write(i?'白云':'山花',x+5,165,85,43,cream,.85)
  }
  art+=box(210,116,186,104,'#d8c694',red)+box(218,124,169,88,'none',red)
  art+=write('当心烫手',222,138,162,55,red,.79)
  const r=rng(0x73018d)
  for(let i=0;i<346;i++)
    art+='<path d="M'+Math.floor(r(0,400))+' '+Math.floor(r(0,224))+'l'+r(.7,6).toFixed(1)+' -1" stroke="'+(i%2?cream:ink)+'" stroke-opacity=".27" stroke-width="'+r(.6,2).toFixed(1)+'"/>'
  return art+'</svg>'
}
addCard(page.key,page.widthPx,page.heightPx,drawing())

function sheet(world){
  let uv=cardUV(world.printed,page.key)
  if(!world.printed){
    let id=world.labels.indexOf(page)
    if(id<0) id=world.labels.push(page)-1
    uv=[id+.001,.001,.998,.998]
  }
  if(!uv)return null
  return (x,y,w,h)=>[uv[0]+uv[2]*x/400,uv[1]+uv[3]*(224-y-h)/224,uv[2]*w/400,uv[3]*h/224]
}

export function topTicket(g){
  const uv=sheet(g.w)
  if(uv)g.floor(0,.0142,0,.073,.038,M.sign,0xffffff,.91,uv(204,4,192,104))
}

function nameplate(g,uv){
  g.box(0,0,.0195,.258,.146,.041,M.metal,0x776345,.9,1)
  g.panel(0,0,-.002,.246,.136,M.sign,0xffffff,.97,uv(3,3,194,106))
  for(const x of [-.115,.115])for(const y of [-.058,.058]){
    g.bar([x,y,0],[x,y,-.008],.006,M.metal,0xac945f,6,.005,1)
    g.panel(x,y,-.009,.007,.0015,M.plain,0x504638)
  }
}

function medallion(g,uv,woven){
  const y=woven?.183:.252,r=woven?.076:.075
  const pt=(a,h,d)=>[r*sin(a),y+h,-r*cos(a)-d]
  for(let i=0;i<4;i++){
    const a=(i-2)*.294,b=a+.294
    g.face(pt(a,-.031,0),pt(b,-.031,0),pt(b,.031,0),pt(a,.031,0),
      M.sign,0xffffff,.97,uv((woven?107:4)+i*23.75,116,23.75,104))
    for(const s of [-1,1])g.face(pt(a,s*.031,.001),pt(b,s*.031,.001),
      pt(b,s*.034,.002),pt(a,s*.034,.002),M.metal,0xb69858)
  }
}

function ticketStub(g,uv){
  const c=0x967955
  g.box(0,0,.004,.228,.122,.014,M.cloth,c,.93,1)
  g.face([-.112,-.061,-.005],[.11,-.056,-.007],[.114,.061,-.005],[-.111,.057,-.006],
    M.sign,0xffffff,.91,uv(204,4,192,104))
  g.face([.11,-.056,-.008],[.088,-.056,-.008],[.111,-.033,-.01],[.114,-.038,-.017],M.cloth,0x958562)
  g.bar([0,.05,.036],[0,.05,-.013],.005,M.metal,0x57432e,5,.005,1)
  for(let i=0;i<8;i++)g.panel(-.1,i*.012-.051,-.009,.003,.004,M.plain,0x6c5145)
}

function tray(g){
  const n=13
  const pos=(i,y,s)=>[s*sin(TAU*i/n),y,-s*.79*cos(TAU*i/n)]
  for(let i=0;i<n;i++){
    const strip=(y0,r0,y1,r1,c)=>g.face(pos(i,y0,r0),pos(i+1,y0,r0),pos(i+1,y1,r1),pos(i,y1,r1),M.metal,c)
    g.face(pos(i,.0005,.058),pos(i+1,.0005,.058),pos(i+1,.0005,.077),
      pos(i,.0005,.077),M.wood,0x59412c,[.51,.5,.82,.81])
    strip(0,.061,.015,.083,0x847867)
    strip(.015,.083,.017,.078,0xb8b09a)
    strip(.017,.078,.003,.059,0x605a4f)
    g.face(pos(i,.003,.059),pos(i+1,.003,.059),[0,.003,0],[0,.003,0],M.metal,0x766f61)
  }
  for(const [x,z,c] of [[-.025,.012,0xb7aa7d],[-.009,-.017,0xb9a98c],[.021,.01,0xafa597]]){
    g.bar([x,.003,z],[x,.0051,z],.012,M.metal,c,8,.012,1)
    g.floor(x,.0054,z,.008,.002,M.metal,tint(c,.66))
  }
}

function tally(g){
  // Reused ticket backing with a running tally in blue pencil.
  const pad=g.child(.003,0,.022,-.12)
  pad.box(0,.001,0,.117,.002,.069,M.cloth,0xc6b48c,.95,4)
  pad.floor(0,.0023,-.025,.109,.001,M.plain,0x9c5642)
  pad.floor(-.043,.0023,0,.001,.063,M.plain,0x9c5642)
  for(let j=0;j<3;j++){
    const x=-.025+j*.027
    const marks=[[0,.015,.016,.014],[.009,.014,.01,-.009],[.009,.004,.018,.005],[.003,.001,.004,-.01],[-.002,-.009,.019,-.008]]
    for(const [a,b,c,d] of marks.slice(0,j===2?2:5)){
      const u=a===c||Math.abs(a-c)<.002?.001:0,v=u?0:.001
      pad.face([x+a-u,.0025,b-v],[x+c-u,.0025,d-v],[x+c+u,.0025,d+v],[x+a+u,.0025,b+v],M.plain,0x3c4e5c)
    }
  }
  const pen=g.child(0,.0043,-.043,.158)
  pen.bar([-.059,0,0],[.062,0,0],.0044,M.wood,0x455b68,6,.0044,1)
  pen.bar([-.059,0,0],[-.07,0,0],.0044,M.wood,0xb7854e,6,.0012)
  pen.bar([-.07,0,0],[-.073,0,0],.0013,M.plain,0x242424,4,.0003)
  pen.bar([.049,0,0],[.061,0,0],.0047,M.metal,0xac8d57,6)
}

function stopperTwine(f){
  // A faded thread keeps the cork with the right thermos. Its lowest
  // segment rests on the tile before it turns up to the stopper.
  const thread=0xa03c28
  f.bar([-.755,.897,-.202],[-.755,.903,-.202],.079,M.cloth,thread,10)
  const points=[[-.829,.901,-.219],[-.837,.898,-.221],[-.833,.891,-.223],
    [-.838,.9,-.218],[-.841,.877,-.212],[-.873,.683,-.191],
    [-.885,.643,-.183],[-.903,.621,-.169],[-.918,.613,-.151],
    [-.926,.613,-.132],[-.923,.625,-.117]]
  for(let i=1;i<points.length;i++)f.bar(points[i-1],points[i],.0023,M.cloth,thread,3)
}

export function waterDetails(f){
  tray(f.child(1.306,.975,-.237,.16))
  tally(f.child(1.492,.975,-.231,.024))
  stopperTwine(f)
  const uv=sheet(f.w)
  if(!uv)return
  nameplate(f.child(-.48,1.413,.048),uv)
  medallion(f.child(-.755,.61,-.202,-.12),uv,true)
  medallion(f.child(-1.119,.61,-.136,.18),uv,false)
  ticketStub(f.child(1.731,1.469,-.139,-.044),uv)
  f.bar([.416,1.4,.249],[.416,1.425,.249],.036,M.metal,0x75563e,7,.037,1)
  const g=f.child(.415,1.184,.188,.036)
  g.box(0,0,.018,.314,.166,.035,M.wood,0x724a32,.88,1)
  g.panel(0,0,-.002,.308,.16,M.sign,0xffffff,.95,uv(210,116,186,104))
  for(const x of [-.119,.119]){
    g.bar([x,.061,.021],[0,.23,.052],.0025,M.metal,0x624e36,4)
    g.bar([x,.061,.025],[x,.061,-.006],.004,M.metal,0x79624a,4,.004,1)
  }
}
