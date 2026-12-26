"""Joga a Cisterna dos Afogados do começo ao fim com o jogador automático de equilibrio.py.

    PYTHONUTF8=1 python tests/esgotos.py [amostras] [facil|normal|dificil] [espada|adagas|cajado]

Mostra também quanto cada inimigo e cada golpe da Vexa tirou de vida.
"""
from pathlib import Path
import json, os, sys
AQUI = Path(__file__).resolve()
n = int(sys.argv[1]) if len(sys.argv) > 1 else 1
nivel = sys.argv[2] if len(sys.argv) > 2 else 'normal'
so = sys.argv[3] if len(sys.argv) > 3 else None
sys.argv = sys.argv[:1]
sys.path[:0] = [str(AQUI.parents[1]/'tools'), str(AQUI.parent)]
from prova import jogo
from equilibrio import ROTEIRO, ARMAS

if __name__ == '__main__':
    for s in range(n):
        for arma in range(3):
            if so and ARMAS[arma] != so: continue
            with jogo(os.environ.get('ESGOTOS_MODO', 'esgotos'), semente=100+s, saidas=True) as j:
                j(f"pedraAjustes.nivel='{nivel}'")
                # Soma o dano pelo inimigo que estava batendo em cada passo.
                r = j((ROTEIRO % (arma, 'direto')).replace('if(sala===9)return', 'if(tem("F"))return').replace('tick(.05);', "{const h=p.hp;tick(.05);if(p.hp<h){const q=enemies.filter(e=>e.acao?.bateu&&e.acao.desde<.4||e.acao?.correndo).map(e=>e.acao.nome).join('+')||'outro';const d=globalThis.__d??={};d[q]=(d[q]||0)+Math.round(h-p.hp);}if(!globalThis.__c&&X.boss)globalThis.__c=[Math.round(S.time),Math.round(p.hp)];}"))
                print(nivel, ARMAS[arma], 'venceu' if r['venceu'] else 'perdeu', f"{r['tempo']}s vida {r['vida']} chefe {r['chefe']}%",
                      'chegou ao chefe (s, vida):', j('globalThis.__c'), json.dumps(j('globalThis.__d')), flush=True)
