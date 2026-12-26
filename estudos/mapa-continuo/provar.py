"""Prova do mapa contínuo. Partes: andar, grupo, poderes, retoma, medir.

    PYTHONUTF8=1 python estudos/mapa-continuo/provar.py [partes]
"""
from pathlib import Path
import os, sys
RAIZ = Path(__file__).resolve().parents[2]
os.environ['PAGINA'] = 'estudos/mapa-continuo/jogar.html'
sys.path.insert(0, str(RAIZ/'tools'))
from prova import jogo
MANETES = """()=>{window.__m=[0,1,2].map(i=>({index:i,id:'manete',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));
  navigator.getGamepads=()=>__m;window.__aperta=(i,b,v)=>{__m[i].buttons[b]={pressed:!!v,value:v?1:0};}}"""
VENCE = "for(let n=0;n<60&&!ctCalma();n++){for(const e of enemies.slice())if(!e.dead)killEnemy(e);for(let i=0;i<30;i++)tick(1/30);}"
# Luta de verdade: anda até o inimigo e bate.
LUTA = """window.__bot=(p,I)=>{const e=enemies.filter(e=>!e.dead&&e.spawnT<=0).sort((a,b)=>d2(a.pos,p.pos)-d2(b.pos,p.pos))[0];
  if(window.__vai&&!e){const v=__vai(p);if(v){const l=Math.hypot(v[0]-p.pos.x,v[1]-p.pos.z);if(l>.3){I.mx=(v[0]-p.pos.x)/l;I.mz=(v[1]-p.pos.z)/l;}}return I;}
  if(!e)return I;const l=Math.sqrt(d2(e.pos,p.pos))||.01;p.aim.copy(e.pos);
  if(l>1.7){const [a,b]=pedraVez(p,()=>pedraContorna({pos:p.pos,r:p.r},(e.pos.x-p.pos.x)/l,(e.pos.z-p.pos.z)/l));I.mx=a;I.mz=b;}I.fire=l<2.8;if(l<7&&Math.random()<.04)I['qer'[Math.random()*3|0]]=true;return I;};
  globalThis.confere=()=>{for(const p of players){if(![p.pos.x,p.pos.z,p.alt].every(Number.isFinite))throw Error('posição inválida');
    if(!ctVale(p.pos.x,p.pos.z)||blocked(p.pos.x,p.pos.z,p.r*.5))throw Error('fora do piso '+[X.room,p.pos.x,p.pos.z]);}
    for(const e of enemies)if(!e.dead&&!ctCaixa(ctAgora(),e.pos.x,e.pos.z))throw Error('inimigo saiu da sala '+e.type);};
  globalThis.roda=(s,ate)=>{for(let i=0;i<s*30;i++){for(const p of players)if(p.hp<p.maxHp*.5)p.hp=p.maxHp;tick(1/30);confere();if(ate&&ate())return +(i/30).toFixed(1);}return ate?-1:0;};"""

def entra(j, n):
    j.page.evaluate(MANETES)
    for i in range(n-1):
        for v in (1, 0): j.page.evaluate(f'__aperta({i},0,{v})'); j.passo(1/60)
    assert j('players.length') == n

def andar():
    for n in map(int, os.getenv('N', '1234')):
        with jogo(semente=n) as j:
            entra(j, n); j(LUTA)
            assert j('blocked(0,-12,.5)'), 'Passagem fechada na luta'
            t = [j('roda(150,()=>CT.aberto)')]; assert t[0] > 0 and not j('blocked(0,-12,.5)'), ('Portaria', t)
            j('window.__vai=p=>[(p.slot-1.5)*.8,-30]'); t.append(j('roda(20,()=>X.room===1)')); assert t[1] > 0, 'Sobe'
            assert j('blocked(0,12,.5)&&players.every(p=>p.pos.z<9.5&&Math.abs(p.pos.x)<3.7)'), 'Fecha com todos dentro'
            t.append(j('roda(200,()=>CT.aberto)')); assert t[2] > 0, ('Galeria', t)
            for volta in range(3):
                j("window.__vai=p=>[(p.slot-1.5)*.8,X.room===1?33:0]"); assert j('roda(20,()=>X.room===0)') > 0, 'Desce'
                assert j('pedraObjetivo()').startswith('Fim da prova')
                j('window.__vai=p=>[(p.slot-1.5)*.8,X.room===0?-33:0]'); assert j('roda(20,()=>X.room===1)') > 0, 'Sobe de novo'
            j('roda(2)'); assert j('enemies.length') == 0 and j('scene.children.filter(o=>o.isGroup&&[...CT.salas.values()].some(s=>s.g===o)).length') == 2
            print('andar', n, 'segundos de Portaria, escada e Galeria:', t)

def grupo():
    with jogo(semente=7) as j:
        entra(j, 4); j(LUTA); j(VENCE); j('players.forEach((p,i)=>p.pos.set(-3+2*i,0,-6))'); j('tick(1/60)')
        # Um sobe com os outros parados no fundo da Portaria: eles são trazidos e ninguém prende ninguém.
        j('players.slice(1).forEach((p,i)=>p.pos.set(i*1.5-2,0,8.5));window.__vai=p=>p.slot?null:[0,-17.5]'); j('roda(9)')
        assert j('players[0].pos.z') < -17 and j('Math.max(...players.map(p=>p.pos.z))') < 0, j('players.map(p=>p.pos.z)')
        # Um sobe e três ficam parados: a passagem espera e depois chama quem ficou.
        j('window.__vai=p=>p.slot?null:[0,X.room?4:-25]'); j('roda(20,()=>CT.espera)'); assert j('CT.espera.v') == 1
        assert 'fecha em' in j('pedraObjetivo()'); s = j('roda(8,()=>X.room===1)'); assert 0 < s < 5.5, s
        assert j('players.every(p=>ctCaixa(ctAgora(),p.pos.x,p.pos.z))'), 'Todos dentro'
        # Queda e socorro.
        j('window.__bot=null;for(const e of enemies.slice())killEnemy(e);X.wait=99;pedraVez(players[2],()=>{players[2].invuln=0;players[2].dash=null;hurtPlayer(9999,null)});players[1].pos.set(players[2].pos.x+1,0,players[2].pos.z)')
        assert j('players[2].dead'); j.passo(3); assert not j('players[2].dead'), 'Socorro'
        j('X.wait=.1'); j(VENCE); j(LUTA)
        # Aberta: um parado longe é trazido, em vez de prender os outros.
        j('players.forEach((p,i)=>p.pos.set(i-1.5,0,-6))'); j('window.__vai=p=>p.slot===3?null:[p.slot-1,X.room===1?33:4]')
        assert j('roda(25,()=>X.room===0)') > 0; j('roda(4)'); assert j('Math.max(...players.map(p=>Math.hypot(p.pos.x-players[0].pos.x,p.pos.z-players[0].pos.z)))') < 27, 'Ninguém some da câmera'
        # Luta nova com alguém na escada: ele volta para a sala antes de fechar.
        j("window.__vai=null;players.forEach((p,i)=>p.pos.set(i*1.5-2,0,2));roda(.2);players[1].pos.set(0,0,-15);roda(.3)"); assert j('players[1].alt') > 1
        j("pedraLuta('Teste','',['osso'],()=>{})"); j('roda(.2)'); assert j('ctCaixa(ctAgora(),players[1].pos.x,players[1].pos.z)&&players[1].alt===0'), 'Volta para a luta'
        j('roda(1.5)'); j(VENCE)
        # Entra um jogador com o grupo na escada: nasce na altura certa.
        j("pedraSai(players[3]);players.forEach((p,i)=>p.pos.set(i-1,0,-15));roda(.6)"); 
        for v in (1, 0): j.page.evaluate(f'__aperta(2,0,{v})'); j.passo(1/60)
        assert j('players.length') == 4 and j('Math.abs(players[3].alt-chaoY(players[3].pos.x,players[3].pos.z))') < .3
        # Todos caem: derrota.
        j('window.__bot=null;for(const p of players)pedraVez(p,()=>{p.invuln=0;p.dash=null;hurtPlayer(9999,null)})'); j.passo(2.4); assert j('S.mode') == 'end'
        print('grupo ok')

def poderes():
    with jogo(semente=9) as j:
        j(LUTA); j(VENCE); j('X.cleared.add(1)'); j.page.keyboard.press('KeyM'); j.page.keyboard.press('KeyM')
        # Som ligado, todas as armas e páginas de poder na escada, nas duas pontas e durante a troca de sala.
        j("""{let n=0;window.__bot=(q,I)=>{const p=players[0];p.aim.set(p.pos.x,1,p.pos.z-6);I.fire=n%9<5;I.mz=n%80<40?-.6:.6;if(n%3===0)I['qer'[n/3%3|0]]=true;if(n%47===0)I.dash=true;return I;};
          globalThis.testa=(t,g)=>{const p=players[0];equipWeapon(p,p.weapons.find(w=>w.type===t));p.pd.page[pedraTypes.indexOf(t)]=g;p.pd.ready.fill(0);p.mana=100;p.energy=100;p.dash=null;p.pos.set(0,0,X.room===1?14:-15);p.bom=null;
            for(let k=0;k<45;k++){n++;tick(1/30);if(!Number.isFinite(p.pos.x+p.pos.z+p.alt))return 'inválido';if(!ctVale(p.pos.x,p.pos.z))return 'fora '+[p.pos.x,p.pos.z];}return '';};}""")
        import time
        for t in j('pedraTypes'):
            ini = time.time()
            for g in range(5):
                erro = j(f"testa('{t}',{g})"); assert not erro, (t, g, erro)
            print(t, round(time.time()-ini, 1), 's', flush=True)
        # Mira do mouse no alto da escada: o ponto apontado é o que o jogador vê.
        j('window.__bot=null;players[0].pos.set(0,0,X.room?13:-16);for(let i=0;i<150;i++)tick(1/60)')
        d = j('(()=>{const p=players[0],v=new THREE.Vector3(p.pos.x+1.5,p.alt+1,p.pos.z-1).project(camera);ndc.set(v.x,v.y);tick(1/600);return Math.hypot(p.aim.x-p.pos.x-1.5,p.aim.z-p.pos.z+1)})()')
        assert d < .1, ('Mira', d); print('poderes ok, erro da mira', round(d, 3))

def retoma():
    with jogo(semente=4) as j:
        j(LUTA); j(VENCE); j('window.__vai=p=>[0,-30]'); j('roda(20,()=>X.room===1)'); j('window.__vai=null'); j(VENCE); j.passo(2.5)
        j.page.reload(wait_until='commit', timeout=120000); j.page.wait_for_function('window.__pronto===true', timeout=90000)
        assert j('[X.room,X.cleared.has(0),X.cleared.has(1),CT.salas.size]') == [1, True, True, 2]
        j(LUTA); j('window.__vai=p=>[0,33]'); assert j('roda(20,()=>X.room===0)') > 0, 'Retoma na Galeria e desce'
        print('retoma ok', j.page.evaluate('Object.keys(localStorage)'))

def medir():
    for pagina in ('testar.html', 'estudos/mapa-continuo/jogar.html'):
        os.environ['PAGINA'] = pagina
        with jogo(semente=5, tamanho=(1920, 1080)) as j:
            entra(j, 4)
            r = j("""(()=>{const gl=renderer.getContext(),px=new Uint8Array(4),fora={},med=(nome,prep,n=90)=>{prep();for(let i=0;i<20;i++){tick(1/60);renderer.render(scene,camera);}
              const t=[],c=[];for(let i=0;i<n;i++){players.forEach(p=>{p.hp=p.maxHp;});const a=performance.now();tick(1/60);const b=performance.now();renderer.render(scene,camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);t.push(performance.now()-a);c.push(b-a);}
              t.sort((a,b)=>a-b);c.sort((a,b)=>a-b);fora[nome]={meio:+t[n>>1].toFixed(1),p95:+t[n*.95|0].toFixed(1),conta:+c[n>>1].toFixed(1),desenhos:renderer.info.render.calls,tri:renderer.info.render.triangles};};
              const luta=()=>{for(const e of enemies)scene.remove(e.mesh),e.bar.remove();enemies.length=0;X.wait=99;players.forEach((p,i)=>p.pos.set(i*1.6-2.4,0,1));['osso','osso','pr_guarda','pr_besteiro','preso','mago'].forEach((t,i)=>nasce(t,i-2.5,-4));};
              med('Portaria em luta',luta);
              if(window.__continuo=typeof CT!=='undefined'){for(const e of enemies)scene.remove(e.mesh),e.bar.remove();enemies.length=0;X.cleared.add(0);X.resto=null;tick(1/60);med('Escada',()=>players.forEach((p,i)=>p.pos.set((i%2)*1.6-.8,0,-14-(i>>1)*1.5)));
                const a=performance.now();pedraEnter(1,false,true);fora.troca=+(performance.now()-a).toFixed(1);const b=performance.now();ctSolta(CT.salas.get(0));ctConstroi(0);ctArruma(1);ctGrade(false);fora.montarVizinha=+(performance.now()-b).toFixed(1);}
              else pedraEnter(1);
              med('Galeria em luta',luta);fora.placa=(()=>{const e=gl.getExtension('WEBGL_debug_renderer_info');return e&&gl.getParameter(e.UNMASKED_RENDERER_WEBGL)})();return fora})()""")
            print(pagina); [print('  ', k, v) for k, v in r.items()]
def comparar():
    """Custo da vizinha na mesma página, alternando a cada bloco para o resto do computador pesar igual."""
    with jogo(semente=5, tamanho=(1920, 1080)) as j:
        entra(j, 4)
        r = j("""(()=>{const gl=renderer.getContext(),px=new Uint8Array(4),sai={};
          const luta=()=>{for(const e of enemies)scene.remove(e.mesh),e.bar.remove();enemies.length=0;X.wait=99;players.forEach((p,i)=>p.pos.set(i*1.6-2.4,0,1));['osso','osso','pr_guarda','pr_besteiro','preso','mago'].forEach((t,i)=>nasce(t,i-2.5,-4));};
          const mede=nome=>{const viz=CT.salas.get(X.room?0:1).g,sombras=[];viz.traverse(o=>{if(o.castShadow)sombras.push(o)});const T={sem:[],com:[],semSombra:[]};luta();
            for(let r=0;r<8;r++)for(const m of ['sem','com','semSombra']){viz.visible=m!=='sem';for(const o of sombras)o.castShadow=m!=='semSombra';
              for(let i=0;i<16;i++){players.forEach(p=>{p.hp=p.maxHp});const a=performance.now();tick(1/60);renderer.render(scene,camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(i>3)T[m].push(performance.now()-a);}}
            viz.visible=true;for(const o of sombras)o.castShadow=true;
            for(const m in T){T[m].sort((a,b)=>a-b);sai[nome+' '+m]=[+T[m][T[m].length>>1].toFixed(1),+T[m][T[m].length*.95|0].toFixed(1)];}};
          mede('Portaria');for(const e of enemies)scene.remove(e.mesh),e.bar.remove();enemies.length=0;X.cleared.add(0);X.resto=null;tick(1/60);pedraEnter(1,false,true);mede('Galeria');return sai})()""")
        for k, v in r.items(): print(k, v)
if __name__ == '__main__':
  for parte in sys.argv[1:] or ['andar', 'grupo', 'poderes', 'retoma', 'medir']: globals()[parte]()
