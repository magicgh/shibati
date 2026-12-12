import { M, TAU, PI, cos, sin, rng, tint } from '../math.js'

// A palm-leaf fan is put on the summer sleeping mat or hung beside the
// pillows by its string. The peg itself stays in place all year.
export function fanPeg(f,a,d){
  const q=f.child(-a+1.096,1.782,d)
  q.bar([0,0,.003],[0,.004,-.032],.0035,M.metal,0x795538,6,.0034)
  q.bar([0,.004,-.031],[0,.004,-.035],.007,M.metal,0x987354,7,.007,true)
}

export function restFan(f,a,d,c){
  // The short daytime cotton sheet in homeLinens exposes this part of
  // the mat only between June and August. The mat top is 569.5 mm.
  const flat=c.month>=5&&c.month<=7&&c.hour>=7&&c.hour<21&&c.temp>=24
  const q=flat?f.child(-a+1.308,.5695,d-1.311,-1.385+.075*sin(c.index??0)):
    f.child(-a+1.096,1.786,d-.024)
  const at=(u,v,t=0)=>flat?[u,t,v]:[u+.052*v,-v,-t+.012*v]
  const bar=(a,b,r,k,n=4,w=r)=>q.bar(at(...a),at(...b),r,M.plain,k,n,w)
  const grip=0x865633,cane=0xaf7845,binding=0x9c493d
  const random=rng(7327)
  // Twisted hanging cord loop and the plugged end of the split stem.
  const cord=flat?[[0,.049,.009],[-.012,.028,.003],[-.011,.013,.0016],[.004,.004,.0016],[.012,.019,.002],[0,.049,.009]]:
    [[0,.049,.009],[-.006,.018,.004],[-.004,-.002,.001],[.002,-.005,.001],[.006,.01,.005],[0,.049,.009]]
  for(let i=1;i<cord.length;i++)bar(cord[i-1],cord[i],.0018,0x734529)
  bar([0,.043,.01],[0,.152,.01],.01,cane,8,.0096)
  bar([0,.042,.01],[0,.05,.01],.0103,grip,7)
  for(let k=0;k<5;k++)bar([0,.125+k*.0036,.01],[0,.128+k*.0036,.01],.0103,
    k===1||k===3?binding:0xc39d58,6)
  const n=48
  const border=Array.from({length:n},(_,i)=>{
    const a=TAU*(i+.5)/n,s=sin(a),t=cos(a)
    const k=random(.977,1.012)-(i===28?.06:0)
    const x=k*(.147+.014*t)*s
    const y=.14+.136*k*(1-t)
    const z=.0088+.0028*sin(a*3+.34)+.0022*cos(a*5)+.0019*cos(i*PI)
    return {x,y,z,hue:random(.92,1.046)}
  })
  const p=(b,t,r=0)=>at(b.x*t,.14+(b.y-.14)*t,.011+(b.z-.011)*t+r)
  for(let i=0;i<n;i++){
    const a=border[i],b=border[(i+1)%n]
    const col=tint(i%2?0xc8a25f:0xcfa969,a.hue)
    const shade=i%2?[.61,.72,.85,1.09]:[.71,.6,1,.83]
    q.face(p(a,0),p(b,.979),p(a,.979),p(a,.979),M.cloth,col,shade)
    q.face(p(a,.979),p(b,.979),p(b,1),p(a,1),M.cloth,i>=26&&i<30?0x7c6a42:binding)
    if(i%2===1){
      // A narrow raised vein converges towards the petiole.
      const rib=(t,u)=>p({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,z:a.z+(b.z-a.z)*u},t,.00064)
      q.face(rib(.044,.90),rib(.044,1),rib(.969,1),rib(.969,.90),M.plain,0xa17641,.96)
    }
    if(i%3===1){
      const x=p(a,.972,.00071),y=p(a,.997,.00072)
      q.face(x,y,p({...a,x:a.x+.0013,y:a.y+.0011},.995,.00076),p({...a,x:a.x+.0013,y:a.y+.0011},.974,.00076),M.plain,0xebc58b)
    }
    // The binding touches the woven rush mat along the outer hem.
    if(flat)q.face(p(a,1),p(b,1),[b.x,0,b.y],[a.x,0,a.y],M.cloth,0x73483a,.78)
  }
  bar([0,.128,.012],[.003,.279,.0113],.0041,0xe1bf80,5,.0019)
}
