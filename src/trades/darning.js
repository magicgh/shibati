// The two views of the darning stand in the old Shibati photo set show a
// red hanging board on a stick and a far older white sign on the treadle.
// Reconstruct the service lettering without reproducing a private number.
import { M, TAU, sin, cos, rng, tint } from '../math.js'
import { lettering } from '../handwriting.js'
import { cardUV } from '../inkAtlas.js'
import { scuff } from '../signWear.js'

// Four stencil glyphs not included in the street's small brush alphabet.
const stencil={
  各:'M-22 -43Q-26 -23 -44 -11M-28 -32L25 -33Q12 -7 -44 6M-29 -25Q-13 -5 44 4M-25 9L-23 40M-24 11L25 9L24 39M-21 36L24 34',
  种:'M-9 -39L-42 -32M-47 -15L-9 -18M-24 -35L-26 43M-25 -14Q-35 12 -43 17M-25 -9L-12 8M-2 -22L-2 14M-2 -20L41 -23L41 14M0 10L40 8M19 -44L18 43',
  羊:'M-22 -43L-13 -28M23 -43L13 -29M-35 -23L35 -25M-30 -6L30 -8M-41 13L41 10M0 -24L-2 43',
  衫:'M-29 -43L-19 -33M-42 -22L-9 -25Q-22 -1 -42 13M-25 -2L-26 42M-6 -10L-17 0M-24 0L-6 13M32 -41Q21 -27 2 -19M36 -15Q26 1 3 10M41 9Q30 29 -2 42'
}
function notice(red){
  const widthPx=red?296:344,heightPx=red?206:266
  const key=red?'darning:shingle':'darning:apron'
  return {key,label:red?'织补大王':'各种毛料衣裤',kind:'vector',widthPx,heightPx,w:widthPx,h:heightPx,
    bg:red?0xac2117:0xe1d8b7,fg:red?0xffe5a6:0x324351,paint(g,W,H){
      const r=rng(red?57242:9334)
      function row(s,x,y,span,h,ink,weight=.006){
        const d=span/s.length
        for(let i=0;i<s.length;i++){
          const ch=s[i]
          if(ch===' ')continue
          g.save()
          g.fillStyle=ink;g.strokeStyle=ink
          g.translate(x+(i+.5)*d+r(-.7,.7),y+r(-1.4,1.2))
          g.rotate(r(-.024,.021))
          g.transform(1,.01,-.021,1,0,0)
          if(stencil[ch]){
            g.scale(d/100,h/100)
            g.lineWidth=6.8;g.lineJoin='round';g.lineCap='round'
            g.stroke(new Path2D(stencil[ch]))
          }else lettering(g,ch,'paint',d*.96,h,weight,'paint',i*3279+Math.floor(y))
          g.restore()
        }
      }
      g.fillStyle=red?'#ede3cb':'#e7dfc2';g.fillRect(0,0,W,H)
      if(red){
        g.fillStyle='#b11621';g.fillRect(18,16,W-36,H-36)
        g.fillStyle='#c62729';g.fillRect(20,18,W-40,H-40)
        row('织补大王',48,46,201,39,'#ffc561',.012)
        row('各种毛料',91,79,114,24,'#fff0d7')
        row('羊毛衫',37,106,83,24,'#fbe9ce')
        row('精补大衣',142,105,114,25,'#fff0d7')
        row('西服裤',37,134,83,24,'#fbe9ce')
        row('精补衣物',142,134,114,25,'#fff0d7')
        row('修改长短、大小',37,161,220,23,'#fff0d7')
      }else{
        row('织补大王',50,35,248,50,'#b47c5b76')
        row('各种毛料衣裤',17,96,W-34,45,'#263749')
        row('羊毛衫',98,149,149,45,'#b96553')
        row('质量可靠',50,197,244,44,'#354556')
        row('改长短  改大小',18,242,W-36,33,'#a75040a9')
        // Gaps in the hand-cut stencil and a ghost of the first red coat.
        for(let y=31;y<H;y+=49)for(let x=r(14,56);x<W;x+=r(21,46)){
          g.fillStyle='#f5e4bf97';g.fillRect(x,y-r(9,17),r(.65,1.68),r(14,38))
        }
        g.fillStyle='#806b4e8f'
        for(let i=0;i<5;i++)g.fillRect(80+i*38,5,37,r(1,2.6))
        for(let i=0;i<34;i++){
          const x=r(4,W-9)
          g.fillStyle=i%2?'#76523b54':'#5333232d'
          g.fillRect(x,0,r(.5,2.1),r(3,21))
        }
      }
      scuff(g,W,H,red?48176:2935,red?'paper':'metal',red?.86:1.26)
    }}
}

const board=notice(true),skirt=notice(false)

function placard(f,card,w,h){
  const uv=f.w.printed?cardUV(f.w.printed,card.key):[f.w.labels.push(card)-1+.001,.001,.998,.998]
  if(!uv)return
  const red=card===board
  const corner=(i,j,d=0)=>{
    const x=i/6-.5,y=j/4-.5
    const e=(i===0||i===6)&&(j===0||j===4)
    return [x*w-(e&&!red?x*.023:0),y*h+x*(red?.013:-.006),
      -.0039-.0027*sin(i*2+j*.45)-.014*(1-j/4)**2*(red?.18:1)+d]
  }
  const rim=(i,j,k,l)=>{
    f.face(corner(i,j),corner(k,l),corner(k,l,.008),corner(i,j,.008),M.wood,
      red?0xb69e78:0x655644,[.85,.93,.65,.72])
  }
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    const a=corner(i,j),b=corner(i+1,j),c=corner(i+1,j+1),d=corner(i,j+1)
    f.face(a,b,c,d,M.sign,0xffffff,[.89,.96,.98,.91],
      [uv[0]+uv[2]*i/6,uv[1]+uv[3]*j/4,uv[2]/6,uv[3]/4])
    if(!j)rim(i,j,i+1,j)
    if(j===3)rim(i,j+1,i+1,j+1)
    if(!i)rim(i,j,i,j+1)
    if(i===5)rim(i+1,j,i+1,j+1)
  }
}

export function darningStand(f){
  const post=f.child(.559,0,-.136,-.112)
  const wood=0x95704c,iron=0x5d4434
  post.box(0,.738,.001,.035,1.476,.03,M.wood,wood)
  post.box(0,.753,.001,.042,.071,.043,M.metal,iron,.9)
  post.box(0,.077,.004,.092,.154,.121,M.block,0x706451,.91,4)
  const sign=post.child(0,1.185,-.02)
  placard(sign,board,.381,.262)
  post.bar([0,1.452,0],[0,1.452,-.036],.0037,M.metal,iron,5,.006,true)
  const low=f.child(.111,.485,-.246,.009)
  placard(low,skirt,.512,.409)
  for(const s of [-1,1]){
    sign.bar([0,.266,-.011],[.123*s,.127+s*.004,-.004],.00192,M.cloth,0xbe945a,4)
    low.bar([s*.161,.249,0],[s*.167,.19,-.004],.0023,M.cloth,0x987a4e,4)
    low.bar([s*.167,.19,.002],[s*.167,.19,-.009],.005,M.metal,iron,6,.004,1)
  }
  f.w.detail(2,()=>{
    for(let i=0;i<9;i++){
      const x=.013*sin(12.1*i),y=.858+i*.066
      post.face([x,y,-.0144],[x+.003,y+.014,-.0144],[x+.002,y+.052,-.0144],[x-.001,y+.038,-.0144],
        M.wood,i%2?0x5d4739:0xc79d6f)
    }
    for(const s of [-1,1])post.bar([s*.013,.75,-.018],[s*.013,.75,-.023],.004,M.glass,0xa58c71,6,.003,1)
  })
}

// Returned garments are bundled in the thin bags seen hanging over a
// workshop rail. Tension wrinkles run up to the two load-bearing handles.
function bundle(f,w,h,c,phase){
  const n=12
  const rows=[[0,.51],[.045,.92],[.25,1],[.52,.88],[.65,.86],[.717,.76]]
  const at=(i,k)=>{
    const a=TAU*i/n,[t,scale]=rows[k],wrinkle=sin(5*a+.61*t+phase)
    const x=w*scale*cos(a)*(.497+.044*wrinkle),z=w*scale*sin(a)*(.305+.046*wrinkle)
    return [x+sin(.92+phase)*.017*t,h*(t-1)+w*.035*wrinkle*t,z+w*.063*t]
  }
  const light=i=>.86+.133*cos(i*2.57+phase)
  for(let i=0;i<n;i++){
    for(let j=0;j<rows.length-1;j++){
      f.face(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),M.cloth,tint(c,1+.041*sin(5*i+j)),
        [light(i),light(i+1),light(i+1)+.08,light(i)+.08])
    }
    f.face(at(i,0),at(i+1,0),[0,-h,0],[0,-h,0],M.cloth,c,.57)
    f.face(at(i,5),at(i+1,5),[0,-h*.361,0],[0,-h*.361,0],M.cloth,0x5f5551,.66)
  }
  for(const s of [0,6]){
    const a=at(s-1,5),b=at(s+1,5)
    const u=[a[0]*.48,-.06,a[2]*.53],v=[b[0]*.54,-.06,b[2]*.38]
    f.face(a,at(s,5),u,u,M.cloth,c,.84)
    f.face(at(s,5),b,v,u,M.cloth,tint(c,1.12))
    f.face(u,v,[.01,.009,.009],[-.006,.007,-.013],M.cloth,c)
  }
  for(const i of [7,9,11]){
    const a=at(i,3),b=at(i,5)
    f.face([a[0],a[1],a[2]-.0008],[a[0]+.003,a[1],a[2]-.0008],
      [b[0]+.001,b[1],b[2]-.005],[b[0],b[1],b[2]-.005],M.cloth,tint(c,1.17))
  }
}

// Wall shadow and stock below the working rail. All mounts are behind the
// garments, with space above the pressing iron.
export function mendingBay(f,span){
  const width=span-.011
  const r=rng(81306)
  const shade=(i,j)=>.63+.43*sin(i*.157)*sin(j*.66)-.11*cos(i*3.46)*sin(j)
  for(let i=0;i<20;i++)for(let j=0;j<5;j++){
    const x=width*(i/20-.5),y=.967+j*.246
    f.panel(x+width*.025,y+.123,.905,width/20,.246,M.peel,0xccbd99,
      [shade(i,j),shade(i+1,j),shade(i+1,j+1),shade(i,j+1)])
  }
  f.box(0,2.104,.869,width,.072,.066,M.wood,0x896f51,.87,1)
  for(let i=0;i<6;i++){
    const x=width*((i+.49+r(-.117,.136))/6-.5)
    const post=f.child(x,2.084,.766,r(-.187,.216))
    post.bar([0,.008,.077],[0,.005,0],.007,M.metal,0x554335,5)
    post.bar([0,.005,0],[0,.025,-.002],.006,M.metal,0x836848,5)
    bundle(post,r(.223,.316),r(.46,.631),[0xa15865,0x74848a,0xcab599,0x785944,0x748469,0x6c7b8a][i],i*4.6)
  }
  for(const [x,c,h] of [[-.17,0xa94965,.405],[.18,0x607389,.359]]){
    const hook=f.child(x-.676,.683,.232,.107*x)
    hook.bar([0,.012,.301],[0,.005,0],.008,M.metal,0x8a7151,5)
    hook.bar([0,.005,0],[0,.031,-.009],.005,M.metal,0x9b8055,5)
    bundle(hook,.254,h,c,x*54)
  }
}

// Sliding doors in a reclaimed work counter. The middle boards have
// bleached more where the old fluorescent tube hangs above the rail.
export function cabinet(f,span){
  const r=rng(382106),edge=span*.5-.042
  const timber=0x77513b
  for(const y of [.239,.854])f.box(0,y,.489,span-.058,.056,.064,M.wood,timber,1,1)
  for(let j=0;j<6;j++){
    const width=edge/3,g=f.child(-edge+width*(j+.5),.548,.484-(j%2)*.018)
    const c=tint(timber,r(.917,1.194))
    g.box(0,0,.019,width-.014,.565,.041,M.plank,c,[.75,.79,.98,.93],1)
    g.panel(0,0,-.003,width-.119,.464,M.wood,tint(c,.89),[.69,.72,.926,.934])
    for(const s of [-1,1]){
      g.box(s*(width/2-.038),0,-.009,.047,.562,.017,M.wood,c,.94,1)
      g.box(0,s*.255,-.009,width-.089,.055,.017,M.wood,c,s>0?.865:1.07,1)
    }
    const handle=g.child((j%2?-1:1)*(width*.5-.113),.076,-.005)
    handle.box(0,0,-.004,.046,.106,.012,M.metal,0x886746,.91,1)
    for(const s of [-1,1]){
      handle.bar([0,s*.042,-.01],[0,s*.042,-.033],.007,M.metal,0xa48054,5)
      handle.panel(s*.012,s*.042,-.012,.004,.004,M.metal,0x635137)
    }
    handle.bar([0,.042,-.034],[0,-.042,-.034],.008,M.metal,0xb18b5c,6,.006,true)
    f.w.detail(2,()=>{
      for(let i=0;i<7;i++){
        const x=r(-width*.39,width*.38),y=r(-.279,-.242),l=r(.009,.056)
        g.face([x,y,-.019],[x+l,y-.007,-.019],[x+l+.008,y+.006,-.02],[x+.016,y+.003,-.019],
          M.wood,i%2?0x4c392b:0xb89467)
      }
    })
  }
  f.panel(0,.189,.514,span-.164,.106,M.plank,0x49372e,.69)
}

export function cottonSpool(f,x,z,h,col){
  const g=f.child(x,0,z)
  const p=(i,t,d=0)=>{
    const a=TAU*i/11,r=.027-.005*t+d
    return [r*cos(a),.765+(h-.765)*t,r*sin(a)]
  }
  g.bar([0,.762,0],[0,.767,0],.031,M.wood,0xb18b55,11,.031,true)
  g.bar([0,.767,0],[0,h,0],.027,M.cloth,col,11,.022,1)
  g.bar([0,h-.001,0],[0,h+.006,0],.024,M.wood,0xc9a473,11,.023,1)
  g.bar([0,h+.006,0],[0,h+.0066,0],.005,M.plain,0x392c22,7,.005,1)
  for(const u of [.115,.36,.482,.674,.91]){
    for(let i=5;i<11;i++){
      const t=u+.024*sin(11*u+i*.49)
      g.face(p(i,t,.0006),p(i+1,t+.013,.0006),p(i+1,t+.025,.0007),p(i,t+.016,.0006),
        M.cloth,tint(col,1.34))
    }
  }
  const tip=p(8,.32,.0009)
  g.wire(tip,[.017,.763,-.072],.003,.00087,col,4)
}
