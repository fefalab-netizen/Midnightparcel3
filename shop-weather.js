import * as T from './vendor/three.module.js';
// One small animated window texture: no particles or extra lights in the play area.
export function createShopWeather(){
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=288;const c=canvas.getContext('2d');
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;
 const root=new T.Mesh(new T.PlaneGeometry(1.98,2.12),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}));root.position.set(-2.45,2.25,-3.675);
 const drops=Array.from({length:70},()=>({x:Math.random()*256,y:Math.random()*288,s:30+Math.random()*65,l:5+Math.random()*15}));
 let time=0,frame=0,next=24+Math.random()*20,pass=-1,reverse=false;
 function draw(){c.clearRect(0,0,256,288);c.fillStyle='rgba(11,12,32,.46)';c.fillRect(0,0,256,288);
  if(pass>=0){const t=pass/9,x=reverse?286-t*316:-30+t*316,fade=Math.min(1,t*6,(1-t)*6);c.save();c.globalAlpha=Math.max(0,fade)*.57;c.fillStyle='#080d19';c.beginPath();c.ellipse(x,154+Math.sin(pass*2)*1.5,10,14,0,0,Math.PI*2);c.fill();c.beginPath();c.moveTo(x-7,166);c.quadraticCurveTo(x-19,180,x-21,249);c.lineTo(x+23,249);c.quadraticCurveTo(x+17,180,x+7,166);c.fill();c.restore();}
  for(let i=0;i<4;i++){const y=78+i*61+Math.sin(time*.11+i)*20,g=c.createLinearGradient(0,y-50,0,y+50);g.addColorStop(0,'rgba(76,74,110,0)');g.addColorStop(.5,'rgba(92,92,130,.16)');g.addColorStop(1,'rgba(76,74,110,0)');c.fillStyle=g;c.fillRect(0,y-50,256,100);}
  c.lineWidth=.8;for(const d of drops){const y=(d.y+time*d.s)%318-20,x=d.x+Math.sin(time*.2+d.y)*2;c.strokeStyle='rgba(151,168,199,.29)';c.beginPath();c.moveTo(x,y);c.lineTo(x-2,y+d.l);c.stroke();}
  const edge=c.createRadialGradient(128,130,40,128,144,190);edge.addColorStop(0,'rgba(8,10,25,0)');edge.addColorStop(1,'rgba(8,10,25,.4)');c.fillStyle=edge;c.fillRect(0,0,256,288);texture.needsUpdate=true;
 }
 draw();return {root,update(dt){time+=dt;frame+=dt;if(pass<0){next-=dt;if(next<=0){pass=0;reverse=Math.random()<.5;}}else{pass+=dt;if(pass>9){pass=-1;next=35+Math.random()*45;}}if(frame>=1/12){frame=0;draw();}}};
}
