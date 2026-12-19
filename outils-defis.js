"use strict";
const MISS_QUESTIONS=[["Histoire","Le mur de Berlin est tombé en quelle année ?",["1979","1985","1989"],2,"2026"],["Art","Sous quel nom connaît-on aussi La Joconde ?",["Mona Lisa","La Belle Ferronnière","La Dame à l’hermine"],0,"2026"],["Littérature","À quel écrivain doit-on Vingt mille lieues sous les mers ?",["Alexandre Dumas","Jules Verne","Victor Hugo"],1,"2026"],["Cinéma","Quel Disney est sorti en premier ?",["Peter Pan","La Petite Sirène","Blanche-Neige et les Sept Nains"],2,"2026"],["Géographie","Quel désert occupe la plus grande surface sur Terre ?",["L’Antarctique","Le Sahara","Le Gobi"],0,"2026"],["Histoire","Quelle invention marque traditionnellement la fin de la Préhistoire ?",["La roue","L’écriture","L’imprimerie"],1,"2026"],["Mythologie","Quel dieu n’appartient pas à la mythologie égyptienne ?",["Anubis","Osiris","Apollon"],2,"2026"],["Art","Quel artiste est associé au fameux « bleu Klein » ?",["Yves Klein","Claude Monet","Henri Matisse"],0,"2026"],["Histoire","Quel monument parisien a été inauguré pour l’Exposition universelle de 1889 ?",["Le Sacré-Cœur","La tour Eiffel","La pyramide du Louvre"],1,"2027"],["Culture générale","Sur le drapeau de l’Union européenne, on compte combien d’étoiles ?",["27","15","12"],2,"2027"],["Sciences","La pieuvre a huit bras, mais combien de cœurs ?",["Trois","Deux","Un"],0,"2027"],["Sciences","Peut-on entendre un son qui traverse uniquement le vide ?",["Oui","Non"],1,"2027"],["Français","Quelle expression emploie-t-on quand on découvre enfin un secret ?",["Mettre les pieds dans le plat","Tourner autour du pot","Découvrir le pot aux roses"],2,"2027"],["Logique","En pleine course, tu dépasses la personne classée deuxième. Quelle place prends-tu ?",null,"La deuxième place.","2027"],["Logique","Six machines identiques font six objets en six minutes. Combien de temps faut-il à douze de ces machines pour faire douze objets en parallèle ?",null,"6 minutes : chaque machine réalise un objet en 6 minutes.","2027"],["Calcul","Un pull à 100 € est soldé à −20 %. Le nouveau prix augmente ensuite de 25 %. Quel est le prix final ?",null,"100 € : 100 × 0,8 = 80, puis 80 × 1,25 = 100.","2027"]];
function missFiche(){
 const questions=MISS_QUESTIONS.map(([theme,q,options],i)=>`<li><label style="display:flex;align-items:baseline;gap:.45rem"><input type="checkbox" data-quiz-choice="${i}" style="width:auto;margin:0"><span><small>${esc(theme)}</small><br><b>${esc(q)}</b></span></label>${options?`<div>${options.map((a,n)=>"ABC"[n]+". "+esc(a)).join(" · ")}</div>`:""}</li>`).join("");
 const answers=MISS_QUESTIONS.map(([,q,options,n,year],i)=>`<li data-quiz-answer="${i}">${esc(options?"ABC"[n]+". "+options[n]:n)} <small>(édition ${esc(year)})</small></li>`).join("");
 return `<section data-quiz-bank><h3>16 questions au choix</h3><p data-quiz-count aria-live="polite">0 / 5 choisies</p><button class="secondary" type="button" data-quiz-reset>Effacer la sélection</button><ol>${questions}</ol>
 <details><summary>Corrigé (gardez-le pour vous)</summary><p>Cochez des questions pour n’afficher ici que leurs réponses.</p><ol>${answers}</ol></details>
 <p class="subtle">D’après les tests TF1 <a href="https://www.tf1info.fr/culture/quiz-miss-france-2026-et-vous-quelle-note-auriez-vous-obtenue-au-test-de-culture-generale-2406229.html">2026</a> et <a href="https://www.tf1.fr/tf1/miss-france/news/miss-france-2027-comme-une-miss-passez-le-quiz-de-culture-generale-22495946.html">2027</a> ; questions reformulées ou adaptées.</p></section>`;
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
  const bank=panel.querySelector("[data-quiz-bank]");
  if(bank){
   const choices=[...bank.querySelectorAll("[data-quiz-choice]")];
   const sync=()=>{
    const checked=choices.filter(box=>box.checked);
    const ids=new Set(checked.map(box=>box.dataset.quizChoice));
    choices.forEach(box=>{box.disabled=checked.length>=5&&!box.checked});
    bank.querySelector("[data-quiz-count]").textContent=checked.length+" / 5 choisies";
    bank.querySelectorAll("[data-quiz-answer]").forEach(answer=>{answer.hidden=checked.length>0&&!ids.has(answer.dataset.quizAnswer)});
   };
   choices.forEach(box=>{box.onchange=sync});
   bank.querySelector("[data-quiz-reset]").onclick=()=>{choices.forEach(box=>{box.checked=false});sync()};
   sync();
  }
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
