"""Bancada de prova. Abre o jogo gerado no Chrome, dá acesso ao escopo interno e monta folhas de quadros.

Uso em um roteiro:
    import sys; sys.path.insert(0, 'tools')
    from prova import jogo
    with jogo() as j:                       # expedição. jogo('sala') abre a sala de teste, jogo('') a campanha
        j('p.invuln=999')                   # executa no escopo do módulo do jogo e devolve o valor
        j.limpar(); j('nasce("osso",0,-3)')
        j.passo(.5)                         # avança o relógio da simulação, em segundos
        j.sequencia('saida.jpg', [0,.1,.2], foco='main')  # folha com um quadro por instante
Nada é gravado no projeto: o caminho de saída é sempre escolhido por quem chama.
"""
from contextlib import contextmanager
from pathlib import Path
import base64, os, tempfile, time
from playwright.sync_api import sync_playwright

RAIZ = Path(__file__).resolve().parents[1]
class Jogo:
    def __init__(self, page, erros):
        self.page, self.erros = page, erros
    def __call__(self, codigo):
        return self.page.evaluate('s=>{const r=window.__J(s);return r===undefined||(typeof r==="object"&&r!==null&&!Array.isArray(r)&&Object.getPrototypeOf(r)!==Object.prototype)?null:r}', codigo)
    def passo(self, segundos, dt=1/60):
        """Avança a simulação sem desenhar."""
        self(f'for(let i=0;i<{max(1,round(segundos/dt))};i++)tick({dt})')
    def limpar(self, sala=0):
        """Sala vazia e concluída, herói no centro, sem ondas nem título."""
        self(f'''for(const e of enemies){{clearTechnique(e);scene.remove(e.mesh);e.bar.remove();if(e.line)scene.remove(e.line);}}
          enemies.length=0;X.cleared=new Set([0,1,2,3,4,5,6,7,8,9]);X.ready.fill(0);X.lock=0;X.feitos.add('ronda').add('batida');pedraEnter({sala});
          players[0].invuln=9999;players[0].mana=100;''')
        self.passo(.5)
        self.page.evaluate("document.querySelector('#banner')?.classList.remove('go')")
    def camera(self, foco=None, angulo=0, dist=7, alto=.5, y=1):
        """foco=None usa a câmera de partida. Senão, expressão com .x e .z para inspecionar de perto."""
        self.foco = None if foco is None else (foco, angulo, dist, alto, y)
    foco = None
    def desenhar(self):
        f = self.foco
        if f:
            foco, a, d, alto, y = f
            self(f'''{{const t={foco},a={a}*Math.PI/180;camera.position.set(t.x+{d}*Math.sin(a),{y}+{d}*{alto},t.z+{d}*Math.cos(a));camera.lookAt(t.x,{y},t.z);}}''')
        self('renderer.render(scene,camera)')
    def foto(self, caminho, recorte=None, interface=False):
        """Captura. recorte=(x,y,w,h) em pixels. interface=False mostra só a cena 3D."""
        self.desenhar()
        Path(caminho).parent.mkdir(parents=True, exist_ok=True)
        if interface:
            self.page.screenshot(path=caminho, quality=92, clip=recorte and dict(zip(('x','y','width','height'), recorte)))
        else:
            Path(caminho).write_bytes(self._quadro(recorte))
    def _quadro(self, recorte=None, largura=None):
        x, y, w, h = recorte or (0, 0, 1280, 720)
        dados = self.page.evaluate('''([x,y,w,h,l])=>{__game.render();const s=__game.renderer.domElement,k=s.width/innerWidth,c=document.createElement('canvas');
          c.width=l||w;c.height=Math.round(c.width*h/w);c.getContext('2d').drawImage(s,x*k,y*k,w*k,h*k,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.92)}''',
          [x, y, w, h, largura])
        return base64.b64decode(dados.split(',')[1])
    def sequencia(self, caminho, instantes, recorte=None, colunas=4, largura=420, antes=None):
        """Folha com um quadro por instante, em segundos a partir de agora. antes=código executado a cada passo."""
        quadros, agora = [], 0
        for t in instantes:
            while agora < t - 1e-6:
                if antes: self(antes)
                self('tick(1/60)'); agora += 1/60
            self.desenhar()
            quadros.append((f'{t:.2f} s', self._quadro(recorte, largura)))
        self.folha(caminho, quadros, colunas)
    def folha(self, caminho, quadros, colunas=4):
        """Junta [(legenda, jpg em bytes ou caminho)] em uma imagem só."""
        itens = [[n, base64.b64encode(q if isinstance(q, bytes) else Path(q).read_bytes()).decode()] for n, q in quadros]
        dados = self.page.evaluate('''async([itens,col])=>{const im=await Promise.all(itens.map(async([n,d])=>{const i=new Image();i.src='data:image/jpeg;base64,'+d;await i.decode();return i}));
          const w=Math.max(...im.map(i=>i.width)),h=Math.max(...im.map(i=>i.height)),c=document.createElement('canvas'),g=c.getContext('2d');
          c.width=col*w;c.height=Math.ceil(im.length/col)*h;g.font='bold 15px sans-serif';
          im.forEach((m,i)=>{const x=i%col*w,y=Math.floor(i/col)*h;g.drawImage(m,x,y);g.fillStyle='#000a';g.fillRect(x,y,g.measureText(itens[i][0]).width+14,22);g.fillStyle='#ffd98a';g.fillText(itens[i][0],x+7,y+16)});
          return c.toDataURL('image/jpeg',.9)}''', [itens, colunas])
        Path(caminho).parent.mkdir(parents=True, exist_ok=True)
        Path(caminho).write_bytes(base64.b64decode(dados.split(',')[1]))

# No jogo as saídas são portas que se atravessa andando, e disso cuidam jornada.py, manetes.py e esgotos-portas.py.
# Os roteiros que saltam de sala por tecla ligam isto, que devolve às saídas as teclas F, V, B e C.
SAIDAS = """{const antes=pedraActions;pedraActions=()=>[...antes(),...(portasLivres()?pedraDestinos(X.room):[]).filter(d=>!d.trancada)
  .map((d,k)=>({key:'FVBC'[k],label:d.dest<0?d.nome:esgotos?d.nome:(d.dest+1)+' '+pedraRooms[d.dest],run:d.run}))];}"""

@contextmanager
def vaga(limite=3):
    """No máximo três navegadores ao mesmo tempo nesta máquina, mesmo com vários roteiros rodando."""
    import msvcrt
    while True:
        for n in range(limite):
            f = open(Path(tempfile.gettempdir())/f'cripta-prova-{n}.lock', 'a+')
            f.seek(0)
            try:
                msvcrt.locking(f.fileno(), msvcrt.LK_NBLCK, 1)
            except OSError:
                f.close(); continue
            try:
                yield
            finally:
                f.seek(0); msvcrt.locking(f.fileno(), msvcrt.LK_UNLCK, 1); f.close()
            return
        time.sleep(1)

@contextmanager
def jogo(modo='expedicao', raiz=RAIZ, semente=None, tamanho=(1280, 720), saidas=False):
    raiz = Path(raiz)
    with vaga(), sync_playwright() as a:
        b = a.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader', '--use-angle=d3d11', '--ignore-gpu-blocklist'])
        page = b.new_page(viewport=dict(zip(('width', 'height'), tamanho)))
        erros = []
        page.on('pageerror', lambda e: (erros.append(e), print('ERRO', (e.stack or str(e))[:700])))
        page.on('console', lambda m: print('console', m.text[:300]) if m.type == 'error' else None)
        if os.getenv('THREE_MODULE'):
            page.route('**/three.module.js', lambda r: r.fulfill(path=os.environ['THREE_MODULE'], content_type='text/javascript', headers={'Access-Control-Allow-Origin': '*'}))
        if semente is not None:
            page.add_init_script(f'{{let s={semente};Math.random=()=>{{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}}}')
        # A Geleira e o Deserto só existem no testar.html. PAGINA=testar.html passa qualquer roteiro por ele.
        html = (raiz/('testar.html' if modo in ('geleira', 'skarn', 'deserto', 'sekhet', 'floresta', 'sylvara') else os.getenv('PAGINA', 'index.html'))).read_text(encoding='utf8')
        fim = 'requestAnimationFrame(frame);'
        i = html.rindex(fim)
        ajuda = '''window.__J=s=>eval(s);if(typeof players!=='undefined'&&players[0])globalThis.p=players[0];
          globalThis.nasce=(t,x,z)=>{const e=spawnEnemy(t,x,z);e.spawnT=0;e.mesh.scale.setScalar(e.baseScale);globalThis.alvo=e;return e;};
          DBG.steps=0;DBG.noRender=true;FIXAif(typeof X!=='undefined'&&X)pedraMenuFecha();window.__pronto=true;'''
        # Sem semente pedida, as medidas usam a prisão fixa. Com semente, a planta e os móveis saem dela.
        fixa = "if(typeof X!=='undefined'&&X){X.molde=0;pedraDecor(0);X.livre=pedraAlcance(players[0]);}" if semente is None else ''
        html = html[:i] + ajuda.replace('FIXA', fixa) + html[i:]
        # Abre direto do arquivo, como quem joga. Mandar 70 MB pelo canal de controle do Playwright derrubava o navegador.
        pasta = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        pagina = Path(pasta.name)/'pagina.html'; pagina.write_text(html, encoding='utf8')
        busca = {'expedicao': '?sala&expedicao', 'esgotos': '?sala&expedicao&esgotos', 'geleira': '?sala&expedicao&geleira', 'skarn': '?sala&expedicao&geleira&skarn', 'deserto': '?sala&expedicao&deserto', 'sekhet': '?sala&expedicao&deserto&sekhet', 'floresta': '?sala&expedicao&floresta', 'sylvara': '?sala&expedicao&floresta&sylvara', 'sala': '?sala'}.get(modo, '?teste')
        page.goto(pagina.as_uri() + busca, wait_until='commit', timeout=150000)
        # Erro na abertura encerra logo, em vez de esperar o tempo inteiro.
        for _ in range(2400):
            if erros or page.evaluate('window.__pronto===true'):
                break
            page.wait_for_timeout(50)
        assert not erros, 'O jogo não abriu'
        page.wait_for_function('window.__pronto===true', timeout=1000)
        j = Jogo(page, erros)
        if saidas: j(SAIDAS)
        try:
            yield j
        finally:
            b.close()
        assert not erros, 'Houve erro de execução na página'
