export const MEMORY_TITLES={awakening:'The day you came home',greeting:'Our first hello',feeding:'A meal from my hand',affection:'Found your favorite scratch',play:'Our first game',painting:'First ink picture'};
export function cleanPetName(value){return typeof value==='string'?Array.from(value.replace(/[\u0000-\u001f\u007f]/g,'').replace(/\s+/g,' ').trim()).slice(0,24).join(''):'';}
export function rememberPet(pet,key,title,shift){pet.memories??=[];if(pet.memories.some(m=>m.key===key))return false;pet.memories.push({key,title,shift});pet.memories=pet.memories.slice(-20);return true;}
export function recordCareMemory(pet,need,shift){const key={0:'feeding',4:'affection',3:'play'}[need];if(key)rememberPet(pet,key,MEMORY_TITLES[key],shift);}
