"""Confere a arena de treino. Antes: node estudos/arena/montar.mjs
    PYTHONUTF8=1 python estudos/arena/conferir.py regras|armas|grupo|desligada [pasta das fotos]
As partes são separadas e podem rodar ao mesmo tempo."""
import os, sys
from contextlib import contextmanager
from pathlib import Path
AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1]/'tools'))
import prova
from playwright.sync_api import Page
FOTOS = Path(sys.argv[2]) if len(sys.argv) > 2 else None

@contextmanager
def abre(antes_de_abrir=''):
    vai = Page.goto
    def goto(self, url, **k):
        if antes_de_abrir: self.add_init_script(antes_de_abrir)
        return vai(self, url+('&acampamento' if url.endswith('?sala&expedicao') else ''), **k)
    Page.goto = goto; os.environ['PAGINA'] = 'arena.html'
    try:
        with prova.jogo('expedicao', AQUI, 7) as j:
            j.passo(1.5); j('if(S.mode==="pause")pedraMenuFecha()'); j.passo(1.5); j('if(S.mode==="pause")pedraMenuFecha()')
            assert j('S.mode') == 'play', 'o acampamento não começou: '+str(j('pmEstado.tela'))
            j("globalThis.__m=[0,1,2].map(i=>({index:i,id:'manete',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));navigator.getGamepads=()=>__m;tick(1/60)")
            j('''globalThis.bate=(a,b,d)=>pedraVez(a,()=>{b.invuln=0;dealDamage(enemies.find(e=>e.duplo===b),d)});
              globalThis.mais=n=>{for(let i=players.length;i<n;i++)pedraEntra(i-1);};
              globalThis.ate=(f,s=8)=>{for(let i=0;i<s*60;i++){if(X.arena&&X.arena.fase===f)return true;tick(1/60);}return false;};
              globalThis.porta=(x,z)=>{X.portaPronta=true;players[0].pos.set(x,0,z);for(let i=0;i<100;i++){tick(1/60);if(!X.passa&&!X.portaPronta)return;}};
              globalThis.cheios=()=>players.every(p=>!p.dead&&p.hp===p.maxHp);''')
            yield j
    finally:
        Page.goto = vai
def ok(j, codigo, texto):
    v = j(codigo); assert v is True, f'{texto}: {v}'; print('ok', texto)
def foto(j, nome):
    if FOTOS: j.foto(FOTOS/nome, interface=True)
ENTRA = 'porta(ARN_PORTA.x,ARN_PORTA.z)'
SAI = 'porta(ACA_ESCADA.x,ACA_ESCADA.z)'

def regras():
    with abre() as j:
        j('mais(2);S.gold=77;S.kills=5;players[0].hp=30'); j.passo(1.5); foto(j, 'porta.jpg')
        j('globalThis.antes=JSON.stringify([jornada,X.cleared.size,[...X.relics]]);const a=players[1];a.hp=50')
        j('for(const e of enemies)if(e.duplo)throw 1'); ok(j, 'enemies.every(e=>e.treino)', 'acampamento sem dublês')
        j(ENTRA); ok(j, '!!X.arena&&players.length===2', 'a porta leva os dois juntos')
        assert j('ate("conta")'); foto(j, 'contagem.jpg')
        j('bate(players[0],players[1],50)'); ok(j, 'cheios()', 'sem dano na contagem')
        assert j('ate("luta")'); foto(j, 'luta.jpg')
        j('S.gold+=500;S.kills+=3'); j('bate(players[0],players[1],20)')
        ok(j, 'players[1].hp<players[1].maxHp&&players[0].hp===players[0].maxHp', 'dano só no adversário')
        j('X.arena.fase==="luta"&&players[1].pos.set(4,0,0)'); j('players[0].pos.set(-4,0,0)')
        j('for(let k=0;k<40&&!players[1].dead;k++){bate(players[0],players[1],999);for(let i=0;i<20;i++)tick(1/60)}')
        ok(j, 'X.arena.fase==="fim"&&X.arena.pontos[0]===1&&S.mode==="play"', 'cair dá o ponto e não acaba a partida'); foto(j, 'fim.jpg')
        ok(j, 'ate("luta")&&X.arena.rodada===2&&cheios()', 'a rodada seguinte começa com todos cheios')
        guardado = j('localStorage.getItem(PEDRA_SALVO)')
        assert '"ouro":77' in guardado, 'a partida guardada não é a do acampamento'; print('ok fechar a página na arena guarda o acampamento')
        j('bate(players[0],players[1],20);players.forEach(p=>p.pos.z=-5)'); j(SAI)
        ok(j, '!X.arena&&acampamento&&cheios()&&!enemies.some(e=>e.duplo)', 'a escada devolve o grupo cheio ao acampamento')
        ok(j, 'S.gold===77&&S.kills===5&&JSON.stringify([jornada,X.cleared.size,[...X.relics]])===antes', 'ouro, abates, nível e progresso iguais'); foto(j, 'volta.jpg')
        # Golpes de verdade, já fora: nada.
        GOLPES = '''for(const p of players){p.invuln=0;p.hp=p.maxHp;}players[0].pos.set(0,0,0);players[1].pos.set(1.3,0,0);
          for(let i=0;i<240;i++){players[0].aim.copy(players[1].pos);pedraVez(players[0],()=>{players[0].pd.ready.fill(0);X.lock=0;pedraCast(players[0],i%60?"basic":"q")});tick(1/60);players[1].invuln=0;}'''
        j('X.acaConta=null'); j(GOLPES); ok(j, 'players[1].hp===players[1].maxHp', 'no acampamento ninguém se fere')
        # Todos caídos ao mesmo tempo.
        j(ENTRA); assert j('ate("luta")'); j('for(const p of players)pedraVez(p,playerDie)'); j.passo(1); ok(j, 'S.mode==="play"&&ate("luta")&&cheios()', 'todos caírem juntos não é derrota')
        # Escolher um mapa e trocar de lugar por fora.
        j('pedraMuda("esgotos")'); ok(j, '!X.arena&&!acampamento&&!enemies.some(e=>e.duplo)&&S.gold===77', 'ir para um mapa desliga a arena')
        j('for(const e of enemies){scene.remove(e.mesh);e.bar?.remove()}enemies.length=0;players.forEach(p=>p.invuln=0)')
        j('for(const p of players)p.hp=p.maxHp;for(let i=0;i<90;i++){players[1].pos.copy(players[0].pos);players[1].pos.x+=1.2;players[0].aim.copy(players[1].pos);pedraVez(players[0],()=>pedraCast(players[0],"basic"));shootOk=1;enemies.length=0;tick(1/60);}'.replace('shootOk=1;', ''))
        ok(j, 'players[1].hp===players[1].maxHp', 'no mapa ninguém se fere')

def armas():
    with abre() as j:
        j('mais(2)'); j(ENTRA); assert j('ate("luta")')
        j('''readInput=(o=>pl=>{const r=o(pl);if(X.arena)pl.aim.copy(players[1-players.indexOf(pl)].pos);return r;})(readInput);
          globalThis.prova1=(t,s,pg,dist)=>{const [a,b]=players;arnZera(a);arnZera(b);X.arena.fase='luta';X.arena.pontos={};
            for(const e of enemies)for(const k in e.st)e.st[k]=0;X.effects.forEach(pedraFxEnd);X.effects.length=0;for(const q of projs)scene.remove(q.m);projs.length=0;
            a.pos.set(-dist/2,0,0);b.pos.set(dist/2,0,0);pedraVez(a,()=>equipWeapon(a,a.weapons.find(w=>w.type===t)));a.pd.page[pedraTypes.indexOf(t)]=pg;a.aim.copy(b.pos);
            let maior=0,antes=b.hp,total=0,cai=0,n=0;const seg=s==='basic'?12:4;b.hp=antes=b.maxHp;
            for(let i=0;i<seg*60;i++){if(s==='basic'){a.mana=100;b.pos.set(a.pos.x+dist,0,a.pos.z);b.kb.set(0,0,0);pedraVez(a,()=>pedraCast(a,'basic'));}else if(!i)pedraVez(a,()=>pedraCast(a,s));
              tick(1/60);if(b.hp<antes){maior=Math.max(maior,antes-b.hp);total+=antes-b.hp;n++;}antes=b.hp;if(b.dead){cai=i/60;break;}}
            return [Math.round(total),Math.round(maior),+cai.toFixed(1),a.hp===a.maxHp,b.maxHp,n];};''')
        ruins = []
        for t in j('pedraTypes'):
            perto = 6 if t in ('cajado', 'arco') else 1.6
            r = j(f'prova1("{t}","basic",0,{perto})'); print(f'{t:8} golpe    tirou {r[0]:3} de {r[4]} · maior {r[1]:3} · cai em {r[2] or "+12"} s')
            if not r[0] or not r[3] or 0 < r[2] < 2: ruins.append((t, 'golpe', r))
            for pg in range(5):
                nome = j(f'pedraNames[pedraIndex({{...players[0],weapon:{{type:"{t}"}},pd:{{...players[0].pd,page:[{",".join([str(pg)]*7)}]}}}},"q")]')
                r = j(f'prova1("{t}","q",{pg},{perto})'); print(f'{t:8} {nome or pg:22} tirou {r[0]:3} · maior {r[1]:3} · em {r[5]} vezes')
                if not r[3] or r[2]: ruins.append((t, nome, r))
                if not r[0]: print('   sem dano: conferir se é poder de defesa')
        assert not ruins, ruins

def grupo():
    with abre() as j:
        j('X.acaConta=null'); j(ENTRA); j.passo(3); ok(j, 'X.arena?.fase==="so"&&S.mode==="play"', 'com um jogador a arena espera'); foto(j, 'um.jpg')
        j('mais(2)'); ok(j, 'ate("luta")', 'a entrada do segundo começa a rodada')
        j('mais(4)'); j.passo(.5); ok(j, 'enemies.filter(e=>e.duplo).length===4', 'quem entra no meio já vale'); foto(j, 'quatro.jpg')
        j('for(const p of [players[1],players[2]])pedraVez(p,()=>arnCai(p))'); j.passo(.2); ok(j, 'X.arena.fase==="luta"', 'com dois de pé a luta segue')
        j('pedraVez(players[3],()=>arnCai(players[3]))'); ok(j, 'X.arena.fase==="fim"&&X.arena.pontos[0]===1', 'o último de pé vence')
        ok(j, 'ate("luta")&&cheios()', 'quatro voltam cheios')
        j('pedraSai(players[3]);pedraSai(players[2])'); j.passo(.2); ok(j, 'X.arena.fase==="luta"&&enemies.filter(e=>e.duplo).length===2', 'sair no meio não trava')
        j('pedraSai(players[1])'); j.passo(.5); ok(j, 'X.arena.fase==="so"&&cheios()', 'sobrando um, volta a esperar')
        j(SAI); ok(j, '!X.arena&&S.mode==="play"', 'quem está só consegue sair')
        # Luta solta de quatro robôs por um minuto de jogo: nada quebra e o tempo por passo fica à mostra.
        j('mais(4)'); j(ENTRA); assert j('ate("luta")')
        ms = j('''(()=>{const ts=pedraTypes;readInput=(o=>pl=>{const r=o(pl),q=players.filter(x=>x!==pl&&!x.dead)[0];if(X.arena&&q){pl.aim.copy(q.pos);const x=q.pos.x-pl.pos.x,z=q.pos.z-pl.pos.z,l=Math.hypot(x,z);if(l>1.6){r.mx=x/l;r.mz=z/l;}}return r;})(readInput);players.forEach((p,i)=>pedraVez(p,()=>equipWeapon(p,p.weapons[(i*2)%ts.length])));let t=performance.now();
          for(let i=0;i<3600;i++){for(const p of players){if(p.dead)continue;const o=players.filter(q=>q!==p&&!q.dead)[0];if(!o)continue;p.aim.copy(o.pos);if(i%7===0)pedraVez(p,()=>{p.mana=100;pedraCast(p,['basic','basic','q','e','r'][(i/7)%5])});}tick(1/60);}
          return (performance.now()-t)/3600;})()''')
        print(f'um minuto com quatro: rodada {j("X.arena.rodada")}, {ms:.2f} ms por passo')
        ok(j, 'X.arena.rodada>1&&players.every(p=>Number.isFinite(p.hp)&&Math.abs(p.pos.x)<13&&Math.abs(p.pos.z)<11)', 'ninguém some nem trava')

def desligada():
    # ARENA é constante do módulo: a página recebe o arquivo com o interruptor desligado.
    texto = (AQUI/'arena.html').read_text(encoding='utf8'); assert texto.count('const ARENA={ligada:true') == 1
    ler = Path.read_text
    Path.read_text = lambda s, *a, **k: texto.replace('const ARENA={ligada:true', 'const ARENA={ligada:false') if s.name == 'arena.html' else ler(s, *a, **k)
    try:
        with abre() as j:
            ok(j, 'pedraDestinos(0).length===1&&pedraSala.portas.length===1&&!enemies.some(e=>e.duplo)', 'desligada, o acampamento fica como era')
    finally: Path.read_text = ler
{'regras': regras, 'armas': armas, 'grupo': grupo, 'desligada': desligada}[sys.argv[1]](); print(sys.argv[1], 'OK')
