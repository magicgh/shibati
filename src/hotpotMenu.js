import { registerPrint } from './hotpotPrint.js'
import { M, rng } from './math.js'
import { pipe, trim } from './interiorProps.js'
import { chalk as write } from './hotpotScript.js'

const white=0xf4ead0,gold=0xfcce66,pink=0xffac8a

function menuArt(){
  const r=rng(43784)
  let svg=`<defs>
    <radialGradient id="board">
     <stop stop-color="#354d42"/><stop offset=".77" stop-color="#243c34"/><stop offset="1" stop-color="#162a25"/>
    </radialGradient>
    <filter id="smear"><feGaussianBlur stdDeviation="5"/></filter>
   </defs>
   <rect width="840" height="600" fill="url(#board)"/>
   <g filter="url(#smear)" stroke="#9caa8d" fill="none" opacity=".125">`
  for(let i=0;i<17;i++){
    const x=Math.floor(r(18,661)),y=Math.floor(r(32,582))
    const h=Math.floor(r(-151,163))
    svg+='<path d="M'+x+' '+y+'q65 -74 183 '+h+'" stroke-width="'+Math.floor(r(4,28))+'"/>'
  }
  svg+='</g>'
  svg+=write('今日菜价',416,88,108,116,gold,159)
  svg+='<path d="M25 168Q345 155 815 161M417 172Q419 250 422 569" fill="none" stroke="#e3d7c1" stroke-width="2.7" opacity=".88"/>'
  const dishes=[['毛肚','12'],['鸭肠','8'],['牛肉','10'],['黄喉','12'],
    ['藕片','3'],['青菜','2'],['豆皮','3'],['肉片','8']]
  for(let i=0;i<8;i++){
    const [dish,price]=dishes[i],x=i<4?218:622
    const y=218+i%4*99
    svg+=write(dish,x-74,y,88,96,white,8747+i*938)
    svg+=write(price,x+117,y,81,51,i%3===1?gold:pink,74645+i*987)
    for(let j=0;j<3;j++){
      svg+='<circle cx="'+(x+29+j*15)+'" cy="'+(y+9-j)+'" r="2.1" fill="#ded5bc"/>'
    }
  }
  let dust=''
  for(let i=0;i<1088;i++){
    const x=Math.floor(r(0,840)),y=Math.floor(r(0,600))
    dust+='M'+x+' '+y+'l'+Math.floor(r(1,4))+' -1'
  }
  return svg+'<path d="'+dust+'" stroke="#27372e" opacity=".58" stroke-width="1.2"/>'
}
const boardUV=registerPrint('menu','今日菜价',840,600,0x243932,white,menuArt())

export function blackboard(f){
  const w=1.428,h=1.018,frame=0x70452d
  f.box(0,0,.007,w,h,.037,M.wood,frame,1,1)
  f.panel(0,0,-.013,w-.04,h-.04,M.sign,0xffffff,1,boardUV(f))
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
    for(let i=0;i<4;i++){
      const x=.284+.069*i
      f.bar([x,-.493,-.07],[x+r(.037,.06),-.493,r(-.087,-.054)],.0054,M.plain,[gold,white,white,pink][i],6,.005,true)
    }
    f.box(-.392,-.48,-.065,.148,.037,.052,M.cloth,0x827057)
    f.box(-.392,-.455,-.066,.151,.017,.056,M.wood,0x71422b)
  })
}
