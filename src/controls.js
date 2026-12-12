import { clamp, hypot } from './math.js'

export function controls(walker,settings={}){
  const scene=document.getElementById('scene')
  const stick=document.getElementById('stick'),knob=document.getElementById('knob')
  const keys=new Set(),reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let drive=null,turn=null,x=0,y=0,side=0,forward=0,pulled=false
  const active=()=>!document.hidden&&!document.querySelector('dialog[open]')
  const valid=/^(Key[WASDQE]|Arrow(Up|Down|Left|Right)|Shift(Left|Right))$/
  const axis=key=>Number(keys.has(key))
  const strafe=()=>axis('KeyD')-axis('KeyA')
  const walk=()=>axis('KeyW')-axis('KeyS')
  const running=()=>pulled||keys.has('ShiftLeft')||keys.has('ShiftRight')

  // Integrate the previous input up to each transition. A key or stick can
  // go down and up entirely between draws when the renderer is busy.
  let last=performance.now()
  function advance(event){
    const now=performance.now(),stamp=event?.timeStamp
    const end=stamp>0&&stamp<=now?stamp:now
    if(end<=last)return
    const elapsed=Math.min(.4,(end-last)/1000)
    last=end
    if(!active())return
    const spin=axis('ArrowRight')-axis('ArrowLeft')+axis('KeyE')-axis('KeyQ')
    const tilt=axis('ArrowUp')-axis('ArrowDown')
    const fast=running()
    const a=side+strafe(),b=forward+walk()
    const steps=Math.ceil(elapsed/.05),dt=elapsed/steps
    for(let i=0;i<steps;i++){
      if(spin||tilt)walker.orient(spin*dt*1.54*(settings.sensitivity??1),tilt*dt*1.23*(settings.sensitivity??1))
      walker.update(dt,a,b,fast,settings.bob===undefined?reduced.matches:!settings.bob)
    }
  }
  const point=()=>{
    const a=side+strafe(),b=forward+walk(),fast=running()
    const travel=(fast?77:55)/clamp(hypot(a,b),1,Infinity)
    stick.classList.toggle('fast',fast)
    knob.style.transform='translate('+(a*travel)+'%,'+(-b*travel)+'%)'
    knob.style.setProperty('--direction',(a||b?Math.atan2(a,b):0)+'rad')
  }
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||!valid.test(e.code)||!active())return
    e.preventDefault()
    if(e.repeat||keys.has(e.code))return
    advance(e)
    keys.add(e.code)
    point()
  })
  window.addEventListener('keyup',e=>{
    if(!keys.has(e.code))return
    advance(e)
    keys.delete(e.code)
    point()
  })
  const driveMove=e=>{
    advance(e)
    const rect=stick.getBoundingClientRect()
    const dx=(e.clientX-rect.left-rect.width*.5)/(rect.width*.31)
    const dy=(rect.top+rect.height*.5-e.clientY)/(rect.height*.31)
    const dist=hypot(dx,dy),strength=clamp((dist-.085)/.915)/(dist||1)
    side=dx*strength;forward=dy*strength
    // The outer band corresponds to Shift. Hysteresis avoids changing gait
    // on every pointer sample when holding the stick close to its rim.
    pulled=dist>(pulled?1.15:1.29)
    point()
  }
  const release=()=>{
    drive=null
    pulled=false
    side=forward=0
    stick.classList.remove('active')
    point()
  }
  const clear=()=>{
    turn=null
    keys.clear()
    release()
    if(walker.clear)walker.clear()
    else walker.speedX=walker.speedZ=walker.bob=0
    last=performance.now()
  }
  stick.onpointerdown=e=>{
    if(drive!==null||e.button!==0||!active())return
    e.preventDefault()
    stick.setPointerCapture(drive=e.pointerId)
    stick.classList.add('active')
    driveMove(e)
  }
  stick.onpointermove=e=>{if(e.pointerId===drive)driveMove(e)}
  stick.onpointerup=e=>{
    if(e.pointerId!==drive)return
    advance(e)
    release()
  }
  stick.onlostpointercapture=stick.onpointercancel=e=>{
    if(e.pointerId===drive)clear()
  }
  scene.onpointerdown=e=>{
    if(turn!==null||e.button!==0||!active())return
    scene.setPointerCapture(turn=e.pointerId)
    x=e.clientX;y=e.clientY
  }
  scene.onpointermove=e=>{
    if(e.pointerId!==turn||!active())return
    advance(e)
    const gain=(settings.sensitivity??1)*(e.pointerType==='touch'?2.55/Math.min(innerWidth,innerHeight):2.2/Math.min(940,innerHeight))
    walker.orient((e.clientX-x)*gain,(y-e.clientY)*gain)
    x=e.clientX;y=e.clientY
  }
  scene.onlostpointercapture=scene.onpointercancel=scene.onpointerup=e=>{if(e.pointerId===turn)turn=null}
  scene.oncontextmenu=e=>e.preventDefault()
  window.addEventListener('blur',clear)
  document.addEventListener('visibilitychange',clear)
  document.querySelectorAll('dialog').forEach(d=>d.addEventListener('focusin',clear))
  return dt=>{
    if(dt>0)advance()
  }
}
