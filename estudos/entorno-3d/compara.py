"""Antes e depois lado a lado, a partir das fotos de ver.py e confere.py.   python compara.py pasta saida.jpg"""
import base64, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
P = Path(sys.argv[1]); u = lambda n: 'data:image/jpeg;base64,'+base64.b64encode((P/n).read_bytes()).decode()
linha = lambda s: ''.join(f'<div><img src="{u(f"{q}-{s}.jpg")}"><b>{t}</b></div>' for q, t in (('antes', 'Hoje'), ('depois', 'Novo')))
with sync_playwright() as a:
    b = a.chromium.launch(channel='chrome'); p = b.new_page(viewport=dict(width=2400, height=100))
    p.set_content('<style>body{margin:0;background:#0b0f12;display:grid;grid-template-columns:1fr 1fr;gap:8px;font:700 30px Segoe UI}div{position:relative}img{width:100%;display:block}b{position:absolute;left:16px;top:14px;color:#fff;background:#000a;padding:6px 16px;border-radius:6px}</style>'+''.join(map(linha, '145')))
    p.screenshot(path=sys.argv[2], type='jpeg', quality=88, full_page=True); b.close()
