import * as T from './vendor/three.module.js';
export function createPetHandling({parent,getPet,canGrab,onFeedback}){
 let held=null,settling=null;const plane=new T.Plane(),point=new T.Vector3(),offset=new T.Vector3(),box=new T.Box3(),target=new T.Vector3(),q=new T.Quaternion();
 const limits={minX:-1.1,maxX:1.4,minZ:-1.3,maxZ:1.4};
 function ground(v){v.x=T.MathUtils.clamp(v.x,limits.minX,limits.maxX);v.z=T.MathUtils.clamp(v.z,limits.minZ,limits.maxZ);v.y=0;return v;}
 function release(){if(!held)return;const pet=held.pet;parent.attach(pet.root);const end=ground(pet.root.position.clone());settling={pet,owner:held.owner,from:pet.root.position.clone(),end,rotation:pet.root.quaternion.clone(),time:0,landed:false};pet.play('Landing');held=null;}
 return {get owner(){return held?.owner;},get holding(){return !!held;},get busy(){return !!held||!!settling;},
  grab(owner,ray,grip=null){if(held||!canGrab())return false;const pet=getPet();if(!pet?.root.visible)return false;pet.root.updateWorldMatrix(true,true);box.setFromObject(pet.root);const near=grip&&box.distanceToPoint(grip.getWorldPosition(point))<.15;if(!near&&!ray.intersectObject(pet.root,true).length)return false;
   if(settling){settling.pet.setAutonomous(true);settling=null;}pet.setAutonomous(false);if(!pet.play('Held'))pet.play(pet.root.name==='Cardboard Imp'?'Agree gesture':'Idle breathing',{loop:true});
   pet.root.getWorldPosition(point);plane.set(new T.Vector3(0,1,0),-point.y);offset.copy(point);if(!grip){if(!ray.ray.intersectPlane(plane,point)){pet.setAutonomous(true);return false;}offset.sub(point);}
   held={owner,pet,grip,target:pet.root.position.clone()};held.target.y=.28;onFeedback?.('lift',owner);return true;
  },
  moveMouse(ray){if(held?.owner!=='mouse'||!ray.ray.intersectPlane(plane,point))return;point.add(offset);parent.worldToLocal(point);ground(point);point.y=.28;held.target.copy(point);},
  release(owner){if(held?.owner===owner)release();},
  cancel(){release();if(settling){settling.pet.root.position.copy(settling.end);settling.pet.root.rotation.set(0,settling.pet.root.rotation.y,0);settling.pet.setAutonomous(true);settling=null;}},
  update(dt){if(held){const {pet,grip}=held;if(grip){grip.updateWorldMatrix(true,false);point.set(0,-.32,-.23).applyMatrix4(grip.matrixWorld);parent.worldToLocal(point);held.target.copy(point);grip.getWorldQuaternion(q);const e=new T.Euler().setFromQuaternion(q,'YXZ');q.setFromEuler(new T.Euler(T.MathUtils.clamp(e.x,-.2,.2),e.y,T.MathUtils.clamp(e.z,-.15,.15),'YXZ'));pet.root.quaternion.slerp(q,1-Math.exp(-dt*8));}pet.root.position.lerp(held.target,1-Math.exp(-dt*9));}
   if(settling){const s=settling;s.time+=dt;const t=T.MathUtils.smoothstep(s.time,0,.5);s.pet.root.position.lerpVectors(s.from,s.end,t);q.setFromAxisAngle(new T.Vector3(0,1,0),s.pet.root.rotation.y);s.pet.root.quaternion.slerp(q,1-Math.exp(-dt*10));if(t>=1&&!s.landed){s.landed=true;s.pet.play('Landing');onFeedback?.('land',s.owner);}if(s.time>2){const p=s.end;s.pet.setRoamBounds({minX:Math.max(limits.minX,p.x-.45),maxX:Math.min(limits.maxX,p.x+.45),minZ:Math.max(limits.minZ,p.z-.45),maxZ:Math.min(limits.maxZ,p.z+.45)});s.pet.setAutonomous(true);settling=null;}}
  }
 };
}
