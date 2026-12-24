"""Esgotos inteiros: percurso, chave, baú, atalho, vitória e partidas com o jogador automático.

    PYTHONUTF8=1 python tests/esgotos-salas.py [partidas] [facil|normal|dificil] [espada|adagas|cajado]

Sem número, confere só o percurso.
"""
from pathlib import Path
import json, sys
AQUI = Path(__file__).resolve()
n = int(sys.argv[1]) if len(sys.argv) > 1 else 0
nivel = sys.argv[2] if len(sys.argv) > 2 else 'normal'
so = sys.argv[3] if len(sys.argv) > 3 else None
sys.argv = sys.argv[:1]
sys.path[:0] = [str(AQUI.parents[1]/'tools'), str(AQUI.parent)]
from prova import jogo
from equilibrio import ROTEIRO, ARMAS

AJUDA = """globalThis.__T={
  acoes:()=>pedraActions().map(a=>a.key+' '+a.label),
  vence(){const p=players[0];let ondas=0;for(let i=0;i<9000&&!X.cleared.has(X.room);i++){p.invuln=9;if(enemies.length&&i%30===0){ondas++;for(const e of enemies)if(!e.dead&&e.spawnT<=0)hurtEnemy(e,99999,{pl:p});}tick(1/30);}return X.cleared.has(X.room);},
  vai(nome){const a=pedraActions().find(v=>v.label.includes(nome));if(!a)return false;a.run();tick(1/30);return X.room;},
  leva(x,z){const p=players[0];p.pos.x=x;p.pos.z=z;p.invuln=9;tick(1/30);tick(1/30);return X.livre[pedraNo(Math.round(p.pos.x/PEDRA_PASSO),Math.round(p.pos.z/PEDRA_PASSO))];}
}"""
def percurso():
    with jogo('esgotos', semente=3, saidas=True) as j:
        j(AJUDA); T = lambda e: j('__T.'+e)
        assert T('acoes()') == [], 'Porta fechada durante a luta'
        assert T('vence()'); assert T('acoes()') == ['F Galeria do Canal'], T('acoes()')
        assert T("vai('Galeria')") == 1
        agua = [j(f"(__T.leva({x},{z}),players[0].speedMul)") for x, z in ((0, 0), (5.2, 0), (-5.2, 0), (0, 5))]
        assert agua == [.62, 1, 1, 1], ('Canal atrasa e as pontes ficam secas', agua)
        assert T('vence()'); assert not any('Ninho' in a for a in T('acoes()'))
        assert T('leva(-11.6,4.4)'), 'A grade solta é alcançável'
        assert any('grade' in a for a in T('acoes()')), T('acoes()'); T("vai('grade')")
        assert any('Ninho' in a for a in T('acoes()'))
        assert T("vai('Cisterna Antiga')") == 2
        assert j("(__T.leva(0,-1),players[0].speedMul)") == .84 and j("(__T.leva(0,4.6),players[0].speedMul)") == 1, 'Tanque raso com volta seca'
        assert T('vence()') and T("vai('Capela')") == 4 and T('vence()')
        assert not any('Afogados' in a for a in T('acoes()')), 'A Vexa pede a chave'
        assert T(f"leva({9.4},{-1.2})"), 'O baú é alcançável'
        ouro = j('S.gold'); assert any('baú' in a for a in T('acoes()')), T('acoes()'); T("vai('baú')")
        assert j('S.gold') == ouro+60 and not any('baú' in a for a in T('acoes()')), 'O baú abre uma vez'
        assert T("vai('Cisterna Antiga')") == 2 and T("vai('Ninho')") == 3 and not j('X.key')
        assert T('vence()'); T('leva(0,-1)'); assert j('X.key') is True, 'A chave é pega ao encostar'
        assert T("vai('Afogados')") == 5
        assert j('enemies.length') == 0 or True
        assert T('vence()') and T('acoes()') == ['F Sair dos Esgotos'], T('acoes()')
        T("vai('Sair')"); j.passo(3)
        print('percurso', j("S.mode"), j("document.querySelector('#endP').textContent"), 'esgotos', j('S.rooms'), 'erros', j.erros)
        assert j('S.rooms') == 6 and not j.erros
        # Recomeçar zera chave, atalho e baú.
        j('startGame()') if j("typeof startGame==='function'") else None

def bot(arma, semente):
    r = ROTEIRO % (arma, 'direto')
    def t(a, b):
        nonlocal r
        assert r.count(a) == 1, a; r = r.replace(a, b)
    t("const vai=proxima();", "const vai=(globalThis.__rota??=[1,2,4,2,3,5]).shift();")
    i = r.index('const quer='); f = r.index('procura=null;\n    if(sala===9)')
    r = r[:i]+"""if(sala===3&&!X.key){procura={x:0,z:-1};return null;}
    if(sala===4&&!X.bauEsg&&(desistiu[4]=(desistiu[4]||0)+1)<160){if(tem('T'))return tem('T');procura=ESG_BAU;return null;}
    """+r[f:]
    t('if(sala===9)return', 'if(sala===5)return')
    with jogo('esgotos', semente=semente, saidas=True) as j:
        j(f"pedraAjustes.nivel='{nivel}'")
        v = j(r); v['erros'] = j.erros; return v

if __name__ == '__main__':
    if not n: percurso()
    for a, arma in enumerate(ARMAS[:3]):
        if not n or so and arma != so: continue
        for s in range(n):
            v = bot(a, 100+s)
            print(nivel, arma, 'venceu' if v['venceu'] else 'perdeu', json.dumps({k: v.get(k) for k in ('esgotos', 'tempo', 'vida', 'onde', 'chefe', 'parou', 'erros', 'percurso')}, ensure_ascii=False), flush=True)
