"""Todos os sons: cada receita toca ao vivo e gravada, sem erro e sem sair muda, e nenhum nome é usado por dois sons sem querer.

    PYTHONUTF8=1 python tests/sons.py
    PAGINA=testar.html passa pelo que ainda espera o ok do Léo.
"""
from pathlib import Path
import re, sys
RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ/'tools'))
from prova import jogo

# Trocas feitas de propósito: o arquivo que vem depois vale.
TROCAS = {'arco-solta', 'corrente-gira'}
vistos, repetidos = {}, set()
for f in (RAIZ/'src').rglob('*.js'):
    for nome in re.findall(r"^\s*'([a-z0-9-]+)':\[\s*\.?\d", f.read_text(encoding='utf8'), re.M):
        if nome in vistos: repetidos.add(nome)
        vistos[nome] = f.name
assert repetidos <= TROCAS, f'Som com nome repetido: {repetidos-TROCAS}'

with jogo('expedicao', semente=3) as j:
    v = j.page.evaluate("""async()=>__J(`(async()=>{const ruins=[];let n=0;
      for(const nome in pedraReceitas){const [dur,,{v=1},receita]=pedraReceitas[nome];
        for(let i=0;i<v;i++)try{n++;
          const b=await pedraRende(nome,i),d=b.getChannelData(0);let pico=0;for(const x of d)pico=Math.max(pico,Math.abs(x));
          if(!(pico>.0005))ruins.push(nome+' mudo '+pico);
          const off=new OfflineAudioContext(1,44100,44100);receita(pedraMesa(off,off.destination,0,1.5,i+1));
        }catch(e){ruins.push(nome+' '+e.message);}
      }
      return {n,ruins};})()`)""")
print(v)
assert v['n'] > 100 and not v['ruins']
print('Sons OK')
