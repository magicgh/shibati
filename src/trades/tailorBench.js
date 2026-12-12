// A single small sheet for the customer's order, paired stubs, shelf tabs and
// the brass bed plate. Thin carbon marks and dry edges share a pressure pen.
import {M,rng,TAU,sin,cos,tint,unit} from '../math.js'
import {addCard,cardUV} from '../inkAtlas.js'

// Coordinates of my pen in a 16 by 16 em. Separate pen lifts with slashes.
// Short strokes flare where the nib changes direction. Every glyph, including
// the little digits, is drawn by the same pen and has no font dependency.
const pen={
  量:'4 1 4 5 12 5 12 1 4 1/4 3 12 3/1 7 8 6 15 6/4 8 4 11 12 11 12 8 4 8/4 10 12 9.5/8 8 8 14/3 13 13 12/1 15 8 14.5 15 14',
  体:'6 1 4 5 1 8/4 5 4 15/6 5 15 4/10 1 10 15/10 5 7 10 5 12/10 5 13 9 15 11/7 12 13 11',
  单:'4 1 6 3/12 1 10 4/3 4 3 10 13 9 13 4 3 4/3 7 13 6/8 4 8 15/1 13 15 12',
  王:'2 3 13 2/8 3 7 13/3 8 12 7/1 14 8 13 15 13',
  姐:'4 1 1 9 6 13/1 6 6 5 5 10 3 13 1 15/8 14 8 2 13 2 13 14/8 6 13 5/8 10 13 9/6 14 15 14',
  腰:'1 15 2 10 2 2 5 2 5 14 4 14/2 6 5 6/2 10 5 10/6 2 15 1/7 4 7 7 14 7 14 4 7 4/9 2 9 7/12 2 12 7/6 10 15 9/10 8 7 12 11 13 15 15/13 10 11 13 6 15',
  围:'2 2 2 15 14 14 14 1 2 2/4 5 12 4/5 7 11 6/4 10 12 9 11 12 10 11/8 3 8 13',
  裤:'3 1 4 3/1 5 5 4 3 8 1 10/3 8 3 15/3 8 5 10/6 6 4 8/10 1 11 2/15 3 7 4 7 9 5 14/8 7 15 6/11 5 8 10 14 9/7 13 15 12/12 7 12 15',
  长:'6 1 6 15 10 13/13 2 10 5 7 6/1 9 15 7/8 8 11 12 15 14',
  口:'2 4 3 14 13 13 13 3 2 4',
  改:'1 3 6 2 6 7 2 7 2 13 7 10/10 1 8 6 7 8/9 5 15 4/13 5 12 9 10 12 6 15/9 7 12 11 15 14',
  短:'4 1 2 5/3 4 7 3/5 4 4 10 2 14/1 8 7 7/4 10 7 13/8 2 15 2/8 5 8 9 14 8 14 4 8 5/9 10 10 13/14 10 12 14/7 15 15 14',
  取:'1 3 8 2/3 3 3 12/7 3 7 15/3 6 7 5/3 9 7 8/1 12 8 10/8 5 14 4 13 9 11 12 8 15/9 6 11 10 15 14',
  衣:'7 1 9 4/1 6 15 5/8 5 5 9 1 12/5 9 5 15 10 12/13 7 10 10/8 6 10 10 15 14',
  票:'2 2 14 1/3 4 3 7 13 7 13 4 3 4/6 2 6 7/10 2 10 7/4 9 12 8/1 11 15 10/8 11 8 15 6 14/5 12 2 15/11 12 14 14',
  已:'3 3 13 2 12 8 3 9/3 6 3 12 4 14 8 14 13 14 15 11',
  付:'6 1 4 5 1 8/4 5 4 15/6 6 15 5/12 1 12 13 11 15 9 14/7 8 9 11',
  平:'2 3 14 2/3 5 5 8/13 4 11 8/1 10 15 9/8 3 8 15',
  缝:'4 1 1 6 4 5/5 4 1 10 4 9/1 13 5 11/6 3 7 5/5 8 7 7 6 12 5 13 7 12 10 14 15 14/11 1 9 4/10 2 14 2 12 5 8 7/10 3 12 5 15 6/9 8 14 7/9 9 14 9/8 11 15 10/12 6 12 13',
  机:'1 6 7 5/4 1 4 15/4 6 1 11/4 7 7 10/6 15 8 11 9 3 12 2 12 13 13 14 15 13 15 11',
  家:'7 1 9 2/2 6 3 3 14 3 13 5/4 6 12 5/8 6 5 8 2 9/7 7 9 9 10 12 9 15 7 14/8 8 5 10 2 12/9 10 6 13 2 15/13 7 10 10/10 10 13 12 15 13',
  用:'1 15 3 11 3 2 13 2 13 14 11 14/3 6 13 6/3 10 13 9/8 2 8 14',
  棉:'1 6 7 5/4 1 4 15/4 6 1 11/4 7 7 10/11 1 10 3/8 3 8 8 14 8 14 3 8 3/8 6 14 5/7 14 7 10 15 10 14 14 13 13/11 8 11 15',
  布:'1 5 15 4/7 1 5 6 1 11/4 14 4 9 13 8 13 14 11 13/9 5 9 15',
  呢:'1 4 2 11 5 10 5 4 1 4/5 15 7 11 7 3 14 2 14 6 7 7/10 8 10 13 12 14 15 14 15 12/15 8 10 11',
  料:'1 4 3 6/7 3 6 6/1 8 8 7/4 1 4 15/4 8 1 13/4 8 7 11/9 3 11 5/9 7 11 9/7 12 15 10/13 1 13 15',
  1:'5 5 9 2 8 14',
  2:'3 6 5 3 8 2 11 3 11 6 9 9 3 14 13 13',
  4:'9 2 3 10 13 9/10 2 9 15',
  6:'12 1 8 3 5 7 4 11 6 14 9 14 12 12 12 9 10 7 7 7 5 9',
  7:'2 4 13 2 9 7 6 14',
  8:'6 2 10 2 12 4 10 7 6 9 3 12 5 14 9 14 12 12 11 10 5 6 5 3 7 2',
  9:'11 6 8 8 5 8 4 6 5 3 9 2 12 4 11 8 9 11 5 15'
}

// A filled outline along each run. Pressure is strongest a little after the
// start. The two edges taper at the lift.
function mark(g,points,force,r){
 const side=[],back=[]
 for(let j=0;j<points.length-2;j+=2){
   const x=points[j],y=points[j+1],dx=points[j+2]-x,dy=points[j+3]-y
   const len=Math.hypot(dx,dy)
   if(!len)continue
   for(let i=0;i<4;i++){
     const t=i/3, u=(j+2*t)/(points.length-2)
     const radius=force*(.31+.84*sin((.047+.949*u)*Math.PI))*r(.87,1.09)
     const a=x+dx*t,b=y+dy*t+r(-.041,.041)
     const vx=-dy/len*radius,vy=dx/len*radius
     side.push([a+vx,b+vy]);back.push([a-vx,b-vy])
   }
 }
 const outline=side.concat(back.reverse())
 const path=new Path2D('M'+outline.map(p=>p.join(' ')).join('L')+'Z')
 g.fill(path)
}
function notes(g,W,H){
 const r=rng(1066)
 function word(s,x,y,size,color,pressure=.615,lean=-.125){
   g.fillStyle=color
   for(const ch of s){
     g.save()
     g.translate(x,y+r(-.033,.038)*size)
     g.rotate(r(-.055,.033))
     g.scale(size/16,size/16)
     g.transform(1,r(-.013,.013),lean,1,.71,-.042)
     for(const stroke of pen[ch].split('/'))
       mark(g,stroke.split(' ').map(Number),r(.91,1.136)*pressure,r)
     g.restore()
     x+=size*(ch<'一'?.776:.966)
   }
 }
 const blue='#273750',red='#9f3826',grey='#564431'
 g.fillStyle='#ddc9a3';g.fillRect(0,0,W,H)
 for(let i=0;i<6;i++){
   g.fillStyle='#b1655089';g.fillRect(8,48+i*35,157,.96)
 }
 g.fillRect(9,48,.9,175);g.fillRect(164,48,1,175)
 g.fillRect(77,83,1,105)
 word('量体单',44,13,29,red,.68,-.054)
 word('王姐',20,51,26,blue)
 word('26',110,52,27,red,.79)
 word('腰围',14,85,28,blue)
 word('74',94,87,29,blue,.75)
 word('裤长',15,121,27,blue)
 word('96',101,121,28,blue,.71)
 word('裤口',19,155,27,blue)
 word('18',96,154,29,blue,.72)
 word('改短2',15,191,27,blue)
 g.save();g.translate(105,197);g.rotate(-.105)
 g.strokeStyle='#963b26';g.lineWidth=1.63;g.strokeRect(0,0,51,24)
 word('已付',5,2,20,red,.81,0);g.restore()
 // Notebook folds, smear at the thumb and faded edges.
 const wash=g.createLinearGradient(0,0,174,0)
 for(const [u,c] of [[0,'#78533692'],[.1,'#c2a46b1f'],[.46,'#edd4ba21'],[.48,'#71543849'],[.51,'#f4e4c129'],[1,'#78483663']])wash.addColorStop(u,c)
 g.fillStyle=wash;g.fillRect(0,0,174,236)
 // Counterfoil and the matching half kept with the garment.
 g.fillStyle='#e4b894';g.fillRect(177,0,143,87)
 g.lineWidth=1.1;g.strokeStyle='#954231';g.strokeRect(183,6,131,73)
 g.fillStyle=red;g.fillRect(184,39,129,.84)
 word('取衣票',222,9,24,red,.69,-.027)
 word('王姐',190,45,25,grey)
 word('26',252,42,32,blue,.814)
 g.fillStyle='#c9b894';g.fillRect(178,90,63,79)
 word('26',185,102,33,blue,.89)
 word('已付',188,139,21,red,.8)
 g.fillStyle='#d8c69e';g.fillRect(246,91,74,76)
 word('棉布',252,95,29,blue)
 word('呢料',252,132,28,grey)
 g.fillStyle='#403529';g.fillRect(178,171,142,69)
 g.strokeStyle='#cba557';g.strokeRect(183,175,131,60)
 word('家用',221,178,17,'#e1c48e',.77,0)
 word('平缝机',202,196,33,'#deb866',.73,0)
 for(let i=0;i<1192;i++){
   g.fillStyle=r()<.5?'#4b342843':'#ffecc959'
   g.fillRect(r(0,W),r(0,H),r(.38,1.88),r(.22,1.36))
 }
}
const card={key:'tailor:job',label:'量体单',kind:'vector',w:.208,h:.282,bg:0xdec89c,
 fg:0x343243,widthPx:320,heightPx:240,paint:notes}
addCard(card.key,card.widthPx,card.heightPx,card.paint)
const brass=0xb29255,iron=0x474036,wood=0x946e47

// All offsets in the sheet use a top-left origin. U and V may be fractional
// so a curling ticket can run continuously from one face onto the next.
function sheet(w){
 let uv
 if(w.printed)uv=cardUV(w.printed,card.key)
 else {
   let id=w.labels.indexOf(card)
   if(id<0)id=w.labels.push(card)-1
   uv=[id+.001,.001,.998,.998]
 }
 if(!uv)return null
 return (x,y,dx,dy)=>[uv[0]+uv[2]*x/320,uv[1]+uv[3]*(1-(y+dy)/240),uv[2]*dx/320,uv[3]*dy/240]
}

// Two layers of carbon paper and an order pinned onto the left jamb.
function board(f,uv,r){
 f.box(0,0,-.053,.211,.301,.006,M.wood,0x725032,.86,1)
 f.panel(-.004,-.006,-.057,.188,.271,M.cloth,0x7e7970)
 f.panel(.002,-.003,-.058,.185,.262,M.cloth,0xbd9664)
 const corner=(i,j)=>[i*.09-.091+j*.004,.121-j*.059-i*.002,-.059-.001*(i%2)-.0015*(j===4)]
 for(let j=0;j<4;j++)for(let i=0;i<2;i++)
   f.face(corner(i,j+1),corner(i+1,j+1),corner(i+1,j),corner(i,j),M.sign,0xffffff,
     [.927,.97,.98,.97],uv(3+i*84,3+j*57,84,57))
 f.box(.001,.124,-.062,.082,.026,.007,M.metal,0x82765b,.92,1)
 f.panel(0,.116,-.066,.07,.006,M.glass,0xb0a288)
 for(const s of [-1,1]){
   f.panel(s*.029,.127,-.066,.006,.007,M.plain,iron)
   f.panel(s*.093,.135,-.057,.005,.006,M.metal,iron)
 }
 for(let i=0;i<10;i++){
   const x=r(-.091,.076)
   f.face([x,-.134,-.059],[x+.016,-.134,-.059],[x+.012,-.129,-.059],[x-.002,-.126,-.059],
     M.cloth,r()<.46?0xc2a783:0xb99964)
 }
}

// An overlapping ticket copy under an iron pattern weight. The red pencil
// has a sharpened wood bevel and graphite point.
function receipt(f,uv){
 const g=f.child(.061,.762,-.181,-.064)
 g.floor(-.009,.001,.004,.163,.093,M.cloth,0x705352,.92)
 g.floor(-.002,.002,.004,.157,.099,M.cloth,0xac9183)
 const p=(i,j)=>[-.08+i*.052,.003+(i===3&&j===0?.006:0),-.049+.095*j]
 for(let i=0;i<3;i++)g.face(p(i,0),p(i+1,0),p(i+1,1),p(i,1),M.sign,0xffffff,
   i===0?[.91,.96,.86,.74]:.994,uv(180+45*i,3,45,81))
 const weight=g.child(-.059,.003,.029)
 weight.bar([0,0,0],[0,.008,0],.023,M.metal,0x63584a,9,.021,1)
 weight.bar([0,.008,0],[0,.019,0],.014,M.glass,0x897966,7,.009,1)
 weight.bar([0,.018,0],[0,.028,0],.011,M.metal,iron,6,.01,1)
 const h=f.child(.487,.767,-.092,-.155)
 h.bar([-.069,0,0],[.067,0,0],.005,M.wood,0x962f25,6)
 h.bar([-.078,0,0],[-.069,0,0],.0012,M.wood,0xc89e64,6,.005)
 h.bar([-.082,0,0],[-.078,0,0],.0003,M.plain,0x353430,4,.0012)
 h.bar([.067,0,0],[.077,0,0],.005,M.metal,brass,6,.005,1)
}

function nameplate(f,uv){
 f.box(.19,.845,-.051,.088,.041,.009,M.metal,brass,.86,1)
 f.panel(.19,.845,-.0563,.084,.038,M.sign,0xffffff,.99,uv(181,174,136,63))
 for(const s of [-1,1]){
   f.panel(.19+s*.036,.845,-.0572,.0036,.0036,M.glass,0xccab69)
   f.panel(.19+s*.036,.845,-.0578,.0024,.0007,M.plain,iron)
 }
}

// The order number on this tab matches the carbon copy on the table.
function jobTab(g,uv){
 const a=g.child(-.108,-.253,-.041,-.21)
 a.box(0,.055,.02,.018,.046,.049,M.wood,wood)
 a.panel(0,.047,-.006,.021,.006,M.metal,0x796953)
 a.face([-.033,-.045,-.014],[.039,-.04,-.018],[.034,.044,-.002],[-.039,.041,-.002],
   M.sign,0xffffff,[.91,.99,.96,.94],uv(180,92,58,74))
 a.panel(-.005,.032,-.007,.006,.005,M.metal,iron)
}

// Pincushion pieced together from dark red fabric, a few coloured pins and
// a pair of flat wedges of chalk by the edge of the wood.
function tools(f,r){
 const g=f.child(-.416,.762,-.012)
 const p=(i,j)=>{
   const a=i*TAU/12,rad=[.046,.053,.043,.009][j]*(i%2===0?.91:1)
   return [rad*cos(a),[0,.022,.043,.047][j],rad*.845*sin(a)]
 }
 for(let i=0;i<12;i++){
   const normal=(k,v)=>{
     const a=k*TAU/12,ny=[-.29,.055,.914,5][v]
     return g.dir(unit([cos(a),ny,1.18*sin(a)]))
   }
   for(let j=0;j<3;j++){
     const corners=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]]
     g.w.emit(...corners.map(([k,v])=>g.at(...p(k,v))),M.cloth,
       tint(0x923a36,i%2===0?.93:1.07),[.79,.84,1,.97],[i/12,j/3,1/12,1/3],
       corners.map(([k,v])=>normal(k,v)))
   }
 }
 g.bar([0,.045,0],[0,.049,0],.011,M.cloth,0x6c2821,9,.008,1)
 for(let i=0;i<6;i++){
   const x=r(-.025,.023),z=r(-.016,.017)
   const h=r(.056,.08),a=x*1.37,b=z*1.58
   g.bar([x,.034,z],[a,h,b],.00075,M.glass,0xbdb9ad,3)
   const cap=[0xf0d6b6,0xb9beb3,0xd5aa42][i%3]
   g.bar([a,h-.002,b],[a,h+.002,b],.0026,M.glass,cap,5,.0021,1)
 }
 for(let i=0;i<2;i++){
   const a=f.child(-.466+i*.033,.762,-.138+i*.014,i?.491:-.065)
   const c=i?0x829bb0:0xe1d2b3
   const v=[[-.016,0,-.019],[.018,0,-.008],[-.009,0,.021]]
   const top=v.map(([x,,z])=>[x,.007,z])
   a.face(top[0],top[1],top[2],top[2],M.plain,c)
   for(let k=0;k<3;k++)a.face(v[k],v[(k+1)%3],top[(k+1)%3],top[k],M.plain,tint(c,.88))
 }
}

// Retain the exact plank UVs and interpolated shading of the tabletop under
// the pin cushion and spool. A dark ring is avoided even at a grazing angle.
function footShadow(f,cx,cz,radius,varnish){
 const u=radius*.5,v=u*.844
 const point=(i,j)=>[cx+u*(i-2),.7625,cz+v*(j-2)]
 const occlusion=(i,j)=>{
   const [x,,z]=point(i,j)
   const a=1.139/9,b=.493/5
   const tx=(x+.5255)/a,tz=(z+.2465)/b
   const l=Math.floor(tx)*a-.5255,n=Math.floor(tz)*b-.2465
   const s=tx-Math.floor(tx),t=tz-Math.floor(tz)
   const light=(1-Math.max(s,t))*varnish(l,n)+Math.min(s,t)*varnish(l+a,n+b)
     +Math.abs(s-t)*(s>t?varnish(l+a,n):varnish(l,n+b))
   const d=Math.hypot(i-2,j-2)
   return light*Math.min(1,.146+.228*d*d)
 }
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const a=point(i,j)
   f.face(a,point(i+1,j),point(i+1,j+1),point(i,j+1),M.wood,0x99633b,
     [occlusion(i,j),occlusion(i+1,j),occlusion(i+1,j+1),occlusion(i,j+1)],
     [a[0]/1.1,a[2]/1.1,u/1.1,v/1.1])
 }
}

// An open metal shuttle bobbin, with the last bit of thread trailing off
// its lower flange. The winding can be seen between the two flanges.
function bobbin(f,varnish){
 const axis=f.child(-.313,.762,.034)
 const steel=0x918878
 const edge=(i,y,r)=>[r*cos(i*TAU/9),y,r*sin(i*TAU/9)]
 for(let i=0;i<9;i++){
   const k=i+1
   for(const y of [0,.017]){
     axis.face(edge(i,y,.014),edge(k,y,.014),edge(k,y+.002,.014),edge(i,y+.002,.014),M.glass,steel)
     axis.face(edge(i,y+.002,.014),edge(k,y+.002,.014),edge(k,y+.002,.003),
       edge(i,y+.002,.003),M.glass,0xafa491)
   }
   axis.face(edge(i,.002,.011),edge(k,.002,.011),edge(k,.017,.011),edge(i,.017,.011),M.cloth,0xc3aa75)
 }
 axis.floor(0,.018,0,.007,.007,M.plain,0x292423)
 const thread=[[.011,.006,.002],[.018,.001,.001],[.038,.001,-.013],
   [.055,.001,-.008],[.058,.001,.009],[.048,.001,.017],[.031,.001,.012],[.031,.001,-.009],[.045,.001,-.029]]
 for(let i=1;i<thread.length;i++){
   const a=thread[i-1],b=thread[i]
   const dx=b[0]-a[0],dz=b[2]-a[2],k=.00116/Math.hypot(dx,dz)
   axis.face(a,b,[b[0]-dz*k,b[1],b[2]+dx*k],[a[0]-dz*k,a[1],a[2]+dx*k],M.cloth,0xd0bc8e)
 }
 footShadow(f,-.313,.034,.023,varnish)
 footShadow(f,-.416,-.012,.071,varnish)
}

export default function benchNotes(table,post,rack,span,garment,seed,varnish){
 const uv=sheet(table.w)
 if(!uv)return
 const r=rng((seed|0)^0x16998f2)
 board(post,uv,r)
 receipt(table,uv)
 nameplate(table,uv)
 jobTab(garment,uv)
 tools(table,r)
 bobbin(table,varnish)
 for(let j=0;j<2;j++){
   const x=(j-.5)*span*.56,y=1.288+j*.431
   rack.box(x,y,.335,.107,.051,.053,M.wood,wood,.9,1)
   rack.panel(x,y,.306,.1,.047,M.sign,0xffffff,.96,uv(249,93+j*37,67,35))
   for(const s of [-1,1])rack.panel(x+s*.046,y,.305,.005,.005,M.metal,iron)
 }
}
