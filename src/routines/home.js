import { M, PI } from '../math.js'
import { garment } from './homeClothes.js'
import { bedding, dishRag } from './homeLinens.js'
import { radioUse } from './homeRadio.js'
import { homeMeal } from './homeMeals.js'

function handset(p){
  p.box(0,.012,0,.055,.024,.189,M.plain,0x282729)
  p.box(0,.0245,0,.048,.001,.171,M.plain,0x353639)
  for(let i=0;i<6;i++)for(const t of [-1,1])
    p.floor(t*.012,.0253,.022*(i-2.5),.014,.011,M.plain,i===0&&t<0?0x942918:0x93948b)
}

// All offsets start at the supported oilcloth and cabinet surfaces.
// TV, ceiling fan, calendar and clock remain with the central time driver.
export function homeRoutine(f,a,c,open,steam,signs){
  const table=f.child(a.width/2-.887,.760,1.488)
  const h=c.hour
  f.w.detail(2,()=>{
    const cleared=homeMeal(table,c,open,steam,signs)
    if(cleared){
      const drying=open&&h<20.5
      dishRag(drying?table.child(0,0,.394,PI):table,drying)
    }
    bedding(f.child(-a.width/2+.926,0,a.depth-1.328),c,signs)
    garment(f.child(a.width/2,1.97,a.depth-1.164,PI/2),c)
    radioUse(f.child(-a.width/2+2.008,0,a.depth-.414),h)
    const watching=h>=17.5&&h<23
    handset(watching?table.child(.106,0,.293,1.481):f.child(-.012,.644,a.depth-.517,-.251))
  })
}
