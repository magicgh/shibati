import { M, PI, rng } from '../math.js'
import { lettering } from '../handwriting.js'

// Keep the whole inscription in a common hand. Dry pigment and the original
// paint stream show through, but the centres of the strokes stay registered.
export function line(c,text,x,y,w,h,colour,hand='pen',seed=81,weight=.004){
  const r=rng(seed)
  c.save()
  c.fillStyle=colour
  const step=w/text.length
  for(let i=0;i<text.length;i++){
    const letter=text[i]
    if(letter===' ')continue
    c.save()
    c.translate(x+(i+.5+r(-.022,.021))*step,y+h*r(.477,.524))
    c.rotate(r(-.028,.028))
    c.transform(1,0,r(-.051,.013),1,0,0)
    const ok=lettering(c,letter,hand,step*r(.942,1.026),h*r(.931,1.02),weight,hand,seed+911*i)
    if(!ok){
      c.textAlign='center'
      c.textBaseline='middle'
      c.font=Math.min(h,step)+'px KaiTi,serif'
      c.fillText(letter,0,0,step)
    }
    c.restore()
  }
  c.restore()
}

export function wear(c,w,h,seed,wood=false){
  const r=rng(seed)
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#30190b57')
  g.addColorStop(.14,'#62422911')
  g.addColorStop(.58,'#fff6cb08')
  g.addColorStop(.91,'#49251317')
  g.addColorStop(1,'#411a0b44')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  if(wood){
    for(let j=0;j<h*4;j++){
      const x=r(-w*.1,w),y=r(0,h)
      c.fillStyle=j%4?'#fffbd410':'#210d0815'
      c.fillRect(x,y,r(8,96),r(.3,1.2))
    }
  }
  for(let j=0;j<w*h*.042;j++){
    const x=r(0,w),y=r(0,h)
    c.fillStyle=j%3?'#3719121f':'#fff6c83a'
    c.fillRect(x,y,r(.4,2.5),r(.3,1.3))
  }
  for(let j=0;j<w*.22;j++){
    const x=r(0,w),y=j%3?r(0,.093*h):r(.85*h,h)
    c.fillStyle=j%7?'#66301b39':'#c88e5057'
    c.beginPath()
    c.ellipse(x,y,r(.35,w*.009),r(.7,h*.017),r(-PI*.08,PI*.08),0,2*PI)
    c.fill()
  }
}

// All paper, sign and transfer art goes through the street's one atlas.
export function art(f,key,label,widthPx,heightPx,paint,bg=0xd9c296){
  const id='parlor/'+key
  const labels=f.w.labels
  let i=labels.findIndex(p=>p.key===id)
  if(i<0){
    i=labels.push({key:id,label,widthPx,heightPx,w:widthPx,h:heightPx,paint,
      bg,fg:0x40312a,kind:'vector'})-1
  }
  return (u=0,v=0,w=1,h=1)=>[i+.001+.998*u,.001+.998*v,w*.998,h*.998]
}

export function notice(f,w,h,key,rows,seed=151,red=false){
  const text=rows.join('')
  const ink=art(f,key,text,Math.round(w*460),Math.round(h*460),(c,W,H)=>{
    c.fillStyle=red?'#b64029':'#d9c698'
    c.fillRect(0,0,W,H)
    const gap=H*.8/rows.length
    for(let i=0;i<rows.length;i++){
      const row=rows[i],width=Math.min(gap*row.length*.93,W*.89)
      line(c,row,(W-width)*.5,H*.099+gap*(i+.038),width,gap*.90,red?'#291b17':i||rows.length===1?'#303433':'#912e19','pen',seed+i*83,.013)
    }
    wear(c,W,H,seed)
  })
  const t=(seed%13-6)*.006
  const p=(u,v)=>[w*(u-.5),h*(v-.5)+t*w*(u-.5),v<.1?-.016:-.003]
  f.face(p(0,0),p(1,0),p(1,.12),p(0,.12),M.sticker,0xffffff,.91,ink(0,0,1,.12))
  f.face(p(0,.12),p(1,.12),p(1,1),p(0,1),M.sticker,0xffffff,1,ink(0,.12,1,.88))
  for(let x of [-w*.351,w*.351]){
    f.panel(x,h*.469+t*x,-.005,w*.134,h*.148,M.cloth,0xab9971,.92)
  }
}
