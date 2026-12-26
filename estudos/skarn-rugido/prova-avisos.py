"""Na luta com o Skarn, cada garra e cada mordida é avisada pelo rosnado antes do contato: python prova-avisos.py"""
from pathlib import Path
import sys
COPIA = Path(__file__).resolve().parent/'copia'; sys.path.insert(0, str(COPIA/'tools'))
from prova import jogo
with jogo('skarn', raiz=COPIA, semente=11) as j:
    j('gelLutaSkarn()')
    r = j('''(()=>{const o=[],antes=pedraSom;pedraSom=(n,op)=>{if(n.startsWith('skarn-'))o.push([n,S.time,op?.tom||1]);return antes(n,op);};
      let e;for(let k=0;k<60*40;k++){for(const p of players){p.invuln=9;p.hp=p.maxHp;}tick(1/60);e=enemies.find(x=>x.type==='skarn');if(e&&e.chegou&&!e.sob&&!e.acao)break;}
      if(!e)return {erro:'sem Skarn'};
      for(const golpe of ['sk-garra','sk-mordida','sk-garra','sk-mordida']){e.acao=null;e.atk=99;GIGANTE_GOLPES[golpe](e);for(let k=0;k<60*4;k++){for(const p of players){p.invuln=9;p.hp=p.maxHp;}e.atk=99;tick(1/60);}}
      return {o};})()''')
print(r)
assert 'o' in r
sons = r['o']; folgas = {}
for n, t, _ in sons:
    if n in ('skarn-corta', 'skarn-morde'):
        antes = [t-a for m, a, _ in sons if m in ('skarn-rosna', 'skarn-puxa') and 0 < t-a < 1.6]
        assert antes, (n, t, 'sem aviso'); folgas.setdefault(n, []).append(round(min(antes), 2))
print('folga entre aviso e contato', folgas)
assert set(folgas) == {'skarn-corta', 'skarn-morde'} and min(min(f) for f in folgas.values()) >= .7
assert any(n == 'skarn-desperta' for n, *_ in sons), 'Sem rugido na chegada'
print('Avisos do Skarn OK')
