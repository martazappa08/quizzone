const $=document.getElementById('app');
function el(t,c,x,k){const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;(k||[]).forEach(a=>e.append(a));return e}
function btn(x,f,c){const b=el('button',c,x);b.onclick=f;return b}
function show(...k){$.replaceChildren(...k)}
const TN=['Argomento 1','Argomento 2','Argomento 3','Argomento 4'];
const TEMPLATE={topics:TN.map(n=>({name:n,qs:[{q:"Testo della domanda?",o:["Risposta A","Risposta B","Risposta C","Risposta D"],a:0}]}))};
let db,me,cfg=null,code=null,G=null,PL=[],unG=null,unP=null,t0=0,lastQ=-2,mine={},myName='',qrDone='';

function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function fmt(t){return (t/1000).toFixed(1)+' s'}
function rank(){return PL.map(p=>{const a=Object.values(p.a||{});return{id:p.id,name:p.name,c:a.filter(x=>x.c).length,t:a.filter(x=>x.c).reduce((s,x)=>s+x.t,0),n:a.length}})
 .sort((x,y)=>y.c-x.c||x.t-y.t)}
function board(){const r=rank(),tb=el('table');tb.append(el('tr','',null,['#','Giocatore','Corrette','Tempo'].map(h=>el('th','',h))));
 r.forEach((p,i)=>tb.append(el('tr',p.id===me?'me':'',null,[i+1,p.name,p.c+'/5',p.c?fmt(p.t):'—'].map(v=>el('td','',v)))));return tb}

// ====== CONFIGURAZIONE FIREBASE: incolla qui i dati del tuo progetto ======
const FIREBASE_CONFIG={
 apiKey:"AIzaSyDuLIuHh6hZDE4dbOCW_lI4n6jprp2zcME",
 authDomain:"quizzone-504fd.firebaseapp.com",
 projectId:"quizzone-504fd",
 appId:"1:430849882710:web:07159175c68fc5d88359f7"
};
// =========================================================================

async function init(){
 try{
  if(FIREBASE_CONFIG.apiKey.startsWith('INCOLLA'))throw new Error('Firebase non configurato');
  firebase.initializeApp(FIREBASE_CONFIG);
  db=firebase.firestore();
  const cred=await firebase.auth().signInAnonymously();
  me=cred.user.uid;
 }catch(e){console.warn(e);db=null}
 if(!db){home();return}
 const h=location.hash.slice(1);
 if(h)openGame(h.toUpperCase());else home();
}

const QUIZ={"gen":[{"a":1,"o":["Rupert Grint","Daniel Radcliffe","Tom Felton","Emma Watson"],"q":"Chi interpreta Harry Potter nei film?"},{"a":1,"o":["7","8","9","10"],"q":"Quanti film compongono la saga di Harry Potter?"},{"a":1,"o":["8 e 1/2","9 e 3/4","7 e 1/2","10"],"q":"Da quale binario parte l'Espresso per Hogwarts?"},{"a":2,"o":["Draco Malfoy","Bellatrix Lestrange","Severus Piton","Lucius Malfoy"],"q":"Chi uccide Albus Silente?"},{"a":3,"o":["Leotordo","Grattastinchi","Fierobecco","Edvige"],"q":"Come si chiama il gufo di Harry?"},{"a":1,"o":["Michael Gambon","Alan Rickman","Ralph Fiennes","Gary Oldman"],"q":"Chi interpreta Severus Piton nei film?"},{"a":2,"o":["Zanna","Fierobecco","Fuffy","Norberta"],"q":"Come si chiama il cane a tre teste custodito da Hagrid?"},{"a":1,"o":["Corvonero","Serpeverde","Tassorosso","Grifondoro"],"q":"In quale casa viene smistato Draco Malfoy?"},{"a":1,"o":["Harry Potter e la Camera dei Segreti","Harry Potter e la Pietra Filosofale","Harry Potter e il Calice di Fuoco","Harry Potter e il Prigioniero di Azkaban"],"q":"Qual è il titolo del primo film della saga?"},{"a":0,"o":["Bacchetta di Sambuco, Pietra della Resurrezione, Mantello dell'Invisibilità","Spada, Diadema, Coppa","Scopa, Boccino, Mazza","Specchio, Mappa, Pensatoio"],"q":"Quali sono i tre Doni della Morte?"}],"topics":[{"name":"Storia della magia","qs":[{"a":1,"o":["È un centauro","È un fantasma","È un mezzogigante","È un elfo domestico"],"q":"Che cosa ha di particolare il professore di Storia della Magia a Hogwarts?"},{"a":1,"o":["Godric Grifondoro","Salazar Serpeverde","Priscilla Corvonero","Tosca Tassorosso"],"q":"Quale fondatore di Hogwarts era un Rettilofono?"},{"a":2,"o":["Alastor Moody","Nicolas Flamel","Albus Silente","Newt Scamander"],"q":"Chi sconfisse il mago oscuro Grindelwald nel 1945?"},{"a":0,"o":["Azkaban","Nurmengard","Durmstrang","Gringott"],"q":"Come si chiama la prigione dei maghi?"},{"a":1,"o":["Ilvermorny","Durmstrang","Castelobruxo","Mahoutokoro"],"q":"Quale scuola partecipa al Torneo Tremaghi insieme a Hogwarts e Beauxbatons?"},{"a":0,"o":["Nicolas Flamel","Merlino","Ignotus Peverell","Gellert Grindelwald"],"q":"Chi è considerato il creatore della Pietra Filosofale?"},{"a":2,"o":["Little Hangleton","Notturn Alley","Valle di Godric","Hogsmeade"],"q":"Come si chiama il villaggio dove sono nati e vissuti i genitori di Harry?"},{"a":1,"o":["La coppa","Il diadema","Il medaglione","L'anello"],"q":"Quale oggetto appartenuto a Priscilla Corvonero divenne un Horcrux?"},{"a":0,"o":["La legge che nasconde il mondo magico ai Babbani","Il regolamento del Quidditch","L'elenco dei maghi oscuri","Il codice di Hogwarts"],"q":"Che cos'è lo Statuto di Segretezza?"},{"a":2,"o":["Newt Scamander","Rita Skeeter","Bathilda Bath","Gilderoy Allock"],"q":"Chi ha scritto \"Storia della Magia\", libro di testo di Hogwarts?"}]},{"name":"Pozioni","qs":[{"a":1,"o":["Pomona Sprite","Severus Piton","Horace Lumacorno","Minerva McGranitt"],"q":"Chi insegna Pozioni a Harry nel primo anno?"},{"a":1,"o":["Amortentia","Felix Felicis","Polisucco","Veritaserum"],"q":"Quale pozione porta fortuna a chi la beve?"},{"a":0,"o":["Pozione Polisucco","Veritaserum","Felix Felicis","Distillato della Morte Vivente"],"q":"Quale pozione permette di assumere l'aspetto di un'altra persona?"},{"a":2,"o":["Amortentia","Felix Felicis","Veritaserum","Pozione Polisucco"],"q":"Quale pozione obbliga chi la beve a dire la verità?"},{"a":1,"o":["Tom Riddle","Severus Piton","Draco Malfoy","Sirius Black"],"q":"Chi si nasconde dietro il \"Principe Mezzosangue\"?"},{"a":0,"o":["È un antidoto alla maggior parte dei veleni","Rende invisibili","Cura le ossa rotte","Permette di volare"],"q":"A che cosa serve il bezoar?"},{"a":3,"o":["Felix Felicis","Veritaserum","Pozione Polisucco","Amortentia"],"q":"Quale pozione è considerata il più potente filtro d'amore?"},{"a":1,"o":["Severus Piton","Horace Lumacorno","Albus Silente","Cornelius Caramell"],"q":"Chi fonda il Lumaclub?"},{"a":2,"o":["Una piuma di fenice","Una foglia di mandragola","Un capello della persona","Una scaglia di drago"],"q":"Che cosa serve per trasformarsi in un'altra persona con la Pozione Polisucco?"},{"a":3,"o":["Felix Felicis","Amortentia","Veritaserum","Distillato della Morte Vivente"],"q":"Quale pozione fa cadere in un sonno profondo simile alla morte?"}]},{"name":"Difesa contro le Arti Oscure","qs":[{"a":1,"o":["Expelliarmus","Expecto Patronum","Stupeficium","Lumos"],"q":"Quale incantesimo allontana i Dissennatori?"},{"a":1,"o":["Gilderoy Allock","Remus Lupin","Severus Piton","Alastor Moody"],"q":"Chi insegna Difesa contro le Arti Oscure al terzo anno ed è un lupo mannaro?"},{"a":2,"o":["Riddikulus","Crucio","Expelliarmus","Avada Kedavra"],"q":"Quale incantesimo serve a disarmare l'avversario?"},{"a":2,"o":["Imperio","Crucio","Avada Kedavra","Sectumsempra"],"q":"Quale Maledizione senza Perdono provoca la morte istantanea?"},{"a":1,"o":["Obliviate","Riddikulus","Petrificus Totalus","Accio"],"q":"Quale incantesimo si usa contro il Molliccio?"},{"a":1,"o":["Ordine della Fenice","Esercito di Silente","Lumaclub","Banda dei Malandrini"],"q":"Come si chiama il gruppo segreto fondato da Harry per esercitarsi in Difesa?"},{"a":2,"o":["Cerva","Lupo","Cervo","Gatto"],"q":"Qual è la forma del Patronus di Harry?"},{"a":3,"o":["Severus Piton","Lucius Malfoy","Igor Karkaroff","Barty Crouch Junior"],"q":"Chi si rivela essere il falso Malocchio Moody nel quarto anno?"},{"a":0,"o":["Estrae l'anima della vittima","Pietrifica la vittima","Rende invisibili","Cancella la memoria"],"q":"Che cosa fa il Bacio del Dissennatore?"},{"a":2,"o":["Remus Lupin","Dolores Umbridge","Gilderoy Allock","Severus Piton"],"q":"Chi insegna Difesa contro le Arti Oscure nel secondo anno ed è un impostore vanitoso?"}]},{"name":"Erbologia","qs":[{"a":1,"o":["Minerva McGranitt","Pomona Sprite","Filius Vitious","Rubeus Hagrid"],"q":"Chi insegna Erbologia a Hogwarts?"},{"a":2,"o":["Branchialga","Tranello del Diavolo","Mandragola","Mimbulus mimbletonia"],"q":"Quale pianta dall'urlo pericoloso serve a risvegliare i pietrificati?"},{"a":0,"o":["La luce e il calore","L'acqua","Il vento","Il buio"],"q":"Che cosa teme il Tranello del Diavolo?"},{"a":1,"o":["Edvige","Trevor","Crosta","Fuffy"],"q":"Come si chiama la rana di Neville?"},{"a":1,"o":["Mandragola","Branchialga","Tranello del Diavolo","Salice Picchiatore"],"q":"Quale pianta permette di respirare sott'acqua?"},{"a":3,"o":["Mandragola","Branchialga","Tranello del Diavolo","Mimbulus mimbletonia"],"q":"Quale pianta spruzza un liquido puzzolente quando viene toccata?"},{"a":2,"o":["L'ingresso alla Camera dei Segreti","La Sala delle Necessità","Il passaggio per la Stamberga Strillante","Il campo da Quidditch"],"q":"Che cosa nasconde il Salice Picchiatore ai suoi piedi?"},{"a":1,"o":["La bacchetta di Sambuco","La spada di Grifondoro","Il Mantello dell'Invisibilità","La Pietra Filosofale"],"q":"Con quale oggetto Neville uccide il serpente Nagini?"},{"a":3,"o":["Fa volare","Rende invisibili","Fa dimenticare","Può uccidere"],"q":"Che cosa può provocare l'urlo di una Mandragola adulta?"},{"a":2,"o":["Ron Weasley","Seamus Finnigan","Neville Paciock","Dean Thomas"],"q":"Quale studente di Grifondoro è il più bravo a Erbologia?"}]}]};
async function loadCfg(){cfg=QUIZ}
function solo(i){
 const qs=i<4?shuffle(QUIZ.topics[i].qs).slice(0,5):shuffle([0,1,2,3].map(j=>shuffle(QUIZ.topics[j].qs)[0]).concat([shuffle(QUIZ.gen)[0]]));
 const nm=i<4?QUIZ.topics[i].name:'Tutti gli argomenti';let n=0,ok=0,tt=0;
 const ask=()=>{if(n>=5){show(el('h1','','Prova conclusa'),el('h2','',ok+'/5 risposte corrette'),el('p','c','Tempo sulle risposte giuste: '+fmt(tt)),btn('Torna all’inizio',home,'go'));return}
  const q=qs[n],s=performance.now(),k=[el('h1','',nm),el('h2','','Domanda '+(n+1)+' di 5'),el('div','q',q.q)];
  q.o.forEach((o,x)=>k.push(btn(o,()=>{const t=performance.now()-s;if(x===q.a){ok++;tt+=t}n++;ask()})));show(...k)};
 ask();
}

async function home(){
 await loadCfg();
 const k=[el('h1','','📜 Il Quiz della Pergamena'),el('h2','','Organizzatore: scegli l’argomento')];
 const names=(cfg&&cfg.topics||[]).map(t=>t.name);
 for(let i=0;i<4;i++)k.push(btn(names[i]||TN[i],()=>db?create(i):solo(i)));
 k.push(btn('⚔️ Tutti gli argomenti (misto)',()=>db?create(4):solo(4)));
 if(db)k.push(el('p','c muted','Vuoi solo provare? Gioca da solo, senza invitare nessuno:'),btn('🎯 Prova da solo',()=>{const s=el('div');show(el('h2','','Scegli l’argomento'),...names.map((n,i)=>btn(n,()=>solo(i))),btn('⚔️ Tutti gli argomenti (misto)',()=>solo(4)),btn('Indietro',home))},'go'));
 else k.push(el('p','c muted','Modalità prova: giochi da solo sul tuo dispositivo.'));
 if(db){const ci=el('input');ci.placeholder='Codice partita';ci.maxLength=5;k.push(el('h2','','Hai un codice?'),ci,btn('Entra come giocatore',()=>{const v=ci.value.trim().toUpperCase();if(v)openGame(v)},'go'))}
 show(...k);
}

async function pick(key,arr,n){
 let u=[];try{const s=await db.doc('used/'+key).get();if(s.exists)u=s.data().u||[]}catch(e){}
 let av=arr.map((_,i)=>i).filter(i=>!u.includes(i));
 if(av.length<n){u=[];av=arr.map((_,i)=>i)}
 const ch=shuffle(av).slice(0,n);
 try{await db.doc('used/'+key).set({u:u.concat(ch)})}catch(e){}
 return ch.map(i=>arr[i]);
}
async function create(i){
 if(!cfg||!cfg.topics){alert('Prima inserisci le domande (Modifica le domande).');return}
 let qs,name;
 if(i<4){const t=cfg.topics[i];if(!t||t.qs.length<5){alert('Servono almeno 5 domande in questo argomento.');return}qs=await pick('t'+i,t.qs,5);name=t.name}
 else{
  const g=cfg.gen||[];if(!g.length||cfg.topics.some(t=>!t.qs.length)){alert('Servono domande generali e di ogni argomento.');return}
  qs=[];for(let j=0;j<4;j++)qs.push(...await pick('t'+j,cfg.topics[j].qs,1));
  qs.push(...await pick('gen',g,1));qs=shuffle(qs);name='Tutti gli argomenti'}
 const c=Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('');
 try{await db.doc('games/'+c).set({org:me,topic:name,st:'lobby',q:-1,qs})}catch(e){alert('Errore nel creare la partita');return}
 openGame(c);
}

function openGame(c){
 code=c;try{location.hash=c}catch(e){}
 unG&&unG();unP&&unP();unP=null;
 unG=db.doc('games/'+c).onSnapshot(s=>{
  if(!s.exists){show(el('h1','','Partita non trovata'),btn('Torna all’inizio',()=>{code=null;home()},'go'));return}
  G=s.data();
  if((G.org===me||G.st==='done')&&!unP)unP=db.collection('games/'+c+'/players').onSnapshot(q=>{PL=q.docs.map(d=>({id:d.id,...d.data()}));draw()});
  draw();
 },()=>show(el('h1','','Connessione non riuscita')));
}

function draw(){
 if(!G)return;
 if(G.org===me)orgView();else playerView();
}

function orgView(){
 const k=[el('h1','',G.topic),el('p','c muted','Codice partita')];
 k.push(el('div','code',code));
 if(G.st==='lobby'){
  const url=location.href.split('#')[0]+'#'+code,q=el('div');q.id='qr';k.push(q,el('p','c muted',url));
  k.push(el('h2','','Giocatori in sala: '+PL.length),el('p','c',PL.map(p=>p.name).join(' · ')||'In attesa…'));
  k.push(btn('Avvia la prima domanda',next,'go'));show(...k);
  new QRCode(q,{text:url,width:200,height:200});return}
 if(G.st==='done'){k.push(el('h2','','Classifica finale'),board(),btn('Nuova partita',()=>{unG&&unG();unP&&unP();unP=null;G=null;PL=[];try{location.hash=''}catch(e){}home()},'go'));show(...k);return}
 const qu=G.qs[G.q];
 k.push(el('h2','','Domanda '+(G.q+1)+' di 5'),el('div','q',qu.q));
 qu.o.forEach((o,i)=>k.push(el('div',i===qu.a?'ok':'',(i===qu.a?'✔ ':'• ')+o)));
 const tb=el('table');tb.append(el('tr','',null,['Giocatore','Risposta','Tempo'].map(h=>el('th','',h))));
 PL.forEach(p=>{const a=(p.a||{})[G.q];tb.append(el('tr','',null,[el('td','',p.name),el('td',a?(a.c?'ok':'bad'):'muted',a?(a.c?'✔ ':'✘ ')+qu.o[a.o]:'…'),el('td','',a?fmt(a.t):'')]))});
 const n=PL.filter(p=>(p.a||{})[G.q]).length;
 k.push(el('h2','','Risposte in tempo reale: '+n+'/'+PL.length),tb);
 k.push(btn(G.q>=4?'Termina e mostra la classifica':'Avvia la domanda successiva',next,'go'));
 show(...k);
}
async function next(){const n=G.q+1;try{await db.doc('games/'+code).update(n>=5?{st:'done'}:{st:'q',q:n})}catch(e){alert('Errore')}}

function playerView(){
 const k=[el('h1','',G.topic)];
 const my=PL.find(p=>p.id===me);
 if(G.st==='done'){
  const r=rank(),pos=r.findIndex(p=>p.id===me);
  k.push(el('h2','',pos>=0?'Ti sei piazzato '+(pos+1)+'º su '+r.length:'Quiz concluso'),board());show(...k);return}
 if(!mine.joined&&!my){
  const i=el('input');i.placeholder='Il tuo nome';i.maxLength=24;i.value=myName;
  k.push(el('p','c','Sei stato invitato a una sfida! Scegli il tuo nome:'),i,btn('Entra nella partita',async()=>{
   const n=i.value.trim();if(!n)return;myName=n;mine.joined=1;
   try{await db.doc('games/'+code+'/players/'+me).set({name:n,a:{}})}catch(e){mine.joined=0;alert('Impossibile entrare');return}
   draw()},'go'));show(...k);return}
 if(G.st==='lobby'){k.push(el('h2','','Sei dentro, '+(my?my.name:myName)+'!'),el('p','c','Attendi che l’organizzatore avvii il quiz…'));show(...k);return}
 if(G.q!==lastQ){lastQ=G.q;t0=performance.now()}
 const qu=G.qs[G.q],ans=mine[G.q];
 k.push(el('h2','','Domanda '+(G.q+1)+' di 5'),el('div','q',qu.q));
 qu.o.forEach((o,i)=>{const b=btn(o,()=>answer(i),ans&&ans.o===i?'sel':'');b.disabled=!!ans;k.push(b)});
 if(ans)k.push(el('p','c','Risposta inviata. Attendi la prossima domanda…'));
 show(...k);
}
async function answer(i){
 if(mine[G.q])return;const q=G.q,t=Math.round(performance.now()-t0);
 mine[q]={o:i,c:i===G.qs[q].a?1:0,t};draw();
 const a={};Object.keys(mine).forEach(x=>{if(!isNaN(x))a[x]=mine[x]});
 try{await db.doc('games/'+code+'/players/'+me).set({name:myName,a})}catch(e){alert('Risposta non salvata')}
}

function editor(){
 const ta=el('textarea');ta.value=JSON.stringify(cfg||TEMPLATE,null,1);
 const msg=el('p','c muted','Formato: 4 argomenti, ognuno con "name" e "qs"; ogni domanda ha "q", "o" (4 risposte) e "a" (indice della corretta, da 0 a 3). Servono almeno 5 domande per argomento.');
 show(el('h1','','Domande'),msg,ta,btn('Salva le domande',async()=>{
  try{const d=JSON.parse(ta.value);
   if(!Array.isArray(d.topics)||d.topics.length!==4)throw 'Servono esattamente 4 argomenti';
   d.topics.forEach(t=>{if(!t.name||!Array.isArray(t.qs))throw 'Argomento non valido';t.qs.forEach(x=>{if(!x.q||!Array.isArray(x.o)||x.o.length!==4||!(x.a>=0&&x.a<4))throw 'Domanda non valida: '+(x.q||'?')})});
   await db.doc('config/quiz').set(d);cfg=d;home()}catch(e){alert(typeof e==='string'?e:'JSON non valido o salvataggio non riuscito')}},'go'),
  btn('Annulla',home));
}
init();