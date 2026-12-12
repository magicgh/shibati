import { floor, rng } from './math.js'
import { jot } from './handwriting.js'

// Marks from several different sources: an offset-printed service label,
// a carbon duplicate, a sheet torn out of a school exercise book and bills
// written using a broad nib. Numbers are incomplete fragments of old ink.
const red = '#912a23', black = '#2a2521', blue = '#263b67', cream = '#f5e4bb'

export function writeNotice(ctx, W, H, bill, seed, color) {
  const { title, lines, tabs } = bill
  const r = rng(seed ^ 0x421c)
  ctx.save()
  ctx.scale(W / 200, H / 200)
  const pen = (label, x, y, w, h, c = color, type = 'pen', weight = .005) =>
    jot(ctx, label, x, y, w, h, c, type, floor(r(1, 100000)), weight, type)
  const stroke = (s, c, width) => {
    ctx.lineWidth = width
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = c
    ctx.stroke(new Path2D(s))
  }
  const fill = (s, c) => {
    ctx.fillStyle = c
    ctx.fill(new Path2D(s))
  }
  const oval = (x,y,w,h,c,thick,a=0) => {
    ctx.beginPath()
    ctx.ellipse(x,y,w,h,a,0,Math.PI*2)
    ctx.lineWidth=thick
    ctx.strokeStyle=c
    ctx.stroke()
  }
  const header = (h, c = red, y = 0) => {
    ctx.fillStyle = c
    ctx.fillRect(0, y, 200, h)
  }
  // Most photocopies had a short, hurriedly snipped contact fringe.
  // The paper itself is split into separate curling tongues in poleBills.
  if (tabs) {
    const gap = 200 / tabs.length
    ctx.fillStyle = '#6342201d'
    ctx.fillRect(0, 148, 200, 52)
    stroke('M1 148.8L200 148', '#473b309f', .7)
    for (let i = 0; i < tabs.length; i++) {
      if (i) stroke('M'+(i*gap)+' 151l1 52','#50442780',.71)
      // The centre of every surviving fragment has a strip of skinned
      // paper. The number is deliberately never complete.
      ctx.save()
      ctx.translate((i + .51) * gap, 174)
      ctx.rotate(Math.PI * .5)
      pen('638  52', -23,-10,45,21,black,'paint',.012)
      fill('M-3 -12L0 -8L4 -13L4 5L7 9L-1 12L-4 3Z','#d3c6afe6')
      ctx.restore()
    }
  }
  switch(title){
    case '搬家':
      // The old red jobbing printer's ink is offset against ochre paper.
      // A roughly drawn hand truck below the large brush title.
      stroke('M12 9L185 7L188 74L17 77', '#983428',1.2)
      pen(title,16,14,162,52,red,'paint',.029)
      stroke('M23 127H68V85H81M26 122V100H47V122M47 120V90H66M29 108H45M51 98H65',black,2.8)
      oval(36,131,6.4,5,black,2.8)
      oval(60,131,6.4,5,black,2.8)
      pen(lines[0],82,83,107,27,black,'brush')
      pen(lines[1],93,113,85,27,red,'pen',.012)
      break
    case '单间出租':
      pen(title,5,7,186,39,black,'brush',.021)
      stroke('M9 48L189 46M11 51L186 49',black,1.2)
      pen(lines[0],8,55,120,30,black)
      pen(lines[1],12,87,139,26,blue)
      pen(lines[2],87,115,100,29,black)
      stroke('M152 84L163 60L177 85M163 60L168 113',red,3.2)
      stroke('M25 125L18 135L49 120M38 134L68 120', '#55403972', 2)
      pen('电话',12,146,52,25,black)
      pen('638  59',66,142,111,35,blue,'pen',.016)
      // Ink bled through the folded sheet. A diagonal scrape takes out
      // part of the already incomplete exchange number.
      fill('M107 156L113 151L120 156L124 165L121 182L113 184L106 177L109 172L104 169Z','#b4aa90db')
      stroke('M116 157L111 184M107 165L112 160', '#faf5d78b',1.7)
      break
    case '疏通':
      // Narrow two-ink pipe-cleaning decal with a partly peeled rebate.
      fill('M0 0H136V129L126 133H0Z','#2a4a6c')
      stroke('M9 12V122H126V10', '#dde0b2',1.3)
      pen(title[0],15,9,105,55,cream,'paint',.023)
      pen(title[1],18,64,101,55,cream,'paint',.023)
      for(let i=0;i<3;i++)pen(lines[0][i],141,13+37*i,46,32,red,'brush',.014)
      pen(lines[1],13,137,99,37,red,'brush',.014)
      stroke('M134 140V158Q134 163 147 163H182M153 140V151H182M158 149V165',blue,4.5)
      header(25,'#9e3e2d',175)
      pen('63  85',12,176,155,21,cream,'paint')
      break
    case '失物招领':
      pen(title,13,7,118,48,color,'pen',.004)
      stroke('M24 52Q92 58 126 47',color,1.1)
      pen(lines[0],13,71,128,37,color)
      pen(lines[1],14,116,176,38,color)
      oval(162,38,14,19,color,1.8)
      stroke('M158 54L153 69L148 67L146 72L155 76L163 55M168 54L178 78L186 74L183 70L178 72L171 52',color,2)
      pen('十八梯',134,164,53,21,color)
      break
    case '缝补':
      pen(title,11,8,128,77,black,'brush',.014)
      pen(lines[0],28,86,123,42,red,'pen',.008)
      pen(lines[1],8,143,181,39,black)
      stroke('M136 92L171 24Q178 13 178 21Q179 28 136 92M172 24Q165 8 143 14T165 43T165 70Q155 93 187 103',red,2)
      ctx.setLineDash([5.6,3.4])
      stroke('M7 9V188H192V9', '#833823b5',1.11)
      break
    case '修冰箱':
      header(78,blue)
      pen(title,13,8,172,63,cream,'paint',.012)
      stroke('M44 93V164M25 110L63 148M24 151L62 110M29 123H59M36 100L44 111L52 100M37 154L44 146L52 154',blue,3.1)
      pen(lines[0],76,96,113,41,black)
      pen('139  3',79,143,100,31,red,'paint')
      break
    case '磨剪刀':
      for(let k=0;k<3;k++)pen(title[k],25,7+45*k,116,42,red,'paint',.006)
      pen(lines[0],14,148,89,31,black,'brush')
      oval(110,169,8,5,black,2.6)
      oval(128,171,8,5,black,2.6)
      stroke('M114 166L171 135L130 167L146 133Z',black,2.8)
      break
    case '招工':
      pen(title,11,4,169,72,black,'brush',.024)
      stroke('M26 77Q101 72 181 72M29 79L123 73',black,2)
      pen(lines[0],7,82,185,34,black,'pen',.013)
      pen(lines[1],9,116,110,39,black,'pen',.018)
      pen(lines[2],51,156,129,34,black,'pen',.005)
      stroke('M79 151Q12 160 8 136T72 114Q131 111 127 133Q120 155 84 153',red,1.5)
      // Ring of an enamel mug set down on the kitchen counter.
      oval(189,121,37,32,'#a0633546',3.8)
      oval(190,121,34,31,'#89442332',1.7)
      break
    case '收旧家具':
      stroke('M14 12H189V181H13ZM16 61H189',color,1.3)
      pen(title,16,15,171,45,color,'paint',.014)
      pen(lines[0],21,70,157,39,black)
      pen(lines[1],15,124,110,43,color,'brush')
      stroke('M144 164V118H176V164H144M160 118V163M144 154H176M147 163V171M173 163V171M154 132V142M166 132V142',color,2)
      break
    case '配钥匙': case '修伞': case '换纱窗': case '修钟表': {
      const n=title.length
      for(let i=0;i<n;i++) pen(title[i],20,7+130*i/n,144,119/n,color,title==='换纱窗'?'pen':'brush',.016)
      if(title==='配钥匙'){
        oval(169,127,16,6,color,2)
        stroke('M166 122L160 88L174 86V90H166L167 96H177L173 123',color,2)
      }
      if(title==='换纱窗'){
        for(let k=0;k<11;k++)stroke('M0 '+(12*k+5)+'H200M'+(16*k)+' 0V130','#192f4a38',1.5)
      }
      if(title==='修钟表'){
        oval(149,156,34,17,color,2)
        stroke('M131 150L149 156L154 143',color,2)
      }
      lines.forEach((line,i)=>pen(line,7,133+25*i,title==='修钟表'?113:179,26,black))
      break
    }
    case '收旧货': case '收废品':
      if(title==='收废品')header(53,'#315041')
      pen(title,17,9,167,44,title==='收废品'?cream:color,'brush',.023)
      pen(lines[0],7,61,183,36,black)
      pen(lines[1],9,105,111,38,color)
      pen('13  78',26,145,140,41,black,'paint')
      break
    case '送水':
      header(53,'#32496a',124)
      pen(title,32,6,139,98,color,'brush',.029)
      pen(lines[0],27,127,154,50,cream,'paint')
      break
    case '收旧书':
      pen(title,3,8,187,94,color,'brush',.017)
      pen(lines[0],97,107,86,62,black)
      stroke('M12 114L36 101L68 111V169L35 160L12 170ZM36 101V160',color,2)
      break
    case '换玻璃':
      pen(title,11,8,170,78,color,'paint',.018)
      pen(lines[0],8,95,183,42,color)
      pen('63  89',38,145,132,29,red)
      break
    case '租房':
      pen(title,9,13,174,83,color,'paint',.01)
      pen(lines[0],5,105,183,40,red)
      stroke('M20 163Q100 178 178 162',red,3.1)
      break
    case '清洗油烟机':
      header(106, '#9f3d24')
      pen(title,4,9,192,82,cream,'paint',.019)
      pen(lines[0],22,114,145,62,black)
      break
    case '打字复印':
      pen(title,9,11,172,95,black,'paint',.015)
      pen(lines[0],11,110,117,58,color)
      stroke('M153 167V120L141 134M153 120L170 134',red,4)
      break
    case '钟点工':
      pen(title,10,6,181,74,black,'brush')
      pen(lines[0],17,86,165,41,blue)
      pen(lines[1],38,131,140,47,black)
      break
  }
  ctx.restore()
}
