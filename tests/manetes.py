"""Manetes no testar.html, só com os botões e a alavanca: entrar, andar até cada porta, bater, esquivar, erguer a guarda e lançar poder.

    PYTHONUTF8=1 python tests/manetes.py
"""
from pathlib import Path
import os, sys
os.environ.setdefault('PAGINA', 'testar.html')
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'tools'))
from prova import jogo

MANETES = """()=>{const m=[0,1,2].map(i=>({index:i,id:'manete',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));
  navigator.getGamepads=()=>m;window.__botao=(i,b,v)=>{m[i].buttons[b]={pressed:!!v,value:v}};window.__eixo=(i,x,z)=>{m[i].axes[0]=x;m[i].axes[1]=z}}"""
with jogo(semente=7) as j:
    j.page.evaluate(MANETES)
    def aperta(i, b):
        for v in (1, 0):
            j.page.evaluate(f'__botao({i},{b},{v})'); j.passo(1/60)
    for i in range(3): aperta(i, 0)
    assert j('players.length') == 4, 'As três manetes entram com A'
    j("X.cleared=new Set(pedraRooms.keys());X.key=true;for(const k of ['ronda','batida'])X.feitos.add(k);")
    # Cada manete leva o grupo por uma porta, empurrando só a alavanca.
    for vez in range(6):
        i = vez % 3
        j("pedraEnter(2,true)"); j.passo(1)
        saida = j(f"(()=>{{const q=portasDaSala(),a=q[{vez}%q.length],p=players.find(p=>p.input==={i});p.pos.set(a.x-a.ux*2.2,0,a.z-a.uz*2.2);collide(p.pos,p.r);return [a.dest,a.ux,a.uz];}})()")
        j.passo(.3); j.page.evaluate(f'__eixo({i},{saida[1]},{saida[2]})'); j.passo(2.6); j.page.evaluate(f'__eixo({i},0,0)'); j.passo(1)
        # Com as salas ligadas a porta não transporta: a alavanca passa por ela e segue pelo corredor.
        alem = j(f"(()=>{{const a=portasDaSala().find(a=>a.dest==={saida[0]}),p=players.find(p=>p.input==={i});return X.room==={saida[0]}?9:a?(p.pos.x-a.x)*a.ux+(p.pos.z-a.z)*a.uz:0}})()")
        assert alem > 1.5, f'A manete {i} atravessa a porta para {saida[0]}: {alem}'
    j("pedraEnter(2,true);nasce('chaves',0,-4);alvo.st.stun=99;S.time+=1"); j.passo(.2)
    for i in range(3):
        j(f"{{const p=players.find(p=>p.input==={i});p.pos.set(alvo.pos.x,0,alvo.pos.z+2.4);p.invuln=99;globalThis.antes=alvo.hp;}}")
        j.page.evaluate(f'__eixo({i},0,-.4)'); j.passo(.05); j.page.evaluate(f'__eixo({i},0,0)'); j.page.evaluate(f'__botao({i},7,1)'); j.passo(1.2); j.page.evaluate(f'__botao({i},7,0)')
        assert j('alvo.hp<antes'), f'A manete {i} acerta o golpe'
        j.page.evaluate(f'__botao({i},6,1)'); j.passo(.15)
        assert j(f'players.find(p=>p.input==={i}).shielding'), f'A manete {i} ergue a guarda'
        j.page.evaluate(f'__botao({i},6,0)'); j.passo(.8); aperta(i, 0)
        assert j(f'players.find(p=>p.input==={i}).cd.dash>0'), f'A manete {i} esquiva'
        j.passo(1); aperta(i, 2)
        assert j(f'players.find(p=>p.input==={i}).pd.ready.some(v=>v>S.time)'), f'A manete {i} lança o poder'
        j.passo(1.5)
print('Manetes OK')
