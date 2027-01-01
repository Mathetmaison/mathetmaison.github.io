"use strict";
const GEO={"g1": {"pts": [[0, 0], [4, 0], [2, 2]], "c": [2.0, 0.6666666666666666], "a": -45, "dx": -0.7354, "dy": 0.5979, "f": 0.78}, "g2": {"pts": [[0, 0], [2, 2], [0, 4]], "c": [0.6666666666666666, 2.0], "a": 135, "dx": 2.0687, "dy": -0.7354, "f": 0.78}, "m": {"pts": [[4, 4], [2, 4], [4, 2]], "c": [3.3333333333333335, 3.3333333333333335], "a": -135, "dx": -1.3333, "dy": 0.5051, "f": 0.78}, "p1": {"pts": [[4, 0], [4, 2], [3, 1]], "c": [3.6666666666666665, 1.0], "a": 135, "dx": -0.9313, "dy": 2.4708, "f": 0.78}, "q": {"pts": [[2, 2], [3, 1], [4, 2], [3, 3]], "c": [3.0, 2.0], "a": 45, "dx": -0.4485, "dy": 0.5515, "f": 0.78}, "p2": {"pts": [[2, 2], [3, 3], [1, 3]], "c": [2.0, 2.6666666666666665], "a": -45, "dx": -0.7354, "dy": -0.299, "f": 0.78}, "l": {"pts": [[0, 4], [1, 3], [3, 3], [2, 4]], "c": [1.5, 3.5], "a": -45, "dx": -0.0515, "dy": -0.3969, "f": 0.78}}, NIV=[{"id": "6e", "court": "6e", "nom": "Sixième", "piece": "g1", "couleur": "#7db4ec"}, {"id": "5e", "court": "5e", "nom": "Cinquième", "piece": "g2", "couleur": "#8bd275"}, {"id": "4e", "court": "4e", "nom": "Quatrième", "piece": "m", "couleur": "#f6a07b"}, {"id": "3e", "court": "3e", "nom": "Troisième", "piece": "q", "couleur": "#f8d25f"}, {"id": "2de", "court": "2de", "nom": "Seconde", "piece": "l", "couleur": "#bda3ec"}, {"id": "1re", "court": "1re", "nom": "Première", "piece": "p1", "couleur": "#63cfc2"}, {"id": "tle", "court": "Tle", "nom": "Terminale", "piece": "p2", "couleur": "#f29ab6"}], RESULTATS={"adresse": "", "cle": {"kty": "RSA", "alg": "RSA-OAEP-256", "ext": true, "n": "k9XWYcADtZReeR6Ew2cnjv1hVNI_373wY3WWshtp7tZK81plVDZSRokOKIF4RIpsEA0pJiCMmu4sD53nAkIcNNRBY3Va3eMT6iH8w4_9t8E31lOXp_6jvIoRlYg8rANAfCInKtitslpoqdmHU-1zWdHI5pKyVJzCCHRthJiWcOe2gYscHGKlSiGaXTok0q6d6Lpf8Z1WxnZiW0x2h2B49cJjX-k4QLfSkY85orPz8g4OiftRwdOvYrNFkbabzVAe01OuUmOl0QHyO-F1tVzpdXlVCzfmr-C6TB0Ar8bYB2UMh4occ0dy7_X40QrDWk_Lr67-3GGfFI453-IBe1CQIw", "e": "AQAB"}};
const $=i=>document.getElementById(i), el=(t,p,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;p&&p.append(e);return e};
const SVG="http://www.w3.org/2000/svg", sv=(t,p,a)=>{const e=document.createElementNS(SVG,t);for(const k in a)e.setAttribute(k,a[k]);p.append(e);return e};
const calme=matchMedia("(prefers-reduced-motion:reduce)").matches, attendre=ms=>new Promise(r=>setTimeout(r,ms));
const pts=P=>P.map(p=>p.join()).join(" ");
let moi=null, cat=null, cours=null;

// ---- dessin de l'accueil : un tangram, une pièce par niveau
for(const n of NIV){
  const o=GEO[n.piece], g=sv("g",$("tangram"),{});
  g.dataset.p=n.piece; g.style.transformOrigin=`${o.c[0]}px ${o.c[1]}px`;
  sv("polygon",g,{points:pts(o.pts),fill:n.couleur});
  sv("text",g,{x:o.c[0],y:o.c[1],class:/^p/.test(n.piece)?"petit":""}).textContent=n.court;
}
function maison(oui){
  $("tangram").classList.toggle("maison",oui);
  for(const g of $("tangram").children){const o=GEO[g.dataset.p];g.style.transform=oui?`translate(${o.dx}px,${o.dy}px) rotate(${o.a}deg) scale(${o.f})`:""}
}

// ---- code d'accès et déchiffrement
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const net=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
async function clair(cle,buf){const u=new Uint8Array(buf);return crypto.subtle.decrypt({name:"AES-GCM",iv:u.subarray(0,12)},cle,u.subarray(12))}
const cleDe=o=>crypto.subtle.importKey("raw",o,"AES-GCM",false,["decrypt"]);
// heure du site : un appareil mal réglé ne change pas la fin d'un QCM noté
let ecart=0;const maintenant=()=>Date.now()+ecart;
async function lire(url){const r=await fetch(url,{cache:"no-cache"});if(!r.ok)throw new Error("reseau");const d=Date.parse(r.headers.get("Date")||"")-Date.now();if(Number.isFinite(d))ecart=Math.abs(d)>9e5?d:0;return r}
async function verifier(code){
  const a=await (await lire("acces.json")).json();
  // codes des classes : au caractère près ; code du professeur : majuscules et tirets indifférents
  for(const t of new Set([code.replace(/\s/g,""),net(code)])){if(!t)continue;
  const m=await crypto.subtle.importKey("raw",new TextEncoder().encode(t),"PBKDF2",false,["deriveBits"]);
  const k=await cleDe(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:b64(a.sel),iterations:a.tours},m,256));
  for(const c of a.codes){try{return JSON.parse(new TextDecoder().decode(await clair(k,b64(c))))}catch{}}}
  return null;
}
const memo={
  lire(){for(const s of ["sessionStorage","localStorage"])try{const v=JSON.parse(window[s].getItem("acces"));if(v)return v}catch{}return null},
  ecrire(v,garder){try{window[garder?"localStorage":"sessionStorage"].setItem("acces",JSON.stringify(v))}catch{}},
  vider(){for(const s of ["sessionStorage","localStorage"])try{window[s].removeItem("acces")}catch{}}
};

// un identifiant valable est un animal et trois chiffres ; un contrôle repère les fautes de frappe
async function identBon(s,cle){
  if(!/^[a-z]{3,20}\d{3}$/.test(s))return false;
  const k=await crypto.subtle.importKey("raw",b64(cle),{name:"HMAC",hash:"SHA-256"},false,["sign"]),h=new Uint8Array(await crypto.subtle.sign("HMAC",k,new TextEncoder().encode(s)));
  return (h[0]*256+h[1])%10===0;
}
$("form").onsubmit=async e=>{
  e.preventDefault(); const err=$("erreur"), b=$("entrer"), I=$("ident"), C=$("code"); err.textContent="";
  [I,C].forEach(c=>c.removeAttribute("aria-invalid"));
  const mal=(c,t)=>{c.setAttribute("aria-invalid","true");err.textContent=t;c.focus();c.select()};
  if(!C.value.trim()){I.value.trim()?mal(C,"Écris le code de ta classe."):mal(I,"Écris ton identifiant.");return}
  b.disabled=true; b.textContent="Vérification…";
  try{
    const r=await verifier(C.value), id=net(I.value);
    if(!r){mal(C,"Ce code n’est pas le bon. Recopie-le exactement, avec les majuscules, les chiffres et le caractère spécial.");return}
    if(!r.prof&&!id){mal(I,"Écris ton identifiant.");return}
    if(!r.prof&&!await identBon(id,r.ids)){mal(I,"Cet identifiant n’existe pas. Regarde bien ton étiquette : un animal, puis 3 chiffres.");return}
    moi={ident:r.prof?"":id,...r};
    memo.ecrire(moi,$("garder").checked); C.value="";
    if(!calme){maison(true);await attendre(1350)}
    await entrer(true);
  }catch{memo.vider();maison(false);err.textContent="Le site ne répond pas. Vérifie ta connexion puis réessaie."}
  finally{b.disabled=false;b.textContent="Entrer"}
};
$("sortir").onclick=$("sortir2").onclick=()=>{memo.vider();moi=cat=cours=null;QCM.quitter();try{sessionStorage.clear()}catch{}$("liste").replaceChildren();$("espace").hidden=true;cacherMaison();niveauChoisi=false;vus=new Set();$("accueil").hidden=false;$("form").reset();maison(false);history.replaceState(null,"",location.pathname);scrollTo(0,0);$("ident").focus()};

// ---- réglages de visibilité : ce bloc est le même sur le site et dans l'application du PC « Réglages du site » (outils/reglages/commun.js)
// P = liste complète d'un niveau (celle du professeur) ; v = liste du relais ; E = {vus: fichiers montrés, dates: débuts, fins: fins}. Une date vaut 0 quand il n'y en a pas.
const cleDate=d=>d.f+"|"+(d.v||0),cleFin=q=>[q.id,q.s||"",q.duree||0].join("|")+(q.v?"|"+q.v:"");
const debutE=(E,d)=>cleDate(d)in E.dates?E.dates[cleDate(d)]:d.v||0,finE=(E,q)=>q.f&&q.id!=null&&cleFin(q)in E.fins?E.fins[cleFin(q)]:q.fin||0;
const docsDe=P=>P.cases.flatMap(c=>c.sections.flatMap(s=>s.docs.map(d=>({c:c.nom,s:s.titre,d}))));
function etatDe(P,v){
  const caches=new Set(v.caches||[]),vus=new Set([...(v.docs||[]),...(v.qcm||[])].map(d=>d.f)),r=(d,k)=>{if(d.a)caches.has(k)?vus.delete(d.f):vus.add(d.f)};
  P.qcm.forEach(q=>r(q,q.id));docsDe(P).forEach(({d})=>r(d,d.f));return{vus,fins:{...v.fins},dates:{...v.dates},suppr:new Set(v.suppr||[])}; // suppr : id des QCM supprimés pour de bon depuis le site ; l'application « Paramétrage et résultats » retire ensuite leurs fichiers du PC
}
// o.visible, o.debut, o.fin : seulement ce qui change. Un QCM à durée limitée garde sa durée quand son début change.
function regler(E,d,o){
  const t0=maintenant(),qcm=d.id!=null;
  if(o.debut!==undefined){const v=debutE(E,d),f=qcm?finE(E,d):0,n=o.debut||t0;E.dates[cleDate(d)]=o.debut;if(f&&o.fin===undefined&&(v>t0||f<=n))E.fins[cleFin(d)]=v>t0&&f>v?n+f-v:n+(d.duree||1440)*6e4}
  if(o.fin!==undefined&&qcm)E.fins[cleFin(d)]=o.fin;
  if(o.visible===true){E.vus.add(d.f);const f=qcm?finE(E,d):0;if(f&&f<=t0&&o.fin===undefined)E.fins[cleFin(d)]=t0+(d.duree||1440)*6e4}
  if(o.visible===false)E.vus.delete(d.f);
}
// la liste à ranger sur le relais ; ce qui n'existe plus sur le site est oublié
function pourRelais(P,E){
  const docs=[],caches=[],KD=new Set(),KF=new Set(P.qcm.map(cleFin)),garde=(o,K)=>Object.fromEntries(Object.entries(o).filter(([k])=>K.has(k)));
  for(const{c,s,d}of docsDe(P)){KD.add(cleDate(d));if(d.a){if(!E.vus.has(d.f))caches.push(d.f)}else if(E.vus.has(d.f)){const{surFin,...x}=d;docs.push({c,s,...x})}}
  const X=E.suppr||new Set();for(const q of P.qcm){if(X.has(q.id))continue;KD.add(cleDate(q));if(q.a&&!E.vus.has(q.f))caches.push(q.id)}
  return JSON.stringify({v:2,docs,qcm:P.qcm.filter(q=>E.vus.has(q.f)&&!X.has(q.id)).map(({id,titre,nb,f,k})=>({id,titre,nb,f,k})),caches,fins:garde(E.fins,KF),dates:garde(E.dates,KD),...(X.size?{suppr:[...X]}:{})});
}
// ---- cours de collège : les savoir-faire suivent le numéro du sommaire donné aux élèves (SF1, SF2, SF3, SF3.1…). Le thème (sous-dossier) ne donne plus que la couleur.
// Couleurs du sommaire de 5e, où les nombres relatifs et les solides ont une couleur à part.
const THEMES=[["Nombres et calculs","#2757c2"],["Nombres relatifs","#b84e04"],["Calcul littéral","#0b7285"],["Fonctions","#7a5c00"],["Géométrie","#1f7d4d"],["Proportionnalité, données et probabilités","#6b3ec2"],["Grandeurs et mesures","#c2245c"],["Grandeurs, mesures et solides","#c2245c"]];
const THEME5={SF10:1,SF11:1,SF12:1,SF8:7,SF21:7,SF22:7};
// le thème d'un savoir-faire : {nom, coul, rang}, ou null pour tout autre document
function themeDe(niv,c,s,d){if(c!=="Cours"||!["6e","5e","4e","3e"].includes(niv)||!/^SF\d/i.test(d.num||""))return null;let i=niv==="5e"?THEME5[d.num.toUpperCase()]:undefined;if(i===undefined)i=THEMES.findIndex(t=>t[0].toLowerCase()===(s||"").toLowerCase());return i<0?{nom:s||"Autres",coul:"#4a5170",rang:99}:{nom:THEMES[i][0],coul:THEMES[i][1],rang:i}}
const ordreSF=(a,b)=>{const n=x=>x.num.replace(/^SF/i,"").split(".").map(Number),[p,q]=[n(a),n(b)];return p[0]-q[0]||(p[1]||0)-(q[1]||0)};
// sections à afficher : d'abord les savoir-faire dans l'ordre, sans titre, puis le reste comme il est rangé
function rangerSections(niv,c,S){const T=[],R=[];for(const s of S){const r=[];for(const d of s.docs){const th=themeDe(niv,c,s.titre,d);(th?T:r).push({d,s:s.titre,th})}if(r.length)R.push({titre:s.titre,docs:r})}T.sort((a,b)=>ordreSF(a.d,b.d));return T.length?[{titre:"",docs:T},...R]:R}
const legendeDe=L=>[...new Map(L.filter(Boolean).sort((a,b)=>a.rang-b.rang).map(t=>[t.nom,t])).values()];
// ---- niveau : ce qui existe (dossier « Contenu du site ») et ce que le professeur a coché
// Chaque document a sa propre clé. Un document non coché n'est ni annoncé ni lisible par les élèves.
// Un QCM ou une correction d'exercices en classe est visible dès sa mise en ligne (a:1), sauf si le professeur le décoche (caches : id du QCM, fichier f du document). Un QCM noté peut avoir une fin : elle vient du Créateur (fin) ou de l'espace professeur (fins).
const plat=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const PLACE={"6e":"v6e","5e":"v5e","4e":"v4e","3e":"v3e","2de":"v2d","1re":"v1r",tle:"vtl"};
let onglet="", vus=new Set(), fins={}, dates={}, suppr=new Set();
// ---- sessions d'un QCM d'entraînement (en), noté ou personnalisé (ad) : tous ont besoin d'une session ; un QCM libre n'en a pas et reste visible. Elles sont créées par le professeur dans l'application « Résultats des QCM » de son PC (une classe, un début, une fin), rangées dans le relais sous s6e, s5e…
// Un QCM à session n'est visible que pendant la session de la classe de l'élève. Le relais ne contient ni nom ni identifiant lisible : seulement des empreintes. q = id du QCM, n = classe, d = début, f = fin, e = empreintes.
const PLACE_S={"6e":"s6e","5e":"s5e","4e":"s4e","3e":"s3e","2de":"s2d","1re":"s1r",tle:"stl"};let SESS=[],tSes;
const estSes=q=>!!(q.s||q.session||q.en||q.entr);
async function empreinte(ident,sel){const m=await crypto.subtle.importKey("raw",new TextEncoder().encode(ident),"PBKDF2",false,["deriveBits"]),b=new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:b64(sel),iterations:50000},m,72));return btoa(String.fromCharCode(...b))}
async function lireSessions(id,cle){if(!QCM.service())return[];const t=await (await QCM.appel("GET","/qcm/"+PLACE_S[id])).text();if(!t)return[];const o=await ouvrirBoite(cle,b64(t)),S=o.S||[];if(moi.prof)return S;const h=await empreinte(moi.ident,o.sel);return S.filter(s=>s.e.includes(h))}
const sessionDe=id=>{const t=maintenant();return SESS.filter(s=>s.q===id&&s.d<=t&&t<s.f).sort((a,b)=>a.f-b.f)[0]};
// pour un élève : le QCM pendant sa session (chaque session a son propre numéro : une seule copie par élève et par session), sinon rien
const enSession=q=>{if(moi.prof||!estSes(q))return q;const s=sessionDe(q.id);return s?{...q,s:s.id,ses:s.id,deb:s.d,v:0,duree:0,fin:s.f,visible:true}:null};
// sessions à venir de l'élève : le titre et les dates sont annoncés, mais le QCM ne s'ouvre pas encore. L = tous les QCM du niveau
let annonces=[];const aVenirSes=L=>{if(moi.prof)return[];const t=maintenant();return L.filter(q=>estSes(q)&&!suppr.has(q.id)&&!sessionDe(q.id)).flatMap(q=>SESS.filter(s=>s.q===q.id&&s.d>t).map(s=>({q,d:s.d,f:s.f}))).sort((a,b)=>a.d-b.d)};
// une durée en clair : « 2 heures », « 6 jours et 4 heures », « 1 semaine »
const dureeEnClair=ms=>{let m=Math.max(1,Math.round(ms/6e4));const p=(n,x)=>`${n} ${x}${n>1?"s":""}`;if(m%10080===0)return p(m/10080,"semaine");const j=Math.floor(m/1440),h=Math.floor(m%1440/60),k=m%60;return j?p(j,"jour")+(h?" et "+p(h,"heure"):""):h?p(h,"heure")+(k?" et "+p(k,"minute"):""):p(k,"minute")};
// une session qui commence pendant que l'élève est connecté apparaît toute seule
function guetter(){clearTimeout(tSes);if(moi.prof)return;const t=maintenant(),p=Math.min(...SESS.filter(s=>s.d>t).map(s=>s.d))-t;if(p<216e5)tSes=setTimeout(async()=>{if(!moi||!cours)return;try{await prendre(cours.id);if(!$("espace").hidden&&estQcm(onglet)&&$("passage").hidden)await ouvrirOnglet(onglet)}catch{}},p+1500)}
// début (v) et fin d'un document ou d'un QCM : ils viennent du PC (Contenu.cs), puis de l'espace professeur ou de l'application « Réglages du site » (dates, fins) ; 0 = pas de date
const dateDe=d=>debutE({dates},d),aVenir=d=>dateDe(d)>maintenant();
const finDe=q=>finE({fins},q),finie=q=>{const f=finDe(q);return!!f&&maintenant()>=f};
const jourHeure=t=>new Date(t).toLocaleString("fr-FR",{weekday:"long",day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"});
const nomsCases=()=>cat?cat.noms:[];
async function ouvrirBoite(cle,buf){return JSON.parse(new TextDecoder().decode(await clair(cle,buf)))}
let brut="";const texteRelais=async id=>await (await QCM.appel("GET","/qcm/"+PLACE[id])).text();
async function lireVus(id,cle){if(!QCM.service())return{docs:[],qcm:[]};const t=await texteRelais(id);brut=t;if(!t)return{docs:[],qcm:[]};return ouvrirBoite(cle,b64(t))}
async function prendre(id){
  const a=moi.niveaux.find(n=>n.id===id), cle=await cleDe(b64(a.cle));
  const [c,v,ses]=await Promise.all([lire(a.f).then(r=>r.arrayBuffer()).then(b=>ouvrirBoite(cle,b)),lireVus(id,cle),lireSessions(id,cle)]);SESS=ses;
  const caches=new Set(v.caches||[]);fins=v.fins||{};dates=v.dates||{};suppr=new Set(v.suppr||[]);
  if(moi.prof){
    const p=await ouvrirBoite(await cleDe(b64(moi.prof.cle)),await (await lire(a.p)).arrayBuffer());
    ({vus,fins,dates,suppr}=etatDe(p,v));
    cat={noms:c.noms,exemple:c.exemple,cases:p.cases,qcm:p.qcm.filter(q=>!suppr.has(q.id)).map(q=>({...q,visible:vus.has(q.f)}))};
  }else{
    const la=new Set(c.existe), office=c.docs||[], dejaLa=new Set(office.map(d=>d.f)), D=[...v.docs.filter(d=>la.has(d.f)&&!dejaLa.has(d.f)),...office.filter(d=>!caches.has(d.f))].filter(d=>!aVenir(d)), cases=[];
    for(const d of D){let k=cases.find(x=>x.nom===d.c);if(!k)cases.push(k={nom:d.c,sections:[]});let s=k.sections.find(x=>x.titre===d.s);if(!s)k.sections.push(s={titre:d.s,docs:[]});s.docs.push(d)}
    annonces=aVenirSes(c.qcm||[]);
    cat={noms:c.noms,exemple:c.exemple,cases,qcm:(c.qcm||[]).filter(q=>!suppr.has(q.id)).map(enSession).filter(q=>q&&(q.ses||(q.a?!caches.has(q.id):v.qcm.some(d=>d.f===q.f))&&!aVenir(q))&&!finie(q)).map(q=>({...q,visible:true}))};
  }
  cours={id,cle}; QCM.oublierListe(); guetter();
}
// enregistre un changement : on relit d'abord le relais, pour ne jamais effacer ce qui vient d'être réglé sur un autre appareil
let attente=Promise.resolve();
function enregistrerVus(change){
  const id=cours.id, a=moi.niveaux.find(n=>n.id===id), P={cases:cat.cases,qcm:cat.qcm};
  return attente=attente.catch(()=>{}).then(async()=>{
    const av=brut,E=etatDe(P,await lireVus(id,await cleDe(b64(a.cle)))),ailleurs=brut!==av; change(E);
    const k=await crypto.subtle.importKey("raw",b64(a.cle),"AES-GCM",false,["encrypt"]),iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},k,new TextEncoder().encode(pourRelais(P,E)))),u=new Uint8Array(12+c.length);u.set(iv);u.set(c,12);const t=QCM.b64e(u);
    await QCM.appel("PUT","/qcm/"+PLACE[id],t);
    if(cours&&cours.id===id){({vus,fins,dates,suppr}=E);brut=t;cat.qcm.forEach(q=>q.visible=vus.has(q.f));if(ailleurs)setTimeout(redessiner,0)}
  });
}
// change tout de suite à l'écran, puis enregistre ; en cas d'échec, tout revient comme avant
async function changer(f,apres){
  const avant={vus,fins,dates,suppr},E={vus:new Set(vus),fins:{...fins},dates:{...dates},suppr:new Set(suppr)};f(E);({vus,fins,dates,suppr}=E);apres&&apres();
  try{await enregistrerVus(f);apres&&apres();return true}catch{({vus,fins,dates,suppr}=avant);apres&&apres();avis("Ce n’est pas enregistré. Vérifie ta connexion puis réessaie.");return false}
}
async function cocher(liste,oui,apres){
  const d=liste[0],passe=oui&&liste.length===1&&finie(d);if(!await changer(E=>liste.forEach(x=>regler(E,x,{visible:oui})),apres))return false;
  avis(liste.length===1?(passe?`De nouveau visible jusqu’au ${jourHeure(finDe(d))}.`:oui?aVenir(d)?`Visible à partir du ${jourHeure(dateDe(d))}.`:"Visible pour les élèves.":"Caché aux élèves."):oui?`${liste.length} documents cochés.`:`${liste.length} documents cachés.`);return true;
}
// nouvelle fin d'un QCM : une heure précise, ou 0 pour ne plus avoir de limite ; nouveau début d'un document ou d'un QCM : une heure précise, ou 0 pour tout de suite
// suppression définitive d'un QCM du dossier : il disparaît tout de suite du site, et les fichiers du PC suivent
const supprimerQcm=async q=>{if(!await changer(E=>{E.suppr.add(q.id);E.vus.delete(q.f)}))return false;cat.qcm=cat.qcm.filter(x=>x.id!==q.id);return true};
const changerFin=(q,t)=>changer(E=>regler(E,q,t>maintenant()?{fin:t,visible:true}:{fin:t})),changerDate=(d,t)=>changer(E=>regler(E,d,{debut:t,visible:true}));
async function redessiner(){if(document.querySelector("dialog.suppr[open]")||document.querySelector(".tenir.va")||$("espace").hidden||!$("passage").hidden||document.querySelector(".dureep:not([hidden])"))return;QCM.oublierListe();const y=scrollY;await ouvrirOnglet(onglet);scrollTo(0,y)}
// un réglage changé ailleurs (application du PC, autre appareil) apparaît ici tout seul
async function rafraichir(){
  if(document.hidden||!moi||!moi.prof||!cat||!cours||!QCM.service()||$("espace").hidden||!$("passage").hidden||document.querySelector(".dureep:not([hidden])"))return;
  try{const id=cours.id,av=brut,t=await texteRelais(id);if(t===av||av!==brut||!cours||cours.id!==id)return;const v=t?await ouvrirBoite(cours.cle,b64(t)):{};if(cours.id!==id||av!==brut)return;brut=t;({vus,fins,dates,suppr}=etatDe(cat,v));cat.qcm=cat.qcm.filter(q=>!suppr.has(q.id));cat.qcm.forEach(q=>q.visible=vus.has(q.f));await redessiner()}catch{}
}
setInterval(rafraichir,25000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)rafraichir()});
function reglerDate(li,d,A,maj){const o=el("small",li.querySelector(".t"),"fin"),b=el("button",A,"simple","Date");b.type="button";A.prepend(b);b.setAttribute("aria-expanded",false);b.setAttribute("aria-label","Changer la date où les élèves voient : "+d.titre);const P=el("div",li,"dureep");P.hidden=true;b.onclick=()=>{P.hidden=!P.hidden;b.setAttribute("aria-expanded",!P.hidden)};
  const R=el("div",P,"rangd"),la=el("label",R,"","Visible à partir du"),c=el("input",la);c.type="datetime-local";const e=el("button",R,"plein","Enregistrer"),m=el("button",R,"simple","Rendre visible maintenant");e.type=m.type="button";
  const ecrire=()=>{const t=dateDe(d);o.textContent=!vus.has(d.f)?"":aVenir(d)?`Visible à partir du ${jourHeure(t)}`:t?`Visible depuis le ${jourHeure(t)}`:"";o.hidden=!o.textContent;const z=t>maintenant()?t:new Date(maintenant()+864e5).setHours(8,0,0,0);c.value=new Date(z-new Date(z).getTimezoneOffset()*6e4).toISOString().slice(0,16)};
  const poser=async(x,t,txt)=>{x.disabled=true;const ok=await changerDate(d,t);x.disabled=false;if(!ok)return;P.hidden=true;b.setAttribute("aria-expanded",false);d.surFin&&d.surFin();maj&&maj();avis(txt)};
  e.onclick=()=>{const T=new Date(c.value).getTime();if(!T){avis("Choisis une date et une heure.");return}if(T<=maintenant()){avis("Cette date est déjà passée. Clique sur « Rendre visible maintenant ».");return}poser(e,T,`Visible à partir du ${jourHeure(T)}.`)};
  m.onclick=()=>poser(m,0,"Visible pour les élèves.");const aff=d.surFin;d.surFin=()=>{aff&&aff();ecrire()};ecrire()}
// barre du professeur : combien sont visibles, et tout cocher d'un coup
function barreProf(p,liste,suite){
  const b=el("div",p,"toutes"),l=el("label",b,"coche"),i=el("input",l),t=el("span",l,"","Tout rendre visible"),n=el("span",b,"compte");i.type="checkbox";
  const actuels=()=>liste.filter(d=>!finie(d)),maj=()=>{const A=actuels(),k=A.filter(d=>vus.has(d.f)).length,p=A.filter(d=>vus.has(d.f)&&aVenir(d)).length;i.checked=k>0&&k===A.length;i.indeterminate=k>0&&k<A.length;n.textContent=`${k-p} visible${k-p>1?"s":""} sur ${liste.length}`+(p?`, ${p} à une date choisie`:"")};
  i.onchange=()=>{const oui=i.checked;cocher(oui?actuels():liste,oui,()=>{maj();suite()})};maj();return maj}
function caseVisible(li,d,nom,maj){const l=el("label",li,"voir"),i=el("input",l);i.type="checkbox";i.setAttribute("aria-label",`Visible pour les élèves : ${nom}`);const aff=()=>{i.checked=vus.has(d.f)&&!finie(d);li.classList.toggle("masque",!i.checked||aVenir(d))};aff();i.onchange=()=>cocher([d],i.checked,()=>{aff();maj&&maj();d.surFin&&d.surFin()});return aff}
// ---- page d'une case
async function entrer(intro){
  await prendre(moi.niveaux.some(n=>n.id===cours?.id)?cours.id:moi.niveaux[0].id);
  scrollTo(0,0);
  if(intro&&!calme){montrerMaison(null,true);await arriver()}else montrerMaison();
}
async function ouvrirPage(nom,id){
  try{if(id!==cours.id)await prendre(id);else if(!moi.prof&&estQcm(nom))await prendre(id).catch(()=>{})}catch{avis("Le site ne répond pas. Vérifie ta connexion puis réessaie.");return}
  const n=NIV.find(n=>n.id===id), R=document.documentElement.style, k=couleurDe(nom); R.setProperty("--k",k); R.setProperty("--c",`color-mix(in srgb,${k} 32%,#fff)`);
  cacherMaison(); $("espace").hidden=false; $("bonjour").textContent=n.nom;
  const P=$("piece"),g=fenetreDe(nom),d=g&&g.querySelector("svg"); P.replaceChildren(); if(d){const x=d.cloneNode(true);["x","y"].forEach(a=>x.removeAttribute(a));x.setAttribute("width","100%");x.setAttribute("height","100%");P.append(x)}
  const N=$("niveaux"); N.hidden=moi.niveaux.length<2; N.replaceChildren();
  if(!N.hidden)for(const x of moi.niveaux){const y=NIV.find(n=>n.id===x.id),b=el("button",N,"",y.court);b.type="button";if(x.id===id)b.setAttribute("aria-current","page");b.onclick=()=>ouvrirPage(onglet,x.id)}
  $("source").hidden=!["2de","1re","tle"].includes(id); QCM.vider().catch(()=>{});
  await ouvrirOnglet(nom); scrollTo(0,0); $("titre").focus({preventScroll:true});
}
function lister(){
  const K=cat.cases.find(c=>c.nom===onglet)||{sections:[]}, tous=K.sections.flatMap(s=>s.docs);
  $("cherche").hidden=tous.length<8;
  const q=plat($("cherche").hidden?"":$("q").value).split(/\s+/).filter(Boolean), L=$("liste"); L.replaceChildren(); let nb=0;
  const A=[], maj=moi.prof&&tous.length&&!q.length?barreProf(L,tous,()=>A.forEach(f=>f())):null;
  if(moi.prof&&!QCM.service())el("p",L,"","Les cases à cocher marcheront quand le relais sera en service.");
  const S=rangerSections(cours.id,onglet,K.sections),G=legendeDe(S.flatMap(s=>s.docs.map(x=>x.th)));
  if(G.length>1){const u=el("ul",L,"themes");u.setAttribute("aria-label","Couleurs des thèmes");for(const t of G)el("li",u,"",t.nom).style.setProperty("--th",t.coul)}
  for(const s of S){
    const D=s.docs.filter(({d,s,th})=>{const t=plat([d.num,d.titre,d.detail,s,th?th.nom:""].join(" "));return q.every(m=>t.includes(m))});
    if(!D.length)continue; nb+=D.length;
    if(s.titre)el("h2",L,"",s.titre); const u=el("ul",L);
    for(const{d,th}of D){
      const li=el("li",u); let voir=null;if(moi.prof){li.classList.add("p");A.push(()=>{voir();d.surFin&&d.surFin()});d.surFin=null;voir=caseVisible(li,d,d.titre,maj)}
      const no=el("span",li,d.num?"num":"",d.num);if(th){no.classList.add("th");no.style.setProperty("--th",th.coul);no.title=th.nom} const t=el("span",li,"t",d.titre); if(d.detail)el("small",t,"",d.detail);
      const a=el("div",el("div",li,"actes"),"acte"), o=el("button",a,"","Ouvrir"), g=el("button",a); o.type=g.type="button";
      o.setAttribute("aria-label",`Ouvrir : ${d.titre}`); g.setAttribute("aria-label",`Télécharger ${d.pdf}`); g.title="Télécharger";
      const v=sv("svg",g,{viewBox:"0 0 24 24","aria-hidden":"true"}); sv("path",v,{d:"M12 4v11m-5-5 5 5 5-5M5 20h14"});
      if(moi.prof&&QCM.service()){d.surFin=voir;reglerDate(li,d,a.parentNode,maj)}
      o.onclick=()=>doc(d,a,true); g.onclick=()=>doc(d,a,false);
    }
  }
  $("vide").hidden=nb>0; $("vide").textContent=nb?"":q.length?`Aucun document pour « ${$("q").value} ». Essaie un seul mot, par exemple « ${cat.exemple} ».`:moi.prof?"Cette case est vide pour ce niveau. Glisse des PDF dans « Contenu du site », puis clique sur « Mettre en ligne ».":"Rien ici pour le moment. Ton professeur ajoutera des documents.";
}
$("q").oninput=lister;
let tAvis; const avis=t=>{$("avis").textContent=t;clearTimeout(tAvis);tAvis=setTimeout(()=>$("avis").textContent="",5000)};
async function doc(f,boite,ouvrir){
  if(boite.getAttribute("aria-busy")==="true")return;
  // la fenêtre s'ouvre tout de suite, sinon le navigateur la bloque
  const w=ouvrir?window.open("","_blank"):null; if(w)w.document.title="Ouverture…";
  boite.setAttribute("aria-busy","true");
  try{
    const u=URL.createObjectURL(new Blob([await clair(await cleDe(b64(f.k)),await (await lire(f.f)).arrayBuffer())],{type:"application/pdf"}));
    if(w)w.location.replace(u); else{const a=el("a",document.body);a.href=u;a.download=f.pdf;a.click();a.remove()}
    setTimeout(()=>URL.revokeObjectURL(u),6e5);
  }catch{if(w)w.close();avis("Ce document ne s’ouvre pas. Vérifie ta connexion puis réessaie.")}
  finally{boite.removeAttribute("aria-busy")}
}
// ---- la maison : portail, voiture, façade, entrée dans une pièce
const S=$("scene"), MONDE=$("monde"), COULEURS=["#8a5a2b","#2f7f4d","#7a4bb0","#b8443a"];
const memeCase=(a,b)=>plat(a).replace(/[^a-z]/g,"")===plat(b).replace(/[^a-z]/g,"");
const fenetreDe=nom=>[...document.querySelectorAll(".fenetre")].find(g=>memeCase(g.dataset.case,nom));
const couleurDe=nom=>{const g=fenetreDe(nom);if(g)return g.querySelector(".fond").getAttribute("fill");let k=0;for(const c of nom)k+=c.charCodeAt(0);return COULEURS[k%COULEURS.length]};
document.querySelectorAll("[data-d]").forEach(e=>{e.style.animationDelay=e.dataset.d+"s";if(e.dataset.dx)e.style.setProperty("--dx",e.dataset.dx+"px")});
// caméra : la vue large (maison entière), puis la façade ; sur téléphone la maison reste entière et les cases sont aussi en dessous
let vb=null,cible="large",anim=0;
// arrivee : la rue et le portail ; large : la maison et sa cour ; facade : la maison entière, du π de la girouette à la voiture
function cadre(q){
  const a=innerWidth/innerHeight;let w,H;
  if(q==="arrivee"){if(a<1.05){w=1720;H=w/a;return[524-w/2,Math.min(1960-H,-1000),w,H]}H=2150;w=H*a;return[524-w/2,-275,w,H]}
  if(q==="large"||q==="facade"){const f=q==="large"?1.12:1;if(a<1.05){w=1330*f;H=w/a;return[500-w/2,-190*f-Math.max(0,(H-1400)*.12),w,H]}H=1262;w=Math.max(1360,H*a)*f;H=w/a;return[500-w/2,1112+30*(f-1)-H+(H-1262*f)/2,w,H]}
  const g=fenetreDe(q);if(!g)return cadre("facade");const r=g.querySelector(".fond"),v=n=>+r.getAttribute(n);let x=v("x"),y=v("y");w=v("width");H=v("height");const cx=x+w/2,cy=y+H/2;w*=.86;H*=.86;if(w/H>a)w=H*a;else H=w/a;return[cx-w/2,cy-H/2,w,H]}
function pose(v){vb=v;const s=v.map(x=>x.toFixed(2)).join(" ");S.setAttribute("viewBox",s);if(arriveeEnCours)$("portail").setAttribute("viewBox",s);peindre()}
function aller(q,T,fin){cible=q;const d=vb||cadre(q),f=cadre(q),t0=performance.now();if(calme)T=1;cancelAnimationFrame(anim);
  (function pas(t){const u=Math.min(1,Math.max(0,(t-t0)/T)),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;pose(d.map((v,i)=>i<2?v+(f[i]-v)*e:v*Math.pow(f[i]/v,e)));if(u<1)anim=requestAnimationFrame(pas);else fin&&fin()})(t0)}
addEventListener("resize",()=>{if(!MONDE.hidden)pose(cadre(cible))});
// voiture : vues calculées le long d'un vrai trajet (voiture-source/film.py), dessinées sur une toile devant la maison
const TRAJET={"vues": [[0.75, -1888.852, 1593.045, 257.419, -4.094, -2.496, 0.018, -2473.194, 1593.045], [0.811, -1725.474, 1593.045, 257.419, -3.974, -2.442, 0.018, -2309.816, 1593.045], [0.872, -1564.44, 1593.045, 257.419, -3.855, -2.39, 0.017, -2148.782, 1593.045], [0.933, -1405.768, 1593.045, 257.419, -3.738, -2.337, 0.017, -1990.11, 1593.045], [0.993, -1249.476, 1593.045, 257.419, -3.623, -2.285, 0.016, -1833.818, 1593.045], [1.054, -1095.584, 1593.045, 257.419, -3.536, -2.242, 0.016, -1679.926, 1593.045], [1.115, -944.113, 1593.045, 257.419, -3.456, -2.203, 0.016, -1528.455, 1593.045], [1.176, -795.084, 1593.045, 257.419, -3.378, -2.162, 0.015, -1379.426, 1593.045], [1.237, -648.518, 1593.045, 257.419, -3.301, -2.121, 0.015, -1232.86, 1593.045], [1.298, -504.438, 1593.045, 257.419, -3.225, -2.084, 0.015, -1088.78, 1593.045], [1.359, -362.868, 1593.045, 257.419, -3.15, -2.044, 0.014, -947.21, 1593.045], [1.42, -212.378, 1576.361, 253.005, -3.163, -1.986, 0.014, -819.713, 1602.058], [1.48, -64.787, 1544.178, 244.492, -3.142, -1.946, 0.014, -687.171, 1608.43], [1.541, 67.625, 1507.39, 234.759, -3.017, -1.88, 0.014, -544.763, 1604.926], [1.602, 182.489, 1468.096, 224.364, -2.849, -1.795, 0.013, -399.09, 1592.343], [1.663, 279.085, 1428.043, 213.768, -2.755, -1.737, 0.013, -256.251, 1572.024], [1.724, 357.909, 1388.575, 203.327, -2.774, -1.723, 0.013, -121.263, 1545.632], [1.785, 420.244, 1350.643, 193.292, -2.783, -1.71, 0.013, 2.236, 1514.915], [1.846, 467.797, 1314.865, 183.827, -2.769, -1.697, 0.013, 112.021, 1481.527], [1.907, 502.435, 1281.596, 175.025, -2.722, -1.685, 0.012, 207.115, 1446.897], [1.967, 526.007, 1250.992, 166.929, -2.644, -1.672, 0.012, 287.515, 1412.182], [2.028, 540.244, 1223.072, 159.543, -2.563, -1.66, 0.012, 353.913, 1378.256], [2.089, 546.703, 1197.766, 152.848, -2.493, -1.648, 0.011, 407.429, 1345.734], [2.15, 546.752, 1174.944, 146.811, -2.427, -1.637, 0.011, 449.407, 1315.021], [2.211, 541.572, 1154.447, 141.388, -2.345, -1.626, 0.011, 481.261, 1286.348], [2.272, 532.171, 1136.101, 136.535, -2.26, -1.616, 0.011, 504.381, 1259.819], [2.333, 519.402, 1119.73, 132.204, -2.1, -1.607, 0.011, 520.067, 1235.449], [2.393, 517.109, 1105.026, 128.314, -2.052, -1.605, 0.01, 520.928, 1213.306], [2.454, 516.636, 1091.62, 124.767, -2.028, -1.604, 0.01, 520.225, 1193.368], [2.515, 516.204, 1079.372, 121.527, -2.007, -1.603, 0.01, 519.59, 1175.367], [2.576, 515.809, 1068.171, 118.564, -1.988, -1.602, 0.01, 519.015, 1159.078], [2.637, 515.447, 1057.918, 115.851, -1.976, -1.601, 0.01, 518.495, 1144.312], [2.698, 511.527, 1048.541, 113.371, -1.931, -1.601, 0.01, 520.794, 1130.901], [2.759, 501.202, 1040.074, 111.131, -1.915, -1.606, 0.01, 525.538, 1118.633], [2.82, 490.11, 1032.475, 109.12, -1.921, -1.61, 0.01, 527.829, 1107.433], [2.88, 478.539, 1025.674, 107.321, -1.924, -1.614, 0.01, 528.128, 1097.249], [2.941, 466.748, 1019.612, 105.718, -1.927, -1.618, 0.01, 526.844, 1088.032], [3.002, 454.967, 1014.231, 104.294, -1.93, -1.621, 0.01, 524.342, 1079.731], [3.063, 443.409, 1009.48, 103.037, -1.928, -1.624, 0.01, 520.951, 1072.299], [3.124, 432.269, 1005.313, 101.935, -1.933, -1.627, 0.01, 516.964, 1065.695], [3.185, 421.733, 1001.691, 100.976, -1.934, -1.629, 0.01, 512.648, 1059.882], [3.246, 411.983, 998.581, 100.154, -1.939, -1.631, 0.01, 508.247, 1054.831], [3.307, 403.202, 995.959, 99.46, -1.94, -1.633, 0.01, 503.988, 1050.525], [3.367, 395.587, 993.811, 98.892, -1.941, -1.635, 0.01, 500.093, 1046.962], [3.428, 389.369, 992.136, 98.449, -1.942, -1.636, 0.01, 496.784, 1044.161], [3.489, 384.865, 990.966, 98.139, -1.937, -1.637, 0.01, 494.321, 1042.19], [3.55, 382.744, 990.427, 97.996, -1.938, -1.637, 0.01, 493.142, 1041.278], [3.79, 382.744, 990.427, 97.996, -1.935, -1.637, 0.01, 493.142, 1041.278], [4.203, 382.741, 990.77, 98.087, -1.924, -1.638, 0.01, 494.359, 1041.553], [4.256, 382.775, 991.776, 98.353, -1.927, -1.639, 0.01, 497.955, 1042.35], [4.309, 382.968, 993.413, 98.787, -1.926, -1.641, 0.01, 503.896, 1043.615], [4.361, 383.503, 995.651, 99.379, -1.928, -1.643, 0.01, 512.194, 1045.284], [4.414, 384.616, 998.459, 100.122, -1.928, -1.646, 0.01, 522.889, 1047.277], [4.467, 386.584, 1001.806, 101.007, -1.964, -1.669, 0.01, 536.029, 1049.507], [4.52, 389.712, 1005.653, 102.025, -2.041, -1.711, 0.011, 551.643, 1051.873], [4.573, 394.319, 1009.954, 103.163, -2.125, -1.756, 0.011, 569.723, 1054.263], [4.626, 400.728, 1014.652, 104.405, -2.211, -1.8, 0.012, 590.203, 1056.562], [4.679, 409.245, 1019.676, 105.734, -2.295, -1.842, 0.012, 612.938, 1058.646], [4.731, 420.141, 1024.943, 107.128, -2.375, -1.882, 0.012, 637.698, 1060.394], [4.784, 433.638, 1030.355, 108.56, -2.445, -1.918, 0.012, 664.159, 1061.693], [4.837, 449.88, 1035.801, 110.0, -2.503, -1.944, 0.013, 691.905, 1062.439], [4.89, 468.921, 1041.159, 111.418, -2.545, -1.967, 0.013, 720.441, 1062.551], [4.943, 490.706, 1046.301, 112.778, -2.566, -1.983, 0.013, 749.216, 1061.971], [4.996, 515.062, 1051.098, 114.047, -2.563, -1.999, 0.013, 777.648, 1060.67], [5.049, 541.695, 1055.427, 115.192, -2.533, -2.022, 0.013, 805.161, 1058.651], [5.101, 570.195, 1059.181, 116.185, -2.473, -2.011, 0.013, 831.215, 1055.95], [5.154, 600.057, 1062.27, 117.003, -2.454, -1.992, 0.013, 855.343, 1052.629], [5.207, 630.705, 1064.635, 117.628, -2.495, -1.984, 0.013, 877.169, 1048.779], [5.26, 661.525, 1066.246, 118.054, -2.529, -1.969, 0.013, 896.432, 1044.504], [5.313, 691.902, 1067.108, 118.283, -2.538, -1.94, 0.012, 912.99, 1039.922], [5.366, 721.259, 1067.26, 118.323, -2.523, -1.9, 0.012, 926.813, 1035.156], [5.419, 749.082, 1066.769, 118.193, -2.485, -1.854, 0.012, 937.983, 1030.327], [5.471, 774.948, 1065.729, 117.918, -2.428, -1.802, 0.012, 946.668, 1025.549], [5.524, 798.536, 1064.251, 117.527, -2.362, -1.748, 0.011, 953.11, 1020.925], [5.577, 819.631, 1062.458, 117.052, -2.369, -1.749, 0.011, 957.603, 1016.549], [5.63, 838.116, 1060.477, 116.528, -2.367, -1.749, 0.011, 960.469, 1012.5], [5.683, 853.958, 1058.436, 115.988, -2.36, -1.749, 0.011, 962.048, 1008.845], [5.736, 867.189, 1056.454, 115.464, -2.352, -1.749, 0.011, 962.673, 1005.641], [5.789, 877.881, 1054.644, 114.985, -2.348, -1.748, 0.011, 962.661, 1002.935], [5.841, 886.121, 1053.106, 114.578, -2.347, -1.747, 0.011, 962.3, 1000.768], [5.894, 891.988, 1051.927, 114.266, -2.345, -1.747, 0.011, 961.838, 999.177], [5.947, 895.525, 1051.179, 114.069, -2.343, -1.746, 0.011, 961.47, 998.196], [6.0, 896.72, 1050.92, 114.0, -2.344, -1.746, 0.011, 961.33, 997.861]], "garee": [6.0, 896.72, 1050.92, 114.0, -2.343, -1.746, 0.004, 961.33, 997.861], "phares": [[895, 1035], [749, 1015]]}, A=$("auto"), films=[new Image(),new Image()], garee=new Image();let instant=99,lueurs=0;
films[0].src="images/conduite1.webp";films[1].src="images/conduite2.webp";garee.src="images/garee.webp";garee.onload=()=>peindre();
const pret=i=>i.complete&&i.naturalWidth;
function peindre(){
  if(MONDE.hidden||!vb)return;const D=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;if(A.width!==Math.round(W*D)||A.height!==Math.round(H*D)){A.width=Math.round(W*D);A.height=Math.round(H*D)}
  const c=A.getContext("2d"),m=W/vb[2];c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,A.width,A.height);const L=TRAJET.vues,N=L.length;if(instant<L[0][0])return;c.setTransform(D*m,0,0,D*m,-vb[0]*D*m,-vb[1]*D*m);
  poussiere(c);
  if(instant>=L[N-1][0]){const g=TRAJET.garee;if(pret(garee))c.drawImage(garee,g[1]+g[4]*g[3],g[2]+g[5]*g[3],1100*g[6]*g[3],619*g[6]*g[3])}
  else{let i=0;while(i<N-2&&L[i+1][0]<=instant)i++;const p=L[i],q=L[i+1],u=(instant-p[0])/(q[0]-p[0]),x=p[1]+(q[1]-p[1])*u,y=p[2]+(q[2]-p[2])*u,k=p[3]+(q[3]-p[3])*u,n=u>.5&&q[0]-p[0]<.15?i+1:i,v=L[n],f=films[n<42?0:1],j=n%42;
    if(pret(f))c.drawImage(f,400*(j%6),225*Math.floor(j/6),400,225,x+v[4]*k,y+v[5]*k,400*v[6]*k,225*v[6]*k);
    // feux de recul allumés dès que la marche arrière est enclenchée
    if(instant>3.8&&instant<4.9){const X=x+(v[7]-v[1])*.96,Y=y+(v[8]-v[2])*.96-.66*k,R=k*.95,g=c.createRadialGradient(X,Y,1,X,Y,R);c.globalAlpha=Math.min(1,(instant-3.8)/.12)*(1-entre(instant,4.5,4.9));g.addColorStop(0,"rgba(255,255,255,.95)");g.addColorStop(.35,"rgba(255,255,235,.45)");g.addColorStop(1,"rgba(255,255,235,0)");c.fillStyle=g;c.fillRect(X-R,Y-R,2*R,2*R);c.globalAlpha=1}}
  if(lueurs){c.globalAlpha=lueurs;for(const[x,y]of TRAJET.phares){const g=c.createRadialGradient(x,y,2,x,y,95);g.addColorStop(0,"#fff6c8");g.addColorStop(1,"rgba(255,230,120,0)");c.fillStyle=g;c.fillRect(x-95,y-95,190,190)}c.globalAlpha=1}}
// un peu de poussière derrière les roues, sur les graviers
function poussiere(c){for(let t=2.75;t<5.7;t+=.09){const a=(instant-t)/.6;if(a<=0||a>=1||(t>3.45&&t<4.25))continue;const L=TRAJET.vues;let i=0;while(i<L.length-1&&L[i][0]<t)i++;const v=L[i],h=Math.sin(t*91)*.5;c.fillStyle=`rgba(205,178,124,${.55*(1-a)})`;c.beginPath();c.arc(v[7]+h*v[3]*1.5,v[8]-a*.25*v[3],v[3]*(.1+.28*a),0,7);c.fill()}}
// arrivée : 6 secondes. Le portail s'ouvre, la voiture passe devant nous, prend l'allée, s'arrête, enclenche la marche arrière et se gare. Un clic passe la suite.
let arriveeEnCours=null;const doux=u=>u<0?0:u>1?1:u*u*(3-2*u),entre=(t,a,b)=>doux((t-a)/(b-a));
const melange=(d,f,e)=>d.map((v,i)=>i<2?v+(f[i]-v)*e:v*Math.pow(f[i]/v,e));
const finEnvol=()=>{$("envol").setAttribute("hidden","");$("accueil").hidden=true;$("tangram").style.visibility="";MONDE.style.clipPath=""};
function finirArrivee(vite){if(!arriveeEnCours)return;const f=arriveeEnCours;arriveeEnCours=null;cancelAnimationFrame(anim);finEnvol();$("portail").classList.add("parti");instant=99;lueurs=0;MONDE.classList.remove("arrivee");if(!vite)aller("facade",1000);f()}
// la flèche de la connexion vient au centre et grandit jusqu'à devenir le portail, pendant que le mur se découvre autour
function envol(suite){
  const F=$("fleche").dataset,[x0,y0,x1,y1]=F.b.split(" ").map(Number),m=$("tangram").getScreenCTM(),V=$("envol"),g=V.firstElementChild,q=cadre("arrivee"),k=innerWidth/q[2];
  const A={s:m.a,x:m.e,y:m.f},B={s:F.s*k,x:(F.x-q[0])*k,y:(F.y-q[1])*k},mx=(x0+x1)/2,my=(y0+y1)/2,cA=[A.x+A.s*mx,A.y+A.s*my],cB=[B.x+B.s*mx,B.y+B.s*my],R=Math.hypot(Math.max(cB[0],innerWidth-cB[0]),Math.max(cB[1],innerHeight-cB[1]))+20;
  V.removeAttribute("hidden");$("tangram").style.visibility="hidden";const t0=performance.now();
  (function pas(n){if(!arriveeEnCours)return;const t=(n-t0)/1000,e=entre(t,0,.95),s=A.s*Math.pow(B.s/A.s,e),x=cA[0]+(cB[0]-cA[0])*entre(t,0,.75),y=cA[1]+(cB[1]-cA[1])*e;
    g.setAttribute("transform",`translate(${x-s*mx} ${y-s*my}) scale(${s})`);const z=s/F.s;pose([F.x-(x-s*mx)/z,F.y-(y-s*my)/z,innerWidth/z,innerHeight/z]);const r=entre(t,.35,1.25);MONDE.style.clipPath=`circle(${r*R}px at ${x}px ${y}px)`;
    if(t<1.25)anim=requestAnimationFrame(pas);else{finEnvol();suite()}})(t0)}
function arriver(){return new Promise(ok=>{
  const P=$("portail"),L=P.querySelector(".b0"),R=P.querySelector(".b1"),Z=$("recul"),E=+$("battants").dataset.ecart;arriveeEnCours=ok;MONDE.classList.add("arrivee");P.classList.remove("parti");cible="large";instant=0;L.removeAttribute("transform");R.removeAttribute("transform");Z.removeAttribute("transform");
  envol(()=>{const t0=performance.now();(function pas(n){if(!arriveeEnCours)return;const t=(n-t0)/1000;instant=t;
    // les deux moitiés de la flèche coulissent de chaque côté, derrière le mur
    const o=entre(t,.3,1.6)*E;L.setAttribute("transform",`translate(${-o} 0)`);R.setAttribute("transform",`translate(${o} 0)`);
    const z=entre(t,2.45,3.5);Z.setAttribute("transform",`translate(500 620) scale(${1+6*z*z}) translate(-500 -620)`);if(t>3.5)P.classList.add("parti");
    lueurs=t>6?Math.sin(Math.min(1,(t-6)/.3)*Math.PI):0;const e=entre(t,2.2,3.9);pose(e?melange(cadre("arrivee"),cadre("large"),e):cadre("arrivee"));
    if(t<6.3)anim=requestAnimationFrame(pas);else finirArrivee(false)})(t0)})})}
// page de la maison
function montrerMaison(d,garder){if(garder)MONDE.style.clipPath="circle(0px)";MONDE.hidden=false;$("espace").hidden=true;$("accueil").hidden=!garder;MONDE.classList.remove("au-choix");document.documentElement.classList.add("plein-ecran");$("salut").textContent=moi.prof?"Espace professeur":`Bonjour ${moi.ident}`;boutonsCases();setTimeout(()=>document.querySelectorAll(".fenetre.ouverte").forEach(g=>g.classList.remove("ouverte")),d?700:0);if(d){pose(cadre(d));aller("facade",750)}else{cible="facade";pose(cadre("facade"))}}
function cacherMaison(){MONDE.hidden=true;document.documentElement.classList.remove("plein-ecran")}
function boutonsCases(){const N=$("cases"),L=nomsCases();N.replaceChildren();for(const n of L){const b=el("button",N,fenetreDe(n)?"":"plus",n);b.type="button";b.style.setProperty("--k",couleurDe(n));b.onclick=()=>choisirCase(n)}}
function choisirCase(nom){document.querySelectorAll(".fenetre").forEach(g=>g.classList.toggle("ouverte",memeCase(g.dataset.case,nom)));if(arriveeEnCours)finirArrivee(true);if(cible!=="facade"&&cible!=="large")return;aller(nom,650,()=>{if(moi.niveaux.length>1&&!niveauChoisi)formes(nom);else ouvrirPage(nom,cours.id)})}
// professeur : une forme par niveau (6 côtés pour la 6e, 5 pour la 5e…)
let niveauChoisi=false;
function forme(p,k){const s=sv("svg",p,{viewBox:"-50 -50 100 100","aria-hidden":"true"}),n=parseInt(k);let d;if(n>2)d="M"+[...Array(n)].map((_,i)=>{const a=2*Math.PI*i/n-Math.PI/2;return`${(46*Math.cos(a)).toFixed(1)} ${(46*Math.sin(a)).toFixed(1)}`}).join("L")+"Z";else if(n===2)d="M-46 0Q0 -58 46 0Q0 58 -46 0Z";else if(n===1)d="M-40 0a40 40 0 1 0 80 0a40 40 0 1 0 -80 0Z";else{d="M0 0C-14 -30 -46 -30 -46 0S-14 30 0 0S46 -30 46 0S14 30 0 0Z";s.classList.add("fixe");sv("circle",s,{r:21});sv("path",s,{d});sv("circle",s,{r:21,class:"plein-blanc"});sv("path",s,{d,class:"plein-blanc"});return s}sv("path",s,{d});return s}
function formes(nom){const Z=$("formes");Z.replaceChildren();Z.style.setProperty("--k",couleurDe(nom));const r=el("button",Z,"retour","Maison");r.type="button";r.onclick=()=>{MONDE.classList.remove("au-choix");aller("facade",650)};el("h2",Z,"",nom);el("p",Z,"","Choisis un niveau.");const D=el("div",Z,"rang");
  moi.niveaux.forEach((x,i)=>{const n=NIV.find(n=>n.id===x.id),b=el("button",D,"niv");b.type="button";b.style.animationDelay=i*.05+"s";forme(b,n.court);el("span",b,"",n.court);b.onclick=()=>{niveauChoisi=true;ouvrirPage(nom,x.id)}});MONDE.classList.add("au-choix");D.firstChild.focus({preventScroll:true})}
const activer=(e,f)=>{e.addEventListener("click",f);e.addEventListener("keydown",k=>{if(k.key==="Enter"||k.key===" "){k.preventDefault();f()}})};
document.querySelectorAll(".fenetre").forEach(g=>activer(g,()=>choisirCase(nomsCases().find(n=>memeCase(n,g.dataset.case))||g.dataset.case)));
activer($("astre"),()=>MONDE.classList.toggle("nuit"));if(new Date().getHours()>=20||new Date().getHours()<7)MONDE.classList.add("nuit");
activer($("porte"),()=>$("porte").classList.toggle("ouverte"));
activer($("horloge"),()=>avis("Il est "+new Date().toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"}).replace(":"," h ")+". Et 3! = 3 × 2 × 1 = 6."));
const mots=["Miaou.","Clique sur le soleil, pour voir.","Regarde ce qui sort des cheminées…"];let im=0;$("chat").addEventListener("click",()=>avis(mots[im++%3]));
$("portail").addEventListener("click",()=>finirArrivee(false));$("envol").addEventListener("click",()=>finirArrivee(false));
function heure(){const d=new Date(),m=d.getMinutes();$("mm").setAttribute("transform",`rotate(${m*6} 500 98)`);$("hh").setAttribute("transform",`rotate(${d.getHours()%12*30+m/2} 500 98)`)}heure();setInterval(heure,20000);
addEventListener("pointermove",e=>{if(MONDE.hidden||!vb)return;const m=innerWidth/vb[2],x=e.clientX/m+vb[0]-314,y=e.clientY/m+vb[1]-854,r=Math.hypot(x,y)||1,k=Math.min(4,r/20);document.querySelectorAll(".pup").forEach(p=>p.setAttribute("transform",`translate(${x/r*k} ${y/r*k})`))});
// ---- page d'une case : documents, ou QCM
const estQcm=n=>plat(n)==="qcm";
function montrerVue(v){for(const x of ["docs","qcm","passage"])$(x).hidden=x!==v;if(v!=="passage")document.documentElement.classList.remove("app")}
async function ouvrirOnglet(o){
  if(o==="qcm")o=nomsCases().find(estQcm)||"QCM";onglet=o; $("titre").textContent=o;
  const N=$("onglets"); N.replaceChildren(); const m=el("button",N,"retour","Maison"); m.type="button"; m.onclick=()=>retourMaison();
  for(const n of nomsCases()){const b=el("button",N,"",n);b.type="button";b.style.setProperty("--b",couleurDe(n));if(n===o)b.setAttribute("aria-current","page");b.onclick=()=>ouvrirPage(n,cours.id)}
  montrerVue(estQcm(o)?"qcm":"docs"); if(!estQcm(o)){$("q").value="";lister();return}
  try{await QCM.liste()}catch{const Z=$("qcm");Z.replaceChildren();el("p",Z,"","Cette page ne se charge pas. Vérifie ta connexion.");const b=el("button",Z,"plein","Réessayer");b.type="button";b.onclick=()=>ouvrirOnglet(o)}
}
function retourMaison(){document.documentElement.classList.remove("app");montrerMaison(onglet)}
// bouton « retour » du téléphone ou du navigateur : revient à la maison
addEventListener("popstate",()=>{if(moi&&!$("espace").hidden)retourMaison();else if(moi&&MONDE.classList.contains("au-choix")){MONDE.classList.remove("au-choix");aller("facade",500)}});
new MutationObserver(()=>{if(!$("espace").hidden&&history.state!=="page")history.pushState("page","");}).observe($("espace"),{attributes:true,attributeFilter:["hidden"]});
