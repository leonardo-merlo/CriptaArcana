"""Níveis com cartas no testar.html: experiência, escolha de 1 a 4 jogadores, entrada tardia, queda, retomada e efeitos.

    PYTHONUTF8=1 python tests/cartas.py [pasta-das-fotos]
"""
from pathlib import Path
import os, sys
os.environ['PAGINA'] = 'testar.html'
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'tools'))
from prova import jogo

FOTOS = Path(sys.argv[1]) if len(sys.argv) > 1 else None
MANETES = """()=>{window.__m=[null,null,null,null];window.__liga=i=>{__m[i]={index:i,id:'manete',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}};
  navigator.getGamepads=()=>__m;window.__aperta=(i,b,v)=>{__m[i].buttons[b]={pressed:!!v,value:v?1:0};}}"""
VENCE = """globalThis.vence=()=>{for(let k=0;k<60&&!X.cleared.has(X.room);k++){for(const e of enemies.slice())if(!e.dead)killEnemy(e);X.feitos.add('ronda').add('batida');for(let i=0;i<20&&S.mode==='play';i++)tick(.05);}}"""

if not {"so-efeitos", "so-pessoais"} & set(sys.argv):
  with jogo(semente=5) as j:
      k, pg = j.page.keyboard, j.page
      def foto(n):
          if FOTOS: j.passo(1/60); j('palcoDesenha(.016)'); j.foto(str(FOTOS/(n+'.jpg')), interface=True)
      def aperta(m, b):
          for v in (1, 0): pg.evaluate(f'__aperta({m},{b},{v})'); j.passo(1/60)
      def solta(): j('crtTela.trava=0')
      pg.evaluate(MANETES); j(VENCE)
      assert j('[jorNivel(),crtDe(players[0]).length,X.jorSobe||0]') == [1, 0, 0]
      # Duas salas pagam o nível 2. A mesma sala não paga duas vezes na mesma visita.
      j("pedraEnter(0);vence()"); um = j('jornada.xp'); assert um == 26 and j('jorNivel()') == 1, um
      j("pedraEnter(1);vence()"); assert j('[jornada.xp,jorNivel()]') == [52, 2]
      j.passo(3); assert j("[S.mode,pmEstado.tela]") == ['pause', 'cartas'], 'A tela abre sozinha com a sala calma'
      of = j('crtOferta(players[0])'); assert len(of) == 3 and j('crtOferta(players[0]).filter(c=>!crtMuda(c)).length') <= 1, of
      j('crtTela.trava=performance.now()+9e4'); k.press('Enter'); assert j('crtDe(players[0]).length') == 0, 'Quem estava apertando não escolhe sem querer'
      foto('1-jogador'); solta(); k.press('ArrowRight'); k.press('Enter')
      assert j('crtDe(players[0])') == [of[1]] and j('S.mode') == 'play', 'Setas e Enter escolhem'
      # Recarregar: nível, cartas e a partida continuam.
      pg.reload(wait_until='commit', timeout=120000); pg.wait_for_function('window.__pronto===true', timeout=90000); pg.evaluate(MANETES); j(VENCE); j.passo(.2)
      assert j('[jorNivel(),crtDe(players[0])]') == [2, [of[1]]] and j('X.room') == 1
      # Quatro jogadores: teclado, segundo teclado e duas manetes, cada um com a própria carta.
      k.press('Period'); pg.evaluate('__liga(0);__liga(1)'); j.passo(1/60); aperta(0, 0); aperta(1, 0)
      assert j('players.length') == 4
      j("jornada.xp=60;pedraTrocaCorpo(players[1],'toran');pedraTrocaCorpo(players[2],'lira');pedraTrocaCorpo(players[3],'toran');X.jorSobe=0"); j.passo(1.2)
      assert j("players.map(p=>p.jor.chave)") == ['dara', 'toran', 'lira', 'toran#2'] and j("pmEstado.tela") == 'cartas', 'Quem chega recebe a tela'
      j("pedraMenuFecha();jornada.xp=260;X.jorSobe=.1"); j.passo(.4); assert j('jorNivel()') == 4
      foto('4-jogadores'); solta()
      k.press('d'); k.press('Space'); assert j('players.map(p=>crtDe(p).length)') == [2, 0, 0, 0], j('players.map(p=>crtDe(p))')
      k.press('ArrowDown'); k.press('Enter'); aperta(0, 15); aperta(0, 0); assert j('players.map(p=>crtDe(p).length)') == [2, 1, 1, 0]
      # Escolher por mim preenche tudo. Depois deixa para a pausa.
      for _ in range(3): aperta(1, 13)
      aperta(1, 0); assert j('crtFaltam(players[3])') == 0
      foto('4-jogadores-meio')
      k.press('Escape'); assert j('S.mode') == 'play' and j('players.map(crtFaltam)') == [1, 2, 2, 0]
      j("pedraMenuAbre()"); assert 'Escolher cartas · 5' in pg.inner_text('#pm nav'); foto('pausa')
      pg.click('#pm [data-a=cartas]'); solta(); pg.click('#pm section:nth-child(2) .carta'); assert j('crtDe(players[1]).length') == 2, 'O mouse escolhe'
      k.press('Escape'); j('pedraSai(players[3])'); assert len(j("jornada.cartas['toran#2']")) == 3, 'Quem sai deixa as cartas guardadas'
      aperta(1, 0); j("pedraTrocaCorpo(players[3],'toran')"); j.passo(.1); assert j('crtDe(players[3]).length') == 3, 'E encontra ao voltar'
      if j("S.mode") != 'play': j('pedraMenuFecha()')
      # Todos caem: volta ao começo do mapa, com nível, cartas e o que tinha ao entrar.
      j("X.jorSobe=0;S.gold=90;pedraMuda('esgotos')"); assert j('jornada.inicio.ouro') == 90
      j("S.gold=300;X.relics.add(2);vence()"); xp = j('jornada.xp'); assert xp > 260
      if j("S.mode") != 'play': j('pedraMenuFecha()')
      j("X.jorSobe=0;for(const p of players)pedraVez(p,()=>{X.jorDePe=new Set(players.map(q=>q.jor.chave));p.invuln=0;hurtPlayer(9999,null)})"); j.passo(2.4)
      assert j('S.mode') == 'end'; foto('queda')
      pg.reload(wait_until='commit', timeout=120000); pg.wait_for_function('window.__pronto===true', timeout=90000); j(VENCE); j.passo(.1)
      assert j('[esgotos,X.room,S.gold,X.relics.has(2),X.cleared.size,X.percorridas>0]') == [True, 0, 90, False, 0, True], 'Volta ao começo dos Esgotos'
      assert j('jornada.xp') == xp and j('crtDe(players[0]).length') == 2
      j("X.jorSobe=0;vence()"); assert j('jornada.xp')-xp == 9, 'Sala repetida paga um quarto'

# Efeito de cada carta de poder, medido contra o mesmo poder sem carta.
with jogo(semente=9) as j:
    j("jornada.xp=99999;globalThis.poe=(...c)=>{jornada.cartas={dara:c};hudMarca='';crtAplica(players[0]);}")
    j("globalThis.prepara=(arma)=>{X.jorSobe=0;pedraVez(p,()=>equipWeapon(p,p.weapons.find(w=>w.type===arma)));p.pd.ready.fill(0);X.effects.forEach(pedraFxEnd);X.effects.length=0;projs.length=0;Object.assign(p,{obra:null,windup:null,slice:null,cut:null,gesture:null,mana:100,dash:null});X.lock=0;for(const e of enemies.slice()){scene.remove(e.mesh);e.bar.remove();if(e.line)scene.remove(e.line);}enemies.length=0;p.pos.set(0,0,2);p.aim.set(0,1,-3);p.face=Math.PI;}")
    # solta o poder id contra um alvo e devolve o dano e a recarga que sobrou
    j("""globalThis.usa=(id,x,z,hp=9999,t=4.6)=>{const g=(id>19?id-5:id)/5|0;prepara(pedraTypes[g]);X.jorSobe=0;p.pd.page[g]=(id%5);
      const e=nasce('osso',x,z);e.hp=e.maxHp=hp;e.T={...e.T,speed:0};window.__bot=(pl,I)=>I;let mais=0;p.aim.set(0,1,-3);
      const inicio=S.time;pedraVez(p,()=>pedraCast(p,'q'));
      for(let i=0;i<t*60;i++){p.aim.set(0,1,-3);if(!e.dead){e.pos.x=x;e.pos.z=z;e.atk=9;e.kb.set(0,0,0);}tick(1/60);mais=Math.max(mais,e.st.chill||0);}
      return {dano:hp-Math.max(0,e.hp),pronto:p.pd.ready[id]-inicio,gelo:mais,morto:e.dead};}""")
    j.limpar(); erros = []
    j("X.jorSobe=0")
    poe = lambda *c: j(f'poe({",".join(repr(x) for x in c)})')
    cartas = j("Object.entries(CARTAS_PODER).flatMap(([t,c])=>c.ids.map(id=>[t,id]))"); print('Partida OK.', len(cartas), 'cartas de poder', flush=True)
    base = {}
    for tipo, i in ([] if 'so-pessoais' in sys.argv else cartas):
        # Atrás só vale de costas; o resto, de frente.
        x, z = (0, 9 if i == 28 else 5) if tipo == 'atras' else (0, -1)
        if (tipo == 'atras', i) not in base: poe(); base[tipo == 'atras', i] = j(f'usa({i},{x},{z})')
        a = base[tipo == 'atras', i]; poe(f'{tipo}:{i}'); b = j(f'usa({i},{x},{z},{12 if tipo == "volta" else 9999})')
        ok = dict(eco=b['dano'] > a['dano']*1.2, atras=b['dano'] > a['dano']+5, gelo=b['gelo'] > .3, volta=b['morto'] and b['pronto'] < a['pronto']-.3,
                  forte=b['dano'] > a['dano']*1.15, cedo=b['pronto'] < a['pronto']*.85)[tipo]
        if not ok: erros.append((tipo, i, a, b)); print('NÃO', erros[-1], flush=True)
    assert not erros
    # Cartas do personagem.
    j("globalThis.alvoPerto=(x,z,hp=9999)=>{const e=nasce('osso',x,z);e.hp=e.maxHp=hp;e.T={...e.T,speed:0};e.atk=99;return e;}")
    bot = "window.__faz={};window.__bot=(pl,I)=>{Object.assign(I,window.__faz);return I;}"
    j(bot)
    def esquiva(n):
        j(f"prepara('sword');alvoPerto(0,.2);p.mx=0;p.mz=-1;p.cd.dash=0;p.jor.duplaT=0;__faz={{dash:true,mz:-1}};globalThis.n=0;globalThis.ult=null;for(let i=0;i<{n};i++){{tick(1/60);if(p.dash&&p.dash!==ult){{ult=p.dash;n++;}}}}__faz={{}}")
        return j('n')
    poe(); assert esquiva(40) == 1; j.passo(2); assert j('alvo.hp') == 9999, 'Esquivar não fere'
    poe('dupla'); assert esquiva(40) == 2, 'Duas esquivas seguidas'
    poe('rastro'); esquiva(12); j('for(let i=0;i<120;i++){alvo.pos.set(0,0,.6);alvo.kb.set(0,0,0);tick(1/60);}'); assert j('alvo.hp') < 9985, ('Rastro queima', j('alvo.hp'))
    for arma in ('sword', 'dagger', 'martelo', 'arco', 'lanca', 'foice'):
        j(f"globalThis.sequencia=()=>{{prepara('{arma}');alvoPerto(-2.4,3.4);p.pos.set(0,0,2);p.nextSlash=1;p.combo=0;p.emenda=0;__faz={{fire:true}};for(let i=0;i<180;i++){{p.aim.set(0,1,-3);tick(1/60);}}__faz={{}};return 9999-alvo.hp;}}")
        poe(); a = j('sequencia()'); poe('empurra'); b = j('sequencia()'); assert b >= a+5, ('Empurra', arma, a, b)
    poe('escudo'); j("prepara('sword');alvoPerto(0,.5);p.invuln=0;p.energy=100;__faz={shield:true};for(let i=0;i<6;i++)tick(1/60);p.invuln=0;pedraVez(p,()=>hurtPlayer(9,alvo));__faz={}"); assert j('alvo.st.stun>0&&alvo.st.chill>0'), 'Quem bate na defesa congela'
    poe('colhe'); j("prepara('sword');p.hp=50;alvoPerto(0,0,3);pedraVez(p,()=>hurtEnemy(alvo,9))"); assert j('p.hp') == 54
    poe('levanta'); j.passo(.1); j("prepara('sword');X.jorDePe=new Set();p.invuln=0;pedraVez(p,()=>hurtPlayer(9999,null))"); assert not j('p.dead') and j('p.hp') > 30
    j.passo(3); assert j('S.mode') == 'play'; j("p.invuln=0;pedraVez(p,()=>hurtPlayer(9999,null))"); assert j('p.dead'), 'Só uma vez por mapa'
    j("S.loseT=-1;revive(p,1)"); poe(); a = j('p.maxHp'); poe('vida', 'vida'); assert j('p.maxHp') == a+28; poe(); assert j('p.maxHp') == a
    # Começar com dois poderes: só os dois primeiros saem, a carta libera o terceiro e a primeira opção é sempre um poder novo.
    j("pedraAjustes.doisPoderes=true;prepara('lanca')"); poe()
    assert j("pedraSlots.map(k=>crtFechado(p,pedraIndex(p,k)))") == [False, False, True] and j("crtOferta(p)[0]").startswith('abre:3')
    j("pedraVez(p,()=>pedraCast(p,'r'));tick(1/60)"); assert not j('p.obra'), 'Poder fechado não sai'
    poe('abre:33'); assert j("pedraSlots.map(k=>pedraIndex(p,k))") == [30, 31, 33]; j("pedraViraPagina(p)"); assert j("pedraSlots.map(k=>pedraIndex(p,k))") == [31, 33, 30]
    j("p.pd.page.fill(0)"); j.passo(.05)
    if FOTOS: poe('abre:33', 'eco:31', 'vida'); j("jornada.xp=460;pedraMenuAbre()"); foto2 = FOTOS/'dois-poderes.jpg'; j('palcoDesenha(.016)'); j.foto(str(foto2), interface=True); j("pedraMenuFecha()")
    j("pedraAjustes.doisPoderes=false")
    # Ofertas: em toda arma e em todo nível há três diferentes, uma que muda o jogo e no máximo uma simples.
    for dois in ('false', 'true'):
        j(f'pedraAjustes.doisPoderes={dois}')
        ruins = j('''(()=>{const r=[];for(const arma of pedraTypes)for(let s=0;s<8;s++){jornada.semente=s;jornada.cartas={dara:[]};jornada.xp=99999;prepara(arma);
          for(let n=0;n<19;n++){const o=crtOferta(p);if(new Set(o).size!==3||!o.some(crtMuda)||o.filter(c=>!crtMuda(c)).length>1)r.push([arma,s,n,o.join()].join(' '));jornada.cartas.dara.push(o[s%o.length]);}}return r;})()''')
        assert not ruins, ruins[:6]
    j('pedraAjustes.doisPoderes=false')
    # Sem mais cartas da adaga que mudem o jogo, entram as de outra arma, com o nome dela.
    j("jornada.xp=1300;prepara('dagger');jornada.cartas={dara:[...Object.entries(CARTAS_PODER).filter(([t,c])=>c.muda).flatMap(([t,c])=>c.ids.filter(id=>id>4&&id<10).map(id=>t+':'+id)),...Object.keys(CARTAS_PESSOAIS).filter(k=>CARTAS_PESSOAIS[k].muda)]}")
    assert j("crtFaltam(p)>0&&crtOferta(p).some(c=>crtParte(c).id>9)")
    if FOTOS: j('crtAbre()'); j('palcoDesenha(.016)'); j.foto(str(FOTOS/'outra-arma.jpg'), interface=True); j('pedraMenuFecha()'); j('pedraMenuAbre()'); j('palcoDesenha(.016)'); j.foto(str(FOTOS/'pausa-selos.jpg'), interface=True); j('pedraMenuFecha()')
    # Inimigos: no mapa novo acompanham o nível, no mapa já vencido só um terço.
    v = j('''(()=>{const r={};for(const xp of [0,260,860,1900]){jornada.xp=xp;jornada.forca={};const novo=jorInimigo('vida');jornada.forca={[pedraOnde()]:1};r[jorNivel()]=[novo,jorInimigo('vida')].map(x=>+x.toFixed(3));}return r;})()''')
    print('vida dos inimigos por nível, mapa novo e mapa vencido no nível 1:', v); assert v['1'] == [1, 1] and all(b < a for k, (a, b) in v.items() if k != '1')
# Partida guardada antes dos níveis, e uma jornada com texto quebrado: as duas abrem no nível 1, sem perder a partida.
with jogo(semente=5) as j:
    j(VENCE); j('pedraEnter(1);vence();S.gold=77;pedraSalva()')
    for texto in (None, '{quebrado'):
        j.page.evaluate("t=>{const k='cripta-arcana-jornada-teste';t===null?localStorage.removeItem(k):localStorage.setItem(k,t);window.__fica=1}", texto)
        j.page.reload(wait_until='commit', timeout=120000); j.page.wait_for_function('window.__pronto===true', timeout=90000); j.passo(.1)
        assert j('[X.room,S.gold,jorNivel()]') == [1, 77, 1], j('[X.room,S.gold,jorNivel()]')
    assert j.page.evaluate("localStorage.getItem('cripta-arcana-jornada-teste-copia')") == '{quebrado'
# Cada mapa novo paga 300 pontos, com o chefe valendo 120. Na entrada direta para um chefe não há níveis.
with jogo(semente=5) as j:
    for mapa in ('prisao', 'esgotos', 'geleira', 'deserto'):
        if mapa != 'prisao': j(f"X.jorSobe=0;pedraMuda('{mapa}')")
        pago = j("(()=>{jornada.xp=0;jornada.vencidas={};const r=[];for(let i=0;i<pedraRooms.length;i++){const a=jornada.xp;jorSalaVencida(i);r.push(jornada.xp-a);}return r;})()")
        print(mapa, pago); assert j('pedraOnde()') == mapa; assert 296 <= sum(pago) <= 304 and pago[-1] == 120, (mapa, pago)
for chefe in ('skarn', 'sekhet'):
    with jogo(chefe) as j:
        assert j('[jorLigada(),jorNivel(),crtNivelHUD()]') == [False, 1, '']
print('Cartas OK')
