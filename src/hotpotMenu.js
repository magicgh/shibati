import { M, rng } from './math.js'
import { pipe, trim } from './interiorProps.js'

// Centre lines traced by hand in a 16 x 16 writing square. Keeping the bends,
// pressure marks and spacing independent of the sign atlas gives the figures
// and characters the same broken tip as the pieces of chalk on the ledge.
const strokes={
  今:'81460a 73a6e8 6587 39a9795e',
  日:'233c 22a1c2bc 37a6 4bbb',
  菜:'12e1 4154 a193 b47434 2557 6587 c597 19d8 787e 785a1d 88abdd',
  价:'6128 454e 91572a 83a6e8 797c5f b8bd',
  毛:'b18344 36b5 19d8 727a8caccce9',
  肚:'22291f 21515d3c 2554 2858 76e5 a1ac 6cfc',
  鸭:'1219 125259 1619 1656 1959 313f 9173 7379c9d9decd 72c2b796 9495 6cbb',
  肠:'222a0e 22515d4e 2555 2858 72c186d6dceb 96895c b7987d',
  牛:'423416 35c4 19e8 818e',
  肉:'142d 14d2ddbf 816639 74a8 878a4d 88ac',
  黄:'23c2 5055 a094 15d4 273b 27b6cb 807a 39b8 3bba 5c2e 9cdd',
  喉:'1329 13434828 81655d 92c1b5 76e5 977a 99e8 6ceb a9ac7e acde',
  豆:'23d1 3548 35b4a8 4898 4a5c ba9d 1dec',
  皮:'35392c0f 34d2c5 8177 57b6997b3e 599bddee',
  藕:'12e1 4154 a193 1554 1756 1958 442f 293a0d 396c 6468 64b3b8 66b6 68b8 696d 69d8debd 939cacca b9bc',
  片:'322a0f 35c4 9194 29787e',
  青:'33c2 25d4 17f6 8076 394e 39c8be9d 4baa 4cac',
  '1':'4664827d',
  '2':'35345282a397695b3dcb',
  '3':'344282a4876797a99d7e5e2c',
  '0':'827353364a5d7d9cb8a482',
  '8':'5272939567493b4d7d9b9967454352',
}

function write(f, text, center, y, height, step, color, seed){
  const r=rng(seed)
  for(let i=0;i<text.length;i++){
    const digit=Number.isInteger(+text[i])
    const left=center+step*(i-(text.length-1)*.5)
    const skew=r(.003,.071)+(digit?.19:.056), slope=r(-.038,.066)
    const size=height*r(.942,1.052), width=r(.025,.032)*size
    const base=y+r(-.049,.051)*size
    const toWorld=(u,v,z)=>[left+size*(u+v*skew),base+size*(v+u*slope),z]
    for(const path of strokes[text[i]].split(' ')){
      const pts=[]
      for(let j=0;j+1<path.length;j+=2){
        const x=parseInt(path[j],16),t=parseInt(path[j+1],16)
        const u=(x+r(-.18,.18)-7.5)/15,v=(7.5-t+r(-.174,.174))/15
        if(pts.length>0){
          const [a,b]=pts.at(-1)
          const length=Math.hypot(u-a,v-b)
          if(length>.213){
            const curve=r(-.068,.045)
            pts.push([.5*(u+a)+curve*(v-b),.5*(v+b)-curve*(u-a)])
          }
        }
        pts.push([u,v])
      }
      const z=-.018+r(-.0002,.0002)
      for(let j=1;j<pts.length;j++){
        const [a,b]=pts[j-1],[c,d]=pts[j]
        const length=Math.hypot(c-a,d-b)
        if(length<.016)continue
        const dx=(c-a)/length,dz=(d-b)/length
        const wide=width*(digit?1.16:1)*r(.74,1.17)/size
        const tail=wide*(j===pts.length-1?r(.37,.86):r(.79,1.14))
        const u=toWorld(a-dx*.017+dz*wide,b-dz*.017-dx*wide,z)
        const v=toWorld(c+dx*.023+dz*tail,d+dz*.023-dx*tail,z)
        const w=toWorld(c+dx*.012-dz*tail,d+dz*.012+dx*tail,z)
        const l=toWorld(a-dx*.017-dz*wide,b-dz*.017+dx*wide,z)
        f.face(u,v,w,l,M.plain,color,[.89,1.03,.98,.74])
        if(r()<.53){
          const edge=wide+r(.004,.016)
          const p=toWorld(a-dz*edge,b+dx*edge,z)
          const q=toWorld(a+dx*length*.7-dz*edge,b+dz*length*.7+dx*edge,z)
          const a1=toWorld(a-dz*wide,b+dx*wide,z)
          f.face(p,q,a1,a1,M.plain,color,.73)
        }
      }
    }
  }
}

export function blackboard(f){
  const w=1.428,h=1.018,green=0x19322c,frame=0x70452d
  const white=0xf4ead0,gold=0xfcce66,pink=0xffac8a
  f.box(0,0,.007,w,h,.037,M.wood,frame,1,1)
  f.panel(0,0,-.013,w-.04,h-.04,M.render,green)
  trim(f,0,0,-.023,w,h,.033,0x99613c)
  for(const s of [-1,1]){
    const x=s*.522
    pipe(f,[[0,.679,.022],[x,.505,.012]],.004,0x282a27)
    for(const t of [-1,1]){
      f.bar([s*.694,t*.49,-.031],[s*.694,t*.49,-.043],.005,M.glass,0x65574b,5,.006,1)
    }
  }
  f.bar([0,.675,.024],[0,.675,-.021],.006,M.metal,0xaa986e,6,.008,1)
  f.box(0,-.506,-.056,w+.017,.017,.086,M.wood,frame)
  const r=rng(43784)
  f.w.detail(2,()=>{
    for(let i=0;i<122;i++){
      const u=r(-.629,.586),v=r(-.421,.401),length=r(.007,.08),tilt=r(-.044,.041)
      const p=(x,y)=>[u+x,v+y,-.015]
      f.face(p(0,0),p(length,tilt),p(.79*length,tilt+.003),p(.009,.006),M.render,0x365146,.76)
    }
    for(let i=0;i<4;i++){
      const x=.284+.069*i
      f.bar([x,-.493,-.07],[x+r(.037,.06),-.493,r(-.087,-.054)],.0054,M.plain,[gold,white,white,pink][i],6,.005,true)
    }
    f.box(-.392,-.48,-.065,.148,.037,.052,M.cloth,0x827057)
    f.box(-.392,-.455,-.066,.151,.017,.056,M.wood,0x71422b)
  })
  write(f,'今日菜价',-.011,.349,.193,.186,gold,159)
  f.face([-.665,.219,-.017],[.671,.234,-.017],[.668,.236,-.017],[-.666,.226,-.017],M.plain,white,.84)
  f.face([-.003,.209,-.017],[.001,.204,-.017],[.006,-.439,-.017],[.004,-.434,-.017],M.plain,white,.74)
  const dishes=[['毛肚','12'],['鸭肠','8'],['牛肉','10'],['黄喉','12'],
    ['藕片','3'],['青菜','2'],['豆皮','3'],['肉片','8']]
  for(let i=0;i<8;i++){
    const [dish,price]=dishes[i],x=i<4?-.336:.336
    const y=.131-i%4*.161
    write(f,dish,x-.123,y,.144,.158,white,8747+i*938)
    write(f,price,x+.195,y,.127,.079,i%3===1?gold:pink,74645+i*987)
    for(let j=0;j<3;j++){
      f.panel(x+.058+j*.025,y-.021+j*.001,-.017,.0065,.005,M.plain,white,.761)
    }
  }
}
