"""Partida inteira em um mapa de salas ligadas, com lutas, chave, segredo, quedas e cartas. Usa o robô de tests/jornada.py e ensina a ele os caminhos.

    PYTHONUTF8=1 python estudos/mapa-continuo/jornada.py mapa jogadores semente [semente...]

Semente ímpar abre o segredo e passa por ele. O quarto jogador só luta: fora da luta fica parado e precisa ser trazido.
"""
import json, sys, time
from abre import jogo, planta, RAIZ
sys.path.insert(0, str(RAIZ/'tests'))
from jornada import PREPARA
CAMINHOS = r"""
// Em mapa que ainda não está ligado, vale o robô de tests/jornada.py.
const campoVelho=campo,vaiVelho=vai;
globalThis.pisoTodo=()=>{
  const g=MAP.g,chave=[X.room,CT.chave,g.x0,g.z0,obstacles.length].join();if(N.piso?.chave===chave)return N.piso;
  const w=g.w*2,h=g.h*2,c=new Uint8Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=g.x0+i/2,z=g.z0+j/2;if(!blocked(x,z,.56)&&ctVale(x,z))c[j*w+i]=1;}
  return N.piso={chave,w,h,c,x0:g.x0,z0:g.z0};
};
globalThis.campo=(chave,x,z)=>{
  if(!CT.ligado)return campoVelho(chave,x,z);
  const P=pisoTodo(),a=Math.round((x-P.x0)*2),b=Math.round((z-P.z0)*2),v=N.campo.get(chave);
  if(v&&v.P===P&&(v.a===a&&v.b===b||S.time-v.t<.6))return v.d;
  const d=new Uint16Array(P.w*P.h).fill(65535),fila=[],perto=[];
  for(let i=-7;i<8;i++)for(let j=-7;j<8;j++){const n=(b+j)*P.w+a+i;if(a+i>=0&&a+i<P.w&&b+j>=0&&b+j<P.h&&P.c[n])perto.push([i*i+j*j,n]);}
  perto.sort((p,q)=>p[0]-q[0]);for(const [k,n] of perto)if(k<=perto[0][0]+2){d[n]=0;fila.push(n);}
  for(const n of fila)for(const e of [1,-1,P.w,-P.w]){const m=n+e;if(P.c[m]&&d[m]===65535){d[m]=d[n]+1;fila.push(m);}}
  N.campo.set(chave,{a,b,d,t:S.time,P});return d;
};
globalThis.vai=(p,I,chave,x,z)=>{
  if(!CT.ligado)return vaiVelho(p,I,chave,x,z);
  const d=campo(chave,x,z),P=N.piso;let m=null,c=65535;
  for(let k=0;k<16;k++){const g=k*TAU/16,i=Math.round((p.pos.x+.8*Math.cos(g)-P.x0)*2),j=Math.round((p.pos.z+.8*Math.sin(g)-P.z0)*2);
    if(blocked(p.pos.x+.5*Math.cos(g),p.pos.z+.5*Math.sin(g),p.r))continue;const v=d[j*P.w+i];if(v<c){c=v;m=g;}}
  // Encurralado entre móveis: segura uma direção por meio segundo. Fica anotado.
  if(m===null){if(!(p.forca?.t>S.time)){p.forca={t:S.time+.5,g:Math.random()*TAU};N.soltas=(N.soltas||0)+1;}m=p.forca.g;}
  I.mx=Math.cos(m);I.mz=Math.sin(m);
};
{const luta=window.__bot;window.__bot=(p,I)=>{
  if(!CT.ligado)return luta(p,I);
  // Um empurrão de colega passa em instantes. Meio segundo fora do piso já é defeito.
  if(!p.dead&&(!Number.isFinite(p.pos.x+p.pos.z+p.alt)||!ctVale(p.pos.x,p.pos.z)&&!p.leap)){p.fora=(p.fora||0)+1;if(p.fora>15)N.fora=[X.room,p.pos.x,p.pos.z,p.alt];}else p.fora=0;
  if(CT.sala===X.room)for(const e of enemies)if(!e.dead&&!ctCaixa(ctAgora(),e.pos.x,e.pos.z))N.fugiu=[X.room,e.type,e.pos.x,e.pos.z];
  luta(p,I);
  if(!p.dead&&p!==pedraVivos()[0]&&p.slot!==3&&N.alvo&&!enemies.some(e=>!e.dead)&&!players.some(q=>q.dead))vai(p,I,'p',N.alvo.x,N.alvo.z);
  return I;};}
globalThis.ponto=q=>{
  if(!CT.ligado)return q;
  if(mata()){if(N.segredo&&X.room===2&&!X.fresta)return FLR_TRONCO;}
  else if(N.segredo&&esgotos&&X.room===1&&!X.fresta)return deserto?DES_ESCADA:geleira?{x:-12,z:-1.5}:{x:-11.6,z:4.4};
  if(!q?.liga)return q;const [x,z]=ctBoca(q.liga,q.dest),[ux,uz]=PORTA_LADOS[ctLado(q.liga,q.dest)];return {dest:q.dest,x:x-ux*1.8,z:z-uz*1.8};};
"""
T = PREPARA.replace("const sai=mata()?flrDestinos:esgotos?salDestinos:i=>pedraPlanta().saidas[i]", "const sai=i=>i<0?[]:pedraDestinos(i).map(d=>d.dest)")
T = T.replace("{x:0,z:-1}):rumo())", "{x:0,z:-1}):ponto(rumo()))").replace(":frio()?GEL_CHAVE:", ":areia()?DES_CHAVE:frio()?GEL_CHAVE:")
T = T.replace("throw Error('Nasceu preso em '+chave)", "throw Error('Nasceu preso em '+chave+' '+JSON.stringify([N.rota.slice(-3),preso.map(p=>[p.slot,p.pos.x,p.pos.z,p.r]),obstacles.filter(o=>preso.some(p=>Math.hypot(o.x-p.pos.x,o.z-p.pos.z)<o.r+p.r)),players.map(p=>[p.pos.x,p.pos.z])]))")
T = T.replace("blocked(p.pos.x,p.pos.z,p.r*.8)", "blocked(p.pos.x,p.pos.z,p.r*.3)")
assert T.count('ponto(rumo())') == 1 and T.count('areia()?DES_CHAVE') == 1 and 'sai=i=>i<0' in T
MANETES = "window.__m=[0,1,2].map(i=>({index:i,id:'manete',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));navigator.getGamepads=()=>__m;tick(1/60);"

def partida(mapa, n, semente):
    ini = time.time()
    with jogo(mapa, semente=semente) as j:
        avisos = []; j.page.on('console', lambda m: avisos.append(m.text) if 'Som ' in m.text else None)
        j.page.mouse.click(640, 360); planta(j); j(T); j(CAMINHOS); j(MANETES); j(f'N.segredo={semente % 2}'); j('if(N.segredo)N.flr=[1,2,3,4,5]')
        j(f"N.volta=()=>{{while(players.length<{n}){{const i=[0,1,2].find(k=>!players.some(p=>p.input===k)),p=pedraEntra(i);pedraTrocaCorpo(p,['grum','toran','lira','kael'][p.slot]);pedraArma(p,[0,3,2,5][p.slot]+{semente}%3);}}}};N.volta()")
        for _ in range(60):
            v = j(f'joga(30,{n})')
            if v.get('modo') == 'play' and j(f"pedraOnde()!=='{mapa}'"): v['modo'] = 'seguinte'; break
            if v.get('travou') or v.get('modo') != 'play' or j('N.fora||N.fugiu'): break
        v['fora'] = j('[N.fora||0,N.fugiu||0]')
        if v.get('travou') or v['fora'] != [0, 0]: j.foto(f'{sys.argv[0]}.erro-{n}-{semente}.jpg', interface=True)
        print(mapa, n, 'jogadores, semente', semente, round(time.time()-ini), 's', json.dumps(v, ensure_ascii=False), flush=True)
        assert not j.erros and not avisos, avisos[:3]
        assert v.get('modo') in ('end', 'seguinte') and v['fora'] == [0, 0], 'Não chegou ao fim'

if __name__ == '__main__':
    for s in sys.argv[3:]: partida(sys.argv[1], int(sys.argv[2]), int(s))
    print('Jornada ligada OK')
