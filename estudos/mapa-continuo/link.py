"""Abre a cópia como o Léo abre, pelo arquivo e sem ajuda de teste, e joga alguns segundos em tempo real."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as a:
    b=a.chromium.launch(channel='chrome',args=['--use-angle=d3d11','--ignore-gpu-blocklist']);p=b.new_page(viewport=dict(width=1280,height=720));erros=[]
    p.on('pageerror',lambda e:erros.append(str(e)[:300]));p.on('console',lambda m:erros.append(m.text[:300]) if m.type=='error' else None)
    p.goto((Path(__file__).parent/f'{sys.argv[1]}.html').as_uri(),wait_until='commit');p.wait_for_timeout(45000);p.get_by_text('Começar',exact=True).click();p.wait_for_timeout(9000);p.keyboard.down('KeyW');p.wait_for_timeout(1500);p.keyboard.up('KeyW');p.mouse.click(700,300);p.wait_for_timeout(1500)
    p.screenshot(path=sys.argv[2],type='jpeg');print(p.url.split('/')[-1],'erros',erros);b.close()
