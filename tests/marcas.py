"""Nenhuma dificuldade mostra no chão onde o golpe vai cair, e todo golpe avisa com som antes do contato.

    PYTHONUTF8=1 python tests/marcas.py [prisao|esgotos|geleira|deserto] [facil|normal|dificil]     PAGINA=outra.html confere outra página
Só vale para o testar.html: o index.html ainda mostra as marcas no Fácil.
"""
from pathlib import Path
import json, os, sys
os.environ.setdefault('PAGINA', 'testar.html')
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'tools'))
from prova import jogo

# Sala, inimigos comuns com as distâncias do alvo, e golpes de chefe pedidos um a um.
CASOS = {
    'prisao': (2, {'osso': [1.8], 'pr_guarda': [1.4], 'preso': [4], 'mago': [8], 'pr_besteiro': [8]},
               {'carrasco': (1, 'esmagar ceifa racha'), 'chaves': (3, 'varredura vaivem martelo reves leque chamada investida ondas soco salto')}),
    'esgotos': (2, {'rato': [2.5], 'afogado': [2], 'escafandro': [2, 7]}, {'vexa': (2, 'vx-mordida vx-patada vx-rabada vx-bote vx-corrida vx-chamado vx-mergulho')}),
    'geleira': (3, {'lobo': [3], 'espirito': [2.2, 7], 'estilhaco': [1.5], 'yeti': [2.5, 7]}, {'skarn': (2, 'sk-garra sk-esmaga sk-mordida sk-sopro sk-chuva sk-cauda sk-mergulho')}),
    'deserto': (4, {'escaravelho': [1.8, 5], 'escorpiao': [2.5, 6], 'mumia': [2.3, 5.5], 'sacerdote': [2, 7]}, {'farao': (2, 'ra-cajado ra-bate ra-garra ra-gira ra-raio ra-areia')}),
}
# O que fica, porque é a própria coisa: o corpo sob o gelo, a sombra do pingente que cai, a cura do sacerdote, os grãos da coluna de areia e as bolhas.
FICA = {'sk-chuva', 'sk-mergulho', 'des-rito', 'ra-areia', 'vx-mergulho', 'vx-chamado', 'chamada'}
PREPARA = r"""
globalThis.T={sons:[],chao:{},mudos:{},golpes:{}};
pedraSom=(o=>(n,op)=>{T.sons.push([n,S.time]);return o(n,op);})(pedraSom);
T.arma=e=>e.acao?!e.acao.bateu&&e.acao.nome:e.technique?!e.technique.struck&&!e.technique.recover&&'corte':e.prep||e.wind>0?'preparo':false;
// 0xc8f04a é a poça de veneno do Escorpião, perigo que já está no piso.
emit=(o=>(x,y,z,...r)=>{const e=T.e,n=e&&!T.contato&&T.arma(e);if(n&&r[0]!==0xc8f04a&&y<.35&&Math.hypot(x-e.pos.x,z-e.pos.z)>e.r+1.6)T.nota(n,'partículas de '+T.quem());return o(x,y,z,...r);})(emit);
// Nome das funções que pediram as partículas, para separar o golpe do ambiente da sala.
T.quem=()=>[...new Error().stack.matchAll(/at (?:Object\.)?([\w$.<>-]+) /g)].map(m=>m[1]).filter(n=>!/^(T\.|emit|window\.__J|eval|Scene\.|pedraJoint|pedraFx$|globalThis|tick)/.test(n)).slice(0,4).join('<');
// Quem pôs cada desenho no chão. Ambiente da sala, bola que acabou de cair, maré, chegada de inimigo, corte que já acertou e água onde a Vexa pula não são aviso de golpe.
T.fora=q=>/R\.tick|ambient|spawnEnemy|updProjs|esgMareTick|esgVenenoTick|updateTechnique|esgRespinga/.test(q);
scene.add=(o=>(...L)=>{for(const m of L)m.userData.de=T.quem();return o(...L);})(scene.add.bind(scene));
T.nota=(n,q)=>{if(T.fora(q))return;const k=T.nivel+' '+T.e.type+' '+n+': '+q;T.chao[k]=(T.chao[k]||0)+1;};
// Peças deitadas no piso, visíveis, fora do corpo do inimigo e do herói.
T.planas=()=>{const L=[],v=new THREE.Vector3();for(const o of scene.children){if(o===roomGroup||enemies.some(e=>e.mesh===o)||players.some(p=>p.mesh===o))continue;
  o.traverseVisible(m=>{if(!m.isMesh||!m.material||m.isInstancedMesh||m.material.opacity<.02||m.visible===false)return;m.geometry.boundingBox||m.geometry.computeBoundingBox();const b=m.geometry.boundingBox;
    if(b.max.y-b.min.y<.03&&m.getWorldPosition(v).y<.3&&Math.max((b.max.x-b.min.x)*m.scale.x,(b.max.z-b.min.z)*m.scale.z)>.6){m.userData.de=o.userData.de;L.push(m);}});}
  // A mira do Arqueiro é filha do corpo.
  for(const e of enemies)if(e.mesh.userData.aim?.visible)L.push(e.mesh.userData.aim);return L;};
T.roda=(nivel,tipo,dist,seg,golpe,fase)=>{
  pedraAjustes.nivel=nivel;T.nivel=nivel;
  const limpa=()=>{for(const e of enemies){clearTechnique(e);scene.remove(e.mesh);e.bar.remove();if(e.line)scene.remove(e.line);}enemies.length=0;};
  // Dá tempo de sumir o que o golpe anterior deixou, com um inimigo parado para a sala não fechar.
  T.e=null;limpa();const q0=nasce(tipo,0,-7);for(let i=0;i<90;i++){q0.atk=99;q0.hp=q0.maxHp;players[0].invuln=9999;tick(1/30);}limpa();
  const p=players[0],e=nasce(tipo,0,-3);T.e=e;P=p;e.atk=golpe?99:0;e.chegou=e.levantou=true;e.phase=fase;e.face=e.mesh.rotation.y=0;e.bola=1;if(tipo==='sacerdote')e.rito=0;
  const poe=()=>{p.pos.set(0,0,-3+dist);p.invuln=9999;p.hp=p.maxHp;e.hp=e.maxHp;};poe();
  if(golpe)GIGANTE_GOLPES[golpe](e,{ux:0,uz:1,dist,slow:1});
  const vistas=new Set(T.planas());let ini=S.time,antes=null;
  for(let i=0;i<seg*30;i++){
    poe();T.contato=false;const n0=T.arma(e),et0=e.acao?.etapa||e.technique;if(n0&&et0!==antes){ini=S.time;antes=et0;}
    tick(1/30);const n1=T.arma(e),et1=e.acao?.etapa||e.technique;
    // Contato: estava armando a mesma etapa e deixou de armar. O som do contato sai neste mesmo passo e não conta.
    const bateu=n0&&(!n1||et1!==et0)&&!e.dead;
    if(bateu&&n0!=='cansaco'){const k=tipo+' '+n0+(e.acao?.i?' etapa '+(e.acao.i+1):'');T.golpes[k]=(T.golpes[k]||0)+1;
      if((et0?.areas?.length||!e.acao&&!et0?.areas)&&!T.sons.some(([,t])=>t>=ini-.05&&t<S.time-.2))T.mudos[nivel+' '+k]=(T.mudos[nivel+' '+k]||0)+1;}
    T.suja||=bateu;
    // As marcas ficam pelo menos 0,4 s: olhar a cada três passos basta. Logo depois de um contato, só anota o que já existe.
    if(i%3===0){for(const m of T.planas())if(!vistas.has(m)){vistas.add(m);if(n0&&n1&&!T.suja)T.nota(n1,'desenho '+'de '+(m.userData.de||'?'));}T.suja=false;}
    if(golpe&&!e.acao)break;if(e.dead||enemies.length>5)break;
  }
};0
"""
NIVEIS = [n for n in ('facil', 'normal', 'dificil') if n in sys.argv] or ['facil', 'normal', 'dificil']
def confere(regiao):
    sala, comuns, chefes = CASOS[regiao]
    with jogo(semente=5) as j:
        j(PREPARA)
        if regiao != 'prisao': j(f"pedraRegiao('{regiao}')")
        j(f"X.cleared=new Set(pedraRooms.keys());X.ev=X.luta=X.resto=null;X.cellTimer=Infinity;pedraEnter({sala},true);X.lock=0;X.cleared.delete({sala});X.wave=9;0")
        for nivel in NIVEIS:
            for tipo, distancias in comuns.items():
                for d in distancias: j(f"T.roda('{nivel}','{tipo}',{d},5)")
            for tipo, (fase, nomes) in chefes.items():
                for n in nomes.split(): j(f"T.roda('{nivel}','{tipo}',{4},9,'{n}',{fase})")
        r = j('({chao:T.chao,mudos:T.mudos,golpes:T.golpes})')
    ruins = {k: v for k, v in r['chao'].items() if not any(f' {f}:' in k for f in FICA)}
    print(regiao, 'golpes vistos:', json.dumps(r['golpes'], ensure_ascii=False))
    print(regiao, 'fica:', sorted(set(r['chao'])-set(ruins)))
    print(regiao, 'marcas:', json.dumps(ruins, ensure_ascii=False, indent=1))
    print(regiao, 'sem som de aviso:', json.dumps(r['mudos'], ensure_ascii=False, indent=1))
    return ruins, r['mudos']

if __name__ == '__main__':
    falhas = [f for regiao in [a for a in sys.argv[1:] if a in CASOS] or CASOS for f in confere(regiao) if f]
    assert not falhas, 'Há marca no chão ou golpe mudo'
    print('Marcas OK')
