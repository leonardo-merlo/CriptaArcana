"""Recorta os ícones dos poderes a partir das referências aprovadas em docs/referencias.

Uso: python tools/icones.py            grava assets/icones/poder-N.webp
     python tools/icones.py folha.jpg  grava também uma folha para conferir
"""
from pathlib import Path
import base64, sys
from playwright.sync_api import sync_playwright

RAIZ = Path(__file__).resolve().parents[1]
LADO = 144
# folha, x, y e lado do quadrado, na ordem de pedraNames
RECORTES = [
    ('espada', 468, 72, 140), ('espada', 440, 350, 160), ('espada', 432, 655, 175), ('espada', 470, 905, 180), ('espada', 415, 1140, 215),
    ('adagas', 448, 72, 150), ('adagas', 445, 385, 150), ('adagas', 398, 630, 110), ('adagas', 523, 948, 78), ('adagas', 350, 1255, 260),
    ('grimorio', 470, 10, 200), ('grimorio', 508, 330, 160), ('grimorio', 488, 650, 170), ('grimorio', 465, 925, 190), ('grimorio', 522, 1224, 138),
]

def main(folha=None):
    destino = RAIZ / 'assets/icones'
    destino.mkdir(parents=True, exist_ok=True)
    fontes = {n: 'data:image/png;base64,' + base64.b64encode((RAIZ / f'docs/referencias/poderes-{n}-v2.png').read_bytes()).decode() for n in ('espada', 'adagas', 'grimorio')}
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome')
        pg = b.new_page(viewport={'width': 5 * 200, 'height': 3 * 200})
        dados = pg.evaluate('''async([f,rs,l])=>{const im={};for(const k in f){im[k]=new Image();im[k].src=f[k];await im[k].decode();}
          return rs.map(([n,x,y,d])=>{const c=document.createElement('canvas');c.width=c.height=l;const g=c.getContext('2d');
            g.imageSmoothingQuality='high';g.filter='saturate(1.15) contrast(1.08) brightness(1.08)';g.drawImage(im[n],x,y,d,d,0,0,l,l);return c.toDataURL('image/webp',.86)})}''', [fontes, RECORTES, LADO])
        for i, d in enumerate(dados):
            (destino / f'poder-{i}.webp').write_bytes(base64.b64decode(d.split(',')[1]))
        if folha:
            pg.set_content('<body style="margin:0;background:#101522;display:grid;grid-template-columns:repeat(5,200px)">' + ''.join(f'<img src="{d}" style="width:190px;margin:5px">' for d in dados))
            pg.screenshot(path=folha, type='jpeg', quality=88)
        b.close()
    print(f'{len(dados)} ícones, {sum(len(d) for d in dados) // 1365} KB')

if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else None)
