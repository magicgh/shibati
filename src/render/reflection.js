import { PerspectiveCamera, Mesh, PlaneGeometry, CircleGeometry, NodeMaterial, HalfFloatType, RenderTarget,
  Vector2, Vector3, Frustum, Matrix4, Box3, DataTexture, RGBAFormat, LinearFilter } from 'three/webgpu'
import { uv, vec2, vec3, vec4, texture, length, positionWorld, mix, uniform } from 'three/tsl'
import { MovingBatch } from './geometry.js'
import { reflectionBody } from '../playerImage.js'
import { crowdSkin } from './skin.js'
import { silverWear, mirrorRows } from '../mirrorWear.js'
import { hideOutside } from './cull.js'

const up=new Vector3(0,1,0)
const silver=4,reflectionOnly=5

// The virtual camera looks along the mirror normal. An asymmetric frustum
// passes exactly through all four corners. Its near plane removes anything
// behind the silver, including the old fallback view used by the CPU path.
export function reflectedView(camera,eye,m,far=2240){
  const d=eye.clone().sub(m.center).dot(m.normal)
  const n=d+.005
  camera.position.copy(eye).addScaledVector(m.normal,-2*d)
  camera.lookAt(camera.position.clone().add(m.normal))
  camera.updateMatrixWorld()
  const center=m.center.clone().sub(camera.position)
  const u=center.dot(new Vector3().crossVectors(m.normal,up))
  const v=center.y,q=n/d
  camera.near=n;camera.far=far
  camera.projectionMatrix.makePerspective((u-m.width/2)*q,(u+m.width/2)*q,
    (v+m.height/2)*q,(v-m.height/2)*q,n,camera.far,camera.coordinateSystem)
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  return d
}

// A thin vertical rectangle can leave the frame well before its bounding sphere.
function glassInView(m,frustum){
  for(const plane of frustum.planes){
    const n=plane.normal
    const width=Math.abs(n.x*m.normal.z-n.z*m.normal.x)
    if(plane.distanceToPoint(m.center)<-.5*(width*m.width+Math.abs(n.y)*m.height))return false
  }
  return true
}

// Project the glass onto the plane joining the front edges of two solid
// side walls. Suppress it only when the entire image falls on one side
// and every ray is below the lintel and above the sill.
function behindWall(m,camera,d){
  const door=m.opening
  if(!door||door.inset<=0||d<=door.inset)return false
  const q=1-door.inset/d,E=camera.position,C=m.center,N=m.normal
  const p=camera.matrixWorldInverse.elements
  const nearest=-(p[2]*C.x+p[6]*C.y+p[10]*C.z+p[14])-Math.hypot(m.width,m.height)*.5
  if(q*nearest<=camera.near+.01)return false
  const x=E.x+(C.x-E.x)*q-door.center.x
  const z=E.z+(C.z-E.z)*q-door.center.z
  const y=E.y+(C.y-E.y)*q-door.center.y
  return Math.abs(x*N.z-z*N.x)>(door.width+m.width*q)*.5+.01&&
    Math.abs(y)<(door.height-m.height*q)*.5-.01
}

// An occlusion query on the glass's own draw in the main view reports when
// walls or shutters hide all of it. Drawing the glass after the rest of the
// street lets them count. Answers arrive a frame or two late.
function watch(mesh){
  const w={hidden:false,seen:-1e9,streak:0,skip:0,drawn:-1e9,width:0,height:0}
  const before=mesh.onBeforeRender
  mesh.occlusionTest=true
  mesh.renderOrder=99
  mesh.onBeforeRender=function(renderer){
    before.apply(this,arguments)
    const now=performance.now()
    w.streak=now-w.seen<100?w.streak+1:1
    w.seen=now
    w.hidden=renderer.isOccluded(mesh)
  }
  return w
}

// Redraw the reflection every frame while the glass is in sight. Hidden
// glass keeps an image at most two frames old, so nothing stale shows when
// it comes out. Glass under an eighth of the screen height is redrawn on
// alternate frames. No image is older than 0.1 s.
function due(m,share){
  const now=performance.now(),w=m.watch??=watch(m.mesh),{width,height}=m.target
  const hidden=w.hidden&&w.streak>2&&now-w.seen<100
  const every=hidden?3:share<.12?2:1
  if(w.width===width&&w.height===height&&now-w.drawn<100&&++w.skip<every)return false
  w.skip=0;w.drawn=now;w.width=width;w.height=height
  return true
}

export function mirrors(scene,camera,state,u){
  const virtual=new PerspectiveCamera(),body=new MovingBatch(scene,null,reflectionOnly)
  let skin
  const frustum=new Frustum(),matrix=new Matrix4(),reflected=new Frustum(),figure=new Box3()
  let held={t:-1}
  camera.layers.enable(silver)
  virtual.layers.enable(reflectionOnly)
  const planes=(state.world.mirrors??[]).map(({center,normal,width,height,opening,shape})=>{
    const P=new Vector3(center[0],center[1],-center[2])
    const N=new Vector3(normal[0],0,-normal[2]).normalize()
    if(opening){
      const [x,y,z]=opening.center
      const point=new Vector3(x,y,-z)
      opening={...opening,center:point,inset:point.dot(N)-P.dot(N)}
    }
    const seed=(Math.round(center[0]*97)*73856093^Math.round(center[2]*97)*19349663)>>>0
    return {center:P,normal:N,width,height,opening,oval:shape==='oval',seed}
  })
  // Ageing the silver takes tens of milliseconds. A worker does it while the
  // walker approaches. Glass needed before the answer is aged here instead.
  let ager=null,idle=0,failed=typeof Worker==='undefined'
  function retire(){
    clearTimeout(idle)
    ager?.terminate()
    ager=null
    for(const p of planes)p.aging=false
  }
  function age(m){
    if(failed||m.wear||m.aged||m.aging)return
    try{
      if(!ager){
        ager=new Worker(new URL('../mirrorWear.worker.js',import.meta.url),{type:'module'})
        ager.onmessage=({data:{id,wear}})=>{
          const m=planes[id]
          if(m.aging)Object.assign(m,{aging:false,aged:wear})
          if(!planes.some(p=>p.aging))idle=setTimeout(retire,20000)
        }
        ager.onerror=()=>{failed=true;retire()}
      }
      clearTimeout(idle)
      ager.postMessage({id:planes.indexOf(m),width:m.width,height:m.height,seed:m.seed,oval:m.oval})
      m.aging=true
    }catch{failed=true;retire()}
  }
  function resize(m,rows){
    const columns=Math.round(rows*m.width/m.height)
    if(m.target)m.target.setSize(columns,rows)
    else m.target=new RenderTarget(columns,rows,{type:HalfFloatType,depthBuffer:true})
    m.texel.value.set(1.6/columns,1.6/rows)
  }
  function prepare(m,renderer,rows){
    m.texel=uniform(new Vector2())
    resize(m,rows)
    const target=m.target
    const wear=m.aged??silverWear(m.width,m.height,m.seed,m.oval)
    m.aged=null;m.aging=false
    const map=m.wear=new DataTexture(wear.data,wear.width,wear.height,RGBAFormat)
    map.magFilter=map.minFilter=LinearFilter
    map.needsUpdate=true
    const mat=new NodeMaterial()
    const at=(x,y)=>texture(target.texture,vec2(x,y))
    const flip=vec2(uv().x.oneMinus(),uv().y.oneMinus())
    const image=texture(target.texture,flip).rgb
    // Light falling on the glass, from broad taps across the reflected room.
    const room=at(.5,.5).rgb.add(at(.18,.22).rgb).add(at(.82,.22).rgb).add(at(.18,.8).rgb).add(at(.82,.8).rgb).mul(.2)
    const mark=texture(map,uv())
    const {x:dx,y:dy}=m.texel
    const soft=at(flip.x.add(dx),flip.y).rgb.add(at(flip.x.sub(dx),flip.y).rgb)
      .add(at(flip.x,flip.y.add(dy)).rgb).add(at(flip.x,flip.y.sub(dy)).rgb).mul(.25)
    // Old silver on greenish float glass, softened under the dust film. The
    // dark paint behind lost silver catches only a little scattered light.
    const glass=mix(image,soft,mark.g.mul(.6)).mul(vec3(.792,.858,.816))
    const tint=mix(glass,room.mul(vec3(.052,.047,.041)),mark.r)
      .add(room.mul(mark.g.mul(.075).add(mark.b.mul(.32))))
    mat.fragmentNode=vec4(tint,length(positionWorld.mul(vec3(1,1,-1)).sub(u.eye)))
    const shape=m.oval?new CircleGeometry(.5,48).scale(m.width,m.height,1):new PlaneGeometry(m.width,m.height)
    m.mesh=new Mesh(shape,mat)
    m.mesh.layers.set(silver)
    m.mesh.position.copy(m.center)
    m.mesh.lookAt(m.center.clone().add(m.normal))
    m.mesh.name='silver glass'
    scene.add(m.mesh)
    virtual.coordinateSystem=renderer.coordinateSystem
  }
  return {
    get count(){return planes.length},
    draw(renderer,eye,t,material){
      if(!planes.length)return
      const E=camera.position
      camera.updateMatrixWorld()
      frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem)
      const focal=u.resolution.value.y/(2*Math.tan(camera.fov*Math.PI/360))
      let active=null,range=10.5
      for(const m of planes){
        if(m.mesh)m.mesh.visible=false
        const distance=m.center.distanceTo(E)
        if(distance<14)age(m)
        // Glass under about a hundred rows on screen keeps its painted backing.
        if(distance>=range||m.height*focal<96*distance)continue
        const d=m.normal.dot(E)-m.normal.dot(m.center)
        if(d<.048||!glassInView(m,frustum)||behindWall(m,camera,d))continue
        active=m;range=distance
      }
      if(!active)return
      // Only the nearest glass is drawn, at a fraction of its size on screen.
      const rows=mirrorRows(active.height*focal/range,active.target?.height)
      if(!active.mesh)prepare(active,renderer,rows)
      else if(rows!==active.target.height)resize(active,rows)
      if(!due(active,active.height*focal/range/u.resolution.value.y)){active.mesh.visible=true;return}
      // Include the same sky dome as the main camera.
      reflectedView(virtual,E,active,camera.far)
      reflected.setFromProjectionMatrix(matrix.multiplyMatrices(virtual.projectionMatrix,virtual.matrixWorldInverse),virtual.coordinateSystem)
      // Skin the reflected walker only when the glass can show it. Out of
      // sight its pose and detail level still advance, without skinning.
      // Standing still it only sways and blinks, so CPU skinning then runs
      // on alternate frames.
      figure.min.set(eye.x-1,eye.y-2.1,-eye.z-1)
      figure.max.set(eye.x+1,eye.y+.5,-eye.z+1)
      const seen=reflected.intersectsBox(figure),W=state.walker
      const still=t-held.t<.1&&held.step===W.step&&held.x===eye.x&&held.z===eye.z&&
        Math.abs(held.yaw-eye.yaw)<.001&&Math.abs(held.pitch-eye.pitch)<.001
      if(skin===undefined)skin=crowdSkin(renderer,scene,material,reflectionOnly)
      const hold=!skin?.ready&&seen&&still&&!held.hold&&!!body.mesh?.visible
      held={t,step:W.step,x:eye.x,z:eye.z,yaw:eye.yaw,pitch:eye.pitch,hold}
      if(skin?.ready){
        skin.upload(seen?[reflectionBody(state,eye,t,range,true)]:[])
        if(body.mesh)body.dispose()
      }
      if(!skin?.ready&&!hold){
        body.material=material
        body.upload(seen?[reflectionBody(state,eye,t,range)]:[])
      }
      if(!seen)reflectionBody(state,eye,t,range,true)
      const p=virtual.position
      const old=renderer.getRenderTarget()
      const hidden=hideOutside(scene,reflected)
      try{
        u.eye.value.set(p.x,p.y,-p.z)
        renderer.setRenderTarget(active.target)
        renderer.render(scene,virtual)
      }finally{
        renderer.setRenderTarget(old)
        u.eye.value.set(eye.x,eye.y,eye.z)
        for(const o of hidden)o.visible=true
      }
      active.mesh.visible=true
    },
    dispose(){
      retire()
      body.dispose()
      skin?.dispose()
      for(const m of planes)if(m.mesh){
        m.mesh.geometry.dispose()
        m.mesh.material.dispose()
        m.target.dispose()
        m.wear.dispose()
        scene.remove(m.mesh)
      }
    }
  }
}
