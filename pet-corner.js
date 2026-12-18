import * as T from './vendor/three.module.js';
import {celMaterial,inkEdges} from './cel.js';
export function createPetCorner({getPet,canCare,onCare,onMessage,onSound,onFeedback}){
 const root=new T.Group();root.name='Care corner';const props=[],targets=[];let held=null,activity=null,mode='move',stroke=0,lastStroke=null,cooldown=0,time=0,restTimer=35;
 const handStrokes=new Map();
 const rayPlane=new T.Plane(),point=new T.Vector3(),head=new T.Vector3(),box=new T.Box3();
 function mesh(g,color,x,y,z,parent=root){const m=new T.Mesh(g,celMaterial(color));m.position.set(x,y,z);parent.add(m);return m;}
 function cube(x,y,z,w,h,d,color){const m=mesh(new T.BoxGeometry(w,h,d),color,x,y,z);inkEdges(m,.003);return m;}
 function label(text,x,y,z,w=.65){const c=document.createElement('canvas');c.width=512;c.height=96;const a=c.getContext('2d');a.fillStyle='#283033';a.fillRect(0,0,512,96);a.fillStyle='#ead5a8';a.textAlign='center';a.textBaseline='middle';a.font='bold 32px Georgia';a.fillText(text,256,48,490);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(w,w*96/512),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));m.position.set(x,y,z);root.add(m);return m;}
 // A low timber platform, stitched cushions, woven rug and a small sheltered pool.
 cube(-.73,.07,-.83,1.02,.14,1.32,'#725b46');cube(-.73,.17,-.83,.94,.13,1.24,'#716581');cube(-.73,.27,-1.31,.75,.13,.20,'#ac969d');
 for(let i=0;i<8;i++)cube(-1.06+i*.095,.242,-.51,.035,.008,.018,'#d1bda4');
 cube(-1.26,.65,-1.40,.055,1.3,.055,'#725b46');cube(-.20,.65,-1.40,.055,1.3,.055,'#725b46');cube(-.73,1.32,-.84,1.15,.08,1.43,'#62516c');
 const rug=mesh(new T.CircleGeometry(.84,48),'#4f6564',0,.012,.28);rug.rotation.x=-Math.PI/2;rug.scale.y=.85;
 const rugEdge=mesh(new T.RingGeometry(.78,.81,48),'#bfa781',0,.014,.28);rugEdge.rotation.x=-Math.PI/2;rugEdge.scale.y=.85;
 cube(-1.04,.42,.48,.62,.06,.45,'#937658');for(const x of [-1.27,-.81])cube(x,.2,.48,.045,.4,.35,'#62503e');
 const bowl=mesh(new T.CylinderGeometry(.17,.13,.08,24),'#a5b6ac',-.98,.50,.48);const inside=mesh(new T.CircleGeometry(.135,24),'#3d3031',-.98,.544,.48);inside.rotation.x=-Math.PI/2;
 const pool=mesh(new T.CylinderGeometry(.61,.65,.13,32),'#777386',.82,.065,-.83);pool.scale.z=.78;
 const water=mesh(new T.CircleGeometry(.54,40),'#4b7184',.82,.137,-.83);water.rotation.x=-Math.PI/2;water.scale.y=.78;
 const rings=[];for(let i=0;i<3;i++){const r=mesh(new T.RingGeometry(.14+i*.11,.146+i*.11,40),'#9bc3cb',.82,.139+i*.001,-.83);r.rotation.x=-Math.PI/2;r.scale.y=.78;rings.push(r);}
 cube(.95,.13,.58,.42,.26,.40,'#87694f');for(let i=0;i<5;i++){cube(.95,.04+i*.045,.79,.44,.018,.025,'#b2966d');cube(.73,.04+i*.045,.58,.025,.018,.40,'#b2966d');}
 const treat=mesh(new T.IcosahedronGeometry(.065,1),'#d6aa72',-1.01,.62,.48);const brush=mesh(new T.BoxGeometry(.13,.055,.21),'#a99ab2',-.78,.50,.48);for(let i=0;i<5;i++)mesh(new T.BoxGeometry(.10,.035,.012),'#e5d7c1',0,-.04,-.08+i*.04,brush);
 const ball=mesh(new T.SphereGeometry(.09,16,12),'#b79bc8',.95,.37,.58);const stripe=new T.Mesh(new T.TorusGeometry(.09,.009,5,24),celMaterial('#e2c692'));ball.add(stripe);
 for(const [m,type] of [[treat,'food'],[brush,'brush'],[ball,'ball']]){m.userData.type=type;m.userData.home=m.position.clone();props.push(m);}
 const bedLabel=label('REST',-.73,.4,-.42,.48),poolLabel=label('OTTY’S POOL',.82,.35,-.31,.59);label('TREATS + BRUSH',-1.01,.72,.49,.65);label('TOYS',.95,.55,.59,.4);
 bedLabel.userData.run=()=>start('rest');poolLabel.userData.run=()=>start('swim');targets.push(bedLabel,poolLabel);
 const glow=mesh(new T.SphereGeometry(.05,10,8),'#f4d49a',-1.14,.53,-.14);const lamp=new T.PointLight('#ffd6a3',.55,1.8,2);lamp.position.copy(glow.position);root.add(lamp);cube(-1.14,.40,-.14,.13,.18,.13,'#4a4248');
 const focusRing=new T.Mesh(new T.TorusGeometry(.13,.009,5,32),new T.MeshBasicMaterial({color:'#efd49a',transparent:true}));root.add(focusRing);focusRing.visible=false;let focusTime=0;
 const hearts=new T.Group();root.add(hearts);const heartShape=new T.Shape();heartShape.moveTo(0,.025);heartShape.bezierCurveTo(-.09,.13,-.16,0,0,-.10);heartShape.bezierCurveTo(.16,0,.09,.13,0,.025);
 for(let i=0;i<6;i++){const m=new T.Mesh(new T.ShapeGeometry(heartShape),new T.MeshBasicMaterial({color:'#dfb1a8',transparent:true,side:T.DoubleSide,depthWrite:false}));m.visible=false;hearts.add(m);}let celebration=0;
 function pose(pet,name,loop=false){if(pet.play(name,{loop}))return;pet.play(pet.root.name==='Cardboard Imp'?(name==='Resting'?'Play dead':'Agree gesture'):'Idle breathing',{loop: name==='Idle breathing'});}
 function headAt(pet){if(pet.getHeadPosition)pet.getHeadPosition(head);else{pet.root.getWorldPosition(head);head.y+=.68;}root.worldToLocal(head);return head;}
 function reward(n,text){onCare(n);onSound?.();onMessage(text);celebration=1.6;headAt(getPet());hearts.position.copy(head);cooldown=1.2;}
 function restore(){for(const p of props){p.visible=true;p.position.copy(p.userData.home);p.rotation.set(0,0,0);p.scale.setScalar(1);}}
 function stop(){const pet=held?.pet||activity?.pet;held=null;activity=null;lastStroke=null;stroke=0;handStrokes.clear();restore();if(pet){pet.root.position.y=0;pet.setAutonomous(true);}}
 function face(pet,p){const a=Math.atan2(p.x-pet.root.position.x,p.z-pet.root.position.z);pet.root.rotation.y+=T.MathUtils.clamp(Math.atan2(Math.sin(a-pet.root.rotation.y),Math.cos(a-pet.root.rotation.y)),-.06,.06);}
 function start(kind){if(!canCare())return;stop();const pet=getPet();if(kind==='swim'&&pet.root.name!=='Otty'){onMessage('The little pool is Otty’s swimming spot.');return;}pet.setAutonomous(false);const goal=kind==='rest'?new T.Vector3(-.73,0,-.83):new T.Vector3(.82,0,-.83);activity={kind,pet,goal,stage:'going',time:0};if(pet.approach)pet.approach(goal.x,goal.z);else pet.play('Walking',{loop:true});}
 function aim(ray){const pet=getPet();headAt(pet);root.localToWorld(point.copy(head));rayPlane.set(new T.Vector3(0,1,0),-point.y);if(ray.ray.intersectPlane(rayPlane,point)){root.worldToLocal(point);point.x=T.MathUtils.clamp(point.x,-1.4,1.4);point.z=T.MathUtils.clamp(point.z,-1.3,1.2);return true;}return false;}
 return {root,targets,
  carryToy(position){if(held||activity)return;if(position)ball.position.copy(position);else ball.position.copy(ball.userData.home);},
  invite(kind,position){if(held||activity)return;mode=kind==='rest'?'rest':'ball';focusTime=8;if(kind==='ball'){ball.position.set(T.MathUtils.clamp(position.x+.22,-1,1.2),.10,T.MathUtils.clamp(position.z+.18,-1,1.3));}onMessage(kind==='rest'?'There is a warm bed and no hurry. Rest together, or just stay a while.':'Your companion has a toy waiting. Play a little, or just enjoy the quiet.');},
  get owner(){return held?.owner;},get busy(){return !!held||!!activity;},get mode(){return mode;},
  select(kind){if(!canCare())return;stop();mode=kind;focusTime=4;if(['rest','swim'].includes(kind)){start(kind);return;}onMessage(kind==='pet'?'Hold and stroke the pet gently. Choose Move pet to pick them up.':kind==='move'?'Grip or hold-drag your pet to lift and place them.':kind==='food'?'Hold a treat near their mouth. Let them take three small bites.':kind==='brush'?'Pick up the brush and make gentle strokes across their back.':'Pick up the ball, move it away, and release it for a game of fetch.');},
  begin(owner,ray,grip=null,petOnly=false){if(held||!canCare())return false;const pet=getPet();const hit=!petOnly&&ray.intersectObjects(props,true).find(h=>h.object.visible);let prop=hit?.object;while(prop&&!props.includes(prop))prop=prop.parent;
   if(!prop&&grip&&!petOnly){grip.getWorldPosition(point);root.worldToLocal(point);prop=props.find(p=>p.position.distanceTo(point)<.16);}
   if(!prop){if(grip||(!petOnly&&mode!=='pet')||!ray.intersectObject(pet.root,true).length)return false;}
   if(activity)stop();pet.setAutonomous(false);pose(pet,'Idle breathing',true);held={owner,pet,prop,kind:prop?.userData.type||'pet',grip,progress:0,bites:0,last:null,timer:0};if(prop&&!grip&&aim(ray))prop.position.copy(point);return true;
  },
  move(owner,ray){if(held?.owner!==owner)return;const h=held;if(h.kind==='pet'){const hit=ray.intersectObject(h.pet.root,true)[0];if(hit){point.copy(hit.point);root.worldToLocal(point);this.stroke(point,h);}else h.last=null;}else if(!h.grip&&aim(ray))h.prop.position.copy(point);},
  stroke(p,h){if(cooldown>0)return;if(h.last){const distance=p.distanceTo(h.last);if(distance>.002&&distance<.14){h.progress+=distance;onFeedback?.('stroke',h.owner);pose(h.pet,'Enjoying scratches');if(h.progress>.42){reward(h.kind==='brush'?1:4,h.kind==='brush'?'Freshly brushed. Time for a contented stretch.':'That was the spot. Your companion leans into your hand.');h.progress=0;}}}h.last=p.clone();},
  touch(pointWorld,owner){if(held||activity||!canCare())return;const pet=getPet();box.setFromObject(pet.root);if(box.distanceToPoint(pointWorld)>.04){handStrokes.delete(owner);return;}root.worldToLocal(point.copy(pointWorld));let hand=handStrokes.get(owner);if(!hand){hand={p:point.clone(),distance:0};handStrokes.set(owner,hand);}const d=point.distanceTo(hand.p);if(d>.002&&d<.10&&cooldown<=0){hand.distance+=d;onFeedback?.('stroke',owner);pet.react(4);if(hand.distance>.45){reward(4,'A happy nuzzle for you.');hand.distance=0;}}hand.p.copy(point);},
  release(owner){if(held?.owner!==owner)return;const h=held;held=null;if(h.kind==='ball'){const goal=h.prop.position.clone();goal.x=T.MathUtils.clamp(goal.x,-1,1.3);goal.z=T.MathUtils.clamp(goal.z,-1.2,1.2);goal.y=.10;if(goal.distanceTo(h.pet.root.position)<.4)goal.z=Math.max(-1.2,goal.z-.7);activity={kind:'fetch',pet:h.pet,goal,stage:'going',time:0,ballStart:h.prop.position.clone()};if(h.pet.approach)h.pet.approach(goal.x,goal.z);else h.pet.play('Walking',{loop:true});}else{restore();h.pet.setAutonomous(true);}},cancel:stop,
  update(dt){time+=dt;focusTime=Math.max(0,focusTime-dt);const focused=mode==='food'?treat:mode==='brush'?brush:mode==='ball'?ball:null;focusRing.visible=focusTime>0&&!!focused;if(focused){focusRing.position.copy(focused.position);focusRing.scale.setScalar(1+Math.sin(time*4)*.10);focusRing.material.opacity=Math.min(1,focusTime);}cooldown=Math.max(0,cooldown-dt);rings.forEach((r,i)=>r.scale.set(1+Math.sin(time*1.2+i)*.07,.78+Math.sin(time*1.2+i)*.04,1));
   if(celebration>0){celebration-=dt;hearts.children.forEach((m,i)=>{m.visible=celebration>0;m.position.set(Math.sin(i*2.4)*.15,(1.6-celebration)*.23+i*.025,.15);m.scale.setScalar(.22+Math.sin(Math.min(1,(1.6-celebration)*3)*Math.PI/2)*.35);m.material.opacity=Math.min(1,celebration*2);});}
   if(!canCare()){if(held||activity)stop();return;}
   if(held){const h=held;h.timer+=dt;headAt(h.pet);if(h.grip){h.grip.getWorldPosition(point);root.worldToLocal(point);h.prop.position.lerp(point,1-Math.exp(-dt*16));}if(h.prop){face(h.pet,h.prop.position);if(h.kind==='food'&&h.prop.position.distanceTo(head)<.28){h.progress+=dt;if(h.progress>.65){h.progress=0;h.bites++;pose(h.pet,'Eating');h.prop.scale.setScalar(Math.max(.1,1-h.bites*.28));onFeedback?.('bite',h.owner);if(h.bites>=3){reward(0,'Three little bites, one very happy companion.');h.pet.react(0);held=null;activity={kind:'finish',pet:h.pet,time:0};}}}else if(h.kind==='food')h.progress=0;if(h.kind==='brush'){box.setFromObject(h.pet.root);root.localToWorld(point.copy(h.prop.position));if(box.distanceToPoint(point)<.10)this.stroke(h.prop.position,h);else h.last=null;}}
   }
   if(activity){const a=activity;a.time+=dt;const p=a.pet.root.position;if(a.kind==='finish'){if(a.time>2.5)stop();return;}
    if(a.stage==='going'||a.stage==='return'){const d=Math.hypot(a.goal.x-p.x,a.goal.z-p.z);if(!a.pet.approach&&d>.06){const step=Math.min(d,dt*.2);p.x+=(a.goal.x-p.x)/d*step;p.z+=(a.goal.z-p.z)/d*step;face(a.pet,a.goal);}
     if(a.kind==='fetch'){if(a.stage==='going'){const t=Math.min(1,a.time/.55);ball.position.lerpVectors(a.ballStart,a.goal,t);ball.position.y+=Math.sin(t*Math.PI)*.20;}else ball.position.copy(headAt(a.pet)).add(new T.Vector3(0,-.08,.07));}
     if(d<.09){pose(a.pet,'Idle breathing',true);if(a.kind==='fetch'&&a.stage==='going'){a.stage='return';a.goal.set(0,0,.7);a.time=0;if(a.pet.approach)a.pet.approach(0,.7);else a.pet.play('Walking',{loop:true});}else if(a.kind==='fetch'){reward(3,'They brought it back! Another round?');a.kind='finish';a.time=0;ball.position.copy(headAt(a.pet));}else{a.stage='using';a.time=0;p.y=a.kind==='rest'?.22:.16;pose(a.pet,a.kind==='rest'?'Resting':'Upside-down swim');}}
    }else if(a.stage==='using'&&a.time>5){reward(a.kind==='rest'?2:3,a.kind==='rest'?'Safe, warm, and rested.':'A lazy upside-down swim.');stop();}
    if(activity&&a.time>25)stop();
   }
  }
 };
}
