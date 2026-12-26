"""Quanto cada nível fortalece o jogador, para calibrar JORNADA_INIMIGO. Dano em 20 s contra três alvos parados, com cartas escolhidas ao acaso.

    PYTHONUTF8=1 python tests/niveis-forca.py
"""
from pathlib import Path
import os, sys
os.environ['PAGINA'] = 'testar.html'
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'tools'))
from prova import jogo
with jogo(semente=3) as j:
    j.limpar()
    j("""globalThis.mede=(arma,nivel,semente)=>{
      jornada.semente=semente;jornada.xp=99999;jornada.cartas={dara:[]};pedraVez(p,()=>equipWeapon(p,p.weapons.find(w=>w.type===arma)));
      for(let n=1;n<nivel;n++){const o=crtOferta(p);crtGanha(p,o[(semente*7+n*3)%o.length]);}
      X.jorSobe=0;p.pd.ready.fill(0);X.effects.forEach(pedraFxEnd);X.effects.length=0;projs.length=0;Object.assign(p,{obra:null,windup:null,slice:null,cut:null,mana:100,invuln:9999});X.lock=0;
      for(const e of enemies.slice()){scene.remove(e.mesh);e.bar.remove();if(e.line)scene.remove(e.line);}enemies.length=0;
      const L=[[0,-.2],[-1.3,.1],[.2,4.2]].map(([x,z])=>{const e=nasce('osso',x,z);e.hp=e.maxHp=1e6;e.T={...e.T,speed:0};return [e,x,z];});let t=0;
      window.__bot=(pl,I)=>{I.fire=true;const k=Math.floor(t*3)%3;I[['q','e','r'][k]]=true;if(Math.floor(t*60)%95===0)pedraViraPagina(p);return I;};
      for(let i=0;i<1200;i++){t+=1/60;p.pos.set(0,0,2);p.aim.set(0,1,-.4);for(const [e,x,z] of L){e.pos.x=x;e.pos.z=z;e.kb.set(0,0,0);e.atk=9;}tick(1/60);}
      window.__bot=null;return L.reduce((s,[e])=>s+1e6-e.hp,0)/20;}""")
    print('arma     ' + ''.join(f'{"n"+str(n):>8}' for n in (1, 4, 10, 20))); soma = {}
    for arma in ('sword', 'dagger', 'cajado', 'martelo', 'arco', 'lanca', 'foice'):
        linha = []
        for n in (1, 4, 10, 20):
            v = sum(j(f"mede('{arma}',{n},{s})") for s in (1, 2, 3))/3; linha.append(v); soma.setdefault(n, []).append(v/linha[0])
        print(f'{arma:9}' + ''.join(f'{v:8.0f}' for v in linha), '  x', ' '.join(f'{v/linha[0]:.2f}' for v in linha), flush=True)
    print('média', {n: round(sum(v)/len(v), 2) for n, v in soma.items()})
