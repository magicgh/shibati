import { M, sin, cos, rng } from './math.js'
import { pipe } from './interiorProps.js'
import { cartInk } from './doufunaoPrint.js'
import { top, vat, vatShell } from './doufunaoVat.js'
import { carryingStand } from './marketYoke.js'

export { doufunaoStock } from './doufunaoStock.js'

const steel=0x999c92,left=-.611,right=.694,depth=.401

function servingBoard(f){
  const random=rng(41319)
  carryingStand(f,1.544,.885,top-.06,41319,1.462,-.14)
  f.box(.043,top-.031,0,1.305,.058,.799,M.wood,0x775038)
  f.box(.043,top-.027,-.416,1.32,.031,.054,M.wood,0x855a37)
  // Rolled, folded edges around a patched sheet of stainless steel.
  for(const x of [left,right])f.box(x,top-.015,0,.012,.032,.81,M.glass,0xabada6)
  for(let i=0;i<20;i++){
    const x=left+(right-left)*i/20,q=x+(right-left)/20
    const light=(j)=>.944+.079*cos(j*.87)+.072*sin(j*1.06)
    f.face([x,top,-depth],[q,top,-depth],[q,top,depth],[x,top,depth],M.metal,0xa7a79a,
      [light(i),light(i+1),light(i+1)*.95,light(i)*.95],[.511+i*.021,.331,.021,.142])
  }
  f.w.detail(2,()=>{
    for(let i=0;i<104;i++){
      const x=random(left+.017,right-.083),z=random(-.391,.384),k=random(.011,.076)
      const y=top+.00026
      f.face([x,y,z],[x+k,y,z+.007],[x+k,y,z+.0076],[x,y,z+.0012],M.plain,
        i%2?0xc0bca6:0x7a7667)
    }
  })
}

function banner(f){
  const ink=cartInk(f)
  const w=.658,h=.279,g=f.child(.122,.577,-.413)
  const cols=18,rows=9
  function point(i,j){
    const u=i/cols,v=j/rows,d=1-v
    const fold=sin(20*u+.86*d)
    return [w*(u-.5)+d*.008*sin(8*u),h*(v-.5)+.014*(.5-u)+d*.008*cos(12*u),
      -.008-d*(.018+.013*fold)-.0025*cos(45*u)]
  }
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    g.face(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),M.sticker,0xffffff,
      [.967,.949,.974,.985],ink('banner',i/cols,j/rows,1/cols,1/rows))
  }
  // The reverse is unpainted sackcloth. It also casts the flag's shadow
  // because lettering is omitted from the shadow mesh.
  g.w.detail(1,()=>{
    const back=(i,j)=>{
      const [x,y,z]=point(i,j)
      return [x,y,z+.0015]
    }
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      g.face(back(i,j),back(i+1,j),back(i+1,j+1),back(i,j+1),M.cloth,0xc0b494,.76)
    }
  })
  for(const i of [1,17]){
    const [x,y,z]=point(i,rows)
    g.bar([x,y-.009,z+.001],[x,y-.009,z-.003],.009,M.metal,0x877036,10,.008,true)
    g.bar([x,y-.009,z-.003],[x,y-.009,z-.004],.004,M.plain,0x30241c,7,.004,1)
    pipe(g,[[x,y-.009,z-.006],[x-.013,.205,-.013],[x-.01,.247,.007],
      [x+.009,.201,.019],[x,y-.009,z]],.0029,0xc5b796,M.cloth,4)
    g.bar([x-.015,.232,-.004],[x+.013,.231,-.004],.005,M.cloth,0xa59878,6)
  }
  g.w.detail(3,()=>{
    for(let k=0;k<32;k++){
      const p=point(k*cols/32,0)
      g.bar(p,[p[0]+.003*sin(k*17),p[1]-.007-.004*cos(k),p[2]-.003],.0008,M.cloth,0xb1a780,3)
    }
  })
}

export function doufunao(f){
  f.barrier(0,0,1.58,.96)
  servingBoard(f)
  banner(f)
  vatShell(vat(f))
}
