// 豆香太阳锅巴 · 孜然味。印刷构图参考西安老厂报道的袋装实物。
// The four cut-paper glyphs are drawn on a 171 × 45 grid; counters wind backwards.
const title = [
  'M0 10H15L14 1H26L25 10H40V18H25L41 43H30L20 27L11 44H0L13 18H0ZM18 33L24 43H13Z',
  'M44 1H61V7L58 17Q63 25 60 35Q58 38 53 37V30Q56 30 52 20L54 8H51V44H44ZM63 1H83V44H63ZM69 8V18H77V8ZM69 25V36H77V25Z',
  'M90 0H97L96 4H101V10H93L92 14H101V20H96V23H101V29H96V35L101 33V40L90 45V29H85V23H90V20H86V14H84ZM103 1H126V17H103ZM109 6V12H120V6ZM103 20H111V17H118V20H127V43H120V40L115 34L110 40V44H103ZM109 26V34L113 26ZM117 26L121 34V26Z',
  'M129 1H169V26H138V33Q138 36 141 36H170L168 44H136Q129 44 129 37ZM138 9V19H145V9ZM153 9V19H160V9Z'
].join(' ')

export default function paint(c,W=196,H=224){
  c.save()
  c.scale(W/196,H/224)
  c.beginPath();c.rect(0,0,196,224);c.clip()
  let state=263
  const r=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  const fill=(p,col)=>{ c.fillStyle=col;c.fill(typeof p==='string'?new Path2D(p):p) }
  const line=(p,col,w)=>{ c.lineWidth=w;c.strokeStyle=col;c.stroke(typeof p==='string'?new Path2D(p):p) }
  const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  const dot=(x,y,a,b,col,t=0)=>{const p=new Path2D();p.ellipse(x,y,a,b,t,0,6.284);fill(p,col)}
  const grad=(x,y,u,v,...stops)=>{
    const g=c.createLinearGradient(x,y,u,v)
    stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s))
    return g
  }
  const type=(s,x,y,w,h,col,stroke=null)=>{
    c.font='900 '+h+'px "Noto Sans CJK SC",sans-serif'
    if(stroke){c.lineWidth=h*.2;c.strokeStyle=stroke;c.strokeText(s,x,y,w)}
    c.fillStyle=col;c.fillText(s,x,y,w)
  }
  c.lineJoin='round';c.textAlign='center';c.textBaseline='middle'
  box(0,0,196,224,grad(0,49,0,217,'#e96c24','#f0a042','#ffe6a2','#ffeabe','#e4771b'))
  box(0,0,196,224,grad(0,0,196,0,'#bd210bc9','#bd210b00','#ffffff12','#bd210b00','#bd210b88'))
  // Interleaved red and straw-yellow inks on the radiating header.
  const sky='M0 0H196V45L126 61Q98 72 70 61L0 45Z'
  fill(sky,grad(0,0,0,65,'#9e0907','#d01911','#b11207'))
  c.save();c.clip(new Path2D(sky));c.translate(98,68)
  for(let i=-6;i<=6;i++){
    c.save();c.rotate(i*.234)
    fill('M-2 -27L-9 -115H9L2 -27Z','#ffdb62')
    c.restore()
  }
  c.restore()
  line(sky,'#ffe394',2)
  const crest='M68 61C74 19 122 19 128 61Q98 73 68 61Z'
  fill(crest,'#b01408');line(crest,'#ffe283',2.7)
  dot(98,50,18,14,'#f6bd40')
  c.save();c.translate(98,51);c.scale(1,.8)
  for(let i=-5;i<=5;i++){
    c.save();c.rotate(i*.29);fill('M-.55 -6L-1.6 -16H1.6L.55 -6Z','#ad130e');c.restore()
  }
  fill('M-6 0A6 6 0 0 1 6 0Z','#bd130a')
  c.restore()
  type('太阳牌',98,56,25,7.6,'#a41409')
  type('®',118,44,6,6,'#fff0a8')
  // Layered fried lattice crackers. Each toasted ridge and anise fleck is ink.
  function chip(x,y,a,k){
    c.save();c.translate(x,y);c.rotate(a);c.scale(k,k*.77)
    const edge=new Path2D('M-25 -25Q-20 -27 -11 -25L-2 -26L11 -24L25 -25L26 -10L24 5L25 21L21 24L8 23L-3 26L-24 24L-26 9L-25 -9Z')
    c.save();c.translate(1,5);line(edge,'#7b2f0b88',4);fill(edge,'#aa4b0c');c.restore()
    line(edge,'#ffe8a6',2.3);fill(edge,grad(-15,-24,19,24,'#f5b64b','#ffd677','#d8721a'))
    c.clip(edge)
    for(let j=-5;j<6;j++)for(let i=-5;i<6;i++){
      const u=5*i+r()*1.2,v=5*j+r()
      dot(u,v,1.97,2.2,'#ffe398')
      dot(u,v-.64,1.55,1.6,r()>.45?'#bf5a10':'#d58828')
      dot(u,v-1,1,.7,'#8c380699')
      if(r()<.55)dot(u+2,v-2,.77,.49,'#fff4bc')
      if(r()<.26)dot(u-1,v+2,.7,.49,'#80280ba8',r()*3)
    }
    c.restore()
  }
  dot(117,166,66,32,'#7d23078c',-.26)
  for(const p of [[136,153,-.6,.96],[84,177,.3,1.12],[151,130,-.78,1.12],[117,164,-.4,.88],[83,141,-.2,1.02],[130,129,.34,1.14],[108,149,.31,.94]])chip(...p)
  // Beans and green leaves in the lower right corner.
  dot(153,202,37,7,'#a82c0860')
  dot(148,196,34,9,'#ffeab5')
  for(const [x,y,a] of [[167,180,-.78],[141,181,.2],[154,191,-.6],[175,192,.74]]){
    c.save();c.translate(x,y);c.rotate(a)
    dot(0,0,11,9,grad(-5,-8,5,7,'#fff0a5','#da7e19','#8e3509'))
    dot(-2,-4,4,1.3,'#ffeda1aa')
    dot(4,2,.75,3,'#8f4618',.4)
    c.restore()
  }
  for(const a of [-1.95,-.64,.25]){
    c.save();c.translate(152,183);c.rotate(a)
    fill('M0 0Q3 -18 21 -14Q19 1 0 0Z',grad(8,-15,14,0,'#b7cc42','#1b8326','#2a4b0e'))
    line('M0 0L16 -12','#d4da6c9c',.68);c.restore()
  }
  c.save();c.translate(13,103);c.rotate(-.295);c.transform(1,0,-.1,1,0,0)
  type('豆香',26,-24,30,13,'#371d17','#fff0bd')
  type('米制膨化食品',40,-10,69,10,'#ffe58c','#c36325')
  const t=new Path2D(title)
  c.save();c.translate(1.2,2);line(t,'#94411d',5.3);c.restore()
  box(67,5,11,34,'#fffcdf');box(106,5,16,9,'#fffcdf');box(135,6,28,15,'#fffcdf')
  line(t,'#fffcdf',5.7);line(t,'#0e164b',.42)
  fill(t,grad(0,0,0,44,'#081757','#172e8e','#07134c'))
  c.restore()
  dot(52,179,31,29,'#fff3c2')
  dot(52,179,29,27,grad(28,155,71,202,'#473311','#e8c761','#9c6015'))
  dot(52,179,19,17,'#fff6c6')
  c.save();c.translate(52,179)
  for(const [i,ch] of [...'浓郁孜然风味'].entries()){
    c.save();c.rotate((i-2.5)*.34);type(ch,0,-21.6,7,6.3,'#fff0b2');c.restore()
  }
  c.rotate(-.26);box(-26,-10,52,20,'#151340')
  type('孜然味',0,-.7,48,16,'#fffde9');c.restore()
  // Slight print grain across the plate, before the film highlights.
  for(let i=0;i<2000;i++){
    box(r()*196,r()*224,.45+r(),.3+r()*.7,i&1?'#ffedb724':'#65140014')
  }
  fill('M171 5L150 49L135 61L144 55L122 136L141 80L145 58L165 31Z','#fffad72c')
  fill('M180 211L155 192L120 133L147 186Z','#fffbe118')
  // Translucent heat seals and pinstripes follow the bag's physical crimp.
  for(const y of [0,215]){
    box(0,y,196,9,grad(0,y,0,y+9,'#910d0a','#d72513','#b91711'))
    for(let i=0;i<196;i+=2)box(i,y,.55,9,'#ffbd7945')
  }
  for(const x of [0,196]){
    c.save();c.translate(x,0);if(x)c.scale(-1,1)
    fill('M0 0L10 33L4 91L8 154L0 224Z','#731f113d')
    fill('M0 224L16 175L6 193L13 121L1 181Z','#fff3d12b')
    c.restore()
  }
  c.restore()
}
