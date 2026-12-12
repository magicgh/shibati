// Qishuang's red, individually wrapped spicy tofu. The thin film and
// spice-flecked slices below the printed border share one small sheet.
export default function paint(ctx,W,H){
  ctx.save()
  ctx.scale(W/196,H/224)
  ctx.lineJoin='round'
  ctx.lineCap='round'
  let seed=191074
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function gradient(x,y,X,Y,...colors){
    const g=ctx.createLinearGradient(x,y,X,Y)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  function shape(d,c,w=0){
    const p=new Path2D(d)
    if(w){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke(p)}
    else {ctx.fillStyle=c;ctx.fill(p)}
  }
  function spot(x,y,a,b,c,r=0){
    ctx.beginPath()
    ctx.ellipse(x,y,a,b,r,0,Math.PI*2)
    ctx.fillStyle=c
    ctx.fill()
  }
  function local(x,y,sx,sy,r,draw){
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(r)
    ctx.scale(sx,sy)
    draw()
    ctx.restore()
  }
  function type(t,x,y,s,bg,fg){
    ctx.font='900 '+s+'px "Noto Serif CJK SC","SimSun",serif'
    ctx.textBaseline='middle'
    ctx.textAlign='center'
    ctx.strokeStyle=bg
    ctx.lineWidth=s*.175
    ctx.strokeText(t,x,y)
    ctx.fillStyle=fg
    ctx.fillText(t,x,y)
  }
  function trademark(){
    const tile='M4 0H67Q72 0 72 5V31Q72 35 67 34C52 30 51 41 31 37C13 33 12 35 5 36Q0 36 0 32V5Q0 0 4 0Z'
    shape(tile,'#fff1d7',2.1)
    shape(tile,gradient(4,0,4,38,'#113d78','#08133d','#142e61','#0867ae'))
    // The older seal includes the paired open loops of 爽 and the wave of 奇.
    shape('M5 6H16V4H21V6H31V9H22Q25 11 31 11V14Q23 14 18 11Q14 14 5 14V11Q11 11 14 9H5Z M5 15H27Q31 15 31 19V24Q31 29 43 23L47 25Q25 34 26 25V18H5Z','#fff4e7')
    shape('M6 19H24V26Q15 24 6 26Z','#fff3e3')
    shape('M11 21.5H20V23.5H11Z','#102452')
    shape('M33 6H44V4H49V6H60V9H49V20C55 21 61 27 62 29Q58 30 46 23L42 24L44 20V9H33Z','#fff6e8')
    for(const x of [38,55])for(const y of [12.4,18.1]){
      spot(x,y,5,4.3,'#fff5ea')
      spot(x,y,1.47,1.07,'#102456')
    }
    shape('M3 31Q10 24 24 28Q37 31 45 26C33 42 16 24 3 31Z','#fff7e9')
  }
  // Fused margins left unprinted. Double gold rule with fret corners.
  ctx.fillStyle=gradient(0,0,196,8,'#e5ded3','#fdfaf0','#f6f0e3','#efe7d8','#fffdf3','#ded6cb')
  ctx.fillRect(0,0,196,224)
  ctx.fillStyle=gradient(6,0,182,180,'#bd190c','#f32618','#c61307','#e8210e','#bc1106')
  ctx.fillRect(10,12,176,199)
  shape('M13 15H183V208H13Z','#f1a341',.77)
  for(const x of [13,183])for(const y of [15,208])local(x,y,x===13?1:-1,y===15?1:-1,0,()=>{
    shape('M0 7H10V0M7 0V10H0M0 4H4V0M5 7V10','#f4b143',.72)
  })
  local(26,23,.96,.94,0,trademark)
  spot(98,22,3,3,'#f4d3a8')
  spot(98,22,2.4,2.4,'#b61a10')
  shape('M97 24V20.5Q101 21 97 22L99 23.5','#f3dcbc',.66)
  type('系列食品',134,48,12.8,'#36160f','#ffefca')
  // Different honey-coloured slices tightly pressed against the clear print window.
  const aperture='M26 72Q26 66 33 66H164Q170 66 170 73V187Q170 193 164 193H32Q26 193 26 187Z'
  shape(aperture,'#b91308',3)
  shape(aperture,'#873309')
  ctx.save()
  ctx.clip(new Path2D(aperture))
  function slab(){
    const outline='M4 0L128 1Q134 1 135 5L136 77Q136 83 131 84L7 86Q0 86 0 79L-2 6Q-2 1 4 0Z'
    shape('M0 71L136 60V87Q136 94 131 95L8 98Q3 97 0 91Z',gradient(0,76,2,98,'#a55012','#743003','#e99e43','#994817'))
    shape(outline,gradient(2,8,53,102,'#ffcf72','#ebb354','#d48733','#eda944','#ba6620'))
    ctx.save()
    ctx.clip(new Path2D(outline))
    for(let i=0;i<360;i++){
      const x=rand()*136, y=rand()*87
      if(i<38)spot(x,y,3+rand()*16,rand()*5,i%2?'#ffdb832b':'#a83b0a21',.3)
      else spot(x,y,.17+rand()**3,.12+rand()*.49,i%3?'#99410668':'#ffe3967a',rand())
    }
    for(let i=0;i<26;i++){
      const x=rand()*133, y=rand()*85
      local(x,y,rand()+.31,rand()+.37,rand()*5,()=>{
        spot(-.65,.42,6,4,'#b52d0661')
        shape('M-3 1L-2-2L0-1.7L1-2L2-1L3.1 1.4L1.2 1.5L1.1 2.3L-2 2Z',i%5===1?'#5a210a':i%2?'#912007':'#c73909')
        spot(-1,-1,.87,.38,'#f3ab62cc',.6)
        spot(1.82,3.35,1.45,.64,i%2?'#81360b':'#ffcf72',-.6)
      })
    }
    shape('M0 5L1 1L66 .5L100 3L57 2L6 3L1 57Z','#ffeab680')
    shape('M-1 62L4 82L112 82L134 79L135 84L0 88Z','#84330148')
    ctx.restore()
  }
  local(16,132,1.4,.96,-.17,slab)
  local(17,106,1.25,1.09,-.19,slab)
  local(14,86,1.2,1.02,-.205,slab)
  ctx.fillStyle=gradient(0,60,0,202,'#410500a1','#ea973a11','#96441526','#3c150446')
  ctx.fillRect(22,65,151,131)
  ctx.fillStyle=gradient(22,77,172,77,'#66240874','#f8c64c00','#f8c64c00','#62230f72')
  ctx.fillRect(22,65,151,131)
  shape('M22 64L114 64Q102 65 64 69L40 72L25 88Z','#43130470')
  // Oil gathers along the lip of the first slab, not across the whole window.
  shape('M25 83Q63 75 102 64L92 72L27 86Z','#ffda83a1')
  shape('M30 87L40 82L112 66L98 68L65 80Z','#ffe59d70')
  shape('M30 87Q67 77 115 65Q102 68 73 77L51 83Z','#fff2b6a4')
  for(const [x,y,r] of [[52,102,2.2],[69,94,3.4],[108,124,4.9],[40,110,2.5],[96,89,2.6],[66,141,3.2],[78,115,2.7],[132,152,3.9]]){
    local(x,y,r,r,.8*rand(),()=>{
      spot(.3,-.27,2.3,1.1,'#87230745')
      spot(.3,.4,1.7,.74,'#8c2b0947')
      shape('M-1 0L-.84-.64L-.36-.45L.03-1L.56-.38L1.09-.49L.79.06L1 .45L.65.94L-.7.6Z','#7d2109de')
      spot(-.37,-.39,.39,.13,'#ffc66091')
      spot(.95,-.9,.14,.22,'#40120b8f')
    })
  }
  shape('M24 183L170 182L170 193H25Z','#ead4b6b6')
  type('重庆奇爽实业有限公司',125,187.8,5.1,'#e3b579','#301b12')
  ctx.restore()
  // The flavour cartouche and five hand-inked characters.
  const crest='M136 75Q141 76 143 72H156Q158 76 163 75L164 161Q159 162 157 165H141Q141 162 136 162Z'
  shape(crest,'#c91009',7.4)
  shape(crest,'#ebc267',2.4)
  shape(crest,gradient(141,69,147,167,'#917023','#d9bc62','#cdaa4e','#b99339'))
  const letters=[
    'M10 1L12 3M3 5L19 4M4 5Q5 16 1 19M6 9L12 8M9 6L8 19M9 10L5 16M9 11L11 13M12 8L19 7M15 5L15 19M15 9L11 17M15 10L20 16',
    'M5 1L7 3M2 5L9 4M3 7L4 9M8 6L6 10M1 11L10 10M2 15L9 13M6 10L6 18L4 20M10 5L20 4M15 1L15 19M11 8L19 7L19 11L11 12ZM15 11L9 19M15 11L20 17',
    'M1 6L6 5L6 14L2 15ZM9 6L18 5M8 11L19 9M13 1L13 19M13 11L6 19M13 10Q17 16 20 17',
    'M2 3L18 2M5 7L15 6L15 11L5 12ZM6 14L8 17M15 13L12 17M1 19L19 17',
    'M3 4L17 3M1 11L19 9M10 4L10 19'
  ]
  letters.forEach((d,i)=>local(149.6,88+i*17.6-(i===4?4:0),i>2?.64:.86,i>2?.58:.81,-.06,()=>{
    ctx.translate(-10,-10)
    shape(d,'#ffedbf',3.7)
    shape(d,'#1c0c08',2)
    if(i===0||i===2)shape('M10 2L11 4L10 3Z','#30180d')
  }))
  // Hand lettered slogan at an angle. Small and softened by the film.
  local(40,123,.8,.78,-.175,()=>{
    const pen='#fff1d5'
    shape(letters[2],pen,1.99)
    ctx.translate(21,0)
    shape('M1 2L3 5M0 9L4 8L3 15Q11 19 21 16M8 1L10 4M15 1L12 5M6 5L19 4M12 4L10 8M8 8L17 7L16 15H8ZM8 11L15 10M8 13L14 12',pen,1.7)
    ctx.translate(22,-2)
    shape('M0 6L20 4M1 9L6 12M6 8L2 12M1 13L6 16M6 12L2 17M13 8L17 11M18 6L13 11M13 12L17 16M18 11L13 16M10 1Q11 17 0 21M9 10Q14 20 24 21',pen,2.1)
    ctx.translate(23,2)
    shape('M1 7L9 6M5 2L5 19M5 8L1 16M5 9L8 11M9 4L16 3L14 8L19 7Q16 17 10 19M11 5Q11 15 7 18M11 10L20 17M23 5L34 3L29 9Q34 21 27 18M39 1L40 11',pen,1.9)
    spot(40,16,1.8,2,pen)
  })
  // Pair of beans printed at the foot of the window.
  local(37,149,.87,.88,0,()=>{
    for(const [x,y,r] of [[17,18,-.22],[31,18,1.32],[48,19,2.59]]){
      local(x,y,1,1,r,()=>{
        const leaf='M0 0Q-8 -20 -24 -6Q-31 -1 -34 -3C-28 8 -13 9 0 0Z'
        shape(leaf,'#192410',2.3)
        shape(leaf,gradient(-33,0,0,-5,'#003a20','#087535','#0c5726'))
        shape('M1 0Q-9 -9 -28 -1M-14 -4L-10 3','#123a14',1)
      })
    }
    for(const i of [1,0])local(i?47:20,i?33:29,1,1,i?.16:-.19,()=>{
      const bean='M-15 0C-15-25 14-18 16-3C18 8 10 15 0 14Q-16 14 -15 0Z'
      shape(bean,'#4a1c05',2)
      shape(bean,gradient(-9,-14,7,14,'#fee631','#ffda4a','#ec7526'))
      for(const x of [-5.7,5.7]){
        if(i&&x>0)shape('M3 0Q6-4 9 0L5-.4L9 1','#270e08',1.3)
        else{
          spot(x,-1,2.65,3.65,'#241314')
          spot(x+.6,-2,.85,1.1,'#fffadc')
        }
        shape('M'+(x-2)+' -7q2 -2 4 .1','#421705',1.25)
      }
      shape('M-3 4Q1 6 6 3Q3 12-3 4Z','#732310')
      spot(-8,5,2.3,1.1,'#ff5219b0')
      shape('M-8 11Q-14 10 -14 3C-16 -3 -10 -6 -9 1L-7 10Z','#8c3509',2)
      shape('M-8 11Q-14 10 -14 3C-16 -3 -10 -6 -9 1L-7 10Z','#f78420')
    })
  })
  // The tight folds show long highlights interrupted by dark compression creases.
  for(const [x,y,sx,sy,angle] of [[16,79,1,.9,-.11],[85,73,.8,1,-.5],[172,39,-.68,1,.28],[151,38,-.8,.7,.19],[180,165,-.5,.7,.5],[8,146,.82,.78,.23],[51,201,.9,.5,-.25],[116,179,.96,.8,-.09],[152,102,-.6,.3,.2],[164,28,-.93,.8,.1]]){
    local(x,y,sx,sy,angle,()=>{
      if(x===85||x===172||x===51||x===180){
        shape('M1 1C21 -2 24 11 37 3Q42 .3 60 2Q46 1 33 10Q28 11 21 6Z','#53150b36')
        shape('M1 1C21 -2 24 11 37 3Q42 .3 60 2Q46 1 33 8Q28 11 21 6Z','#fffaea6d')
        shape('M18 3C29 8 32 7 41 2Q35 5 34 7L30 8L25 7Z','#ffffeac1')
        return
      }
      shape('M0 0L11 4Q22 9 27 4L67 1L26 7L19 14Q14 8 0 0Z','#3913092c')
      shape('M0 0Q18 5 24 4L70 0Q36 7 27 5Q20 7 18 12Q16 6 0 0Z','#fffbe740')
      shape('M1 1L17 5L18 9Q20 5 25 4L64 .9L23 6L17 11L15 6Z','#fffdeb98')
    })
  }
  for(let i=0;i<150;i++){
    const x=rand()*192,y=rand()*220
    spot(x,y,.3+rand()*.72,.3+rand()*.61,i%3?'#ffffef2a':'#771f0b2b')
  }
  for(let i=0;i<5;i++){
    for(const y of [2+i*1.4,215+i*1.4])shape('M2 '+y+'h192',i%2?'#ffffff4a':'#b5a79752',.71)
    for(const x of [1+i*1.45,189+i*1.45])shape('M'+x+' 4v216',i%2?'#ffffff4a':'#b5a79752',.6)
  }
  ctx.restore()
}
