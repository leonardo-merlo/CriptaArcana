"""Floresta Antiga no mapa contínuo: anda de sala em sala por todos os caminhos, com a chave e a trilha do tronco oco."""
from pathlib import Path
import sys
sys.path[:0] = [str(Path(__file__).resolve().parents[1]/'tools')]
from prova import jogo
ANDA = """globalThis.__vai=(v)=>{
  const de=X.room,p=players[0],def=CT.mapa.ligas.find(l=>(l.a===de&&l.b===v||l.b===de&&l.a===v)&&(!l.se||l.se()));
  if(!def)return 'escondida';for(let i=0;i<20;i++)tick(1/30);if(!CT.abertas.has(def))return 'fechada';
  // Busca o caminho no piso de verdade, com o corpo do jogador.
  const S=.5,B=CT.base,[ax,az]=ctBoca(def,v),k=(x,z)=>x+','+z,ini=[Math.round(p.pos.x/S),Math.round(p.pos.z/S)],vem=new Map([[k(...ini),null]]),fila=[ini];let fim=null;
  for(const n of fila){if(Math.hypot(n[0]*S-ax,n[1]*S-az)<.8){fim=n;break;}for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const m=[n[0]+a,n[1]+b],c=k(...m);if(vem.has(c)||fila.length>60000||blocked(m[0]*S,m[1]*S,p.r)||!ctVale(m[0]*S,m[1]*S))continue;vem.set(c,n);fila.push(m);}}
  if(!fim)return 'sem caminho';
  const L=[];for(let n=fim;n;n=vem.get(k(...n)))L.push(n);L.reverse();
  {const [ux,uz]=PORTA_LADOS[ctLado(def,v)],[a,b]=L.at(-1);for(let q=1;q<5;q++)L.push([a-ux*q,b-uz*q]);}
  // Anda com o controle, no ritmo do jogo. Os outros vêm atrás, em fila.
  const ond=new Map();let i=0,pior=0,salto=0,alt=p.alt,t=0;const X0=B.x,Z0=B.z;
  window.__bot=(q,I)=>{
    // Quem ainda espera a vez só abre espaço para o primeiro.
    if(q!==p&&i<3*q.slot+1){const dx=q.pos.x-p.pos.x,dz=q.pos.z-p.pos.z,l=Math.hypot(dx,dz)||1;if(l<1.7){I.mx=dx/l;I.mz=dz/l;}return I;}
    const n=clamp(Math.floor(i)-3*q.slot,0,L.length-1);let k=q===p?n:ond.get(q)||0;const perto=([a,b])=>Math.hypot(a*S+X0-CT.base.x-q.pos.x,b*S+Z0-CT.base.z-q.pos.z)<.6;while(k<n&&perto(L[k]))k++;ond.set(q,k);const [a,b]=L[k],o=[0,0],dx=a*S+X0-CT.base.x+o[0]-q.pos.x,dz=b*S+Z0-CT.base.z+o[1]-q.pos.z,l=Math.hypot(dx,dz)||1;if(l>.2){I.mx=dx/l;I.mz=dz/l;}return I;};
  for(;X.room===de&&t<40;t+=1/30){
    const a=L[Math.min(Math.floor(i),L.length-1)];if(Math.hypot(a[0]*S-p.pos.x,a[1]*S-p.pos.z)<.6)i=Math.min(i+1,L.length+8);else if(i>=L.length)i=Math.min(i+.2,L.length+8);
    alt=p.alt;const base=CT.base.y;tick(1/30);if(CT.base.y===base)salto=Math.max(salto,Math.abs(p.alt-alt));
    if(X.room===de){pior=Math.max(pior,Math.abs(p.alt-chaoY(p.pos.x,p.pos.z)));if(!ctVale(p.pos.x,p.pos.z)||blocked(p.pos.x,p.pos.z,p.r*.5))return 'fora do piso '+[p.pos.x,p.pos.z];}
  }
  window.__bot=null;if(X.room!==v)return 'parou em '+[p.pos.x.toFixed(1),p.pos.z.toFixed(1),i,L.length];
  for(let n=0;n<45;n++)tick(1/30);
  for(const q of players)if(!ctCaixa(ctAgora(),q.pos.x,q.pos.z)&&!X.cleared.has(v))return 'ficou de fora';
  return +t.toFixed(1);}
globalThis.__vence=()=>{for(let i=0;i<6000&&!X.cleared.has(X.room);i++){for(const p of players)p.invuln=9;if(i%30===0)for(const e of enemies.slice())if(!e.dead&&e.spawnT<=0)hurtEnemy(e,99999,{pl:players[0]});tick(1/30);}for(let i=0;i<75;i++){tick(1/30);if(pmEstado.tela==='cartas')pedraMenuFecha();}}"""
MANETES = "()=>{window.__m=[0,1,2].map(i=>({index:i,id:'manete',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));navigator.getGamepads=()=>__m;}"
for n in map(int, sys.argv[1:] or ('1', '4')):
    with jogo('floresta', semente=2+n) as j:
        avisos = []; j.page.on('console', lambda m: avisos.append(m.text) if 'Som ' in m.text else None); j.page.mouse.click(640, 360)
        j(ANDA)
        def vai(*l):
            for v in l:
                de = j('X.room'); r = j(f'__vai({v})'); print(n, de, '>', v, r, flush=True); assert isinstance(r, (int, float)), (de, v, r); j('__vence()')
        if n > 1: j.page.evaluate(MANETES)
        for i in range(n-1):
            for v in (1, 0): j.page.evaluate(f'()=>{{__m[{i}].buttons[0]={{pressed:!!{v},value:{v}}}}}'); j.passo(1/30)
        assert j('players.length') == n and j('floresta&&CT.ligado')
        assert j('__vai(1)') == 'fechada', 'O caminho fecha na luta'
        j('__vence()'); vai(1, 0, 1, 3, 4); assert j('__vai(5)') == 'fechada', 'O Coração pede a chave'
        vai(2); assert j('__vai(3)') == 'escondida', 'O tronco começa tapado'
        j('players[0].pos.set(FLR_CHAVE.x,0,FLR_CHAVE.z);tick(1/30)'); assert j('X.key') is True, 'Chave'
        j("players[0].pos.set(FLR_TRONCO.x,0,FLR_TRONCO.z+.4);tick(1/30);pedraActions().find(a=>a.key==='H').run()"); vai(3, 2, 1, 2, 4, 5)
        assert j('X.cleared.size') == 6
        # A saída do mapa continua com marca no chão.
        j("window.__fim=0;globalThis.__q=portasDaSala().find(q=>q.dest===-1);players.forEach(p=>p.pos.set(__q.x,0,__q.z));for(let i=0;i<90&&S.mode==='play';i++)tick(1/30)")
        assert j('S.mode') == 'end', 'A saída termina a Floresta'
        assert not avisos, avisos[:3]
        print(n, 'jogador(es): todos os caminhos, erros', j.erros); assert not j.erros
print('Caminhos OK')
