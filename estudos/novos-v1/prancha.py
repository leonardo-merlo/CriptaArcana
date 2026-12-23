"""Fotografa os estudos novos-v1. Uso: python estudos/novos-v1/prancha.py <raiz com index.html> <pasta de saída> [quais]
Não altera o jogo. raiz deve ser uma cópia separada, já montada pelo build."""
from pathlib import Path
import sys
aqui = Path(__file__).resolve().parent
sys.path.insert(0, str(aqui.parents[1]/'tools'))
from prova import jogo
raiz, saida = Path(sys.argv[1]), Path(sys.argv[2])
quais = sys.argv[3:] or ['perto', 'grupo', 'martelo', 'arco', 'lanca', 'foice']
POSES = '''
globalThis.B=travGuarda;
globalThis.Q=(...a)=>{const v=Estudo.P(...a);return [[0,v],[1,v]];};
globalThis.parado={
 martelo:o=>Q(B,{p:[0,-.06,0],t:[.05,.25,0],M:[.66,.92,.2],g:[.2,.97,.05],f:[.1,0,1],O:[-.5,.98,.2],a:[.1,-.12],b:[-.08,.14]},o),
 arco:o=>Q(B,{p:[0,-.06,0],t:[.05,.35,0],M:[.42,.86,.12],g:[.2,-.95,.2],f:[0,0,1],O:[-.5,1.05,.34],e:[.12,1,.05],ef:[-.5,0,.85],a:[.08,-.14],b:[-.06,.16]},o),
 cajado:o=>[[0,magoGuarda],[1,magoGuarda]],
 lanca:o=>Q(B,{p:[0,-.08,0],t:[.06,.4,0],M:[.44,1.05,.12],g:[.1,.98,.16],f:[0,0,1],O:[-.36,.95,.3],a:[.1,-.18],b:[-.08,.18]},o),
 foice:o=>Q(B,{p:[0,-.08,0],t:[.06,.3,0],M:[.52,.95,.24],g:[.3,.92,.1],f:[0,0,1],O:[-.46,1.02,.3],a:[.1,-.16],b:[-.08,.18]},o),
 espada:o=>[[0,travGuarda],[1,travGuarda]]};
'''
with jogo(raiz=raiz) as j:
    j.page.evaluate('s=>window.__J(s)', (aqui/'estudo.js').read_text(encoding='utf8').replace('/* @elenco2 */', (aqui/'elenco2.js').read_text(encoding='utf8')))
    j(POSES)
    j.limpar()
    j('p.mesh.visible=p.ring.visible=p.aimRing.visible=false')
    trio = [('toran', 'martelo', .375), ('lira', 'arco', .285), ('kael', 'cajado', .295)]
    trio += [('grum', 'martelo', .385), ('nix', 'foice', .28), ('brasa', 'lanca', .345)]
    CORRENTE = "Estudo.vivos.filter(h=>h.arm==='foice').forEach(h=>{const v=new THREE.Vector3(0,-.317,0);h.mesh.getObjectByName('freeElbow').localToWorld(v);Estudo.corrente(v.toArray(),[v.x-.12,.42,v.z+.12],0)});"
    trio = [t for t in trio if 'perto' in quais or t[0] in quais]
    if trio:
        q = []
        for nome, arma, o in trio:
            j(f"Estudo.limpa();globalThis.h=Estudo.heroi('{nome}','{arma}',0,0,0,parado.{arma}({o}));"+CORRENTE)
            for ang, d, alto in [(18, 4.6, .16), (180, 4.6, .3), (8, 2.2, .06)]:
                j.camera('({x:0,z:0})', ang, d, alto, 1.62 if d < 3 else 1.12); j.desenhar()
                q.append((f'{nome} {ang}', j._quadro((370, 0, 540, 720), 540)))
        j.folha(str(saida/f'perto-{trio[0][0]}.jpg'), q, 3)
        for n, f in q: (saida/(n.replace(' ', '-')+'.jpg')).write_bytes(f)
    if 'grupo' in quais:
        j("""Estudo.limpa();[['aventureira','espada',-3.6,.302],['toran','martelo',-1.2,.375],['lira','arco',1.2,.285],['kael','cajado',3.6,.295]].forEach(([n,a,x,o])=>Estudo.heroi(n,a,x,2.4,.35,parado[a](o)));
          [['pr_guarda',-3.6],['pr_besteiro',-1.2],['mago',1.2],['osso',3.6]].forEach(([t,x])=>{const e=nasce(t,x,-1.4);e.st.stun=99;});""")
        j('for(let i=0;i<50;i++)tick(.05);p.mesh.visible=p.ring.visible=p.aimRing.visible=false;p.pos.set(0,0,1);snapCam();for(const e of enemies)e.bar.style.display="none"')
        j.camera(None); j.foto(str(saida/'grupo.jpg'))
        j('renderer.setPixelRatio(2);renderer.setSize(innerWidth,innerHeight)')
        j.desenhar(); (saida/'grupo-perto.jpg').write_bytes(j._quadro((380, 130, 520, 330), 1560))
    if 'elenco' in quais:
        j("""Estudo.limpa();[['toran','foice',.375],['kael','martelo',.295],['aventureira','lanca',.302],['grum','cajado',.385],['nix','martelo',.28],['lira','espada',.285],['brasa','arco',.345]].forEach(([n,a,o],i)=>Estudo.heroi(n,a,(i-3)*1.75,i%2?1.2:2.8,.3,parado[a](o)));"""+CORRENTE)
        j('for(let i=0;i<20;i++)tick(.05);p.mesh.visible=p.ring.visible=p.aimRing.visible=false;p.pos.set(0,0,1);snapCam()')
        j('renderer.setPixelRatio(3);renderer.setSize(innerWidth,innerHeight)')
        j.camera(None); j.desenhar(); (saida/'elenco.jpg').write_bytes(j._quadro((450, 206, 400, 150), 1600))
    arm = [q for q in quais if q in ('martelo', 'arco', 'lanca', 'foice')]
    if arm:
        j((aqui/'cenas.js').read_text(encoding='utf8'))
        j('renderer.setPixelRatio(1.5);renderer.setSize(innerWidth,innerHeight)')
        for a in arm:
            for k in range(6 if a in ('lanca', 'foice') else 5):
                j(f"cena('{a}',{k})")
                j.camera('({x:0,z:0})', 0, 7.2 if k == 4 or (k and a in ('lanca', 'foice')) else 5.6, .72 if k else .3, 1 if k else 1.15)
                j.desenhar(); (saida/f'{a}-{k}.jpg').write_bytes(j._quadro((280, 110, 720, 480) if a in ('lanca', 'foice') else (280, 0, 720, 720), 720))
        j.folha(str(saida/f'folha-{arm[0]}.jpg'), [(f'{a} {k}', saida/f'{a}-{k}.jpg') for a in arm for k in range(6 if a in ('lanca', 'foice') else 5)], 6)
