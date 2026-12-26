/* ---------- portas para atravessar andando ---------- */
// Cada saída da sala vira uma porta no contorno. Quem para nela leva o grupo inteiro para a sala seguinte.
const PORTA_LADOS={norte:[0,-1],sul:[0,1],oeste:[-1,0],leste:[1,0]},PORTA_RAIO=1.15;
// Para onde a sala leva agora. A Vexa e a Arena também têm a porta de saída da região.
function pedraDestinos(i){
  const abre=(dest,trancada='')=>({dest,nome:pedraRooms[dest],trancada,run(){if(!esgotos&&i===2&&!X.saved)X.refused=true;pedraEnter(dest);}});
  if(acampamento)return acaSaidas();
  // Com o acampamento, vencer um mapa sempre traz o grupo de volta.
  if(acaNova&&i===(esgotos?ESG_FIM:9)){const mapa=pedraOnde();return [{dest:-1,nome:'Voltar ao acampamento',lado:mapa==='esgotos'?'sul':'norte',run:()=>acaVolta(mapa)}];}
  if(esgotos){
    if(i===ESG_FIM)return [floresta?{dest:-1,nome:'Sair da Floresta',lado:'norte',run:()=>endGame(true)}:deserto?florNova&&!lutaDireta?{dest:-1,nome:'Seguir para a Floresta',lado:'norte',run:()=>pedraMuda('floresta')}:{dest:-1,nome:'Sair do Templo',lado:'norte',run:()=>endGame(true)}:geleira?desNova&&!lutaDireta?{dest:-1,nome:'Seguir para o Deserto',lado:'norte',run:()=>pedraMuda('deserto')}:{dest:-1,nome:'Sair da Geleira',lado:'norte',run:()=>endGame(true)}:!gelNova?{dest:-1,nome:'Sair dos Esgotos',lado:'sul',run:()=>endGame(true)}:{dest:-1,nome:'Subir à Geleira',lado:'sul',run:()=>pedraMuda('geleira')}];
    return (floresta?flrDestinos:deserto?desDestinos:salDestinos)(i).map(d=>abre(d,d===ESG_FIM&&!X.key?floresta?'Falta a chave do Charco':deserto?'Falta a chave da Galeria':geleira?'Falta a chave do Cemitério':'Falta a chave do Ninho':''));
  }
  if(i===9)return [{dest:-1,nome:'Descer aos Esgotos',lado:'norte',run:pedraDesce}];
  // A fresta do Mercado é um segredo: antes da primeira visita continua sendo descoberta com uma tecla.
  return pedraPlanta().saidas[i].filter(d=>d!==7||X.seen.has(7)).map(d=>abre(d,d===9&&!X.key?'Falta a chave do Tribunal':''));
}
const pedraPontos=()=>floresta?FLR_PONTOS:esgotos?SAL_PONTOS:pedraPlanta().mapa;
// Arcos e escadas que as salas já têm ao norte. Nesses, a porta usa o que existe.
const PORTA_PRONTA={0:3,1:.7,9:0};
const portaPronta=(i,v)=>!esgotos&&v.lado==='norte'&&i in PORTA_PRONTA&&Math.abs(v.x)<.1;
// Procura no contorno de um lado um lugar com aproximação livre. Devolve o ponto onde se pisa.
function portaVaga(lado,livre,volta,outra){
  const dentro=(x,z)=>{let d=false;for(let i=0,j=volta.length-1;i<volta.length;j=i++){
    const [a,b]=volta[i],[c,e]=volta[j];if(b>z!==e>z&&x<(c-a)*(z-b)/(e-b)+a)d=!d;}return d;};
  const [ux,uz]=PORTA_LADOS[lado],solto=(x,z)=>dentro(x,z)&&livre[pedraNo(Math.round(x/PEDRA_PASSO),Math.round(z/PEDRA_PASSO))];
  const meio=ux?2.4:0,linhas=Array.from({length:ux?33:45},(_,k)=>meio+(k%2?1:-1)*Math.ceil(k/2)*.4).filter(v=>Math.abs(v)<9);
  for(const v of linhas)for(let d=ux?17:11;d>2.5;d-=.25){
    const x=ux?ux*d:v,z=uz?uz*d:v;
    if(Math.abs(z)>19||!solto(x,z))continue;
    // A borda precisa ser a da sala, não a de um móvel no meio do piso.
    const fora=dentro(x+ux*1.7,z+uz*1.7);
    let passa=!fora;
    for(let k=0;k<=3.2&&passa;k+=.5)for(const s of [-.45,0,.45])if(!solto(x-ux*k+uz*s,z-uz*k+ux*s)){passa=false;break;}
    if(passa&&!(outra&&Math.hypot(outra.bx-x,outra.bz-z)<4.4))return {lado,x:x-ux*.8,z:z-uz*(uz<0?.6:.3),ux,uz,bx:x,bz:z};
    break;
  }
  return null;
}
function portasPlaneja(i,volta){
  const destinos=pedraDestinos(i);if(!destinos.length)return [];
  const livre=pedraAlcance({pos:{x:0,z:5},r:.5}),vagas=Object.keys(PORTA_LADOS).map(l=>portaVaga(l,livre,volta)).filter(Boolean),P=pedraPontos();
  // Sala com mais saídas do que lados livres ganha uma segunda porta no mesmo lado.
  if(vagas.length<destinos.length)for(const v of vagas.slice()){const w=v.ux&&portaVaga(v.lado,livre,volta,v);if(w)vagas.push({...w,extra:.3});}
  // O lado de cada porta combina com o desenho do mapa. Entre as combinações possíveis vale a mais parecida.
  const valor=(d,v)=>{
    if(d.lado)return d.lado===v.lado?9:0;
    const x=P[d.dest][0]-P[i][0],z=P[d.dest][1]-P[i][1],n=Math.hypot(x,z)||1;return (x*v.ux+z*v.uz)/n-(v.extra||0)+(portaPronta(i,v)?PORTA_PRONTA[i]:0);
  };
  let melhor=null,nota=-1e9;
  (function tenta(k,usadas,soma){
    if(k===destinos.length){if(soma>nota){nota=soma;melhor=usadas.slice();}return;}
    for(const v of vagas)if(!usadas.includes(v)){usadas.push(v);tenta(k+1,usadas,soma+valor(destinos[k],v));usadas.pop();}
  })(0,[],0);
  if(!melhor)throw new Error('Sala sem lugar para as portas: '+pedraRooms[i]);
  return melhor.map((v,k)=>({...v,dest:destinos[k].dest}));
}
function portasMonta(R,i){
  R.portas=[];if(pedraNoLab())return;
  const cor=acampamento?0xffb45a:floresta?0xffe28a:deserto?0xffc46a:geleira?0x9fdcff:esgotos?0x54e8c4:0xffb45a;
  for(const p of CT.ligado?R.portasFixas?R.portasFixas.filter(q=>q.dest<0):pedraDestinos(i).some(d=>d.dest<0)?portasPlaneja(i,R.volta):[]:R.portasFixas||portasPlaneja(i,R.volta)){
    const {x,z,ux,uz,lado}=p,q={...p,abre:0};R.portas.push(q);
    if(lado!=='sul'&&!p.pronta&&!portaPronta(i,p)){
      // De lado, o arco vira um pouco para a câmera, senão só se vê a quina.
      const ry=ux?-ux*(Math.PI/2-1):0,ax=p.bx+ux*.15,az=p.bz+uz*.2;
      R.arco(ax,az,.98,1.3,{ry,esp:.85,larg:.46,tom:1.3});
      const g=pedraJoint(R.g,ax,0,az);g.rotation.y=ry;
      const fundo=part(g,G('porta-fundo',()=>{const f=new THREE.Shape();f.moveTo(-.98,0);f.lineTo(.98,0);f.lineTo(.98,1.3);f.absarc(0,1.3,.98,0,Math.PI);f.lineTo(-.98,0);return new THREE.ShapeGeometry(f,10);}),
        new THREE.MeshBasicMaterial({color:0x05070d}),0,0,-.1);
      fundo.castShadow=false;q.fundo=fundo.material;
    }
    q.halo=R.halo(x+ux*.6,lado==='sul'?.3:1.2,z+uz*.6,3.4,cor,0);
    q.cor=new THREE.Color(cor);
    q.piso=pedraJoint(R.g,x,.05,z);
    const m=new THREE.MeshBasicMaterial({color:cor,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
    const marca=part(q.piso,ringGeo(),m,0,0,0);marca.castShadow=false;marca.scale.setScalar(PORTA_RAIO);q.marca=m;
  }
  if(CT.ligado)R.portas.push(...ctPortas(i));
  R.fala(dt=>{
    const vai=portasLivres();
    for(const q of R.portas)if(q.halo){
      const d=pedraDestinos(X.room).find(v=>v.dest===q.dest),pode=vai&&d&&!d.trancada;
      q.abre+=((pode?1:0)-q.abre)*(1-Math.exp(-4*dt));
      const k=q.abre*(.85+.15*Math.sin(S.clock*3));
      q.halo.k=.62*k;q.marca.opacity=(.35+.5*(q.tempo||0))*k;
      if(q.fundo)q.fundo.color.setHex(0x05070d).lerp(q.cor,.72*k);
    }
  });
}
// As portas abrem quando as teclas de saída abririam: sala vencida e nenhum evento no meio.
// Enquanto a chama do chefe aparece, a saída espera.
const portasLivres=()=>X.cleared.has(X.room)&&!X.chama&&!X.luta&&!X.resto&&!X.ev&&!X.passa&&S.mode==='play';
const portasDaSala=()=>pedraSala?.portas||[];
// Escurece, troca de sala e clareia. O grupo não apanha enquanto isso.
function portaPassa(run,de){
  X.passa={t:.26,run,de};$('#fade').classList.add('on');pedraSom('grade',{x:0,z:0,vol:.4});
}
function portasTick(dt){
  if(!expedicao)return false;
  if(X.passa){
    for(const p of players)p.invuln=Math.max(p.invuln,1);
    if((X.passa.t-=dt)>0)return true;
    const {run,de}=X.passa,regiao=pedraOnde();X.passa=null;
    try{run();if(S.mode==='play'&&regiao===pedraOnde())portaChega(de);}finally{requestAnimationFrame(()=>$('#fade').classList.remove('on'));}
    return true;
  }
  const lista=portasDaSala().filter(q=>q.halo),vivos=pedraVivos(),perto=q=>vivos.some(p=>!p.leap&&d2(p.pos,q)<PORTA_RAIO**2);
  // Quem chega precisa sair da porta antes de ela valer de novo.
  if(!X.portaPronta){if(!lista.some(perto))X.portaPronta=true;return false;}
  if(!portasLivres())return false;
  for(const q of lista){
    const d=pedraDestinos(X.room).find(v=>v.dest===q.dest);
    if(!d||d.trancada||!perto(q)){q.tempo=0;continue;}
    // Em grupo há um instante a mais, para ninguém ser levado por um esbarrão.
    q.tempo=(q.tempo||0)+dt/(players.length>1?.8:.3);
    if(q.tempo>=1){q.tempo=0;portaPassa(d.run,X.room);return true;}
  }
  return false;
}
// O grupo aparece na porta que dá para a sala de onde veio. Pelo norte só entra em sala vencida, porque é de lá que os inimigos vêm.
function portaChega(de){
  X.portaPronta=false;
  const q=portasDaSala().find(v=>v.dest===de);
  if(!q||q.z<-1&&!X.cleared.has(X.room))return;
  const solto=(x,z)=>X.livre[pedraNo(Math.round(x/PEDRA_PASSO),Math.round(z/PEDRA_PASSO))]&&!blocked(x,z,.5),usados=[];
  for(const p of players){
    let lugar=null,custo=1e9;
    for(let fundo=1.9;fundo<6;fundo+=.5)for(let s=-3;s<=3;s+=.5){
      const x=q.x-q.ux*fundo+q.uz*s,z=q.z-q.uz*fundo+q.ux*s,c=fundo+Math.abs(s);
      if(c<custo&&solto(x,z)&&usados.every(u=>d2(u,{x,z})>1.2)){custo=c;lugar={x,z};}
    }
    if(!lugar)continue;
    usados.push(lugar);p.pos.set(lugar.x,0,lugar.z);p.bom=null;p.face=Math.atan2(-q.ux,-q.uz);p.mesh.position.copy(p.pos);
  }
  snapCam();
}
// Nome de cada porta aberta. Fora da tela, o nome fica na borda e aponta o caminho.
// No testar.html a sala seguinte é surpresa: o nome só aparece quando o grupo entra nela. Ficam a volta ao acampamento, o destino já
// escolhido na mesa e, com alguém encostado em uma passagem trancada, o aviso de que falta a chave.
const portaMostra=(q,d)=>!d?false:!emTeste||d.dest<0||!!d.trancada&&pedraVivos().some(p=>Math.hypot(p.pos.x-q.x,p.pos.z-q.z)<4.5);
function portaFalta(d){
  if(!emTeste||!d.trancada)return d.trancada;
  const de=pedraRooms.findIndex(n=>n.split(' ').some(w=>w.length>4&&d.trancada.includes(w)));
  return X.seen.has(de)?d.trancada:'Falta a chave';
}
const portaTela=new THREE.Vector3();
function portasHUD(){
  if(!expedicao)return;
  let caixa=$('#pedraPortas');
  if(!caixa){$('#hud').insertAdjacentHTML('beforeend','<div id="pedraPortas"></div>');caixa=$('#pedraPortas');}
  const abertas=portasLivres()?portasDaSala().filter(q=>!q.liga||ctVale1(q.liga)):[],destinos=abertas.length?pedraDestinos(X.room):[];
  while(caixa.children.length<abertas.length)caixa.insertAdjacentHTML('beforeend','<div><i></i><b></b><small></small></div>');
  const topo=abertas.length?document.querySelector('#pedraRoute')?.getBoundingClientRect():null,seta={norte:'▲',sul:'▼',oeste:'◄',leste:'►'};
  [...caixa.children].forEach((el,k)=>{
    const q=abertas[k],d=q&&destinos.find(v=>v.dest===q.dest);
    // Quem já chegou à boca do caminho não precisa do letreiro em cima dele.
    el.hidden=!portaMostra(q,d)||!d.trancada&&!!q.liga&&pedraVivos().some(p=>ctNaLiga(CT.ligas.get(q.liga)||{def:q.liga},p.pos.x,p.pos.z)||Math.hypot(p.pos.x-q.x,p.pos.z-q.z)<2.4);if(el.hidden)return;
    portaTela.set(q.x+q.ux*.9,q.liga?q.lado==='sul'?0:2.2:q.lado==='sul'?0:3.1,q.z+q.uz*(q.uz>0?2.6:.9)).project(camera);
    const x=clamp((portaTela.x+1)/2*innerWidth,110,innerWidth-110),meia=el.offsetWidth/2,
      // Embaixo do título da sala, para não cobrir as ações escritas nele.
      alto=topo&&x+meia>topo.left&&x-meia<topo.right?topo.bottom+el.offsetHeight/2+8:96,y=clamp((1-portaTela.y)/2*innerHeight,alto,innerHeight*.76);
    el.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-50%)';
    el.style.setProperty('--t',Math.min(1,q.tempo||0)*100+'%');
    const nome=emTeste&&d.dest>=0?'Passagem trancada':seta[q.lado]+' '+d.nome,aviso=portaFalta(d)||(X.cleared.has(q.dest)?'Já vencida':'');
    if(el.children[1].textContent!==nome)el.children[1].textContent=nome;
    if(el.children[2].textContent!==aviso)el.children[2].textContent=aviso;
    el.classList.toggle('trancada',!!d.trancada);
  });
}
