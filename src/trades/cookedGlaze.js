import { TAU, rng, sin } from '../math.js'

// Three small vector swatches in the existing ink atlas. They carry no text
// and do not introduce separate texture fetches or draw passes per serving.
export const lacquer=0x0b4827

function patch(c,x,y,w,h,angle,color){
  c.fillStyle=color
  c.beginPath()
  c.ellipse(x,y,w,h,angle,0,TAU)
  c.fill()
}

function blanch(c,r,W,H,light,dark){
  for(let i=0;i<384;i++){
    const x=r(0,W),y=r(0,H),s=r(1.25,37)
    const wash=c.createRadialGradient(x,y,0,x,y,s)
    const tone=r()<.47?light:dark
    wash.addColorStop(0,tone+'43')
    wash.addColorStop(.43,tone+'20')
    wash.addColorStop(1,tone+'00')
    c.fillStyle=wash
    c.fillRect(x-s,y-s,2*s,2*s)
  }
}

// Red-braised (红卤) goose skin: soy and rock-sugar colour, mahogany in the
// folds and a lighter amber where the breast skin is stretched thin.
function skin(c,W,H) {
  const r=rng(271953)
  const wash=c.createLinearGradient(0,0,0,H)
  for(const [at,col] of [[0,'#4c1f0c'],[.22,'#733615'],[.59,'#7f3d17'],[.8,'#703313'],[1,'#3d1608']]){
    wash.addColorStop(at,col)
  }
  c.fillStyle=wash
  c.fillRect(0,0,W,H)
  blanch(c,r,W,H,'#c7843f','#2e1104')
  // Follicles follow rows under the skin, flowing around the breast. A fine
  // raised highlight sits on the lip of the darker recess, not at its centre.
  for(let j=-3;j<70;j++)for(let i=-2;i<85;i++){
    const x=i*6.37+j%2*3.18+4.41*sin(j*.137)+r(-1.54,1.54)
    const y=j*5.52+8.6*sin(x*.023+j*.069)+r(-1.17,1.14)
    if(r()<.174)continue
    const a=r(.69,1.51),b=r(.61,1.19),rot=r(-.64,.25)+.31*sin(x*.042)
    patch(c,x+.35,y-.91,a,b,rot,'#e3aa6458')
    patch(c,x,y,a,b,rot,r()<.15?'#3a110470':'#4f1a0950')
    patch(c,x+.16,y+.36,a*.45,b*.45,rot,'#3a1a0a55')
  }
  c.lineCap='round'
  for(let j=0;j<83;j++){
    const x=r(0,W),y=r(0,H),len=r(4,39)
    const h=r(-3.5,7.6)
    for(const d of [0,1.25]){
      c.beginPath()
      c.moveTo(x,y+d)
      c.quadraticCurveTo(x+len*.64,y+h+d,x+len,y+.56*h+d)
      c.lineWidth=r(.41,1.36)
      c.strokeStyle=d?'#e2a8704f':'#3a160777'
      c.stroke()
    }
  }
  for(let i=0;i<817;i++){
    const x=r(0,W),y=r(0,H),s=r(.19,1.43)
    patch(c,x,y,s,r(.17,.84),r(-.66,.66),r()<.64?'#d9a0607a':'#260c03b8')
  }
}

// Braised beef shank. Left half: the outside, near-black brown with the
// silver skin and tendon sheets running lengthwise. Right half: one cross
// section, tan-grey meat in separate bundles, a dark braise rim and the
// translucent amber tendon (筋) that gives 牛腱 its flower pattern.
function shank(c,W,H) {
  const r=rng(529122),half=W/2
  c.save()
  c.beginPath();c.rect(0,0,half,H);c.clip()
  const wash=c.createLinearGradient(0,0,half,0)
  for(const [at,col] of [[0,'#4a2410'],[.27,'#6a3418'],[.52,'#78401f'],[.78,'#633016'],[1,'#4a2410']])wash.addColorStop(at,col)
  c.fillStyle=wash
  c.fillRect(0,0,half,H)
  blanch(c,r,half,H,'#9a5a2c','#1d0a04')
  c.lineCap='round'
  for(let i=0;i<22;i++){
    const x=r(0,half),w=r(1.5,6),len=r(24,H*.6),y=r(-20,H-len*.4),bend=r(-22,22)
    for(const [dx,width,col] of [[.5,1.1,'#1f0c0538'],[0,.7,'#a0806226'],[-.3,.24,'#dcc6a834']]){
      c.beginPath()
      c.moveTo(x+dx*w,y)
      c.quadraticCurveTo(x+bend+dx*w,y+len*.5,x+bend*.4+dx*w,y+len)
      c.lineWidth=w*width
      c.strokeStyle=col
      c.stroke()
    }
  }
  for(let i=0;i<5200;i++){
    patch(c,r(0,half),r(0,H),r(.3,1.7),r(.2,.7),r(1.2,1.9),r()<.6?'#23100566':'#8a52303c')
  }
  c.restore()
  const cx=W*.75,cy=H*.5,R=H*.47
  c.save()
  c.beginPath();c.rect(half,0,half,H);c.clip()
  c.fillStyle='#3c1b0c'
  c.fillRect(half,0,half,H)
  const flesh=c.createRadialGradient(cx,cy,3,cx,cy,R)
  for(const [at,col] of [[0,'#7e5538'],[.5,'#784f34'],[.78,'#6b432c'],[.89,'#52301c'],[.96,'#3b1a0b'],[1,'#36170a']])flesh.addColorStop(at,col)
  c.fillStyle=flesh
  c.beginPath();c.arc(cx,cy,R,0,TAU);c.fill()
  // Each bundle keeps its own fibre direction.
  const bundles=[[cx+r(-8,8),cy+r(-8,8),r(0,TAU)]]
  for(let k=0;k<7;k++){
    const a=k*TAU/7+r(-.3,.3),d=r(.42,.7)*R
    bundles.push([cx+d*Math.cos(a),cy+d*sin(a),r(0,TAU)])
  }
  for(let i=0;i<9000;i++){
    const a=r(0,TAU),d=Math.sqrt(r(0,1))*R*.93,x=cx+d*Math.cos(a),y=cy+d*sin(a)
    let near=bundles[0],best=1e9
    for(const q of bundles){const e=(q[0]-x)**2+(q[1]-y)**2;if(e<best){best=e;near=q}}
    patch(c,x,y,r(.7,2.8),r(.25,.75),near[2]+r(-.2,.2),r()<.5?'#4a2b1a66':'#9b6f4d4a')
  }
  // Tendon: translucent amber ribbons of uneven width, a ring round the
  // core bundle and seams branching to the rim, pooling where they meet.
  const seam=(points,width,closed=false)=>{
    const m=points.length
    const side=points.map(([x,y],i)=>{
      const [px,py]=points[Math.max(0,i-1)],[nx,ny]=points[Math.min(m-1,i+1)]
      const l=Math.hypot(nx-px,ny-py)||1,end=!closed&&(i===0||i===m-1)?.45:1
      const w=width*(.45+.75*Math.abs(sin(i*1.7+width*3.1))+r(-.15,.15))*end*.5
      return [x,y,-(ny-py)/l*w,(nx-px)/l*w]
    })
    for(const [k,col] of [[1.35,'#2b140812'],[1,'#8a603490'],[.62,'#a67c4a78'],[.26,'#d6b98a50']]){
      c.beginPath()
      side.forEach(([x,y,ox,oy],i)=>i?c.lineTo(x+ox*k,y+oy*k):c.moveTo(x+ox*k,y+oy*k))
      for(let i=m-1;i>=0;i--){const [x,y,ox,oy]=side[i];c.lineTo(x-ox*k,y-oy*k)}
      c.closePath()
      c.fillStyle=col
      c.fill()
    }
  }
  const pool=(x,y,q)=>{
    patch(c,x,y,q,q*r(.55,.9),r(0,TAU),'#8e633670')
    patch(c,x+r(-1,1),y+r(-1,1),q*.5,q*.35,r(0,TAU),'#c8a46e50')
  }
  const core=[]
  for(let i=0;i<=40;i++){
    const t=i*TAU/40,q=R*(.3+.05*sin(3*t+1.1)+.03*sin(5*t))
    core.push([cx+q*Math.cos(t),cy+q*sin(t)])
  }
  seam(core,7,true)
  for(let k=0;k<7;k++){
    const t0=k*TAU/7+TAU/14+r(-.35,.35),path=[],reach=r(.7,.95)
    for(let i=0;i<=14;i++){
      const u=i/14,q=R*(.32+(reach-.32)*u),t=t0+.35*sin(u*2.7+k)*u+.22*sin(u*7.3+k*2.1)*u
      path.push([cx+q*Math.cos(t),cy+q*sin(t)])
    }
    seam(path,r(4,8))
    pool(...path[0],r(4,7))
    if(k%2===0){
      const m=path[6+Math.floor(r(0,4))],t=t0+r(.5,.8)*(k%4?1:-1)
      const twig=[0,1,2,3,4].map(i=>[m[0]+R*.055*i*Math.cos(t+.1*sin(i)),m[1]+R*.055*i*sin(t+.1*sin(i))])
      seam(twig,r(2.5,4.5))
      pool(...m,r(2.5,5))
    }
  }
  for(let i=0;i<60;i++){
    const a=r(0,TAU),d=r(.15,.85)*R
    patch(c,cx+d*Math.cos(a),cy+d*sin(a),r(1,3.4),r(.6,1.6),r(0,TAU),'#c9a57655')
  }
  c.restore()
}

function bean(c,W,H){
  const r=rng(74171)
  c.fillStyle='#af6027'
  c.fillRect(0,0,W,H)
  blanch(c,r,W,H,'#faaa44','#54210c')
  for(let i=0;i<2100;i++)patch(c,r(0,W),r(0,H),r(.29,1.47),r(.24,1.11),r(-1,1),r()<.47?'#62240786':'#ffc57285')
  for(let i=0;i<150;i++){
    const x=r(0,W),y=r(0,H),w=r(2,21)
    c.beginPath()
    c.moveTo(x,y)
    c.quadraticCurveTo(x+w*.41,y+r(-3,3),x+w,y+r(-2,2))
    c.lineWidth=r(.4,1.27)
    c.strokeStyle=r()<.59?'#6d2f1162':'#eec07c89'
    c.stroke()
  }
}

// A scoured stainless pan catches amber oil at its lowest points. Pools
// spread from each serving. They dry towards the rolled sides of the tray.
function pan(c,W,H) {
  const r=rng(192817)
  const metal=c.createLinearGradient(0,0,W*.74,H)
  for(const [t,h] of [[0,'#807666'],[.191,'#b8b296'],[.353,'#cecab3'],[.64,'#aaa189'],[1,'#d3c7ac']]){
    metal.addColorStop(t,h)
  }
  c.fillStyle=metal
  c.fillRect(0,0,W,H)
  for(let i=0;i<821;i++){
    const x=r(-70,W),y=r(0,H)
    c.strokeStyle=r()<.51?'#39332627':'#f2efe538'
    c.lineWidth=r(.3,.91)
    c.beginPath()
    c.moveTo(x,y)
    c.lineTo(x+r(14,154),y+r(-2.2,2.2))
    c.stroke()
  }
  for(let j=0;j<2;j++){
    const x=W*(.246+.467*j),y=H*(.451+.091*j)
    const wash=c.createRadialGradient(x,y,0,x,y,H*.579)
    wash.addColorStop(0,'#381907e1')
    wash.addColorStop(.46,'#5e3515d1')
    wash.addColorStop(.77,'#8d4a1b7c')
    wash.addColorStop(1,'#96511100')
    c.fillStyle=wash
    c.fillRect(0,0,W,H)
    for(let i=0;i<24;i++){
      const u=x+r(-.126,.126)*W,v=y+r(-.247,.213)*H
      const a=r(7,42),b=r(4,27)
      c.fillStyle=r()<.533?'#64301363':'#aa561365'
      c.beginPath()
      for(let k=0;k<=43;k++){
        const rad=k*TAU/43,edge=1+.127*sin(rad*3+u)+.104*sin(rad*6+v)+r(-.043,.043)
        const A=u+Math.cos(rad)*a*edge,B=v+sin(rad)*b*edge
        k?c.lineTo(A,B):c.moveTo(A,B)
      }
      c.closePath()
      c.fill()
      c.lineWidth=.67
      c.strokeStyle='#451c0466'
      c.stroke()
    }
  }
  for(let k=0;k<613;k++){
    const x=r(4,W-5),y=r(8,H-7),a=r(.023,1)**3*4.4+.43,b=a*r(.57,1.23),t=r(-1.5,1.45)
    patch(c,x,y,a,b,t,r()<.37?'#8a2f09a8':'#b3551778')
    patch(c,x-.336*a,y-b*.393,a*.379,b*.166,t,'#ffd99bc3')
  }
  for(let i=0;i<4;i++){
    c.strokeStyle=['#847b6e','#e7dcbf','#99886d','#b4aa83'][i]
    c.lineWidth=r(.52,1.64)
    const inset=3+i*2.47
    c.beginPath()
    c.roundRect(inset,inset,W-2*inset,H-2*inset,12-i)
    c.stroke()
  }
}

export function deliSwatches(f) {
  const index=(key,paint,widthPx,heightPx,bg)=>f.w.labels.push({
    key:'cooked/serving/'+key,label:key,kind:'vector',w:1,h:1,paint,widthPx,heightPx,bg,fg:bg
  })-1
  return {
    goose:index('卤皮',skin,512,352,0x7e3c17),
    beef:index('牛腱',shank,512,256,0x6a3f26),
    bean:index('豆干',bean,224,218,0xa94f23),
    pan:index('钢盘',pan,352,248,0xb4a78c)
  }
}
