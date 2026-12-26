// Registro do Martelo Rúnico e do Arco Lunar. Os poderes usam os números 20 a 29:
// 15 a 19 continuam sendo os lendários.
if(expedicao){
  pedraTypes.push(...armasNovas.TIPOS);
  const registra=(id,nome,recarga,info)=>{pedraNames[id]=nome;pedraCooldown[id]=recarga;pedraInfo[id]=info;};
  registra(20,'Queda da Geleira',8,'Salte até a mira e erga um anel de gelo');
  registra(21,'Retorno do Trovão',6,'O martelo vai, eletriza e volta à mão');
  registra(22,'Bigorna',10,'Crave o martelo, puxe o grupo e solte o impacto');
  registra(23,'Fenda Rúnica',7,'Linha de pedras rúnicas à sua frente');
  registra(24,'Avalanche',9,'Empurre tudo. Contra a parede, dói mais');
  registra(25,'Chuva de Estrelas',10,'Flechas de luz caem na área por 2 s');
  registra(26,'Flecha da Lua',8,'Um raio cruza a sala e atravessa todos');
  registra(27,'Laço Lunar',8,'Prende um inimigo no lugar');
  registra(28,'Salto Crescente',5,'Recue no ar e dispare cinco flechas');
  registra(29,'Eclipse',14,'Por 5 s, suas flechas ricocheteiam no círculo');
  const base=(n,d,resto)=>({model:'',icon:'sword',profile:'nyra',abilities:SHARED_POWERS,base:{n,d,...resto},basic:pl=>pedraCast(pl,'basic')});
  ARSENAL.martelo={...base('Martelo Rúnico','Lento e pesado. O terceiro golpe racha o piso e congela.',{dmg:24,cd:.6,reach:2.75,crit:.05,critMult:1.8}),kind:'melee'};
  ARSENAL.arco={...base('Arco Lunar','Tiro, tiro duplo e tiro carregado, que atravessa.',{dmg:11,cd:.55,reach:12,crit:.1,critMult:1.7}),kind:'ranged'};
}
// Cada arma diz qual é o golpe comum, o som do preparo e até onde a mira alcança.
const armaNovaTipos={martelo:{basico:mrtBasico,vento:'martelo-vento',mira:6},arco:{basico:arcBasico,vento:'arco-tensao',mira:8.5}};
// Poderes que já agem no preparo, antes do contato.
const armaNovaInicio={20:mrtQueda,28:arcSalto};
// Começa um golpe ou poder das armas novas. O efeito nasce no contato da animação, em armaNovaTick.
function armaNovaUsa(p,slot){
  if(p.obra&&!(p.obra.id>=0&&p.obra.fase>.8)&&!(slot!=='basic'&&p.obra.id<0))return;
  if(armasNovas.longe(p))return;
  const tipo=p.weapon.type,T=armaNovaTipos[tipo],id=slot==='basic'?-1:pedraIndex(p,slot);
  if(id>=0&&X.ready[id]>S.time)return;
  const [dx,dz]=aimDir(),t=clampAim(T.mira);
  let alvo,passo=0;
  if(id===27&&!(alvo=nearestEnemy(t.x,t.z,3.4)||nearestEnemy(p.pos.x,p.pos.z,8)))return;
  if(id<0)passo=S.time<(p.emenda||0)?p.combo%3+1:1;
  const a=armasNovas.ACOES[tipo][id<0?passo:id],dur=a.dur||basicCd(p)*a.k;
  const o=p.obra={tipo,id,passo,dx,dz,t,alvo,a:{...a,dur},dur,toque:a.toque,fase:0,tempo:0,tocou:false,pausa:0};
  const {x,z}=p.pos;
  if(id<0){
    p.combo=passo;p.cd.basic=dur;p.emenda=S.time+dur+.42;
    // O tiro comum do arco só tem o som da flecha voando.
    if(tipo!=='arco')pedraSom(a.vento||T.vento,{x,z,tom:passo===3?.76:passo===2?1.1:1});return;
  }
  p.combo=0;X.ready[id]=S.time+pedraCooldown[id];X.lock=S.time+Math.min(.42,dur*.6);
  armaNovaInicio[id]?.(p,o);
  if(id!==28)pedraSom(a.vento||T.vento,{x,z,tom:.7});
}
const armaNovaToque={20:mrtQuedaToque,21:mrtRetorno,22:mrtBigorna,23:mrtFenda,24:mrtAvalanche,25:arcChuva,26:arcLua,27:arcLaco,28:arcLeque,29:arcEclipse};
function armaNovaTick(p,dt){
  const o=p.obra;p.speedMul=1;
  if(!o)return;
  // Esquiva e defesa interrompem o gesto. O que já tocou o chão continua.
  if(p.dash||p.shielding){p.obra=null;return;}
  if((o.pausa-=dt)>0)return;
  o.tempo+=dt;o.fase=Math.min(1,o.tempo/o.dur);
  if(o.a.ritmo)p.speedMul=o.a.ritmo;
  else if(o.id===22||o.a.ar)p.speedMul=.01;
  else if(o.id===26||o.passo===3||o.id===23)p.speedMul=.45;
  else if(o.tipo==='martelo'&&o.id<0)p.speedMul=.82;
  if(!o.tocou&&o.fase>=o.toque){
    o.tocou=true;[o.dx,o.dz]=o.id===20||o.id===24?[o.dx,o.dz]:aimDir();
    if(o.id>=0)armaNovaToque[o.id](p,o);
    else if(armaNovaTipos[o.tipo].basico(p,o))o.pausa=o.passo===3?.07:.045;
  }
  if(o.fim&&o.fase>=.78){o.fim();o.fim=null;}
  if(o.fase>=1){p.obra=null;p.speedMul=1;}
}
