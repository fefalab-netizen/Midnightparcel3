// Gentle synthesized ambience; no downloads, loops, or autoplay permission prompts.
export function createShopAudio(){
 let ctx,master,rain,enabled=false,mode='shop',muted=false,clock=0,creak=9,petTimer=7,unease=0,rustleCooldown=0;const voices=new Set();let noise;
 function init(){if(ctx)return;ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);const data=noise.getChannelData(0);let v=0;for(let i=0;i<data.length;i++){v=(v+Math.random()*.04-.02)/1.02;data[i]=v*3;}
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter();source.buffer=noise;source.loop=true;filter.type='lowpass';filter.frequency.value=1800;rain=ctx.createGain();rain.gain.value=.16;source.connect(filter).connect(rain).connect(master);source.start();
 }
 function active(){return ctx&&enabled&&!muted&&ctx.state==='running';}
 function voice(freq,end,duration,gain,type='sine',delay=0){if(!active())return;const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(Math.max(15,end),t+duration);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+Math.min(.04,duration*.2));g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g).connect(master);voices.add(o);o.onended=()=>{voices.delete(o);o.disconnect();g.disconnect();};o.start(t);o.stop(t+duration+.02);}
 function rustle(){if(!active()||rustleCooldown>0)return;rustleCooldown=.3;const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),t=ctx.currentTime;s.buffer=noise;f.type='bandpass';f.frequency.value=2200;f.Q.value=.6;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.26,t+.04);g.gain.exponentialRampToValueAtTime(.0001,t+.35);s.connect(f).connect(g).connect(master);voices.add(s);s.onended=()=>{voices.delete(s);s.disconnect();f.disconnect();g.disconnect();};s.start(t,Math.random());s.stop(t+.38);}
 function hush(){if(!ctx)return;master.gain.setTargetAtTime(enabled&&!muted?.48:0,ctx.currentTime,.08);if(!enabled||muted){for(const v of voices){try{v.stop();}catch{}}}}
 return {
  async enable(value){enabled=value;if(value){try{init();await ctx.resume();}catch{enabled=false;}}hush();return enabled;},
  mute(value){muted=value;hush();},setMode(value){mode=value;},rustle,
  feedback(ok){voice(ok?520:185,ok?660:145,.2,ok?.025:.018);},
  interaction(kind){const sounds={lift:[230,310,.16,.014],land:[130,70,.12,.018],bite:[460,220,.07,.014],stroke:[260,310,.10,.008],bubble:[740,1150,.065,.013],punch:[115,55,.09,.022]};const a=sounds[kind];if(a)voice(...a);},
  pet(){voice(290,370,.18,.022);voice(410,300,.23,.016,'sine',.17);},
  delivery(strange){rustle();if(strange&&active()&&unease<=0){unease=2.5;voice(105,80,1.5,.016);}},
  update(dt,{paused=false,hasPet=false}={}){rustleCooldown=Math.max(0,rustleCooldown-dt);if(!active())return;unease=Math.max(0,unease-dt);const volume=mode==='sanctuary'?.012:mode==='backroom'?.055:.16;rain.gain.setTargetAtTime(volume*(unease>0?.24:1)*(paused?.6:1),ctx.currentTime,.6);if(paused)return;
   clock+=dt;creak-=dt;petTimer-=dt;if(clock>=1){clock%=1;if(mode!=='sanctuary'&&unease<=0)voice(880,480,.045,.012);}
   if(creak<=0){creak=15+Math.random()*19;if(mode!=='sanctuary'){voice(130,90,.7,.009,'triangle');voice(170,120,.5,.005,'triangle',.12);}}
   if(petTimer<=0){petTimer=12+Math.random()*13;if(mode==='sanctuary'&&hasPet)this.pet();}
  }
 };
}
