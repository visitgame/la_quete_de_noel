"use strict";
const $=s=>document.querySelector(s);
const esc=t=>String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm=t=>String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim().replace(/\s+/g," ");
const compact=t=>norm(t).replace(/ /g,"");
const lookup=id=>DOUDOUS.find(x=>x.id===id);
const get=(key,defaultValue)=>{try{return JSON.parse(localStorage.getItem(key))??defaultValue}catch{return defaultValue}};
const set=(key,v)=>{try{localStorage.setItem(key,JSON.stringify(v));return true}catch{return false}};
const alphabet="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function randomCode(n){const data=new Uint8Array(n);crypto.getRandomValues(data);return [...data].map(x=>alphabet[x%alphabet.length]).join("");}
function hashCode(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function checksum(s){const h=hashCode("LON26:"+s);return alphabet[h%alphabet.length]+alphabet[(h>>>8)%alphabet.length];}
function requestCode(id,team,nonce){const body=id+"-"+team+"-"+nonce;return body+"-"+checksum(body);}
function parseRequest(input){const s=String(input).toUpperCase().replace(/[^A-Z0-9]/g,"");if(s.length!==15)return null;const id=s.slice(0,2),team=s.slice(2,7),nonce=s.slice(7,13),body=id+"-"+team+"-"+nonce;if(checksum(body)!==s.slice(13)||(!lookup(id)&&id!=="FN"))return null;return{id,team,nonce,code:requestCode(id,team,nonce)};}
const codeWords=["FLOCON","SAPIN","RENNE","NOISETTE","ETOILE","GRELOT","CHOCOLAT","NEIGE","MOUFLE","LUTIN","BONNET","TRAINEAU","BOUGIE","CANNELLE","MARRON","GUI"];
function unlockCode(code){const h=hashCode("REVEILLON-VALIDATION-"+code),h2=hashCode(code+"-SECRET-26");return codeWords[h%codeWords.length]+"-"+String(1000+h2%9000);}
function isAnswer(p,s){return p.answers.some(x=>norm(x)===norm(s)||compact(x)===compact(s))}
function ticketTotal(state){return DOUDOUS.reduce((sum,p)=>sum+(state.done[p.id]==="real"?LEVELS[p.level].tickets:0),0)+(state.final?FINAL_BONUS:0);}
function isOrder(ids){return ids.length===ORDER.length&&ORDER.every((id,i)=>ids[i]===id);}
function drawQR(url,canvas){const q=new QRCode(-1,1);q.addData(url);q.make();let n=q.getModuleCount(),px=Math.max(2,Math.floor(460/(n+8)));canvas.width=canvas.height=(n+8)*px;let c=canvas.getContext("2d");c.fillStyle="#fff";c.fillRect(0,0,canvas.width,canvas.height);c.fillStyle="#161616";for(let r=0;r<n;r++)for(let col=0;col<n;col++)if(q.isDark(r,col))c.fillRect((col+4)*px,(r+4)*px,px,px);}
const levelBadge=p=>`<span class="level ${p.level}">${LEVELS[p.level].label}</span>`;
