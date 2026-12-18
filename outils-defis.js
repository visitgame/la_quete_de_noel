"use strict";
const MISS_QUESTIONS=[
 ["Qui est Miss France 1998 ?",["Sophie Thalmann","Sylvie Tellier","Cindy Fabre"],0],
 ["En quelle année Sylvie Tellier a-t-elle porté le titre de Miss France ?",["1998","2002","2022"],1],
 ["Quelle région représentait Diane Leyre, Miss France 2022 ?",["Île-de-France","Alsace","Martinique"],0],
 ["Qui a été sacrée Miss France 2024 ?",["Indira Ampiot","Ève Gilles","Angélique Angarni-Filopon"],1],
 ["Quel territoire représentait Angélique Angarni-Filopon, Miss France 2025 ?",["Corse","Martinique","Guadeloupe"],1]
];
function missFiche(){
 return '<ol>'+MISS_QUESTIONS.map(([q,options])=>'<li><b>'+esc(q)+'</b><br>'+options.map((a,i)=>'ABC'[i]+'. '+esc(a)).join(' · ')+'</li>').join('')+'</ol>'+
 '<details><summary>Corrigé (gardez-le pour vous)</summary><ol>'+MISS_QUESTIONS.map(([,options,n])=>'<li>'+esc(options[n])+'</li>').join('')+'</ol></details>';
}
function outilDefi(key){
 const d=DEFIS[key];if(!d)return "";
 return `<div class="fiche-defi"><h2>${esc(d.title)}</h2><dl><dt>À préparer</dt><dd>${esc(d.prep)}</dd><dt>Règle à expliquer</dt><dd>${esc(d.start)}</dd><dt>Pour valider</dt><dd>${esc(d.win)}</dd></dl><p class="subtle">${esc(d.note)}</p>
 ${d.seconds?`<div class="chrono"><button type="button" class="secondary" data-chrono="${d.seconds}">▶ Lancer / relancer</button><button type="button" class="secondary" data-stop>Arrêter</button><output data-time>${d.seconds} s</output></div>`:""}
 ${key==="miss"?missFiche():""}
 ${key==="cris"?`<div class="actions audio-buttons">${[1,2,3].map(i=>`<button type="button" class="secondary" data-sound="${i}">▶ Son ${i}</button>`).join("")}</div><p data-audio-status class="subtle" aria-live="polite"></p><details><summary>Configurer les 3 enregistrements (organisateurs)</summary><p>Sélectionnez vos fichiers sur ce téléphone. Ils sont mémorisés dans ce navigateur et ne sont pas envoyés en ligne. Utilisez toujours le même navigateur pour ouvrir les QR de défi.</p>${["Biche","Cheval","Chat"].map((a,i)=>`<label>${a} · son ${i+1}<input type="file" accept="audio/*,.mp3,.m4a,.wav" data-audio-file="${i+1}"></label>`).join("")}<button class="secondary" type="button" data-clear-sounds>Effacer les enregistrements locaux</button></details>`:""}</div>`;
}
let timerId=null,audioPlayer=null,audioURL=null;
function silenceDefi(){if(audioPlayer)audioPlayer.pause();audioPlayer=null;if(audioURL)URL.revokeObjectURL(audioURL);audioURL=null;}
function stopOutils(){clearInterval(timerId);timerId=null;silenceDefi()}
function audioDB(mode,operation){
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open("longeville-audio-local",1);
  open.onupgradeneeded=()=>open.result.createObjectStore("sounds");
  open.onerror=()=>reject(open.error);
  open.onsuccess=()=>{
   const db=open.result,tr=db.transaction("sounds",mode);
   const request=operation(tr.objectStore("sounds"));
   tr.oncomplete=()=>{db.close();resolve(request.result)};
   tr.onerror=tr.onabort=()=>{db.close();reject(tr.error)};
  };
 });
}
function brancherOutils(){
 document.querySelectorAll(".fiche-defi").forEach(panel=>{
  const output=panel.querySelector("[data-time]");
  const btn=panel.querySelector("[data-chrono]");
  if(btn){
   btn.onclick=()=>{clearInterval(timerId);const n=Number(btn.dataset.chrono),end=Date.now()+1000*n;output.textContent=n+" s";timerId=setInterval(()=>{const left=Math.max(0,Math.ceil((end-Date.now())/1000));output.textContent=left?left+" s":"⏰ Temps écoulé !";if(!left){clearInterval(timerId);timerId=null;}},150);};
   panel.querySelector("[data-stop]").onclick=()=>{clearInterval(timerId);timerId=null;output.textContent="Arrêté";};
  }
  const status=panel.querySelector("[data-audio-status]");
  const audioCache={};
  if(status) for(const n of ["1","2","3"]) audioDB("readonly",s=>s.get(n)).then(file=>{if(!(n in audioCache))audioCache[n]=file??null}).catch(()=>{});

  for(const field of panel.querySelectorAll("[data-audio-file]")){
   field.onchange=async()=>{
    const file=field.files[0];if(!file)return;
    try{await audioDB("readwrite",s=>s.put(file,field.dataset.audioFile));audioCache[field.dataset.audioFile]=file;status.textContent="Son "+field.dataset.audioFile+" enregistré sur ce navigateur.";}
    catch{status.textContent="Ce navigateur n’a pas pu mémoriser le fichier. Essayez le fichier MP3 dans le dossier audio/ ou faites le cri en direct.";}
   };
  }
  const clear=panel.querySelector("[data-clear-sounds]");
  if(clear)clear.onclick=async()=>{try{silenceDefi();await audioDB("readwrite",s=>s.clear());for(const n of ["1","2","3"])audioCache[n]=null;status.textContent="Enregistrements locaux effacés.";}catch{status.textContent="Impossible d’effacer les enregistrements.";}};
  for(const button of panel.querySelectorAll("[data-sound]")){
   button.onclick=async()=>{
    silenceDefi();const n=button.dataset.sound;const player=new Audio();audioPlayer=player;
    let clip=audioCache[n];if(!(n in audioCache)){try{clip=await audioDB("readonly",s=>s.get(n));audioCache[n]=clip??null}catch{}}
    if(audioPlayer!==player)return;
    if(clip)audioURL=URL.createObjectURL(clip);
    player.src=audioURL||("audio/son-"+n+".mp3");
    try{await player.play();if(audioPlayer===player)status.textContent="Lecture du son "+n+".";}
    catch{if(audioPlayer===player) status.textContent="Son "+n+" : pas de lecture. Ajoutez le fichier dans Configurer les 3 enregistrements (MP3 conseillé), puis réessayez, ou faites le cri en direct.";}
   };
  }
 });
}
