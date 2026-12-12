// Routes worn through varnish need to follow the board, including the
// rounded seat backs. Both ends of each scuff feather into the intact finish.
import { M, cos, sin, TAU, rng } from '../math.js'

export function rubbed(f,point,length,width,seed,colour,m=M.wood){
  const n=6,r=rng(seed)
  let prev
  for(let j=0;j<=n;j++){
    const t=j/n
    const radius=width*(.024+sin(Math.PI*t)*r(.41,.96))
    const offset=width*(r(-.21,.19)+.17*sin(t*7+seed))
    const rim=[point(length*(t-.5),offset-radius),point(length*(t-.5),offset+radius)]
    if(prev)f.face(prev[0],rim[0],rim[1],prev[1],m,colour,[.79,.85,r(.95,1.14),1])
    prev=rim
  }
}

// A felt or rubber shoe burnishes a narrow crescent on rough concrete.
// Do not put a generic dark plate under the whole table.
export function contact(f,x,z,r,seed){
  const n=10,a=rng(seed)(0,TAU)
  const point=(i,t)=>{
    const u=i*TAU/n,d=r*(t+.086*sin(2*u+a))
    return [x+d*cos(u),.00929,z+d*sin(u)]
  }
  for(let i=0;i<n;i++)
    f.face(point(i,.84),point(i,1.56),point(i+1,1.56),point(i+1,.84),M.concrete,0x918778,[.43,.81,.81,.43])
}

// A dried drop and the interrupted rim of a former glass on the baize.
export function glassMark(f,x,z,radius,col,seed){
  const r=rng(seed)
  const v=(i,scale)=>[x+scale*radius*cos(i),.00027,z+scale*radius*sin(i)]
  const n=24,phase=r(0,TAU)
  for(let i=0;i<n;i++){
    if(i%7===2||i>=14&&i<17||r()<.13)continue
    const a=phase+i*TAU/n,b=a+TAU/n,k=r(.73,.91)
    f.face(v(a,.954),v(a,1.056),v(b,1.041),v(b,.949),M.cloth,col,[.95,k,k,.97])
  }
}
