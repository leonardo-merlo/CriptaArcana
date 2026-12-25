// O que muda nos arquivos que já existem. Cada troca precisa achar o trecho exato.
export const NOVOS=[
  ['config/acampamento.js','mapas/esgotos-salas.js'],
  ['personagens/ferreira.js','mapas/deserto-musica.js'],
  ['mapas/acampamento.js','personagens/ferreira.js'],
  ['mapas/acampamento-musica.js','mapas/acampamento.js'],
  ['interface/acampamento.js','interface/cartas.js'],
  ['combate/acampamento-efeitos.js','combate/cartas-efeitos.js']
];
export const LIGACOES=[
  ['mapas/esgotos-pedra.js',
    ["let deserto=false;\nconst pedraOnde=()=>","let deserto=false;\n// E o acampamento: nele geleira e deserto ficam falsos.\nlet acampamento=false;\nconst pedraOnde=()=>acampamento?'acampamento':"],
    ["  if(deserto)return desTick(dt);","  if(acampamento)return acaTick(dt);\n  if(deserto)return desTick(dt);"],
    ["const esgAcoes=()=>deserto?","const esgAcoes=()=>acampamento?acaAcoes():deserto?"],
    ["  if(deserto)return desMapa();","  if(acampamento)return acaMapaHUD();\n  if(deserto)return desMapa();"]],
  ['mapas/esgotos-salas.js',
    ["esgotos=geleira||deserto||nome","acampamento=nome==='acampamento'&&acaNova;esgotos=acampamento||geleira||deserto||nome"]],
  ['mapas/expedicao.js',
    ["  quedasLimpar();\n","  quedasLimpar();acaLimpa();\n"],
    ["if(esgotos)banner(pedraRooms[i],deserto?","if(esgotos)banner(pedraRooms[i],acampamento?ACA_FRASES[i]:deserto?"],
    // Com o acampamento sempre há o que continuar: o ouro e o destino.
    ["X.retoma=salva&&pedraVencidas(salva)?salva:null;","X.retoma=salva&&(acaNova||pedraVencidas(salva))?salva:null;"],
    ["  S.gold=0;\n","  S.gold=acaProva?ACA_OURO.prova:0;\n"],
    ["crtTick(dt);\n  if(esgotos)","crtTick(dt);acaLigaBonus();\n  if(esgotos)"],
    ["banner('O Carcereiro caiu',salasNovas?","banner('O Carcereiro caiu',acaNova?'+100 ouro · O acampamento espera':salasNovas?"]],
  ['mapas/portas-pedra.js',
    ["  if(esgotos){\n    if(i===ESG_FIM)return [deserto?","  if(acampamento)return acaSaidas();\n  // Com o acampamento, vencer um mapa sempre traz o grupo de volta.\n  if(acaNova&&i===(esgotos?ESG_FIM:9)){const mapa=pedraOnde();return [{dest:-1,nome:'Voltar ao acampamento',lado:mapa==='esgotos'?'sul':'norte',run:()=>acaVolta(mapa)}];}\n  if(esgotos){\n    if(i===ESG_FIM)return [deserto?"],
    ["const cor=deserto?","const cor=acampamento?0xffb45a:deserto?"]],
  ['mapas/salva-pedra.js',
    // Partida própria: as entradas diretas de cada mapa não apagam a do acampamento, e ela não aparece nelas.
    ["const PEDRA_SALVO='cripta-arcana-expedicao'+(emTeste?'-teste':''),","const ACA_SALVO='cripta-arcana-expedicao'+(emTeste?'-teste':'')+'-acampamento';\nconst PEDRA_SALVO=emTeste&&new URLSearchParams(location.search).has('acampamento')?ACA_SALVO:'cripta-arcana-expedicao'+(emTeste?'-teste':''),"],
    ["function pedraLeSalvo(){","function pedraLeSalvo(chave=PEDRA_SALVO){"],
    ["texto=localStorage.getItem(PEDRA_SALVO);","texto=localStorage.getItem(chave);"],
    ["localStorage.setItem(PEDRA_SALVO+'-copia',texto)","localStorage.setItem(chave+'-copia',texto)"],
    ["  if(X.cleared.has(X.room)&&!X.luta&&!X.ev&&!X.resto&&!enemies.some(e=>!e.dead))pedraSalva(true);","  if(X.cleared.has(X.room)&&!X.luta&&!X.ev&&!X.resto&&!enemies.some(e=>!e.dead&&!e.treino))pedraSalva(true);"],
    ["const pedraVencidas=s=>s.cleared.length+(s.percorridas||0);","// O acampamento nasce vencido e não conta como sala.\nconst pedraVencidas=s=>(s.regiao==='acampamento'?0:s.cleared.length)+(s.percorridas||0);"],
    ["(desNova||s.regiao!=='deserto')","(desNova||s.regiao!=='deserto')&&(acaNova||s.regiao!=='acampamento')"]],
  ['mapas/eventos-pedra.js',["function pedraObjetivo(){\n","function pedraObjetivo(){\n  if(acampamento)return acaObjetivo();\n"]],
  ['mapas/salas-pedra.js',
    // O corpo novo já tem os dois braços próprios.
    ["    f.bracos[1].children[0].geometry=","    if(!ferreiraGlb)f.bracos[1].children[0].geometry="],
    ["function pedraFerreira(R,x,z,ry){\n","function pedraFerreira(R,x,z,ry){\n  if(ferreiraGlb)return ferreiraDaPrisao(R,x,z,ry);\n"]],
  ['core/loop.js',
    ["c = centroid(al.length ? al : players);","c = acaFoco(centroid(al.length ? al : players));"],
    ["clamp(1 + (spread - 5) / 14, 1, 1.6) + cameraDistanceOffset","clamp(1 + (spread - 5) / 14, 1, 1.6) * acaZoom() + cameraDistanceOffset"]],
  ['core/partida.js',
    ["function snapCam() { const c = centroid(players);","function snapCam() { const c = acaFoco(centroid(players));"],
    ["['Salas',(X.percorridas||0)+S.rooms+'/'+","['Salas',acaNova?S.rooms+'/'+pedraRooms.length:(X.percorridas||0)+S.rooms+'/'+"]],
  ['core/audio-musica.js',["  if(deserto)return desMusica(limpo);","  if(acampamento)return 'aca-calma';\n  if(deserto)return desMusica(limpo);"]],
  ['combate/cartas-efeitos.js',
    ["  if(crtTem(p,'cedo:'+id))p.pd.ready[id]","  if(crtTem(p,'cedo:'+id)||acaBonus().poder<1)p.pd.ready[id]"],
    ["(crtTem(p,'cedo:'+id)?CARTAS_FORCA.cedo:1);","(crtTem(p,'cedo:'+id)?CARTAS_FORCA.cedo:1)*acaBonus().poder;"],
    ["const pedraCalma=()=>X.cleared.has(X.room)&&!X.luta&&!X.ev&&!X.resto&&!X.passa&&!enemies.some(e=>!e.dead);","const pedraCalma=()=>X.cleared.has(X.room)&&!X.luta&&!X.ev&&!X.resto&&!X.passa&&!enemies.some(e=>!e.dead&&!e.treino);"]],
  ['interface/menu-inicial.js',
    ["  if(emTeste){\n","  if(emTeste){\n    const aca=pedraLeSalvo(ACA_SALVO),em=aca&&acaMapaDe(aca.regiao);\n    $('#prisao').insertAdjacentHTML('beforebegin','<button class=\"btn\" id=\"acampamento\"><b>Acampamento</b><small>'+(em?'Continuar em '+em.curto:aca?'Continuar no acampamento':'Em teste · a ferreira, o treino e a escolha do mapa')+'</small></button>');\n    $('#acampamento').onclick=()=>location.assign(location.pathname+'?sala&expedicao&acampamento');\n"]],
  ['interface/pedra.css',[":is(#prisao,#esgotos,#geleira,",":is(#acampamento,#prisao,#esgotos,#geleira,",3]],
  ['interface/hud-pedra.js',["'<b>'+(i+1)+' · '+pedraRooms[i]","'<b>'+(acampamento?'':(i+1)+' · ')+pedraRooms[i]"]],
  ['interface/menu-pedra.js',
    ["<span>Salas <b>'+S.rooms+' de '+pedraRooms.length+'</b></span>","'+(acampamento?'<span>Mapas vencidos <b>'+ACA_MAPAS.filter(m=>acaVenceu(m.id)).length+' de 7':'<span>Salas <b>'+S.rooms+' de '+pedraRooms.length)+'</b></span>"],
    ["caixa.innerHTML=pmEstado.tela==='cartas'","caixa.innerHTML=ACA_TELAS[pmEstado.tela]?ACA_TELAS[pmEstado.tela]():pmEstado.tela==='cartas'"],
    [":caixa.querySelector('nav .ouro'))?.focus",":caixa.querySelector('.inicial')||caixa.querySelector('nav .ouro')||caixa.querySelector('nav button'))?.focus"],
    ["  if(!pmEstado.tela)return;\n  if(pmEstado.tela==='escolha'){\n    pedraLembra","  if(!pmEstado.tela)return;\n  if(pmEstado.tela==='aca-conto')X.acaConta=null;\n  if(pmEstado.tela==='escolha'){\n    pedraLembra"],
    ["  if(crtFaz(b))return;","  if(crtFaz(b)||acaFaz(b))return;"]]
];
// Trocas no build.mjs. Os dois modelos só entram no testar.html.
export const MONTAGEM=[
  ["  .replace('__ESG_SALAS__'","  .replace('__ACAMPAMENTO__', () => testar ? model('cenario/acampamento') : '')\n  .replace('__FERREIRA__', () => testar ? model('ferreira') : '')\n  .replace('__ESG_SALAS__'"]
];

// O acampamento vira o primeiro botão do menu, então o teste procura cada botão pelo nome dele.
export const TESTES=[
  ['retomada.py',
    ["    assert 'Expedição' in textos()[0] and textos()[1].startswith('Esgotos') and","    texto = lambda b: pagina.inner_text('#'+b)\n    assert 'Expedição' in texto('prisao') and texto('esgotos').startswith('Esgotos') and"],
    ["in textos()[0], textos()","in texto('prisao'), textos()"]]
];
