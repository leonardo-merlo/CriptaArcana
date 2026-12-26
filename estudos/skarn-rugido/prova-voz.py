"""Prova da voz do Skarn na cópia ligada, aberta por file:///: python prova-voz.py. Só com o navegador liberado."""
from pathlib import Path
import sys
COPIA = Path(__file__).resolve().parent/'copia'; sys.path.insert(0, str(COPIA/'tools'))
from prova import jogo
NOMES = {'desperta': 2, 'rugido': 2, 'brada': 3, 'agonia': 1, 'rosna': 3, 'sopro': 1}
with jogo('skarn', raiz=COPIA, semente=3) as j:
    r = j.page.evaluate('''async n=>__J(`(async n=>{await pedraFitasProntas;const o={};for(const k in n)for(let i=0;i<n[k];i++){
      const nome='skarn-'+k,d=(await pedraRende(nome,i)).getChannelData(0);let p=0,ini=-1;for(let q=0;q<d.length;q++){const a=Math.abs(d[q]);p=Math.max(p,a);if(ini<0&&a>.15)ini=q/44100;}
      o[nome+'-'+(i+1)]=[pedraFitas[nome]?.length===n[k],+p.toFixed(2),+ini.toFixed(2),+(d.length/44100).toFixed(2)];}return o;})(${JSON.stringify(n)})`)''', NOMES)
    origem = j.page.url
print(origem[:8]); [print(k, v) for k, v in r.items()]
assert origem.startswith('file:///') and all(v[0] and v[1] > .3 for v in r.values())
assert all(v[2] < .25 for k, v in r.items() if 'rosna' in k), 'Aviso atrasado'
print('Voz OK')
