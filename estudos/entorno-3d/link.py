"""Abre a página como o Léo abre, pelo arquivo e sem ajuda de teste, joga alguns segundos e troca o entorno com a tecla O.
python link.py pasta"""
import sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as a:
    b = a.chromium.launch(channel='chrome', args=['--use-angle=d3d11', '--ignore-gpu-blocklist']); p = b.new_page(viewport=dict(width=1280, height=720)); erros = []; t = time.time()
    p.on('pageerror', lambda e: erros.append(str(e)[:300])); p.on('console', lambda m: erros.append(m.text[:300]) if m.type == 'error' else None)
    p.goto((Path(__file__).parent/'floresta-nova.html').as_uri(), wait_until='commit'); c = p.get_by_text('Começar', exact=True); c.wait_for(timeout=100000); print('abriu em', round(time.time()-t), 's'); p.wait_for_timeout(1500); c.click(); p.wait_for_timeout(6000)
    p.keyboard.down('KeyW'); p.wait_for_timeout(1200); p.keyboard.up('KeyW'); p.screenshot(path=sys.argv[1]+'/link-novo.jpg', type='jpeg'); p.keyboard.press('KeyO'); p.wait_for_timeout(900); p.screenshot(path=sys.argv[1]+'/link-hoje.jpg', type='jpeg'); p.keyboard.press('KeyO'); p.wait_for_timeout(400)
    print(p.url.split('/')[-1], 'erros', erros); b.close()
