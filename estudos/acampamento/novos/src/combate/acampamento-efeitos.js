/* ---------- o que a ferreira vende e o que os mapas dão, na luta ---------- */
if(acaNova){
  const fere=hurtEnemy;
  hurtEnemy=function(e,dano,o={}){return fere(e,!o.ally&&players.includes(P)?dano*acaBonus().dano:dano,o);};
}
// Vida e esquiva entram pela diferença, como as cartas: trocar de personagem ou retomar a partida não soma duas vezes.
function acaLigaBonus(){
  if(!acaNova)return;
  const b=acaBonus();
  for(const p of players){
    const v=p.acaVida||0,q=p.acaEsquiva||1;
    if(v!==b.vida){const k=p.hp/p.maxHp;p.maxHp+=b.vida-v;p.acaVida=b.vida;p.hp=p.dead?0:k*p.maxHp;}
    if(q!==b.esquiva){p.dashCd*=b.esquiva/q;p.acaEsquiva=b.esquiva;}
  }
}
