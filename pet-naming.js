import * as T from './vendor/three.module.js';
import {cleanPetName} from './pet-keepsakes.js';
export function createPetNaming({form,onSave,onCancel,onSound}){
 const root=new T.Group();root.position.set(-.95,1.45,-.40);root.visible=false;const targets=[];let draft='';
 function tile(text,x,y,w,h,run){const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const ctx=c.getContext('2d'),texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;function paint(value){ctx.clearRect(0,0,c.width,c.height);ctx.fillStyle='#302539';ctx.beginPath();ctx.roundRect(0,0,c.width,c.height,12);ctx.fill();ctx.fillStyle='#ecd8b3';ctx.font='bold '+Math.round(c.height*.42)+'px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(value,c.width/2,c.height/2,c.width*.92);texture.needsUpdate=true;}paint(text);const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}));m.position.set(x,y,0);root.add(m);if(run){m.userData.run=()=>{onSound?.();run();};targets.push(m);}return paint;}
 const paintName=tile('',0,.36,1,.12);function change(value){draft=Array.from(value).slice(0,24).join('');form.elements.petName.value=draft;paintName(draft||'Choose a name');}
 const keys=Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ');keys.push('SPACE','⌫');keys.forEach((letter,i)=>tile(letter,-.425+(i%6)*.17,.20-Math.floor(i/6)*.095,.155,.08,()=>change(letter==='⌫'?Array.from(draft).slice(0,-1).join(''):draft+(letter==='SPACE'?' ':letter))));
 function commit(){const name=cleanPetName(draft);if(!name){paintName('Please enter a name');return;}onSave(name);}
 tile('Save name',-.26,-.32,.47,.09,commit);tile('Cancel',.26,-.32,.47,.09,onCancel);
 form.addEventListener('submit',e=>{e.preventDefault();commit();});form.elements.petName.addEventListener('input',e=>change(e.target.value));form.querySelector('[data-cancel]').onclick=onCancel;
 return {root,targets,open(name){change(name);},setVisible(value){root.visible=value;form.hidden=!value;}};
}
