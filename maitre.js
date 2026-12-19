"use strict";
const app=$("#app"), LEDGER="longeville-v3-master-ledger";
const AUTH_FOR_SCAN="longeville-v3-master-qr-until:"+location.pathname;
let authorized=false;
try{authorized=sessionStorage.getItem("longeville-master-pin")==="ok"||Number(localStorage.getItem(AUTH_FOR_SCAN))>Date.now()}catch{}
let scannedCode=new URLSearchParams(location.hash.slice(1)).get("mission");
function startOrganizer(){
  const raw=scannedCode;
  if(raw===null){home();return;}
  scannedCode=null;
  try{history.replaceState(null,"",location.pathname+location.search)}catch{}
  const r=parseRequest(raw);
  if(!r||(r.id!=="FN"&&!lookup(r.id)?.fragment)){
    home();
    $("#feedback").textContent="QR de mission invalide. Demande au joueur d’afficher le code de secours.";
    return;
  }
  active=r;
  mission(r);
}
let active=null;
function ledger(){return get(LEDGER,{})}
function render(html){stopOutils();app.innerHTML=html;window.scrollTo(0,0)}
function gate(){render(`<section class="paper challenge"><h1>🤶 Maîtres du jeu</h1><p>Cette interface est réservée aux organisateurs.</p><form id="pinForm"><label for="pin">Code organisateur</label><input id="pin" inputmode="numeric" type="password" maxlength="12" required><label style="display:flex;align-items:center;gap:.55rem;margin:.75rem 0"><input type="checkbox" id="rememberScan" style="width:auto;margin:0"> Se souvenir de moi pendant 4 h sur ce téléphone d’organisation</label><button class="primary" type="submit">Entrer</button><p class="feedback" id="feedback" aria-live="polite"></p></form></section>`);$("#pinForm").onsubmit=e=>{e.preventDefault();if($("#pin").value!==MASTER_PIN){$("#feedback").textContent="Code incorrect.";return;}authorized=true;try{sessionStorage.setItem("longeville-master-pin","ok");if($("#rememberScan").checked)localStorage.setItem(AUTH_FOR_SCAN,String(Date.now()+4*60*60*1000))}catch{};startOrganizer()}}
function home(){active=null;const entries=Object.values(ledger());render(`<section class="heading-row"><h1>Maîtres du jeu</h1><a href="kit.html">Kit et QR codes</a></section><section class="paper challenge"><div class="meta">✦ Bureau de la Mère Noël ✦</div><h2>Un joueur vient relever un défi ?</h2><p>Scanne son QR avec l’appareil photo. Si le scan ne marche pas, entre son code de secours ici.</p><form id="lookupForm"><label for="request">Code affiché sur son téléphone</label><input id="request" placeholder="XX-XXXXX-XXXXXX-XX" required autocomplete="off" maxlength="30"><button class="primary" type="submit">Afficher le défi 🎄</button><p id="feedback" class="feedback" aria-live="polite"></p></form></section><section class="paper"><h2>Préparer les défis</h2><button class="secondary" id="fiches">Voir les 11 fiches et tester les sons</button></section><section class="paper"><h2>Tickets attribués sur ce téléphone</h2><div class="progresslabel"><span>${entries.length} validation(s)</span><strong>🎟️ ${entries.reduce((s,e)=>s+e.tickets,0)} tickets</strong></div>${entries.length?`<div class="ledger">${entries.slice().reverse().map(e=>`<div class="ticket"><b>Équipe ${esc(e.team)} · ${esc(e.name)}</b><br>+${e.tickets} ticket(s) · ${esc(e.time)}<br><small>${esc(e.code)}</small></div>`).join("")}</div>`:"<p>Aucun défi validé pour le moment.</p>"}</section>`);$("#fiches").onclick=fiches;$("#lookupForm").onsubmit=e=>{e.preventDefault();const p=parseRequest($("#request").value);if(!p){$("#feedback").textContent="Code invalide. Vérifie les lettres et les chiffres.";return;}if(p.id!=="FN"&&!lookup(p.id)?.fragment){$("#feedback").textContent="Ce doudou est farceur : aucun défi physique.";return;}active=p;mission(p);}}
function mission(r){let p=lookup(r.id),final=r.id==="FN",reward=final?FINAL_BONUS:LEVELS[p.level].tickets,name=final?"Phrase finale":p.name;
const existing=ledger()[r.code];if(existing){issued(r,existing,true);return;}
const alreadyGot=()=>!final&&Object.values(ledger()).find(e=>e.team===r.team&&lookup(e.id)?.slot===p.slot);
function groupAlreadyIssued(e){render(`<section class="paper challenge"><h2>Fragment déjà gagné</h2><p>Cette équipe a déjà validé ce fragment avec <strong>${esc(e.name)}</strong>. Ne relance pas le défi et ne redonne pas de ticket.</p><button type="button" class="primary" id="back">Retour à l’atelier</button></section>`);$("#back").onclick=home;}
const prior=alreadyGot();if(prior){groupAlreadyIssued(prior);return;}
render(`<section class="hero challenge-hero"><div class="challenge-icon">${final?"🎁":p.icon}</div><h1>${esc(name)}</h1></section><section class="paper challenge"><div class="meta">Équipe ${esc(r.team)} · ${final?"Bonus final":LEVELS[p.level].label}</div>${final?'<h2>Valider la phrase finale</h2><p>Vérifie que le joueur te présente bien l’écran de réussite avec la phrase complète.</p>':outilDefi(p.challengeKey)}<div class="ticket"><b>À remettre : ${reward} ticket(s) 🎟️</b></div><p>${final?"Valide uniquement lorsque le résultat final est bien affiché.":"Valide uniquement si le joueur a réalisé le défi. Tu peux adapter l'épreuve si nécessaire."}</p><button class="primary" id="approve">Réussi · valider et attribuer ${reward} ticket(s)</button><div class="actions"><button class="secondary" id="retry">Pas encore réussi</button><button class="secondary" id="back">Retour</button></div><p id="feedback" class="feedback" aria-live="polite"></p></section>`);
brancherOutils();$("#approve").onclick=()=>{const l=ledger();if(l[r.code]){issued(r,l[r.code],true);return;}const prior=alreadyGot();if(prior){groupAlreadyIssued(prior);return;}const e={code:r.code,team:r.team,id:r.id,name,tickets:reward,time:new Date().toLocaleString("fr-FR"),unlock:final?null:unlockCode(r.code)};l[r.code]=e;if(!set(LEDGER,l)){$("#feedback").textContent="Stockage indisponible : la validation n'a pas été enregistrée.";return;}issued(r,e,false)};
$("#retry").onclick=()=>{$("#feedback").textContent="Pas de mot-code ni de tickets pour l'instant. Le joueur peut retenter le défi."};$("#back").onclick=home}
function issued(r,e,duplicate){render(`<section class="paper challenge"><div class="huge">${duplicate?"⚠️":"🎉"}</div><h2>${duplicate?"Défi déjà validé":"Défi validé !"}</h2><p>Équipe ${esc(e.team)} · ${esc(e.name)}</p><div class="gold-ticket"><b>${e.tickets} ticket(s) de tombola</b></div>${duplicate?"<p>Ne remets pas une seconde fois les tickets. Ce code a déjà été validé sur ce téléphone.</p>":"<p>Remets les tickets physiques au joueur.</p>"}${e.unlock?`<p>Donne-lui ce mot-code pour débloquer sa quête :</p><div class="request-code">${esc(e.unlock)}</div>`:"<p>Les tickets bonus ont été enregistrés.</p>"}<button class="primary" id="next">Valider un autre défi</button></section>`);$("#next").onclick=home}
function fiches(){
 render(`<section class="paper"><h1>Les 11 défis de Noël</h1><p>Préparez le matériel et essayez les sons avant de lancer la partie. Les mêmes fiches s’ouvrent aussi quand vous scannez un QR de défi.</p><button class="secondary" id="retourAtelier">Retour à l’atelier</button></section>
 ${Object.keys(DEFIS).map(key=>`<details class="paper"><summary>${esc(DEFIS[key].title)}</summary>${outilDefi(key)}</details>`).join("")}`);
 $("#retourAtelier").onclick=home;brancherOutils();
}
authorized?startOrganizer():gate();
