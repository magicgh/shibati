// Layout is four packed vec4s per vertex. The last chunk stores the
// two bone indices before dispatch, and light coefficients afterwards.
struct Vertex { a:vec4f, b:vec4f, c:vec4f, d:vec4f }
struct Joint { x:vec4f, y:vec4f, z:vec4f, p:vec4f }
struct Bulb { p:vec4f, power:vec4f }
struct Frame {
  center:vec4f,
  shape:vec4f,
  cursor:vec4f,
  hip:Joint,
  lamps:array<Bulb,24>,
  joint:array<Joint>,
}
@group(0) @binding(0) var<storage,read> rest:array<Vertex>;
@group(0) @binding(1) var<storage,read> frame:Frame;
@group(0) @binding(2) var<storage,read_write> posed:array<Vertex>;

fn rotate(b:Joint,v:vec3f)->vec3f {
  return b.x.xyz*v.x+b.y.xyz*v.y+b.z.xyz*v.z;
}
fn column(b:Joint,i:u32)->vec4f {
  if i==0u {return b.x;}
  if i==1u {return b.y;}
  if i==2u {return b.z;}
  return b.p;
}
@compute @workgroup_size(128)
fn main(@builtin(global_invocation_id) thread:vec3u){
  let i=thread.x;
  if i>=u32(frame.cursor.y){return;}
  var data=rest[i];
  let bone=frame.joint[u32(data.d.z)];
  let scale=frame.center.w;
  let animal=frame.cursor.w>0.0;
  var p=data.a.xyz;
  var n=vec3f(data.a.w,data.b.xy);
  let morph=bone.p.w;
  if bone.y.w<0.0 {
    // Facial shape keys: each record holds the position and normal deltas
    // of two keys. The weights fill the joint after the part's own.
    if data.d.w>=0.0 {
      let weights=frame.joint[u32(data.d.z)+1u];
      let base=u32(data.d.w);
      let records=(u32(-bone.y.w)+1u)/2u;
      for(var r=0u;r<records;r++){
        let key=rest[base+r];
        let q=column(weights,r/2u);
        let w=select(q.xy,q.zw,(r&1u)==1u);
        p+=key.a.xyz*w.x+vec3f(key.b.zw,key.c.x)*w.y;
        n+=vec3f(key.a.w,key.b.xy)*w.x+key.c.yzw*w.y;
      }
    }
  }else if morph!=0.0 {
    let other=rest[u32(data.d.w)];
    p=mix(p,other.a.xyz,morph);
    n=mix(n,vec3f(other.a.w,other.b.xy),morph);
    if bone.y.w>0.0 {data.c=vec4f(data.c.x,mix(data.c.yzw,other.c.yzw,morph));}
  }
  var pos=bone.p.xyz+rotate(bone,p);
  var normal=rotate(bone,n);
  let weight=data.d.y;
  if weight>0.0 {
    let second=frame.joint[u32(data.d.w)];
    pos=mix(pos,second.p.xyz+rotate(second,p),weight);
    normal=mix(normal,rotate(second,n),weight);
  }
  normal/=scale;
  // Tuck the waistband under the shirt in pelvic coordinates, including
  // the forward thigh on a high, heavily loaded climbing step.
  if bone.x.w>0.0 && p.y>-.306 {
    let hip=frame.hip;
    let delta=pos-hip.p.xyz;
    let local=vec3f(dot(delta,hip.x.xyz),dot(delta,hip.y.xyz),dot(delta,hip.z.xyz))/(scale*scale);
    let r=vec2f(local.x,local.z+.008);
    let ratio=length(r/frame.shape.xy);
    if ratio>1.0 && delta.y>(frame.shape.z-.102)*scale {
      let amount=(1.0/ratio-1.0)*smoothstep(frame.shape.z-.099,frame.shape.z-.012,local.y);
      pos+=amount*(r.x*hip.x.xyz+r.y*hip.z.xyz);
    }
  }
  let height=pos.y-frame.center.y;
  var sunlight=clamp(.39+.21*height/scale,.27,.88)*bone.z.w;
  if animal{sunlight=frame.cursor.w+.28*clamp(height,0.0,.63);}
  var lamp=vec2f(0);
  for(var j=0u;j<u32(frame.cursor.z);j++){
    let bulb=frame.lamps[j];
    let d=bulb.p.xyz-pos;
    let dist2=dot(d,d);
    let falloff=1.0-dist2*bulb.p.w;
    if falloff>0.0{
      let nd=max(0.0,dot(d,normal))*inverseSqrt(.01+dist2);
      let diffuse=select(.29+.71*nd,.37+.63*nd,animal);
      let strength=falloff*falloff*diffuse/(select(.5,.57,animal)+dist2);
      lamp+=strength*bulb.power.xy;
    }
  }
  data.a=vec4f(pos,normal.x);
  data.b=vec4f(normal.yz,data.b.zw);
  data.d=vec4f(data.d.x,sunlight,lamp);
  posed[u32(frame.cursor.x)+i]=data;
}
