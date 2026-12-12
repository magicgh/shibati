import { M, PI, TAU, cos, sin, max, min, mix, tint, unit, sub, cross } from '../../math.js'

// The line bows between brackets on the outermost posts. The cloths use
// v=1 at their pins. The short, partly sheltered pieces in this gallery
// have less travel than a sheet out on the street.
const travel=.31
function fabric(g,n,rows,shape,tone) {
  const grid=rows.map(t=>Array.from({length:n+1},(_,i)=>g.at(...shape(i/n,t))))
  const normals=grid.map((row,j)=>row.map((_,i)=>{
    const vertical=sub(grid[max(j-1,0)][i],grid[min(j+1,grid.length-1)][i])
    const horizontal=sub(row[min(n,i+1)],row[max(0,i-1)])
    return unit(cross(vertical,horizontal))
  }))
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++) {
    const a=grid[j],b=grid[j-1],p=normals[j],q=normals[j-1]
    const v=rows[j],u=rows[j-1],color=typeof tone==='number'?tone:tone(j,i)
    g.w.emit(a[i],a[i+1],b[i+1],b[i],M.laundry,color,[.93,.97,.98,.94],[i/n,1-v*travel,1/n,(v-u)*travel],
      [p[i],p[i+1],q[i+1],q[i]])
  }
}
function peg(g,x,h,c) {
  const q=g.child(x,h,.001,x*.109)
  g.w.detail(2,()=>{
    for(const s of [-1,1])q.box(0,.003,s*.012,.014,.069,.012,M.wood,c)
    q.box(0,.015,-.001,.019,.011,.029,M.metal,0x675b41)
  })
}
function trousers(g,h,x){
  const denim=0x37434c
  fabric(g,8,[0,.034,.068,.219,.268],(u,t)=>{
    const a=(u-.5)*(.451-.024*t),crease=.014*sin(9.7*u+.27)
    return [x+a,h(x+a)-.933*t,crease*sin(PI*t)]
  },j=>j===1?0x5f6874:j===2?0x293038:denim)
  for(const s of [-1,1]){
    fabric(g,6,[.247,.381,.637,.794,.954,.99,1],(u,t)=>{
      const d=(t-.247)/.753,m=(1-d)*.224+d*.177
      const a=.11*s+(u-.5)*m+d*.047*s+.012*sin(5*d)*s
      const b=.017*sin(u*9.4+s*1.7+t)+.038*sin(4*d)*d
      return [x+a,h(x+a)-.933*t+s*.019*d,b]
    },j=>j===5?0x324054:j===6?0x485362:denim)
    peg(g,x+s*.177,h(x+s*.177),s<0?0x935d39:0xa68054)
  }
}
function towel(g,h,x,w,len,color,phase) {
  const rows=[0,.039,.162,.462,.747,.784,.846,.881,.96,1]
  const fabricPoint=(u,t,s)=>{
    const d=(u-.5)*w*(1-t*.033),a=TAU*u*1.63+phase
    const fold=.029*(sin(a-t*2.43)+.394*cos(2*a+t*3.751))*min(1,4*t)
    return [x+d+.013*t*sin(a+.3),h(x+d)+.008-.011*min(t/.039,1)-t*len+t*.018*sin(a+.462),
      fold+s*.019*min(1,t/.039)+.023*t*cos(phase+2*t)]
  }
  fabric(g,10,rows,(u,t)=>fabricPoint(u,t,-1),j=>j===5||j===7?0xcfbea2:j===9?tint(color,.77):color)
  fabric(g,10,[0,.039,.162,.462,.64],(u,t)=>fabricPoint(u,t,1),tint(color,.84))
  for(const s of [-1,1])peg(g,x+s*w*.41,h(x+s*w*.41),0x915e39)
}
function shirt(g,h,x) {
  const q=g.child(x,h(x),0),cream=0xcac9b6,ink=0x44606e
  const a=[0,-.119,0],tip=t=>[0,.023*sin(t)-.015,.021*cos(t)]
  let p=a
  for(let i=0;i<=6;i++){
    const k=tip(-.49+i*.681)
    q.bar(p,k,.0037,M.metal,0x755b46,4)
    p=k
  }
  for(const s of [-1,1]) {
    const b=[s*.201,-.189,0]
    q.bar(a,b,.004,M.metal,0x6a5a4c,4)
    q.bar([-s*.002,-.185,0],b,.0038,M.metal,0x5d5543,4)
  }
  const phase=(u,t)=>17.7*u+6.23*t
  const body=(u,t)=>{
    const s=2*u-1,y=1-min(1,Math.abs(s)*2.52),drop=.069*y*y+.063*s*s
    const x=s*(.231-.034*s*s*(1-min(1,t/.24)))+.009*t*sin(phase(u,t))
    return [x,-.134-mix(drop,.664+.013*sin(13*u+.62),t),-.008+.014*(sin(11*u+t*3.88)+.82*cos(19*u-.761*t))-.039*sin(PI*t)]
  }
  fabric(q,13,[0,.031,.12,.236,.277,.326,.368,.409,.621,.809,.971,1],body,
    j=>j===1||j===5||j===7||j===11?ink:cream)
  for(const s of [-1,1]) {
    fabric(q,5,[.12,.181,.296,.344,.395],(u,t)=>{
      const a=(t-.12)/.275
      return [mix(.141+.045*u,.349-.064*u,a)*s,-.17-.121*a-.128*u-.014*sin(PI*a),
        -.014-.033*sin(PI*u)*a+.016*cos(5.17*u)]
    },j=>j===4?ink:cream)
  }
}
export function drying(g,r,w) {
  const b=w/2-.074, z=-.356
  const a=g.child(0,1.854,z)
  const h=x=>-.157*(1-(x/b)**2)+.018*x
  for(const s of [-1,1]){
    const x=s*b
    g.bar([x,1.852+h(x),.019],[x,1.852+h(x),z-.045],.015,M.metal,0x624b3c,6,.014,1)
    g.w.detail(1,()=>{
      g.bar([x,1.496,.015],[x,1.854+h(x),z+.038],.013,M.metal,0x5f4936,4)
      g.bar([x,1.85+h(x),z-.024],[x,1.85+h(x),z+.03],.021,M.cloth,0x8e7751,5)
    })
  }
  g.w.detail(1,()=>{
    a.wire([-b,h(-b),0],[b,h(b),0],.157,.006,0x5b4932,19)
    trousers(a,h,-1.052)
    shirt(a,h,-.307)
    towel(a,h,.542,.641,.69,0x9d5149,r(.03,1.66))
    towel(a,h,1.104,.328,.552,0x74888b,r(.2,1.78))
  })
}
