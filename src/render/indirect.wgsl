// Scene coordinates are right, up, downhill. The raster stage supplies
// camera distance (negative for standing water) in the HDR alpha channel.
struct Node {
  lo: vec3f, escape: u32,
  hi: vec3f, range: u32,
}
struct Facet {
  p: vec3f, ink: u32,
  e1: vec3f, padding1: u32,
  e2: vec3f, padding2: u32,
}
struct View {
  eye: vec4f, right: vec4f, up: vec4f, forward: vec4f,
}
struct Frame {
  now: View, last: View,
  ambient: vec4f, sun: vec4f, sunlight: vec4f, sky: vec4f,
  quality: vec4f,
  power: array<vec4f,16>,
}
struct Hit {
  index: u32, dist: f32,
}
@group(0) @binding(0) var<storage,read> nodes: array<Node>;
@group(0) @binding(1) var<storage,read> faces: array<Facet>;
@group(0) @binding(2) var<uniform> params: Frame;
@group(0) @binding(3) var hdr: texture_2d<f32>;
@group(0) @binding(4) var previous: texture_2d<f32>;
@group(0) @binding(5) var current: texture_storage_2d<rgba16float,write>;

const MISS=0xffffffffu;

fn hash(value:u32)->u32 {
  var x=value*747796405u+2891336453u;
  let word=((x>>((x>>28u)+4u))^x)*277803737u;
  return (word>>22u)^word;
}

// Traverse the hierarchy, skipping a whole subtree on a slab miss. The
// double-sided Möller–Trumbore test is shared by the diffuse and mirror rays.
fn trace(origin:vec3f,dir:vec3f,limit:f32,anyHit:bool)->Hit{
  var best=Hit(MISS,limit);
  let inv=select(vec3f(-1),vec3f(1),dir>=vec3f(0))/max(abs(dir),vec3f(0.0000001));
  var nodeIndex=0u;
  let count=arrayLength(&nodes);
  while nodeIndex<count {
    let box=nodes[nodeIndex];
    let a=(box.lo-origin)*inv;
    let b=(box.hi-origin)*inv;
    let lo=min(a,b);
    let hi=max(a,b);
    let near=max(max(max(lo.x,lo.y),lo.z),0.0);
    let far=min(min(min(hi.x,hi.y),hi.z),best.dist);
    if far<near {
      nodeIndex=box.escape;
      continue;
    }
    nodeIndex++;
    if box.range==0u {continue;}
    let start=box.range>>4u;
    let end=start+(box.range&15u);
    for(var k=start;k<end;k++){
      let tri=faces[k];
      let p=cross(dir,tri.e2);
      let det=dot(tri.e1,p);
      if abs(det)<0.00000008 {continue;}
      let v=origin-tri.p;
      let x=dot(v,p)/det;
      if x<0.0 || x>1.0 {continue;}
      let q=cross(v,tri.e1);
      let y=dot(dir,q)/det;
      if y<0.0 || x+y>1.0 {continue;}
      let d=dot(tri.e2,q)/det;
      if d>0.003 && d<best.dist {
        best=Hit(k,d);
        if anyHit {return best;}
      }
    }
  }
  return best;
}
fn project(view:View,pos:vec3f)->vec2f {
  let z=max(0.0001,dot(view.forward.xyz,pos));
  let st=vec2f(dot(view.right.xyz,pos)/view.right.w,dot(view.up.xyz,pos)/view.up.w);
  return vec2f(0.5)+st*vec2f(0.5,-0.5)/z;
}
fn direction(uv:vec2f)->vec3f{
  let v=params.now;
  let screen=(uv-vec2f(.5))*vec2f(2,-2);
  return normalize(v.forward.xyz+v.right.xyz*(screen.x*v.right.w)+v.up.xyz*(screen.y*v.up.w));
}
fn unproject(ij:vec2i)->vec3f{
  let uv=(vec2f(ij)+.5)/vec2f(textureDimensions(hdr));
  return direction(uv)*abs(textureLoad(hdr,ij,0).a);
}
fn gradient(ij:vec2i,offset:vec2i,center:vec3f)->vec3f{
  let p=unproject(ij+offset)-center;
  let q=center-unproject(ij-offset);
  return select(p,q,dot(p,p)>dot(q,q));
}
fn surfaceRadiance(hit:Hit,point:vec3f,dir:vec3f,mirror:bool)->vec3f {
  let tri=faces[hit.index];
  let ink=unpack4x8unorm(tri.ink);
  let rgb=ink.rgb*ink.rgb;
  let n=normalize(cross(tri.e1,tri.e2));
  let normal=select(n,-n,dot(n,dir)>0);
  let sunDir=params.sun.xyz;
  var cosTheta=max(0.0,dot(normal,sunDir));
  let relative=point-params.now.eye.xyz;
  // A confirmed on-screen hit can reuse its illumination and full decal.
  // The ray continues to work for walls hidden by the observer or the frame.
  if mirror && dot(relative,params.now.forward.xyz)>0.001 {
    let uv=project(params.now,relative);
    if all(uv>vec2f(.002)) && all(uv<vec2f(.998)) {
      let pixel=vec2i(uv*vec2f(textureDimensions(hdr)));
      let tap=textureLoad(hdr,pixel,0);
      if abs(abs(tap.a)-length(relative))<.053+.006*hit.dist {
        return tap.rgb;
      }
    }
  }
  if cosTheta>0.0 && params.sun.w>.051 {
    let shadow=trace(point+normal*.013,sunDir,24.0,true);
    if shadow.index!=MISS {cosTheta=0.0;}
  }
  let hemi=.305+.181*normal.y;
  let flags=tri.ink>>24u;
  let circuit=flags&63u;
  let power=params.power[circuit/4u][circuit%4u];
  let lamp=select(0.0,select(1.18,1.75,flags>=192u)*power,flags>=128u);
  return rgb*(params.ambient.rgb*hemi+params.sunlight.rgb*cosTheta+lamp);
}
fn hemisphere(normal:vec3f,u:vec2f)->vec3f{
  let axis=select(vec3f(0,1,0),vec3f(1,0,0),abs(normal.y)>.989);
  let tx=normalize(cross(normal,axis));
  let ty=cross(normal,tx);
  let a=6.2831853*u.y;
  return normalize(normal*sqrt(1.0-u.x)+sqrt(u.x)*(tx*cos(a)+ty*sin(a)));
}
@compute @workgroup_size(8,8,1)
fn main(@builtin(global_invocation_id) id:vec3u){
  let dims=textureDimensions(current);
  if any(id.xy>=dims){return;}
  let ij=vec2i(id.xy);
  let uv=(vec2f(ij)+.5)/vec2f(dims);
  let at=vec2i(uv*vec2f(textureDimensions(hdr)));
  let base=textureLoad(hdr,at,0);
  let depth=abs(base.a);
  if depth<.045 || depth>32.0 {
    textureStore(current,ij,vec4f(0));
    return;
  }
  let center=unproject(at);
  let point=params.now.eye.xyz+center;
  let dir=center/depth;
  let dx=gradient(at,vec2i(1,0),center);
  let dy=gradient(at,vec2i(0,1),center);
  var normal=cross(dx,dy);
  normal=select(-dir,normalize(normal),dot(normal,normal)>1e-18);
  if dot(normal,dir)>0 {normal=-normal;}
  let tick=u32(params.quality.x);
  let scramble=hash(id.y*dims.x+id.x);
  let u=fract(vec2f(f32(scramble&65535u),f32(scramble>>16u))/65536.0+
    vec2f(.754877666,.569840296)*f32(tick%16384u));
  let offset=.008+.00191*depth;
  let start=point+normal*offset;
  let outDir=hemisphere(normal,u);
  let hit=trace(start,outDir,3.518,false);
  var delta=vec3f(0);
  if hit.index!=MISS {
    let incoming=surfaceRadiance(hit,start+hit.dist*outDir,outDir,false);
    let ao=.54/(1.0+hit.dist*3.97);
    let transfer=.43/(1.0+.77*hit.dist);
    let pigment=sqrt(clamp(base.rgb,vec3f(0),vec3f(.79)));
    delta=transfer*pigment*min(incoming,vec3f(1.0))-ao*base.rgb;
  }
  if base.a<0 && dir.y<-.003 {
    let slope=vec2f(sin(point.z*19.6+params.quality.z*1.17),cos(point.x*25.11-params.quality.z*.81));
    let jitter=(u-.5)*(.022+.064*params.ambient.w)+slope*.013*params.ambient.w;
    let water=normalize(vec3f(jitter.x,1,jitter.y));
    let bounce=reflect(dir,water);
    let roof=point+vec3f(0,offset+.012,0);
    let image=trace(roof,bounce,46.0,false);
    var reflected=params.sky.rgb;
    if image.index!=MISS {
      reflected=surfaceRadiance(image,roof+bounce*image.dist,bounce,true);
    }
    let fresnel=.047+.472*pow(1.0-abs(dir.y),4.0);
    // Rolled rims break up the edge of a reflection. A single sub-pixel
    // puddle must not become a bright pixel under reconstruction.
    let step=max(vec2i(1),vec2i(textureDimensions(hdr))/vec2i(dims));
    let sides=vec4f(textureLoad(hdr,at+vec2i(step.x,0),0).a,
                    textureLoad(hdr,at-vec2i(step.x,0),0).a,
                    textureLoad(hdr,at+vec2i(0,step.y),0).a,
                    textureLoad(hdr,at-vec2i(0,step.y),0).a);
    let coverage=dot(select(vec4f(0),vec4f(1),sides<vec4f(0)),vec4f(.179))+.284;
    let roughness=.8+.125*dot(slope,vec2f(.71,-.52));
    delta+=coverage*roughness*fresnel*params.sky.w*(min(reflected,vec3f(2.07))-.72*base.rgb);
  }
  delta*=1.0-smoothstep(21.0,32.0,depth);
  // Temporal reprojection rejects disoccluded samples using distance and
  // material class. A camera cut or a clock jump invalidates the history.
  if params.quality.y>.5 {
    let v=point-params.last.eye.xyz;
    let proj=project(params.last,v);
    if all(proj>=vec2f(0)) && all(proj<vec2f(1)) && dot(params.last.forward.xyz,v)>0.0 {
      let prev=textureLoad(previous,vec2i(proj*vec2f(dims)),0);
      let err=abs(length(v)-abs(prev.a));
      if prev.a*base.a>0 && err<.024+depth*.018 {
        let weight=select(.89,.77,base.a<0.0);
        delta=mix(delta,prev.rgb,weight);
      }
    }
  }
  textureStore(current,ij,vec4f(delta,base.a));
}
