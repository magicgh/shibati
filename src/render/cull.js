import { Box3 } from 'three/webgpu'

const bounds=new WeakMap()

// The street cells are long strips whose bounding spheres reach across the
// lane and meet almost every view. Their boxes are far tighter. The margin
// covers laundry and ivy moving in the wind.
function box(mesh){
  let b=bounds.get(mesh)
  if(b?.geometry!==mesh.geometry||!b.matrix.equals(mesh.matrixWorld)){
    const geometry=mesh.geometry
    if(!geometry.boundingBox)geometry.computeBoundingBox()
    const box=geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld).expandByScalar(.5)
    b={geometry,matrix:mesh.matrixWorld.clone(),box}
    bounds.set(mesh,b)
  }
  return b.box
}

// Hide the fixed street meshes outside a frustum for one pass. The caller
// shows them again afterwards.
export function hideOutside(scene,frustum){
  const hidden=[]
  for(const o of scene.children){
    if(!o.visible||!o.isMesh||!o.frustumCulled||o.matrixAutoUpdate||o.matrixWorldNeedsUpdate)continue
    if(!frustum.intersectsBox(box(o))){o.visible=false;hidden.push(o)}
  }
  return hidden
}
