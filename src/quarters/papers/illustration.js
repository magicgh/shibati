import { PI, sin, cos, mix } from '../../math.js'
import { jot } from '../../handwriting.js'

// Illustrations are ink shapes on small printing plates, with coordinates
// local to the plate. Large-tone washes first, then the line work and grain.
export function illustrations(c,r,rect,line,disc){
  const yellow='#f2c95b',cream='#f6e5c2',ink='#263334',leaf='#39533a',blue='#6793a3'
  function wash(y,h,a,b){
    const g=c.createLinearGradient(0,y,0,y+h)
    g.addColorStop(0,a);g.addColorStop(1,b)
    rect(-1,y,103,h,g)
  }
  function clipped(x,y,w,h,paint){
    c.save();c.translate(x,y);c.scale(w/100,h/70)
    c.beginPath();c.rect(0,0,100,70);c.clip()
    paint()
    c.restore()
  }
  function hills(i){
    const warm=i%2
    wash(0,70,warm?'#97a5a7':'#6a9bb5',warm?'#ffbc71':'#dae4d1')
    disc(warm?30:72,19,5,5,'#f8dc99')
    for(let j=0;j<27;j++){
      c.globalAlpha=r(.12,.39)
      disc(r(0,100),r(2,33),r(3,17),r(.18,.89),cream)
    }
    c.globalAlpha=1
    for(let k=0;k<4;k++){
      const points=[-2,72]
      for(let j=-1;j<108;j++){
        const u=i*.97+1.4*k
        points.push(j,21+sin(u+j*.083)*4+4*sin(u+j*.04+k)+k*4.7+r(-1.37,1.17))
      }
      line([...points,105,72],warm?['#ac9583','#ab8465','#835e49','#503e3c'][k]:
        ['#9fb8af','#869e95','#607d77','#315754'][k],1,true)
    }
  }
  function river(i){
    hills(i)
    const warm=i%2,bank=warm?'#533f37':'#313e45'
    for(let j=0;j<37;j++){
      const u=r(-3,98),H=r(2,17)*(i===2?.48:1)+4*sin(.06*u)**2,w=r(1,4.5)
      const tone=[bank,'#726a5c','#685e51','#9a9282'][j%4]
      rect(u,41-H,w,H,tone)
      rect(u+w*.79,41-H,w*.21,H,bank)
      for(let k=0;k<H;k+=r(1.8,3))rect(u+.16,42-H+k,w*.52,.45,j%4?cream:yellow)
    }
    wash(41,29,warm?'#ba946b':'#96b7be',warm?'#726051':'#567879')
    for(let j=0;j<98;j++){
      c.globalAlpha=r(.14,.63)
      rect(r(-5,99),r(42,70),r(1,13),r(.23,1),j%2?cream:bank)
    }
    c.globalAlpha=1
    if(i===2){
      // Steel arch in three-quarter view. The suspended road is continuous.
      for(const d of [0,2.8]){
        let last
        for(let j=0;j<=24;j++){
          const u=j/24,t=4*u*(1-u),x=4+92*u,y=51-22*t-11*u+d
          if(last)line([...last,x,y],d?bank:'#9f4029',1.85)
          if(!d)line([x,y,x,22-7*u],bank,.47)
          last=[x,y]
        }
      }
      line([-4,22,103,14],bank,2.8)
      line([-4,20,103,12],'#c48854',.95)
    }else{
      for(const u of [26,77]){
        rect(u,14,1.69,37,bank)
        for(let k=-6;k<7;k++)line([u+.8,15+Math.abs(k)*.79,u+.8+k*3.7,37],bank,.44)
      }
      rect(-1,37,102,1.9,bank)
    }
    line([35,59,74,59,69,63,43,63],bank,1,true)
    rect(48,54,16,5,cream);rect(52,51,6,4,cream)
    for(let j=0;j<5;j++)rect(49+3*j,55,2,1.2,bank)
    rect(55,49,2,5,'#a32a1d')
    for(let j=0;j<8;j++)rect(r(10,38),r(59,65),r(4,20),.6,'#f5e6cc')
    for(let j=0;j<2;j++)for(let k=0;k<39;k++){
      const u=r(-2,19)
      disc(j?100-u:u,r(56+.47*u,72),r(1,6),r(1,6),j?'#273c35':'#364331')
    }
  }
  function produce(){
    rect(-1,0,102,70,'#312d21')
    for(const [x,y,a,b,light,dark] of [[23,16,29,15,'#ddb788','#80502d'],[71,14,28,16,'#86a44e','#315122'],
      [21,51,35,24,'#6b8733','#304a1d'],[71,51,31,23,'#c14421','#681d12']]){
      disc(x,y,a,b,'#b48048');disc(x,y,a-2,b-2,'#563621')
      for(let j=0;j<137;j++){
        const ang=r(0,2*PI),t=Math.sqrt(r()),u=x+a*.87*cos(ang)*t,v=y+b*.92*sin(ang)*t
        const h=r(2.7,5),w=r(2,4)
        disc(u,v,w,h,dark,ang);disc(u-.7,v-.8,w*.84,h*.79,light,ang)
        disc(u-1.6,v-2,.73,.47,'#f5d39e')
        if(x>30&&y>30)line([u,v-1,u+.6,v-3,u+2.1,v-4],'#466333',.93)
      }
    }
    line([33,47,36,18],cream,1.38)
    line([22,8,46,6,47,27,23,29],'#f7e4b2',1,true)
    jot(c,'二',26,11,18,14,'#5c3320','pen',662,.026)
  }
  function bloom(x,y,size,tint){
    for(let i=0;i<6;i++){
      const t=PI*i/3
      disc(x+cos(t)*size*.52,y+sin(t)*size*.52,size*.62,size*.41,tint,t)
      disc(x+cos(t)*size*.38,y+sin(t)*size*.38,size*.44,size*.09,'#aa5436',t)
    }
    disc(x,y,size*.24,size*.24,yellow)
  }
  function botanical(vase){
    wash(0,70,vase?'#516a61':'#b8ccc2',vase?'#cfac83':'#ebdcae')
    if(vase){
      disc(57,62,36,3,'#8c7057')
      disc(48,46,18,18,'#d6e2d7')
      rect(40,24,14,14,'#d6e2d7')
      disc(47,25,10,2,'#304a5b')
      for(let j=0;j<12;j++){
        const y=55-j*1.8
        disc(42+sin(j*.79)*7,y,3,1.3,'#3c6481',j*.87)
      }
      disc(48,59,13,1.44,'#375177')
    }
    const x=vase?48:4,y=vase?25:72
    for(let j=0;j<7;j++){
      const u=r(13,87),v=r(4,vase?19:55)
      line([x,y,mix(x,u,.57)+2,mix(y,v,.57),u,v],vase?'#584126':leaf,r(.46,1.76))
      for(let k=0;k<6;k++){
        const t=r(.13,.96)
        disc(mix(x,u,t),mix(y,v,t),r(4,10),r(.96,2.82),k%2?leaf:'#6d8238',r(.1,2.3))
      }
      bloom(u,v,r(3.5,vase?8:11),j%3===0?'#f2d89d':vase?'#d95441':'#d48d82')
    }
  }
  function birds(){
    hills(2)
    for(let j=0;j<5;j++){
      const x=21+j*12,y=13+Math.abs(j-2)*4
      line([x-6,y-2,x-2,y-1,x,y+2,x+3,y-1,x+6,y-2],ink,1.13)
    }
    for(let j=0;j<9;j++){
      const y=42+j*3.3
      line([-1,y,20,y+1,49,y+3,71,y-2,101,y-5],j%3?blue:'#dcbd76',1.75)
    }
    for(const u of [6,12,87,94])for(let i=0;i<21;i++){
      const v=15+i*2.62
      line([u-r(2,9),v+6,u,v-4,u+r(2,9),v+6],ink,.97,true)
    }
  }
  function planet(){
    wash(0,70,'#11202d','#28505c')
    for(let j=0;j<75;j++)disc(r(0,100),r(0,70),r(.18,.65),.42,cream)
    c.save();c.translate(51,36);c.rotate(-.46)
    for(let k=0;k<2;k++){
      if(k){
        disc(0,0,25,25,'#c8803d');c.save();c.beginPath();c.arc(0,0,25,0,2*PI);c.clip()
        for(let j=0;j<36;j++){
          const y=r(-25,24);rect(-26,y,52,r(.25,1.9),j%3?'#deb469':'#81462e')
        }
        const grad=c.createRadialGradient(-12,-11,1,-4,-6,29)
        grad.addColorStop(0,'rgba(255,235,168,.8)');grad.addColorStop(.46,'rgba(189,126,62,.12)')
        grad.addColorStop(1,'rgba(33,20,29,.84)');rect(-26,-26,52,52,grad)
        c.restore()
      }
      for(let j=0;j<7;j++){
        c.strokeStyle=j%3===0?'#9f845f':'#ead8ad';c.lineWidth=.71
        c.beginPath();c.ellipse(0,0,36+1.83*j,8+.42*j,0,k?0:PI,k?PI:PI*2);c.stroke()
      }
    }
    c.restore()
  }
  function computer(){
    wash(0,70,'#608897','#cbdbce')
    line([13,9,73,3,88,10,87,44,74,54,13,54],'#686356',1,true)
    line([13,9,73,5,73,52,13,54],cream,1,true)
    rect(18,12,50,36,'#3f483d');rect(21,14,43,29,'#4f8abd')
    line([21,31,38,27,64,35,64,43,21,43],'#91a04d',1,true)
    rect(26,19,19,13,cream);rect(26,19,19,3,'#173e80')
    rect(24,54,45,3,'#766b54')
    line([21,55,75,54,88,65,11,67],cream,1,true)
    for(let i=0;i<4;i++)for(let j=0;j<14;j++)rect(21+j*4.11-.92*i,56+i*2.2,3.2,1.33,'#988e74')
    disc(89,56,4,6,'#e3d6b5',-.36)
  }
  function fish(){
    wash(0,70,'#648e87','#273f45')
    for(let j=0;j<17;j++){
      const u=r(0,99),v=r(2,69)
      disc(u,v,r(7,15),r(3,8),j%2?'#3f6548':'#638440')
      line([u-8,v-1,u,v,u+8,v+2],leaf,.78)
    }
    for(let j=0;j<2;j++){
      c.save();c.translate(j?64:36,j?45:20);c.rotate(j?2.71:.26)
      line([-17,-2,-29,-8,-27,2,-31,9,-13,5],cream,1,true)
      disc(0,0,24,9,cream);disc(11,0,9,7,'#d24c21')
      disc(-6,2,7,6,'#c35a24',.67);disc(20,-3,1.29,1.29,ink)
      disc(4,8,7,2,'#eab172',-.6)
      c.restore()
    }
    bloom(84,14,10,'#f2b3a2')
  }
  function pencils(){
    wash(0,70,'#c2d1cd','#edbf78')
    c.save();c.translate(6,25);c.rotate(-.22)
    for(const [j,color] of ['#b63021','#e3b237','#61864d','#33849c','#91373b'].entries()){
      const x=16*j,y=r(6,25)
      rect(x,y,13,70,color);rect(x+3,y,2.5,70,'#edb781')
      line([x,y,x+6,y-19,x+13,y],'#d99d60',1,true)
      line([x+3,y-10,x+6,y-19,x+9,y-10],ink,1,true)
    }
    c.restore()
  }
  function house(){
    hills(1)
    rect(0,52,100,18,'#624634')
    line([2,30,23,19,89,23,98,33],'#332d23',1,true)
    rect(8,32,84,24,'#ad6145')
    for(const y of [33,46])for(let i=0;i<8;i++)rect(12+i*10,y,6,9,i%2?ink:'#674636')
    for(const y of [31,43])rect(6,y,88,2.4,'#49251d')
    for(let i=0;i<56;i++){
      const x=r(0,99)
      disc(x,r(55,67),r(4,9),r(1,4),i%2?'#776c39':'#433a1c')
    }
  }
  function bamboo(){
    wash(0,70,'#59866c','#d4cca4')
    for(let j=0;j<4;j++){
      const u=13+j*23
      line([u+8,-2,u,72],leaf,r(1.5,3.5))
      for(let k=0;k<5;k++){
        const v=k*16
        line([u,v+4,u+8,v+5],ink,1.3)
        for(const s of [-1,1])disc(u+9*s,v,13,2,k%2?leaf:'#6d7342',r(.16,.71)*s)
      }
    }
    for(let i=0;i<13;i++){
      const u=r(4,97),v=r(2,70)
      disc(u,v,1.77,3.6,'#efe3ac',r(.55,1.88))
    }
  }
  function chip(){
    wash(0,70,'#1c553a','#52918e')
    for(let j=0;j<27;j++){
      const x=r(0,100),y=r(0,70)
      line([x,y,x+14,y,x+22,y-8,x+48,y-8],'#b9a459',.69)
      disc(x,y,1.5,1.5,yellow)
    }
    c.save();c.translate(48,37);c.rotate(-.392)
    for(let j=0;j<8;j++)for(const s of [-1,1]){
      rect(-17+5*j,s*20-4,2.6,8,'#c8baa0')
      rect(s*25-4,-15+4*j,8,2.2,'#ddd1be')
    }
    rect(-25,-19,50,38,'#1d211f');rect(-17,-14,34,28,'#7e796f')
    rect(-16,-13,32,26,'#cfc7af')
    for(let i=0;i<4;i++)rect(-13,-7+3*i,r(10,24),1,'#413a31')
    c.restore()
  }
  function balloons(){
    wash(0,70,'#568aa1','#fce1af')
    for(let j=0;j<16;j++)disc(r(0,99),r(21,65),r(3,16),r(.5,2.8),'#e3cfac')
    for(const [x,y,t] of [[32,22,1],[61,41,.46],[83,15,.32]]){
      c.save();c.translate(x,y);c.scale(t,t)
      line([-14,8,-5,23,5,23,14,8],'#b1422b',1,true)
      for(let i=0;i<7;i++)disc(0,0,18-2.2*i,17,i%2?yellow:'#ad3928')
      line([-5,21,-3,27,3,27,5,21],ink,.68)
      rect(-4,27,8,5,'#613d1e')
      c.restore()
    }
  }
  function cup(){
    wash(0,70,'#d7b57e','#945531')
    disc(49,53,43,9,'#693821');disc(46,50,43,10,cream)
    disc(69,34,14,12,cream);disc(70,34,9,8,'#a86b3d')
    disc(44,28,24,25,cream);rect(20,16,48,14,cream)
    disc(44,17,24,9,'#efe9c6');disc(44,18,21,7,'#54301e')
    for(let j=0;j<7;j++)disc(r(26,63),r(14,19),3,1,'#978045')
    line([29,37,43,40,60,36],'#597879',2)
    line([31,41,43,44,57,40],'#597879',.88)
  }
  const draw=[()=>botanical(false),birds,fish,planet,bamboo,()=>botanical(true),null,computer,pencils,()=>river(3),house,()=>botanical(false),
    chip,balloons,()=>river(4),cup,fish,house,bamboo]
  return {
    daily:(x,y,w,h,i)=>clipped(x,y,w,h,()=>i===0?produce():river(i)),
    journal:(x,y,w,h,i)=>clipped(x,y,w,h,draw[i])
  }
}
