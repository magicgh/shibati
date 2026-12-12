import { PerspectiveCamera, Mesh, PlaneGeometry, NodeMaterial, HalfFloatType, RenderTarget,
  Vector3, Frustum, Sphere, Matrix4 } from 'three/webgpu'
import { uv, vec2, vec3, vec4, texture, length, positionWorld } from 'three/tsl'
import { MovingBatch } from './geometry.js'
import { reflectionBody } from '../playerImage.js'
import { crowdSkin } from './skin.js'

const up=new Vector3(0,1,0)
const silver=4,reflectionOnly=5

// The virtual camera looks along the mirror normal. An asymmetric frustum
// passes exactly through all four corners. Its near plane removes anything
// behind the silver, including the old fallback view used by the CPU path.
export function reflectedView(camera,eye,m){
  const d=eye.clone().sub(m.center).dot(m.normal)
  const n=d+.005
  camera.position.copy(eye).addScaledVector(m.normal,-2*d)
  camera.lookAt(camera.position.clone().add(m.normal))
  camera.updateMatrixWorld()
  const center=m.center.clone().sub(camera.position)
  const u=center.dot(new Vector3().crossVectors(m.normal,up))
  const v=center.y,q=n/d
  camera.near=n;camera.far=1000
  camera.projectionMatrix.makePerspective((u-m.width/2)*q,(u+m.width/2)*q,
    (v+m.height/2)*q,(v-m.height/2)*q,n,camera.far,camera.coordinateSystem)
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  return d
}

export function mirrors(scene,camera,state,u){
  const virtual=new PerspectiveCamera(),body=new MovingBatch(scene,null)
  let skin
  const frustum=new Frustum(),matrix=new Matrix4()
  camera.layers.enable(silver)
  virtual.layers.enable(reflectionOnly)
  const planes=(state.world.mirrors??[]).map(({center,normal,width,height})=>{
    const P=new Vector3(center[0],center[1],-center[2])
    const N=new Vector3(normal[0],0,-normal[2]).normalize()
    return {center:P,normal:N,width,height,bounds:new Sphere(P,Math.hypot(width,height)*.5)}
  })
  function prepare(m,renderer){
    const w=Math.round(620*m.width/m.height)
    const target=m.target=new RenderTarget(w,620,{type:HalfFloatType,depthBuffer:true})
    const mat=new NodeMaterial()
    const lookup=texture(target.texture,vec2(uv().x.oneMinus(),uv().y.oneMinus()))
    const tint=lookup.rgb.mul(vec3(.792,.858,.816)).add(vec3(.006,.009,.008))
    mat.fragmentNode=vec4(tint,length(positionWorld.mul(vec3(1,1,-1)).sub(u.eye)))
    m.mesh=new Mesh(new PlaneGeometry(m.width,m.height),mat)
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
      let active=null,range=10.5
      for(const m of planes){
        if(m.mesh)m.mesh.visible=false
        const distance=m.center.distanceTo(E)
        if(distance>=range||!frustum.intersectsSphere(m.bounds))continue
        if(m.normal.dot(E)-m.normal.dot(m.center)<.048)continue
        active=m;range=distance
      }
      if(!active)return
      if(!active.mesh)prepare(active,renderer)
      // On WebGL the extra draw includes CPU skinning and a second pass
      // over the street. Reuse the silver between updates for short steps,
      // but never hold it over a turn, a time change or a long movement.
      const last=active.last
      if(!renderer.backend.isWebGPUBackend&&last&&last.sky===state.sky&&t>=last.t&&
        t-last.t<.065&&Math.abs(last.yaw-eye.yaw)<.081&&Math.abs(last.pitch-eye.pitch)<.064&&
        Math.hypot(eye.x-last.x,eye.y-last.y,eye.z-last.z)<.105){
        active.mesh.visible=true
        return
      }
      if(skin===undefined)skin=crowdSkin(renderer,scene,material,reflectionOnly)
      if(skin?.ready){
        skin.upload([reflectionBody(state,eye,t,range,true)])
        if(body.mesh)body.dispose()
      }
      if(!skin?.ready){
        body.material=material
        body.upload([reflectionBody(state,eye,t,range)])
        body.mesh.layers.set(reflectionOnly)
      }
      reflectedView(virtual,E,active)
      const p=virtual.position
      const old=renderer.getRenderTarget()
      try{
        u.eye.value.set(p.x,p.y,-p.z)
        renderer.setRenderTarget(active.target)
        renderer.render(scene,virtual)
      }finally{
        renderer.setRenderTarget(old)
        u.eye.value.set(eye.x,eye.y,eye.z)
      }
      active.mesh.visible=true
      active.last={...eye,t,sky:state.sky}
    },
    dispose(){
      body.dispose()
      skin?.dispose()
      for(const m of planes)if(m.mesh){
        m.mesh.geometry.dispose()
        m.mesh.material.dispose()
        m.target.dispose()
        scene.remove(m.mesh)
      }
    }
  }
}
