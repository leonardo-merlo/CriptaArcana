from pathlib import Path
import re
def troca(arq,*pares):
    p=Path(arq);s=p.read_text(encoding='utf8')
    for a,b in pares:
        assert s.count(a)==1,(arq,a,s.count(a));s=s.replace(a,b)
    p.write_text(s,encoding='utf8',newline='\n')
import sys,os
if len(sys.argv)>1: os.chdir(sys.argv[1])
troca('src/ordem.json',('"personagens/armas-pedra.js",','"personagens/armas-pedra.js",\n  "personagens/elenco-pedra.js",\n  "personagens/armas-novas.js",'),
 ('"combate/poderes-grimorio.js",','"combate/poderes-grimorio.js",\n  "combate/poderes-martelo.js",\n  "combate/poderes-arco.js",'),
 ('"mapas/expedicao.js",','"mapas/expedicao.js",\n  "itens/arsenal-novo.js",'),('"core/audio-receitas.js",','"core/audio-receitas.js",\n  "core/audio-armas-novas.js",'))
troca('src/personagens/jogadores.js',('mesh = buildAdventurer(); scene','mesh = expedicao ? pedraElenco.cria(pedraElenco.escolha[slot]) : buildAdventurer(); scene'))
troca('src/personagens/armas-pedra.js',
 ("  p.windup=p.slice=p.gesture=p.solta=null;\n  if(!novo)","  p.windup=p.slice=p.gesture=p.solta=null;\n  armasNovas.equipa(p);\n  if(!novo)"),
 ("==='cajado'?magoEstilo:null;","==='cajado'?magoEstilo:armasNovas.estilo(p);"),
 ("function pedraPose(p){\n","function pedraPose(p){\n  if(p.obra)return armasNovas.pose(p);\n"),
 ("if(p.weapon.type!=='cajado')return;","if(p.weapon.type!=='cajado')return armasNovas.vida(p,dt);"))
troca('src/itens/arsenal-pedra.js',
 ("  return i*5+(p.pd","  return (i>2?i+1:i)*5+(p.pd"),
 ("  if(p.windup||X.lock>S.time)return;\n","  if(p.windup||X.lock>S.time)return;\n  if(armasNovas.TIPOS.includes(p.weapon.type))return armaNovaUsa(p,slot);\n"),
 ("function pedraGolpes(p,dt){\n","function pedraGolpes(p,dt){\n  pedraElenco.tick(p,dt);armaNovaTick(p,dt);\n"))
troca('src/personagens/grupo-pedra.js',("Array(15).fill(0),page:[0,0,0]","Array(30).fill(0),page:[0,0,0,0,0]"),
 ("equipWeapon(p,p.weapons[0]);\n","equipWeapon(p,p.weapons[0]);pedraElenco.aplica(p);\n"),
 ("(j+passo+3)%3","(j+passo+pedraTypes.length)%pedraTypes.length"))
troca('src/interface/expedicao.js',("'#ffc76f'][","'#ffc76f','#9feaff','#dfe3ff']["),
 ("const base=pedraTypes.indexOf(p.weapon.type)*5;","const j=pedraTypes.indexOf(p.weapon.type),base=(j>2?j+1:j)*5;"),("(i<15?' · '","(i<15||i>19?' · '"))
troca('src/mapas/expedicao.js',("id>=10?' · '","id>=10&&id<15?' · '"))
troca('src/combate/ataques-e-defesa.js',("P.weapon?.type === 'sword') dmg = Math.ceil","(P.weapon?.type === 'sword' || P.weapon?.type === 'martelo')) dmg = Math.ceil"),("  dmg *= 1+resonance(pl.extraRunes || 0);\n","  dmg *= 1+resonance(pl.extraRunes || 0);\n  if (expedicao) dmg *= pedraElenco.dano(pl, e);\n"))
troca('tests/grupo.py',("['000', '010', '000', '000']","['00000', '01000', '00000', '00000']"))
troca('tests/equilibrio.py',("equilíbrio das três armas","equilíbrio das cinco armas"),("ARMAS = ['espada', 'adagas', 'cajado']","ARMAS = ['espada', 'adagas', 'cajado', 'martelo', 'arco']"),("longe=arma===2","longe=arma===2||arma===4"),("else [0, 1, 2]","else [0, 1, 2, 3, 4]"))
