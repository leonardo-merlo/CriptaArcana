"""Semente da expedição: a mesma repete a partida, outra muda as salas.

    PYTHONUTF8=1 python tests/semente.py
"""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'tools'))
from prova import jogo

with jogo() as j:
    assert j('JSON.stringify(X.ondas)===JSON.stringify(pedraSorteiaOndas(X.semente))'), 'As ondas saem da semente'
    assert j("Array.from({length:200},(_,s)=>JSON.stringify(pedraSorteiaOndas(s))===JSON.stringify(pedraSorteiaOndas(s))).every(Boolean)")
    # Toda alternativa escrita precisa aparecer em alguma partida.
    assert j("(()=>{const o=Array.from({length:400},(_,s)=>pedraSorteiaOndas(s*7919));"
             "return pedraWaves.every((sala,i)=>sala.every((v,k)=>!Array.isArray(v)||v.every(a=>o.some(x=>x[i][k]===a))));})()"), 'Nenhuma alternativa fica de fora'
    variadas = j("new Set(Array.from({length:400},(_,s)=>JSON.stringify(pedraSorteiaOndas(s*7919)))).size")
    assert variadas > 100, f'As partidas variam: {variadas}'
print('Semente OK ·', variadas, 'partidas diferentes em 400')
