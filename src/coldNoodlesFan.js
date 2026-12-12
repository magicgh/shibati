import { M, PI, TAU, cos, sin, max, tint } from './math.js'
import { cylinder, pipe, turned } from './interiorProps.js'

export const counterY=.824
const mint=0x477771,cream=0xcac1a4,dark=0x31443f,motor=0x365956,iron=0x635d50
const slope=.224,cs=cos(slope),sn=sin(slope)
const motorFrame=f=>f.child(-.563,counterY+.342,.195,-.91)
const tilt=(x,y,z)=>[x,cs*y+sn*z,cs*z-sn*y]
const polar=(a,r,z)=>tilt(r*cos(a),r*sin(a),z)
const turn=(f,from,to,r,col,end=r,n=16)=>f.bar(tilt(0,0,from),tilt(0,0,to),r,M.plain,col,n,end,1)

function grille(f){
  // Rolled perimeter, retaining clips and a shallow domed guard. The rear
  // grille is shaped around the motor collar, leaving an air gap at the tip.
  for(const [r,z,d,c] of [[.168,-.021,.0039,dark],[.169,.021,.0025,mint],
      [.126,-.044,.00147,iron],[.088,-.056,.0014,iron],[.039,-.063,.0023,dark],
      [.121,.037,.0016,iron]]){
    const n=r<.09?20:32
    for(let i=0;i<n;i++){
      const a=TAU*i/n
      f.bar(polar(a,r,z),polar(a+TAU/n,r,z),d,M.metal,c,3)
    }
  }
  for(let j=0;j<36;j++){
    const a=j*TAU/36,shade=j%5?0x918a78:0x72644e
    const p=(r,d)=>polar(a+.13*(1-r/.17),r,d)
    pipe(f,[p(.037,-.063),p(.088,-.056),p(.126,-.044),p(.168,-.021)],
      .00124,shade,M.metal,3)
    if(j%2===0)pipe(f,[p(.057,.042),p(.121,.037),p(.169,.021)],.00145,iron,M.metal,3)
    if(j%9===0){
      const q=(b,z)=>polar(a+b,.171,z)
      f.face(q(-.041,-.021),q(.041,-.021),q(.041,.022),q(-.041,.022),M.metal,0xb5a684)
      f.bar(p(.168,-.022),p(.168,.022),.0037,M.metal,dark,5)
    }else if(j%3===0)f.bar(p(.168,-.02),p(.168,.02),.0014,M.metal,mint,3)
  }
  turn(f,-.061,-.067,.04,cream,.039,20)
  turn(f,-.067,-.068,.034,motor,.034,20)
  // Enamel badge, originally gold on green, touched up around the rim.
  const bird=[[-.025,.012],[-.012,.011],[0,.005],[.017,.016],[.026,.017],[.019,.008],
    [.008,.001],[.014,-.009],[.006,-.005],[-.001,-.013],[-.006,-.006],[-.014,-.008],[-.008,.001]]
  for(let j=0;j<bird.length;j++){
    const a=tilt(...bird[j],-.069),b=tilt(...bird[(j+1)%bird.length],-.069)
    f.face(a,b,tilt(0,0,-.069),tilt(0,0,-.069),M.plain,0xdaba73)
  }
}

export function fanStand(f){
  const base=f.child(-.567,counterY,.197,-.534)
  for(const s of [-1,1])for(const t of [-1,1]){
    cylinder(base,s*.079,0,t*.075,.014,.009,0x302e27,M.plain,7)
  }
  turned(base,0,0,0,[[.008,.116,.59],[.013,.119,.78],[.032,.116],[.041,.109],
    [.048,.083],[.049,.001]],mint,M.plain,22)
  cylinder(base,0,.016,0,.119,.004,dark,M.plain,22,.119,false)
  base.box(.002,.048,-.068,.126,.008,.045,M.plain,0x303c39)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.028
    base.box(x,.055,-.069,.024,.013,.031,M.plain,i?cream:0x872f22)
    base.box(x,.062,-.071,.021,.002,.021,M.plain,i?0xe4d8ad:0xb34325)
    for(let k=0;k<i;k++)base.panel(x+(k-.5*i+.5)*.004,.057,-.0849,.0015,.005,M.plain,dark)
  }
  const holder=f.child(-.563,counterY,.195,-.91)
  turned(holder,0,0,.05,[[.044,.054],[.063,.055],[.084,.037],[.184,.026],[.226,.023]],motor,M.plain,14)
  cylinder(holder,0,.185,.05,.027,.016,cream,M.plain,14)
  cylinder(holder,0,.207,.05,.017,.107,0x949789,M.metal,11)
  holder.bar([-.04,.274,.053],[.04,.274,.053],.021,M.plain,mint,10,.021,true)
  holder.bar([.04,.274,.053],[.05,.274,.053],.012,M.metal,iron,6,.009,1)
  holder.bar([0,.274,.053],[0,.316,.075],.026,M.plain,motor,11,.024)
  const g=motorFrame(f)
  turn(g,.026,.048,.049,dark,.068)
  turn(g,.048,.129,.068,mint,.066)
  turn(g,.129,.161,.066,motor,.045)
  turn(g,.161,.17,.045,mint,.023)
  turn(g,-.012,.027,.011,iron,.011,10)
  const pin=tilt(0,.061,.105)
  g.bar(pin,[0,pin[1]+.022,pin[2]],.008,M.plain,dark,7,.009,1)
  g.bar([0,pin[1]+.022,pin[2]],[0,pin[1]+.028,pin[2]],.014,M.plain,cream,9,.014,1)
  f.w.detail(2,()=>{
    for(let i=0;i<24;i++){
      const a=i*TAU/24
      g.bar(polar(a,.068,.068),polar(a,.066,.118),.0021,M.plain,0x25322e,3)
    }
    grille(g)
  })
  // Cloth-covered flex clipped to the worktop, then down to the rear box.
  const lead=f.child(0,counterY,0)
  pipe(lead,[[-.64,.022,.275],[-.661,.008,.289],[-.67,.005,.329],
    [-.665,.004,.383],[-.624,.004,.423],[-.606,-.008,.447],[-.581,-.081,.453],
    [-.61,-.217,.439],[-.601,-.272,.411],[-.572,-.29,.38]],.0043,0x302c23,M.plain,5)
  lead.box(-.585,-.269,.395,.079,.079,.045,M.plain,0x84705a)
  lead.box(-.592,-.271,.42,.034,.036,.011,M.plain,cream)
  lead.box(-.591,-.271,.434,.026,.022,.019,M.plain,0x2b251e)
  lead.box(-.675,.006,.341,.032,.006,.009,M.metal,iron)
}

// Only the stamped blades move. Radius and depth stay inside both grilles.
export function coldNoodleFan(f,t){
  const g=motorFrame(f)
  const phase=t*22.4+.17*sin(t*2.1)
  for(let j=0;j<3;j++){
    const a=phase+j*TAU/3
    function blade(u,v){
      const width=.053+.56*max(0,sin(PI*v))**.45
      const sweep=.447*v
      const d=(2*u-1)*width
      const radius=.017+v*.136+.006*sin(v*PI)*cos(d)
      return polar(a+sweep+d,radius,.003+.017*(u-.5)*sin(.42+v*1.8))
    }
    let row=[0,.47,1].map(u=>blade(u,0))
    for(let k=1;k<=11;k++){
      const next=[0,.47,1].map(u=>blade(u,k/11))
      for(let i=0;i<2;i++)g.face(row[i],next[i],next[i+1],row[i+1],
        M.plain,tint(0x6b9a93,i?1.07:.9),[.71,1,1.08,.89])
      row=next
    }
  }
  turn(g,.018,-.026,.034,cream,.028,12)
  turn(g,-.026,-.033,.024,dark,.017,9)
}
