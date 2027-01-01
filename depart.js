"use strict";
// QR code d'une étiquette : adresse du site suivie de #e=… (identifiant et code de la classe). Cette partie reste dans le navigateur, elle n'est jamais envoyée.
const etiquette=()=>{const m=/^#e=([\w-]{8,120})$/.exec(location.hash);if(!m)return null;try{const[i,c]=new TextDecoder().decode(b64(m[1].replace(/-/g,"+").replace(/_/g,"/"))).split("|");return i&&c?{i,c}:null}catch{return null}};
addEventListener("hashchange",()=>{if(etiquette())location.reload()});
(async()=>{
  const E=etiquette();if(E)history.replaceState(null,"",location.pathname);
  try{RESULTATS.adresse=(await (await lire("service.json")).json()).adresse||""}catch{}
  moi=memo.lire(); if(moi&&(moi.prof?!moi.prof.cle:!moi.ident)){memo.vider();moi=null}
  if(E){if(moi&&moi.ident!==net(E.i))try{sessionStorage.clear()}catch{}memo.vider();moi=null;$("ident").value=E.i;$("code").value=E.c;$("entrer").click();return}
  if(moi)entrer(false).catch(()=>{memo.vider();moi=null;cacherMaison();$("accueil").hidden=false;$("erreur").textContent="Le site ne répond pas. Vérifie ta connexion puis réessaie."});
})();
