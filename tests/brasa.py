"""Brasa no testar.html: as sete armas acertam, a esquiva volta antes, a voz própria toca e a cor do jogador chega ao corpo."""
import os, sys
from pathlib import Path
os.environ['PAGINA'] = 'testar.html'
RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ/'tools'))
from prova import jogo

with jogo(raiz=RAIZ, tamanho=(640, 360)) as j:
    j.limpar()
    j('''globalThis.sons=[];pedraSom=(o=>(n,...a)=>{sons.push(n);return o(n,...a);})(pedraSom);pedraTrocaCorpo(p,'brasa');
      readInput=(o=>pl=>{const r=o(pl);pl.aim.set(pl.pos.x+4,0,pl.pos.z);return {...r,...globalThis.anda};})(readInput);globalThis.anda={};
      globalThis.zera=()=>{for(const e of [...enemies]){clearTechnique(e);scene.remove(e.mesh);e.bar.remove();}enemies.length=0;p.obra=p.cut=p.windup=p.dash=null;p.combo=0;p.cd.basic=0;X.ready.fill(0);X.lock=0;p.mana=100;p.pos.set(-1.5,0,1);
        for(let i=0;i<3;i++){const e=nasce('osso',-.1+i*.5,1+(i-1)*.7);e.st.stun=99;e.hp=e.maxHp=9999;}}''')
    for t in j('pedraTypes'):
        j(f"pedraVez(p,()=>equipWeapon(p,p.weapons.find(w=>w.type==='{t}')));zera();pedraVez(p,()=>pedraCast(p,'basic'))"); j.passo(1.2)
        assert j('enemies.reduce((s,e)=>s+e.maxHp-e.hp,0)') > 0, f'{t} não acerta'
    assert abs(j('p.dashCd') - .8*j('DASH.cd')) < 1e-9 and j("(()=>{pedraTrocaCorpo(p,'toran');const d=p.dashCd;pedraTrocaCorpo(p,'brasa');return Math.abs(d-DASH.cd)<1e-9;})()"), 'recarga da esquiva'
    j("sons.length=0;p.dash={dx:-1,dz:0,t:.18}"); j.passo(.3); assert 'brasa-asas' in j('sons'), j('sons')
    j("zera();enemies.forEach(e=>e.pos.x+=6);sons.length=0;pedraVez(p,()=>pedraCast(p,'q'))"); j.passo(.5); assert 'brasa-esforco' in j('sons'), j('sons')
    j('sons.length=0;p.invuln=0;p.obra=null;pedraVez(p,()=>hurtPlayer(5,null))'); assert {'ferido', 'brasa-dor'} <= set(j('sons')), j('sons')
    j('sons.length=0;anda={mx:1,mz:0}'); j.passo(1); assert 'brasa-passo' in j('sons') and 'passo-pedra' not in j('sons'), j('sons')
    j('anda={};sons.length=0;p.invuln=0;p.dash=null;pedraVez(p,()=>hurtPlayer(9999,null))'); j.passo(1.3); s = j('sons')
    assert 'brasa-queda' in s and 'brasa-dor' not in s, s
    cores = j("[0,1,2,3].map(v=>{const m=pedraElenco.cria('brasa');pedraTinge(m,v);return m.userData.tintas.map(t=>t.material.color.getHex()).join();})")
    assert len(set(cores)) == 4, cores
    assert not j.erros, j.erros
print('Brasa OK')
