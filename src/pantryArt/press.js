// The artwork uses a 200 by 200 design grid. The atlas, paper grain and
// material all belong to provisionArt. Use ink metrics rather than nominal
// point size so tall Chinese faces and short Roman capitals stay in register.
export const cream=0xffedc6,white=0xfffae9,black=0x291e17,gold=0xe9b443

const ink=n=>'#'+n.toString(16).padStart(6,'0')
export function type(a,copy,x,y,w,h,c,{serif=false,slant=0,weight=750,edge,stroke=5,turn=0}={}){
  const g=a.ctx
  g.save()
  g.font=weight+' 100px '+(serif?'"Kaiti SC","STKaiti","KaiTi","Noto Serif CJK SC","Songti SC","SimSun",serif':
    'Arial,"Noto Sans CJK SC","Microsoft YaHei","PingFang SC",sans-serif')
  g.textAlign='left';g.textBaseline='alphabetic';g.lineJoin='round'
  const m=g.measureText(copy),l=m.actualBoundingBoxLeft||0,r=m.actualBoundingBoxRight||m.width
  const up=m.actualBoundingBoxAscent||78,down=m.actualBoundingBoxDescent||0
  g.translate(x,y);g.rotate(turn);g.scale(w/Math.max(1,l+r),h/Math.max(1,up+down))
  g.transform(1,0,-slant,1,0,0)
  if(edge!==undefined){
    g.strokeStyle=ink(edge);g.lineWidth=stroke
    g.strokeText(copy,(l-r)/2,(up-down)/2)
  }
  g.fillStyle=ink(c);g.fillText(copy,(l-r)/2,(up-down)/2)
  g.restore()
}

// Individual fitted characters are useful for the irregular signwriter's
// names on paper liquor labels. Coordinates are advance, rise and rotation.
export function letters(a,str,x,y,w,h,c,offsets,options={}){
  const step=w/str.length
  Array.from(str).forEach((letter,i)=>{
    const [dy,scale,turn]=offsets[i]
    type(a,letter,x-w/2+(i+.5)*step,y+dy,step*.94,h*scale,c,{serif:true,turn,...options})
  })
}

export function rule(a,x,y,w,h,colors,down=false) {
  const g=a.ctx.createLinearGradient(x,y,x+(down?0:w),y+(down?h:0))
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),ink(col)))
  a.ctx.fillStyle=g;a.ctx.fillRect(x,y,w,h)
}

// Thin gravure strokes. Code bars are decorative and have no data payload.
export function batch(a,x,y,w,h,c,rows=5){
  const d=h/rows
  for(let k=0;k<rows;k++){
    const end=x+w*(k===rows-1?.67:1)
    for(let i=x;i<end;i+=d*.94){
      if(a.rand()<.087)continue
      a.rect(i,y+k*d,a.rand(.37,.8)*d,d*a.rand(.38,.74),c)
    }
  }
}

export function bars(a,x,y,w,h,bg=white,c=black){
  a.rect(x,y,w,h,bg)
  let i=x+w*.065,end=x+w*.934
  while(i<end){
    const unit=w*.009,wide=(a.rand()>.79?3:1)*unit
    a.rect(i,y+h*.07,wide,h*.71,c)
    i+=wide+unit*a.rand(.75,3.1)
  }
  batch(a,x+w*.09,y+h*.82,w*.85,h*.12,c,1)
}

export function timeHonored(a,x,y,w,h,c){
  a.ctx.save();a.ctx.translate(x,y);a.ctx.scale(w/24,h/24)
  a.curve('M1 23V1H23V23H15M6 23V6H18V10H10V14H18V18H10V23',c,2.2)
  a.ctx.restore()
}

export function blossom(a,x,y,size,col,core,n=5,aspect=1){
  a.rotate(x,y,.214,()=>{
    a.ctx.scale(size,size*aspect)
    for(let j=0;j<n;j++)a.rotate(0,0,j*Math.PI*2/n,()=>{
      a.curve('M0 0C-1 -.54 -.39 -1.14 -.08 -.97Q0 -.93 .12 -.985C.57 -1.07 .93 -.46 0 0',col)
    })
    a.oval(0,0,.249,.249,core)
  })
}

export function citrus(a,x,y,r,aspect,peel,pulp,angle=0) {
  a.rotate(x,y,angle,()=>{
    a.ctx.scale(r,r*aspect)
    a.oval(0,.083,1,1,0xad4811)
    a.oval(0,0,1,1,peel)
    a.oval(0,0,.92,.92,0xffedb3)
    for(let i=0;i<9;i++)a.rotate(0,0,i*2*Math.PI/9,()=>{
      a.curve('M.08 .01L.78 .01Q.92 .03 .71 .46L.64 .49Z',pulp)
      a.curve('M.44 .108L.78 .076M.39 .151L.74 .236M.52 .27L.64 .369',0xffd75d,.031)
    })
    a.oval(0,0,.077,.092,cream)
  })
}
