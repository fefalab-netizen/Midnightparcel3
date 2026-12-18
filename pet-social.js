import * as T from './vendor/three.module.js';
import {celMaterial} from './cel.js';
// Social moments yield to every player interaction; they never grant care progress.
export function createPetSocial({parent,getPet,getRecord,isReady,isBusy,getCamera,onMessage,onGreeting,onInvitation,onCarryToy}){
 const props=new T.Group();parent.add(props);const carton=new T.Group();carton.position.set(1.85,0,-1.3);props.add(carton);function box(x,y,z,w,h,d){const m=new T.Mesh(new T.BoxGeometry(w,h,d),celMaterial('#9a795a'));m.position.set(x,y,z);carton.add(m);return m;}
 box(0,.015,0,.72,.03,.65);for(const x of [-.35,.35])box(x,.28,0,.035,.56,.65);for(const z of [-.31,.31])box(0,.28,z,.72,.56,.035);for(const side of [-1,1]){const flap=box(side*.45,.57,0,.23,.025,.65);flap.rotation.z=-side*.3;}
 const scrap=new T.Mesh(new T.PlaneGeometry(.13,.17),celMaterial('#cbbda4'));scrap.rotation.x=-Math.PI/2;scrap.position.set(1.35,.02,-.75);props.add(scrap);
 let pending=false,active=null,idleTime=18,visit=0;const viewer=new T.Vector3(),goal=new T.Vector3();
 function finish(resume=true){if(active?.carried)onCarryToy?.(null);scrap.position.set(1.35,.02,-.75);if(active&&resume){active.pet.root.position.y=0;active.pet.setAutonomous(true);}active=null;idleTime=18+Math.random()*16;}
 function pose(pet,name){if(!pet.play(name))pet.play('Happy greeting');}
 function targetViewer(){getCamera().getWorldPosition(viewer);parent.worldToLocal(viewer);goal.set(T.MathUtils.clamp(viewer.x,-.75,.8),0,T.MathUtils.clamp(viewer.z-.85,.35,1.1));return goal;}
 function approach(pet,dest){if(pet.approach)pet.approach(dest.x,dest.z);else pet.play('Walking',{loop:true});}
 function turn(pet,point,dt){const desired=Math.atan2(point.x-pet.root.position.x,point.z-pet.root.position.z),delta=Math.atan2(Math.sin(desired-pet.root.rotation.y),Math.cos(desired-pet.root.rotation.y));pet.root.rotation.y+=T.MathUtils.clamp(delta,-dt*2,dt*2);}
 return {get busy(){return !!active;},get label(){return active?.label||'';},requestGreeting(){finish();pending=true;visit++;},cancel(){pending=false;finish();},
  update(dt){props.visible=isReady()&&getRecord().id==='imp';if(!isReady()){finish();return;}if(isBusy()){finish(false);pending=false;idleTime=20;return;}const pet=getPet(),record=getRecord();if(active&&active.pet!==pet)finish();
   if(pending){pending=false;pet.setAutonomous(false);pose(pet,'Idle breathing');active={pet,kind:'greet',stage:'notice',time:0,goal:targetViewer().clone(),label:'noticing you',carried:visit%2===0};}
   if(!active){idleTime-=dt;if(idleTime>0)return;pet.setAutonomous(false);const options=record.id==='otty'?['reflection','droplet','nap']:record.id==='imp'?['box','scrap','nap']:['nap'];const kind=options[Math.floor(Math.random()*options.length)];const dest=kind==='reflection'?new T.Vector3(.82,0,-.20):kind==='box'?new T.Vector3(1.85,0,-1.3):kind==='scrap'?new T.Vector3(1.35,0,-.75):kind==='nap'?new T.Vector3(.60,0,.38):pet.root.position.clone();active={pet,kind,stage:'approach',time:0,goal:dest,label:{reflection:'watching the water',droplet:'playing with an ink droplet',nap:'settling beside a toy',box:'exploring a cardboard hideaway',scrap:'collecting a paper scrap'}[kind]};approach(pet,dest);}
   const a=active;a.time+=dt;
   if(a.kind!=='greet'){
    const p=pet.root.position,d=Math.hypot(a.goal.x-p.x,a.goal.z-p.z);
    if(a.stage==='approach'){if(!pet.approach&&d>.06){const step=Math.min(d,dt*.23);p.x+=(a.goal.x-p.x)/d*step;p.z+=(a.goal.z-p.z)/d*step;turn(pet,a.goal,dt);}if(d<.09||a.time>16){a.stage='doing';a.time=0;const names={reflection:'Investigating',droplet:'Droplet play',nap:record.id==='imp'?'Play dead':'Resting',box:'Play dead',scrap:'Agree gesture'};pose(pet,names[a.kind]);if(a.kind==='reflection')pet.root.rotation.y=Math.PI;}}
    else{if(a.kind==='scrap'){scrap.position.copy(p).add(new T.Vector3(0,.42,.18));scrap.rotation.z=Math.sin(a.time*2)*.15;}if(a.time>(a.kind==='nap'?8:4.5))finish();}return;
   }
   if(a.kind==='greet'){if(a.stage==='hello'&&a.carried){if(pet.getHeadPosition){pet.getHeadPosition(viewer);parent.worldToLocal(viewer);}else viewer.copy(pet.root.position).add(new T.Vector3(0,.55,.18));viewer.y-=.08;onCarryToy?.(viewer);}
    if(a.stage==='notice'){targetViewer();turn(pet,viewer,dt);if(a.time>.65){a.stage='approach';a.time=0;a.label='coming to say hello';approach(pet,a.goal);}}
    else if(a.stage==='approach'){if(a.carried){if(pet.getHeadPosition){pet.getHeadPosition(viewer);parent.worldToLocal(viewer);}else viewer.copy(pet.root.position).add(new T.Vector3(0,.55,.18));viewer.y-=.08;onCarryToy?.(viewer);}const p=pet.root.position,d=Math.hypot(a.goal.x-p.x,a.goal.z-p.z);if(!pet.approach&&d>.06){const step=Math.min(d,dt*.24);p.x+=(a.goal.x-p.x)/d*step;p.z+=(a.goal.z-p.z)/d*step;turn(pet,a.goal,dt);}if(d<.12||a.time>16){a.stage='hello';a.time=0;a.label='happy to see you';pose(pet,'Happy greeting');onGreeting?.();onMessage(record.name+' comes over to welcome you.');}}
    else if(a.stage==='hello'&&a.time>2.8){const kind=a.carried?'ball':record.needs?.[2]<35?'rest':visit%3===0?'rest':'ball';onInvitation?.(kind,pet.root.position.clone());a.carried=false;a.stage='waiting';a.time=0;a.label='waiting quietly beside you';}else if(a.stage==='waiting'&&a.time>5)finish();
   }
  }
 };
}
