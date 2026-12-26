"""Templo no Deserto: vai andando até cada passagem, com a chave e a escada soterrada, sozinho e com quatro jogadores."""
from pathlib import Path
import sys
sys.path[:0] = [str(Path(__file__).resolve().parents[1]/'tools')]
from prova import jogo
ANDA = """globalThis.__anda=(para)=>{
  const de=X.room,p=players[0],d=portasDaSala().find(q=>q.dest===para),D=pedraDestinos(de).find(q=>q.dest===para);
  if(!D)return 'escondida';if(!d)return 'sem porta';if(D.trancada||!portasLivres())return 'fechada';
  for(let i=0;i<40;i++)tick(1/30);
  const N=161,ini=pedraNo(Math.round(p.pos.x/PEDRA_PASSO),Math.round(p.pos.z/PEDRA_PASSO)),vem=new Int32Array(N*N).fill(-1),fila=[ini];vem[ini]=ini;let fim=-1;
  for(const n of fila){const x=(Math.floor(n/N)-80)*PEDRA_PASSO,z=(n%N-80)*PEDRA_PASSO;if(Math.hypot(x-d.x,z-d.z)<PORTA_RAIO-.3){fim=n;break;}
    for(const m of [n+N,n-N,n+1,n-1])if(X.livre[m]&&vem[m]<0){vem[m]=n;fila.push(m);}}
  if(fim<0)return 'inalcançável';
  const v=[];for(let n=fim;n!==ini;n=vem[n])v.push(n);v.reverse();
  const por=n=>{p.pos.x=(Math.floor(n/N)-80)*PEDRA_PASSO;p.pos.z=(n%N-80)*PEDRA_PASSO;tick(1/30);};
  for(const n of v){por(n);if(X.room!==de||X.passa)break;}
  for(let i=0;i<90&&X.room===de;i++){if(X.passa)tick(1/30);else por(fim);}
  const r=X.room,preso=players.some(q=>blocked(q.pos.x,q.pos.z,q.r*.8));
  for(let i=0;i<60;i++)tick(1/30);
  return X.room!==r?'voltou sozinho':preso?'preso':r;}
globalThis.__vence=()=>{for(let i=0;i<6000&&!X.cleared.has(X.room);i++){for(const p of players)p.invuln=9;if(i%30===0)for(const e of enemies.slice())if(!e.dead&&e.spawnT<=0)hurtEnemy(e,99999,{pl:players[0]});tick(1/30);}for(let i=0;i<75;i++){tick(1/30);if(pmEstado.tela==='cartas')pedraMenuFecha();}}"""
def anda(j, a):
    r = j(f'__anda({a})'); assert r == a, (j('X.room'), a, r); j('__vence()')
MANETES = "()=>{window.__m=[0,1,2].map(i=>({index:i,id:'manete',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));navigator.getGamepads=()=>__m;}"
for n in (1, 4):
    with jogo('deserto', semente=2+n) as j:
        # Com um clique o som liga, como na partida de verdade.
        avisos = []; j.page.on('console', lambda m: avisos.append(m.text) if 'Som ' in m.text else None); j.page.mouse.click(640, 360)
        j(ANDA); vai = lambda *l: [anda(j, a) for a in l]
        if n > 1: j.page.evaluate(MANETES)
        for i in range(n-1):
            for v in (1, 0): j.page.evaluate(f'()=>{{__m[{i}].buttons[0]={{pressed:!!{v},value:{v}}}}}'); j.passo(1/30)
        assert j('players.length') == n and j('deserto')
        assert j('__anda(1)') == 'fechada', 'A passagem fecha na luta'
        j('__vence()'); vai(1, 0, 1, 2, 4); assert j('__anda(5)') == 'fechada', 'O Santuário pede a chave'
        assert j('__anda(1)') == 'escondida', 'A escada começa soterrada'
        vai(2, 3); j('players[0].pos.set(DES_CHAVE.x,0,DES_CHAVE.z);tick(1/30)'); assert j('X.key') is True, 'Chave'
        vai(2, 1); j("players[0].pos.set(DES_ESCADA.x-1.6,0,DES_ESCADA.z);tick(1/30);pedraActions().find(a=>a.key==='H').run()"); vai(4, 1, 4, 2, 3, 5)
        assert j('X.cleared.size') == 6
        assert not avisos and j("pedraRig?.ctx.state==='running'"), avisos[:3]
        print(n, 'jogador(es): todas as passagens, erros', j.erros); assert not j.erros
print('Deserto OK')
