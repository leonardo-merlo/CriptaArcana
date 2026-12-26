"""Todo golpe da prisão que ficava mudo avisa com som no começo do gesto, antes do contato."""
import sys
from pathlib import Path
RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ/'tools'))
from prova import jogo

with jogo(raiz=RAIZ, semente=5) as j:
    j('''X.molde=0;globalThis.ouvidos=[];pedraSom=(o=>(nome,op)=>{ouvidos.push([nome,S.time]);return o(nome,op);})(pedraSom);
      globalThis.danos=[];hurtPlayer=(o=>(...a)=>{danos.push(S.time);})(hurtPlayer);
      X.cleared=new Set([0,1,2,3,5,6,7,8]);pedraEnter(8,true);X.ev=X.luta=X.resto=null;
      globalThis.cena=(tipo,dist,seg)=>{for(const e of [...enemies]){clearTechnique(e);scene.remove(e.mesh);e.bar.remove();}enemies.length=0;
        const p=players[0];p.pos.set(0,0,3);p.invuln=0;p.hp=p.maxHp;const e=nasce(tipo,0,3-dist);e.atk=0;ouvidos.length=danos.length=0;
        for(let k=0;k<seg*60;k++){p.pos.set(0,0,3);p.hp=p.maxHp;tick(1/60);}return {ouvidos:[...ouvidos],danos:[...danos]};};0''')
    def confere(tipo, dist, seg, aviso, contato, minimo):
        r = j(f'cena("{tipo}",{dist},{seg})')
        avisos = [t for n, t in r['ouvidos'] if n == aviso]
        # O necromante chama esqueletos, e eles avisam com o próprio som.
        preparos = avisos+[t for n, t in r['ouvidos'] if n.endswith('-prepara')]
        contatos = [t for n, t in r['ouvidos'] if n == contato]
        assert avisos and contatos, f'{tipo}: {r}'
        for t in contatos:
            antes = [t-a for a in avisos if a < t]
            assert antes and min(antes) >= minimo, f'{tipo}: aviso {antes[-1:]} antes do contato'
        assert all(any(0 < d-a < 1.6 for a in preparos) for d in r['danos']), f'{tipo}: dano sem aviso {r}'
        print(tipo, len(avisos), 'avisos,', len(r['danos']), 'danos, menor folga', round(min(min(t-a for a in avisos if a < t) for t in contatos), 2))
    confere('osso', 1.8, 8, 'osso-prepara', 'osso-ataque', .3)
    confere('pr_guarda', 1.4, 12, 'guarda-prepara', 'guarda-corta', .3)
    confere('preso', 4, 8, 'corrompido-prepara', 'corrompido-impacto', .6)
    confere('mago', 8, 9, 'invocacao', 'invoca-abre', .5)
    confere('pr_besteiro', 9, 9, 'arco-tensiona', 'flecha-inimiga', .5)
    j('''for(const e of [...enemies]){clearTechnique(e);scene.remove(e.mesh);e.bar.remove();}enemies.length=0;ouvidos.length=0;
      globalThis.c=nasce('chaves',0,-5);c.face=0;c.atk=99;GIGANTE_GOLPES.investida(c,{ux:0,uz:1,dist:8,slow:1});0''')
    j.passo(2.4); o = j('ouvidos.map(a=>a)')
    a = next(t for n, t in o if n == 'investida-prepara'); b = next(t for n, t in o if n == 'investida')
    assert b-a > .4, o
    j('X.cleared.delete(4);pedraEnter(4,true);for(const e of [...enemies]){scene.remove(e.mesh);e.bar.remove();}enemies.length=0;ouvidos.length=0;X.trap=.1;0')
    j.passo(1.5); o = j('ouvidos.map(a=>a)')
    grelha = [(n, t) for n, t in o if n.startswith('grelha')]
    assert [n for n, _ in grelha[:2]] == ['grelha-aviso', 'grelha-fogo'] and grelha[1][1]-grelha[0][1] > .4, grelha
print('Avisos OK')
