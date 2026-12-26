"""Abre uma página muitas vezes, uma por vez, e conta quantas a parte 3D do Chrome cai. Guarda o registro da queda.
    PYTHONUTF8=1 python estudos/skarn-prova/aberturas.py arquivo.html nome vezes [para]     "para" encerra na primeira queda
Separa os três casos: "caiu" (o processo de vídeo do Chrome), "vazia" (página viva, cenário fora da câmera) e "aberta".
O jogo roda normalmente, desenhando, como quem joga. PARADO=1 não desenha depois de abrir, como nas primeiras séries.
"""
import json, os, re, shutil, struct, sys, tempfile, time
from pathlib import Path
RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ/'tools'))
from playwright.sync_api import sync_playwright
from prova import vaga

def onde(dump):
    """Peça e posição em que o processo caiu, lidas do minidump."""
    b = dump.read_bytes()
    if b[:4] != b'MDMP': return None
    n, d = struct.unpack_from('<II', b, 8); mods = []; cod = end = 0
    for i in range(n):
        tipo, _, rva = struct.unpack_from('<III', b, d+12*i)
        if tipo == 4:
            for k in range(struct.unpack_from('<I', b, rva)[0]):
                base, tam, _, _, nome = struct.unpack_from('<QIIII', b, rva+4+108*k)
                t = struct.unpack_from('<I', b, nome)[0]; mods.append((base, tam, b[nome+4:nome+4+t].decode('utf-16le').split('\\')[-1]))
        if tipo == 6: cod, _, _, end = struct.unpack_from('<IIQQ', b, rva+8)
    return hex(cod), next((f'{m}+{end-base:#x}' for base, tam, m in mods if base <= end < base+tam), hex(end))

def main(arquivo, nome, vezes, para=False):
    h = Path(arquivo).read_text(encoding='utf8'); fim = 'requestAnimationFrame(frame);'; i = h.rindex(fim)
    h = h[:i]+("DBG.steps=0;DBG.noRender=true;" if os.getenv('PARADO') else "")+"window.__cena=()=>({cam:Math.round(camera.position.length()),tri:renderer.info.render.triangles,modo:S.mode});window.__cai=()=>renderer.getContext().isContextLost();window.__pronto=true;"+h[i:]
    h = h.replace('!sessionStorage.acbDeNovo', 'false')
    saida = RAIZ/'estudos/skarn-prova/quedas'; saida.mkdir(exist_ok=True); reg = saida/'aberturas.jsonl'
    pasta = Path(tempfile.mkdtemp(prefix='cripta-abre-')); (pasta/'p.html').write_text(h, encoding='utf8'); quedas = 0
    for v in range(1, vezes+1):
        perfil = pasta/f'perfil{v}'; t = time.time(); r = 'aberta'; dumps = []; cenas = []
        with vaga(), sync_playwright() as a:
            c = a.chromium.launch_persistent_context(str(perfil), channel='chrome', viewport={'width': 1280, 'height': 720}, ignore_default_args=['--disable-breakpad'],
                args=['--enable-unsafe-swiftshader', '--use-angle=d3d11', '--ignore-gpu-blocklist'])
            p = c.pages[0]; perdeu = []
            p.on('console', lambda m: perdeu.append(1) if 'CONTEXT_LOST' in m.text or 'Context Lost' in m.text else None)
            try:
                p.goto((pasta/'p.html').as_uri()+'?sala&expedicao&geleira&skarn', wait_until='commit', timeout=90000)
                p.wait_for_function('window.__pronto===true', timeout=90000); p.wait_for_timeout(700); cenas = []
                for _ in range(4): cenas.append(p.evaluate('__cena()')); p.wait_for_timeout(1000)
                if perdeu or p.evaluate('__cai()'): r = 'caiu'
                elif not os.getenv('PARADO') and any(not c['cam'] or c['cam'] > 500 or c['tri'] < 1000 for c in cenas): r = 'vazia'; p.screenshot(path=str(saida/f'{nome}-{v}.jpg'), type='jpeg')
                elif v == 1: p.screenshot(path=str(saida/f'{nome}-1.jpg'), type='jpeg')
            except Exception as e: r = 'caiu' if perdeu else 'nao abriu: '+str(e)[:80]
            c.close()
        for f in perfil.rglob('*.dmp'):
            alvo = saida/f'{nome}-{v}-{f.name[:8]}.dmp'; shutil.copy(f, alvo); dumps.append(onde(alvo))
        shutil.rmtree(perfil, ignore_errors=True); quedas += r != 'aberta'
        with reg.open('a', encoding='utf8') as f: f.write(json.dumps({'versao': nome, 'vez': v, 'fim': r, 'seg': round(time.time()-t), 'onde': dumps, 'cenas': [[c['cam'], c['tri'], c['modo']] for c in cenas], 'hora': time.strftime('%d/%m %H:%M')}, ensure_ascii=False)+'\n')
        if r != 'aberta': print(nome, v, r, dumps, flush=True)
        if quedas and para: break
    shutil.rmtree(pasta, ignore_errors=True); print(f'{nome}: {quedas} falhas em {v}')
if __name__ == '__main__': main(sys.argv[1], sys.argv[2], int(sys.argv[3]), 'para' in sys.argv)
