import { clamp, hypot } from './math.js'

export function controls(walker){
  const scene=document.getElementById('scene')
  const stick=document.getElementById('stick'),knob=document.getElementById('knob')
  const keys=new Set(),reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let drive=null,turn=null,x=0,y=0,side=0,forward=0
  const active=()=>!document.querySelector('dialog[open]')
  const valid=/^(Key[WASDQE]|Arrow(Up|Down|Left|Right)|Shift(Left|Right))$/
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||!valid.test(e.code)||!active())return
    keys.add(e.code)
    e.preventDefault()
  })
  window.addEventListener('keyup',e=>keys.delete(e.code))
  const point=(a,b)=>{
    const amount=clamp(hypot(a,b),1,Infinity)
    knob.style.transform='translate('+(a/amount*79)+'%,'+(-b/amount*79)+'%)'
  }
  const driveMove=e=>{
    const rect=stick.getBoundingClientRect()
    const dx=(e.clientX-rect.left-rect.width*.5)/(rect.width*.31)
    const dy=(rect.top+rect.height*.5-e.clientY)/(rect.height*.31)
    const dist=hypot(dx,dy),strength=clamp((dist-.085)/.915)/(dist||1)
    side=dx*strength;forward=dy*strength
    point(side,forward)
  }
  const release=()=>{
    drive=null
    side=forward=0
    stick.classList.remove('active')
    point(0,0)
  }
  const clear=()=>{turn=null;keys.clear();release()}
  stick.onpointerdown=e=>{
    if(drive!==null||e.button!==0||!active())return
    e.preventDefault()
    stick.setPointerCapture(drive=e.pointerId)
    stick.classList.add('active')
    driveMove(e)
  }
  stick.onpointermove=e=>{if(e.pointerId===drive)driveMove(e)}
  stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=e=>{
    if(e.pointerId===drive)release()
  }
  scene.onpointerdown=e=>{
    if(turn!==null||e.button!==0||!active())return
    scene.setPointerCapture(turn=e.pointerId)
    x=e.clientX;y=e.clientY
  }
  scene.onpointermove=e=>{
    if(e.pointerId!==turn||!active())return
    const gain=e.pointerType==='touch'?2.55/Math.min(innerWidth,innerHeight):2.2/Math.min(940,innerHeight)
    walker.orient((e.clientX-x)*gain,(y-e.clientY)*gain)
    x=e.clientX;y=e.clientY
  }
  scene.onlostpointercapture=scene.onpointercancel=scene.onpointerup=e=>{if(e.pointerId===turn)turn=null}
  scene.oncontextmenu=e=>e.preventDefault()
  window.addEventListener('blur',clear)
  document.addEventListener('visibilitychange',clear)
  document.querySelectorAll('dialog').forEach(d=>d.addEventListener('focusin',clear))
  const axis=key=>Number(keys.has(key))
  let usingKeys=false
  return dt=>{
    if(!active())return
    const a=axis('KeyD')-axis('KeyA'),b=axis('KeyW')-axis('KeyS')
    const spin=axis('ArrowRight')-axis('ArrowLeft')+axis('KeyE')-axis('KeyQ')
    const tilt=axis('ArrowUp')-axis('ArrowDown')
    if(spin||tilt)walker.orient(spin*dt*1.54,tilt*dt*1.23)
    if(drive===null&&(usingKeys||a||b)){
      point(a,b);usingKeys=!!(a||b)
    }
    walker.update(dt,side+a,forward+b,keys.has('ShiftLeft')||keys.has('ShiftRight'),reduced.matches)
  }
}
