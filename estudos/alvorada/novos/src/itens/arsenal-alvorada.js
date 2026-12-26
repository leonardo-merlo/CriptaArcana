// Registro da Lança da Alvorada (poderes 30 a 34) e da Foice de Corrente (35 a 39).
if(expedicao){
  const registra=(id,nome,recarga,info)=>{pedraNames[id]=nome;pedraCooldown[id]=recarga;pedraInfo[id]=info;};
  registra(30,'Estandarte da Alvorada',14,'Finque a luz: ela fere quem entra e cura o grupo');
  registra(31,'Lança do Horizonte',7,'A haste estica até nove metros e atravessa todos');
  registra(32,'Salto da Aurora',8,'Use a haste como vara e caia sobre a mira');
  registra(33,'Roda Solar',9,'Um sol giratório avança e mói o caminho');
  registra(34,'Sete Estocadas',6,'Sete golpes esticados que seguem a sua mira');
  registra(35,'Elo de Sangue',10,'Acorrente o grupo, junte todos e quebre os elos');
  registra(36,'Arpão',7,'O gancho atravessa a fila e traz todos até você');
  registra(37,'Ciranda Rubra',9,'Gire a corrente em volta e arraste quem está perto');
  registra(38,'Ceifa Carmesim',8,'Uma meia-lua varre a sala e devolve vida');
  registra(39,'Balanço',6,'Crave o gancho longe e chegue cortando');
  const base=(n,d,resto)=>({model:'',icon:'sword',profile:'nyra',abilities:SHARED_POWERS,base:{n,d,...resto},basic:pl=>pedraCast(pl,'basic'),kind:'melee'});
  ARSENAL.lanca=base('Lança da Alvorada','A haste estica e fura a fila. O terceiro golpe gira em volta.',{dmg:19,cd:.47,reach:3.9,crit:.1,critMult:1.7});
  ARSENAL.foice=base('Foice de Corrente','O gancho fisga de longe e puxa. Depois, a lâmina corta de perto.',{dmg:14,cd:.52,reach:6,crit:.1,critMult:1.8});
  armaNovaTipos.lanca={basico:lncBasico,vento:'lanca-vento',mira:6.2};
  armaNovaTipos.foice={basico:fceBasico,vento:'foice-vento',mira:6.5};
  armaNovaInicio[32]=lncSalto;
  Object.assign(armaNovaToque,{30:lncEstandarte,31:lncHorizonte,32:lncSaltoToque,33:lncRoda,34:lncSete,35:fceElo,36:fceArpao,37:fceCiranda,38:fceCeifa,39:fceBalanco});
}
