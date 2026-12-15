import { jot } from '../handwriting.js'

// Bulk goods sold by weight from glazed crocks carry a slip of red paper
// written by the shopkeeper, never a factory jar label. The paper is cut by
// hand, pasted on with rice glue and has faded unevenly near the cloth.
const ink='#1d1311',paper=0xc3271d
function slip(a,title,note,seed){
  const {rect,curve,ctx,rand}=a
  rect(0,0,200,200,paper)
  for(let j=0;j<90;j++){
    ctx.globalAlpha=rand(.05,.16)
    rect(rand(0,200),rand(0,200),rand(4,30),rand(.6,2),j%3?0xe2533d:0x8e1912)
  }
  ctx.globalAlpha=.35
  curve('M0 0H200V14Q120 22 60 10Q24 4 0 12Z',0xe46a4b)
  ctx.globalAlpha=1
  jot(ctx,title,12,20,176,title.length>3?82:96,ink,'brush',seed,.004)
  jot(ctx,note,24,130,152,46,ink,'pen',seed+71,.0042)
}
export function crockBean(a){slip(a,'郫县豆瓣','零称 4元/斤',311)}
export function crockSoy(a){slip(a,'酱油','零打 1.5元/斤',523)}
export function crockWine(a){slip(a,'包谷酒','零打 6元/斤',877)}
