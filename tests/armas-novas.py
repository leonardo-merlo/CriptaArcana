"""Martelo Rúnico, Arco Lunar e elenco: dano, recarga, interrupção, paredes, dono do golpe e limpeza da memória."""
import sys
from pathlib import Path
RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ/'tools'))
from prova import jogo

with jogo(raiz=RAIZ, semente=5) as j:
    j.limpar()
    j('''readInput=(o=>pl=>{const r=o(pl);if(pl===p)pl.aim.set(p.pos.x+4,0,p.pos.z);return r;})(readInput);
      globalThis.arma=t=>pedraVez(p,()=>equipWeapon(p,p.weapons.find(w=>w.type===t)));
      globalThis.usa=s=>pedraVez(p,()=>pedraCast(p,s));
      globalThis.zera=(x=-1.5,n=3,longe=2.3)=>{for(const e of [...enemies]){clearTechnique(e);scene.remove(e.mesh);e.bar.remove();}enemies.length=0;p.obra=null;p.dash=null;p.shielding=false;p.combo=0;p.emenda=0;p.cd.basic=0;X.ready.fill(0);X.lock=0;p.hp=p.maxHp;p.pos.set(x,0,1);p.aim.set(x+4,0,1);for(let i=0;i<n;i++){const e=nasce('osso',x+longe+i*.5,1+(i-1)*.7);e.st.stun=99;e.hp=e.maxHp=9999;}}''')
    dano = lambda: j('enemies.reduce((s,e)=>s+e.maxHp-e.hp,0)')
    for tipo, base in (('martelo', 20), ('arco', 25)):
        j(f'arma("{tipo}");zera()')
        passos = []
        for _ in range(4):
            # O empurrão afasta os alvos. Volta cada um ao lugar antes do próximo golpe.
            j('enemies.forEach((e,i)=>e.pos.set(.8+i*.5,0,1+(i-1)*.7))')
            antes = dano(); j('usa("basic")'); passos.append(j('p.obra.passo')); j.passo(j('p.obra.dur')+.15)
            assert dano() > antes, f'{tipo}: golpe {passos[-1]} sem dano'
        assert passos == [1, 2, 3, 1], passos
        for i in range(5):
            j(f'zera();p.pd.page[pedraTypes.indexOf("{tipo}")]={i};usa("q")')
            assert j('p.obra&&p.obra.id') == base+i, f'poder {base+i} não começou'
            assert j(f'X.ready[{base+i}]>S.time+2'), 'sem recarga'
            if base+i == 29:
                j.passo(.8); j('X.lock=0;usa("basic")')
            j.passo(3); d = dano(); print(base+i, j(f'pedraNames[{base+i}]'), round(d))
            assert d > 10, f'poder {base+i} sem dano'
            assert not j('p.obra') and j('p.speedMul') == 1, 'o gesto não terminou'
            j(f'usa("q")'); assert not j('p.obra'), 'a recarga foi ignorada'
        # Esquiva no meio do preparo cancela o contato
        j.passo(4)  # o Eclipse precisa acabar antes de medir
        j('zera();usa("basic")'); j.passo(.05); j('p.dash={t:.2,dx:0,dz:1}'); j.passo(.05)
        assert not j('p.obra'), 'a esquiva não interrompe'
        j.passo(.6); assert dano() == 0, 'golpe cancelado causou dano'
    # O martelo arremessado não pode ser usado até voltar
    j('arma("martelo");zera();p.pd.page[pedraTypes.indexOf("martelo")]=1;usa("q")'); j.passo(.55)
    assert j('armasNovas.longe(p)'), 'o martelo não saiu da mão'
    j('p.obra=null;X.lock=0;usa("basic")'); assert not j('p.obra'), 'golpeou sem o martelo'
    j.passo(2.5); assert not j('armasNovas.longe(p)'), 'o martelo não voltou'
    # Contra a parede: ninguém atravessa
    for i in (0, 4):
        j(f'zera(10,0);p.pd.page[pedraTypes.indexOf("martelo")]={i};usa("q")'); j.passo(1.5)
        assert not j('blocked(p.pos.x,p.pos.z,.1)'), 'o jogador entrou na parede'
    # Troca de arma no meio do golpe e trocas repetidas não deixam nada para trás
    j('zera();usa("basic")'); j.passo(.1); j('arma("arco")'); j.passo(.4); assert not j('p.obra&&p.obra.tipo!==p.weapon.type')
    j('zera(-1.5,0)'); j.passo(4); j.desenhar()
    antes = j('[renderer.info.memory.geometries,renderer.info.memory.textures,X.effects.length]')
    for _ in range(3):
        for tipo in ('martelo', 'arco'):
            for i in range(5):
                j(f'arma("{tipo}");zera();p.pd.page[pedraTypes.indexOf("{tipo}")]={i};usa("q")'); j.passo(1.1); j.desenhar()
    j('zera(-1.5,0)'); j.passo(6); j.desenhar()
    depois = j('[renderer.info.memory.geometries,renderer.info.memory.textures,X.effects.length]')
    print('memória', antes, depois); assert depois[2] == 0 and depois[0]-antes[0] < 25, 'efeitos ficaram na memória'
    # Elenco: qualquer personagem, qualquer arma, com os traços de cada um
    for quem in ('toran', 'lira', 'kael'):
        j(f'pedraVez(p,()=>{{scene.remove(p.mesh);p.mesh=pedraElenco.cria("{quem}");scene.add(p.mesh);p.mesh.add(p.shield);equipWeapon(p,p.weapons[0]);}})')
        for t in j('pedraTypes'):
            j(f'arma("{t}");zera(-1.5,3,1.4)'); j('usa("basic")'); j.passo(1.2)
            assert dano() > 0, f'{quem} com {t} não acerta'
    # Trocar de personagem várias vezes, como no menu, não acumula os traços
    j('globalThis.v0=[p.maxHp,p.speed];globalThis.troca=id=>{const m=p.mesh;p.mesh=pedraElenco.cria(id);pedraElenco.aplica(p);const r=[p.maxHp,+p.speed.toFixed(3)];p.mesh=m;return r;}')
    assert [j(f'troca("{i}")') for i in ('toran', 'toran', 'lira', 'kael', 'aventureiro')] == [[145, 7], [145, 7], [120, 7.56], [120, 7], [120, 7]]
    assert not j.erros, j.erros
print('OK')
