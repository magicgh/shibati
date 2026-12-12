import { card } from './print.js'
import { tradeMark, verticalName } from './cowLettering.js'
import { rng, TAU, PI, cos, sin } from '../math.js'

const blue='#07366a', cream='#fffcf2'
function fill(g,path,c){
  g.fillStyle=c
  g.fill(new Path2D(path))
}
function stroke(g,path,c,line){
  g.strokeStyle=c; g.lineWidth=line
  g.stroke(new Path2D(path))
}
function oval(g,x,y,a,b,c,t=0){
  g.beginPath();g.ellipse(x,y,a,b,t,0,TAU)
  g.fillStyle=c;g.fill()
}
function light(g,x,y,u,v,...stops){
  const gradient=g.createLinearGradient(x,y,u,v)
  for(const [at,col] of stops)gradient.addColorStop(at,col)
  return gradient
}
function stamp(g,s,x,y,w,h,c,weight=600){
  g.save();g.translate(x,y)
  g.font=weight+' 100px "Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif'
  g.textAlign='center';g.textBaseline='middle'
  g.scale(w/(g.measureText(s).width||1),h/100)
  g.fillStyle=c;g.fillText(s,0,3)
  g.restore()
}

function pour(g){
  // Grey half-tones leave the background exposed at the high points of the
  // poured cream. The waves continue underneath the brush lettering.
  const ribbon=light(g,250,0,313,29,[0,'#e9e9e5'],[.41,'#ffffff'],[.79,'#faf8f5'],[1,'#c1c4c6'])
  fill(g,'M260 -4L312 -4Q311 21 305 38Q308 53 301 66Q290 84 295 103L282 135Q268 157 293 177C274 190 237 178 232 165C255 145 247 116 260 90Q270 60 260 -4Z',ribbon)
  fill(g,'M307 -6L318 -6Q315 24 308 37L307 52Q304 59 299 73Q308 31 304 37Z','#a4a7aa65')
  fill(g,'M284 77Q298 67 302 46L308 5C306 18 311 29 306 41C303 58 301 67 284 77Z','#ffffffb0')
  const lake=light(g,263,151,250,253,[0,'#fbfaf4'],[.24,'#e4e4df'],[.47,'#cfcecb'],[.68,'#ebebe7'],[1,'#d9d9d3'])
  fill(g,'M152 176Q185 190 205 171C216 162 229 177 247 165C261 154 284 177 299 159Q306 131 317 136C325 145 310 151 326 155Q349 159 365 146L367 222Q301 257 176 230Z',lake)
  fill(g,'M168 173Q197 190 202 177C214 153 224 166 229 174Q231 186 253 176Q241 198 218 170C206 168 215 194 194 185Q174 180 168 173Z','#fefdfa')
  fill(g,'M196 176C213 188 224 226 256 227C279 237 313 214 322 200Q321 222 308 223Q281 250 241 234Q212 223 196 176Z','#f9f9f3')
  fill(g,'M180 169Q198 174 207 201Q193 181 186 187Q175 180 180 169Z','#d7d8d6')
  fill(g,'M271 191C279 199 291 196 302 180Q299 168 305 168Q316 172 318 186Q315 169 325 167C337 161 344 183 352 174C327 188 323 219 295 218C297 212 304 210 306 200Z','#ffffffb0')
  fill(g,'M210 210C224 218 235 222 242 212C234 231 227 217 210 210Z','#babdbf70')
  fill(g,'M198 178C209 187 203 198 225 202Q213 188 217 178Q211 168 198 178Z','#ffffff8e')
  stroke(g,'M291 221C303 213 300 209 309 201C315 193 312 187 316 185','#c9c8c580',2)
  for(const [x,y,r,t] of [[200,154,3,.31],[212,158,1.5,-.4],[201,130,1.8,.8],[296,202,4,.65],[310,123,3,.26],[308,113,1.4,.55],[215,187,4,.81],[315,194,2,.62],[294,212,2,.73],[318,132,1.9,-.7]]){
    oval(g,x,y,r,r*1.39,'#b4b5b674',t)
    oval(g,x-.56,y-.73,r*.81,r*1.25,'#fffefa',t)
  }
}

function reverse(g){
  // Keep the reverse quieter than the main mark. The text and fine rules
  // carry the period manufacturer and cup mass, not a modern QR panel.
  const ink='#123965'
  tradeMark(g,181,26,148,35,true)
  stamp(g,'酸牛奶',256,77,62,18,ink,830)
  g.fillStyle=ink;g.fillRect(183,91,146,1.25)
  const lines=[
    ['净含量', '150克'],['产品类别','酸乳'],
    ['配料','生牛乳 白砂糖 乳酸菌'],['贮藏方法','冷藏保存'],
    ['产地','重庆']
  ]
  for(const [i,[a,b]] of lines.entries()){
    const y=103+16*i
    stamp(g,a,204,y,9*a.length,10.7,ink,700)
    stamp(g,b,235+4.65*b.length,y,9.3*b.length,10.3,ink,500)
    g.fillStyle='#8ba3ba';g.fillRect(183,y+7,146,.67)
  }
  stamp(g,'重庆梦工场乳制品有限公司',256,190,142,11,ink,700)
  // Reverse seal number is illegible in the reference. Use unnumbered
  // press bars and short colour checks rather than inventing a certificate.
  let x=214
  for(const w of [2,1,1,4,2,1,2,3,2,1,2,2,1,1,3,1,1,2,5,1,1,1,2,1,4]){
    g.fillStyle='#223e57'
    g.fillRect(x,204,w,w<3?24:21)
    x+=w+(w%3?.9:2.3)
  }
  for(let i=0;i<4;i++){
    g.fillStyle=['#18406b','#2971a5','#6e9eb6','#d0d7cf'][i]
    g.fillRect(238+10*i,237,6.7,3.2)
  }
}

function band(g,w,h){
  const matte=light(g,0,0,0,h,[0,'#c1c4c4'],[.05,'#e8e8e5'],[.18,'#f6f5f0'],[.8,'#eeece7'],[.951,'#e0dfda'],[1,'#b8b9b5'])
  g.fillStyle=matte;g.fillRect(0,0,w,h)
  pour(g)
  tradeMark(g,216,76,82,113)
  verticalName(g,249,173,15,54)
  stamp(g,'净含量 150克',278,246,50,7.5,blue,650)
  // The shop keeps its Chinese-only world. Retain the dark vertical bars
  // of the reference using the Chinese trade name and article description.
  for(const [x,label] of [[170,'奶牛梦工场'],[342,'重庆酸牛奶']]){
    g.save()
    g.translate(x,132); g.transform(.985,0,-.036,1,0,0)
    g.rotate(-PI/2)
    stamp(g,label,0,0,241,43,'#0a3464',910)
    g.restore()
  }
  for(const x of [-256,256]){
    g.save(); g.translate(x,0); reverse(g); g.restore()
  }
  // Overlap of the sleeve stock at the leading edge of the rear copy.
  g.fillStyle='#5364783a';g.fillRect(404,0,1.4,h)
  g.fillStyle='#ffffffa0';g.fillRect(406,0,2.2,h)
  const sheen=light(g,0,0,w,12,[0,'#20385901'],[.3,'#adacb01a'],[.385,'#21274214'],[.399,'#fafbff12'],[.45,'#ffffff00'],[.56,'#ffffff39'],[.59,'#ffffff04'],[.611,'#4b53671d'],[.64,'#ffffff24'],[1,'#23252800'])
  g.fillStyle=sheen;g.fillRect(0,0,w,h)
  // A narrow reflection breaks at the collar. The light from the cold
  // cabinet is also reflected by the printed lacquer on the side panels.
  for(const [x,strength] of [[137,.73],[195,.61],[297,.37],[318,.85],[386,.54]]){
    g.save();g.translate(x,0);g.globalAlpha=strength
    const ray=light(g,-5,0,4,0,[0,'#86a0ae00'],[.43,'#6f848f40'],[.67,'#fffffc92'],[1,'#ffffff00'])
    fill(g,'M-5 12H4L3 142L.2 251L-4 193Z',ray)
    g.restore()
  }
  const r=rng(150)
  for(let j=0;j<930;j++){
    g.fillStyle=j%3?'#bec2c637':'#fbfaf328'
    g.fillRect(r(0,w),r(0,h),r(.24,.9),r(.28,1.02))
  }
}

function holstein(g){
  // The foil has a dark cow with long ears, a piebald brow and a pale
  // muzzle looking up from the bottom of the milk splash.
  const brown=light(g,118,115,147,200,[0,'#5f4a3d'],[.32,'#342a30'],[.74,'#17151f'],[1,'#443535'])
  const fur=rng(815)
  function spot(x,y,w,h,col){
    g.save()
    g.translate(x,y);g.scale(w,h)
    const wash=g.createRadialGradient(0,0,.11,0,0,1)
    wash.addColorStop(0,col);wash.addColorStop(1,col.slice(0,7)+'00')
    g.fillStyle=wash;g.fillRect(-1,-1,2,2)
    g.restore()
  }
  function tuft(x,y,dx,dy,c,n=1){
    g.beginPath()
    g.moveTo(x,y)
    g.quadraticCurveTo(x+dx*.37-.54,y+dy*.57,x+dx,y+dy)
    g.strokeStyle=c;g.lineWidth=n;g.stroke()
  }
  fill(g,'M93 164Q101 147 126 148Q171 149 183 174L163 208H81Z',brown)
  for(let i=0;i<59;i++){
    const x=fur(130,160),y=155+.033*(x-136)**2+fur(-1,11)
    tuft(x,y,fur(4,10),fur(1,6),i%2?'#160e1352':'#c7a68729',fur(.38,1.3))
  }
  fill(g,'M88 155Q58 153 50 134C45 122 72 129 90 139ZM131 141C145 134 174 123 179 133Q171 153 136 153Z','#473235')
  fill(g,'M54 132Q74 131 84 144Q66 144 54 132ZM143 145Q162 131 175 134Q164 144 143 145Z',
    light(g,142,131,141,148,[0,'#b38f7e'],[.5,'#7a5248'],[1,'#493335']))
  stroke(g,'M50 132Q59 125 80 138M141 140Q169 123 177 132','#20191f',1.8)
  stroke(g,'M55 136Q62 145 76 144M150 146Q165 144 173 137','#956b58',1.1)
  for(let i=0;i<35;i++){
    const t=fur(0,1),a=fur(-1,3)
    tuft(77-t*17,137-t*5+a,-fur(3,9),-2,i%2?'#fbdecb2e':'#140f1e62',.74)
    tuft(149+t*17,139-t*6+a,fur(3,9),-2,i%2?'#fbdecb29':'#140f1e62',.74)
  }
  fill(g,'M76 136Q88 116 113 121Q131 119 146 140Q142 176 118 188L80 190Q78 161 76 136Z',brown)
  spot(121,177,24,24,'#09090dc0')
  spot(89,155,9,20,'#97745d74')
  spot(118,147,11,23,'#73514d69')
  spot(135,141,10,10,'#cd967649')
  spot(99,162,8,15,'#140b0c9a')
  fill(g,'M133 154Q114 157 119 175L109 168Q120 147 133 154','#100c1754')
  for(let i=0;i<210;i++){
    const x=fur(81,137),y=fur(131,169)
    if(x>133&&y>162)continue
    const tint=i%3===0?'#d3b29e2d':i%3===1?'#090c174a':'#8572702d'
    tuft(x,y,(x>108?-1:1)*fur(.3,3),fur(1.3,6),tint,fur(.36,1.27))
  }
  fill(g,'M88 131Q99 116 125 124Q138 126 135 138C125 134 111 156 106 170C102 149 105 145 88 131Z',
    light(g,95,124,112,159,[0,'#d2bfa9'],[.34,'#fffaf2'],[.6,'#eadfcd'],[1,'#bb9a81']))
  for(let i=0;i<40;i++){
    const y=fur(134,156),x=105+(y-146)*.29
    tuft(x+fur(-3,6),y,fur(-1,.76),fur(2,5),i%3?'#fff6df84':'#c8b8965d',fur(.34,.81))
  }
  for(let i=0;i<68;i++){
    const x=fur(92,131),y=123+fur(-1,10)
    tuft(x,y,(x-111)*-.14,fur(2,6),i%3?'#fffdf784':'#c7b8ab64',fur(.36,.87))
  }
  for(const [x,y,dir] of [[87,150,-1],[132,150,1]]){
    spot(x,y,8.2,5.3,'#090a10cc')
    oval(g,x,y,5.5,3.1,'#735851',-.11*dir)
    oval(g,x,y,4.8,2.7,'#1c1318',-.11*dir)
    oval(g,x-.5,y+.6,2.6,1.4,'#895a39')
    oval(g,x,y,1.9,2.3,'#140f14')
    oval(g,x+.6,y-1,.86,.76,cream)
    oval(g,x-1.1,y-.52,.37,.29,cream)
    stroke(g,'M'+(x-5.1)+' '+(y+.7)+'q5 5 10.3 -.5','#957462',.53)
    stroke(g,'M'+(x+dir*4)+' '+(y-4)+'l'+dir*5+' 1','#603d35',1.1)
  }
  fill(g,'M81 173Q90 162 105 166C127 165 127 182 114 191Q91 196 80 187Q74 180 81 173Z',
    light(g,87,166,115,192,[0,'#bf9e7c'],[.44,'#d4ac8d'],[.93,'#76574e']))
  fill(g,'M79 174Q84 164 103 167Q122 166 123 180Q106 176 97 182L78 182Z',
    light(g,81,168,93,184,[0,'#e6d6bf'],[.39,'#f5e1c9'],[1,'#bca18c']))
  for(let i=0;i<52;i++)oval(g,fur(81,117),fur(171,185),.37,.51,i%2?'#664b372b':'#fcf1e05d')
  spot(90,175,10,7,'#82614880')
  spot(110,175,11,8,'#80624c95')
  fill(g,'M81 177Q83 169 92 172L87 177Q83 180 81 177ZM106 172Q113 170 117 177Q111 180 109 176Z','#49352e')
  stroke(g,'M81 178Q85 180 89 175M109 178Q116 181 117 177','#e6c4a3',.88)
  stroke(g,'M83 172Q88 169 92 171M107 171Q112 169 116 174','#f8e1bc',.75)
  stroke(g,'M82 184Q91 186 99 184Q104 186 117 184','#704c43',1.24)
  stroke(g,'M92 187Q99 188 105 187','#f6d3b588',1)
}
function foil(g,w,h){
  g.scale(w/212,h/212)
  const bg=light(g,31,6,139,203,[0,'#0e3972'],[.31,'#1679ae'],[.53,'#0673a4'],[.78,'#17568e'],[1,'#0d356d'])
  g.fillStyle=bg; g.fillRect(0,0,212,212)
  g.save()
  g.beginPath();g.arc(106,106,95.1,0,TAU);g.clip()
  const white=light(g,120,65,140,153,[0,'#d7d1ca'],[.28,'#faf9f4'],[.65,'#e1ded5'],[1,'#fbf8ef'])
  fill(g,'M-7 125Q15 90 35 121C48 132 52 98 65 117Q79 125 88 89C95 76 121 88 135 108C154 126 167 120 166 107Q165 85 182 102Q211 133 224 126V218H-5Z',white)
  fill(g,'M4 100C28 104 34 125 53 120Q67 91 82 113Q67 106 58 129C29 133 14 111 4 130Z','#fffcf5')
  for(const [x,y,a,b,t] of [[50,95,10,5,.51],[66,92,3,5,-.73],[187,92,4,6,.35],[37,105,2,4,-.3],[154,104,3,3,0]])oval(g,x,y,a,b,'#fffdf1',t)
  holstein(g)
  g.save();g.translate(38,140);g.rotate(-.42)
  verticalName(g,-5.5,-21,11,39,blue)
  g.restore()
  // Fine type follows the flange, clear of the muzzle and the product name.
  let angle=2.326
  for(const ch of '净含量150克'){
    const advance=/[0-9]/.test(ch)?3.84:5.85
    const mid=angle-advance/174
    g.save();g.translate(106+87*cos(mid),106+87*sin(mid));g.rotate(mid-PI/2)
    stamp(g,ch,0,0,advance*.96,6.67,blue,730)
    g.restore()
    angle-=advance/87
  }
  tradeMark(g,41,32,130,41,true,true)
  stamp(g,'酸牛奶',106,103,39.5,13.5,blue,830)
  g.restore()
  for(const [r,c,t] of [[103,'#fcfaf2',2.5],[99,'#9ab4ca',.64],[96,'#0e3b69',1.12]]){
    g.beginPath();g.arc(106,106,r,0,TAU)
    g.lineWidth=t;g.strokeStyle=c;g.stroke()
  }
  // Radial crimping and the dulled diagonal grain of heat-sealed foil.
  const rand=rng(913)
  for(let j=0;j<32;j++){
    const t=rand(0,TAU),r=rand(67,93)
    g.save();g.translate(106,106);g.rotate(t)
    fill(g,'M101 -1.3Q91 -.7 '+r+' 2L97 .2L101 .3Z','#fffdf22d')
    fill(g,'M101 .3Q95 1.1 '+r+' 2L99 -.07Z','#07295022')
    g.restore()
  }
  for(let i=0;i<201;i++){
    const t=i*TAU/201+.018*rand()
    const x=cos(t),y=sin(t),r=rand(93,100)
    g.strokeStyle=i%3?'#c9dfee4c':'#18273945'
    g.lineWidth=rand(.32,1.1)
    g.beginPath();g.moveTo(106+x*r,106+y*r);g.lineTo(106+x*104,106+y*104);g.stroke()
  }
  for(let y=3;y<212;y+=3)for(let x=0;x<212;x+=3){
    g.fillStyle=rand()>.27?'#ffffff1e':'#1c27300e'
    g.fillRect(x+(y%2?.74:0),y,.91,.8)
  }
  g.fillStyle=light(g,0,0,194,82,[0,'#c2d5df08'],[.45,'#ffffff04'],[.53,'#ffffff1c'],[.57,'#fdfdff42'],[.62,'#f1f7fd09'],[.84,'#0d25360e'],[1,'#dee3ea12'])
  g.fillRect(0,0,212,212)
  // Small foil tear tab. This corner is beyond the projected disc.
  g.fillStyle=light(g,0,0,0,25,[0,'#006499'],[.51,'#0d376d'],[.58,'#124879'],[1,'#10345a'])
  g.fillRect(0,0,26,26)
  stamp(g,'揭开',12.4,8.2,18.8,9.8,cream,700)
  fill(g,'M9.6 15H15.3V17.2H18.2L12.4 22L6.8 17.2H9.6Z',cream)
  stroke(g,'M2 2V24H23V2','#ceebff',1.1)
}
export const label=card('cow/wrap','奶牛梦工场 酸牛奶',512,266,band,0xf8f7f1)
export const lid=card('cow/lid','奶牛梦工场 铝箔封口',212,212,foil,0x184e86)
