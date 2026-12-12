import { M, TAU, cos, sin, rng, tint } from './math.js'
import { cylinder, turned } from './interiorProps.js'

// The slats remain visible between courses of bamboo. Pull the two edges of
// every other strip in opposite directions to catch a highlight at each rib.
export function hamper(f,R,H,base,seed,straw=0xab7743,spacing=.012){
  const r=rng(seed),n=R>.25?32:22,ribs=spacing>.015?n:n*2,courses=Math.ceil(H/spacing)
  const p=(i,t,d=0)=>{
    const a=TAU*i/ribs
    const k=base*(1-t)+R*t+.006*sin(t*3.14)+d
    return [k*cos(a),H*t+.0031*sin(3*a+seed)*t,k*sin(a)]
  }
  turned(f,0,0,0,[[0,base,.56],[H*.5,(R+base)*.5+.005,.77],[H,R,1],[H+.007,R-.003,1.12],
    [H+.007,R-.014,.9],[H-.007,R-.019,.77],[.01,base-.011,.43]],straw,M.wood,n)
  cylinder(f,0,.003,0,base-.004,.011,tint(straw,.66),M.wood,n)
  for(const y of [.114,.864]){
    const k=base*(1-y)+R*y+.009
    cylinder(f,0,y*H,0,k,.011,tint(straw,.71),M.wood,n,k+.003,false)
  }
  f.w.detail(2,()=>{
    for(let i=0;i<ribs;i++){
      const cane=tint(straw,r(.761,1.224))
      for(let j=0;j<courses;j++){
        const over=(i+j)%2===0
        const a=j/courses,b=(j+.926)/courses
        const k=over?.001:.004,l=over?.004:.001
        f.face(p(i,a,k),p(i+1,a,l),p(i+1,b,l),p(i,b,k),M.wood,tint(straw,r(.81,1.13)),
          over?[.61,.875,1.03,.881]:[.904,.713,.817,.975])
        if(over)f.face(p(i+.41,a,.005),p(i+.72,a,.005),p(i+.72,b,.005),p(i+.41,b,.005),
          M.wood,cane,[.74,.94,1.05,.83])
      }
      if(i%3===0){
        f.bar(p(i,.94,.006),p(i+.29,1.04,.006),.0029,M.wood,0x86603a,3)
        f.bar(p(i+.29,1.04,.006),p(i+.518,1.04,-.018),.0031,M.wood,0xc69254,3)
      }
    }
  })
}
