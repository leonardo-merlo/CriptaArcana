"""Plantas e arranjos da expedição: toda combinação dá para jogar até o fim.

    PYTHONUTF8=1 python tests/variacoes.py
"""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'tools'))
from prova import jogo

with jogo(semente=7) as j:
    # Caminhos: tudo se alcança, ninguém fica preso e o caminho mais curto tem sempre o mesmo número de lutas.
    ruins = j("""pedraPlantas.flatMap(({saidas,mapa},n)=>{
      const erros=[],luta=[0,1,2,3,4,8];
      const chega=a=>{const v=[a];for(const s of v)for(const d of saidas[s])if(!v.includes(d))v.push(d);return v;};
      if(chega(0).length!==10)erros.push('não alcança tudo');
      for(let a=0;a<9;a++)if(!chega(a).includes(9))erros.push('preso em '+a);
      if(saidas.some(s=>s.length>4))erros.push('mais saídas que teclas');
      if(saidas.some((s,a)=>s.includes(9)&&a!==8))erros.push('Arena fora do Tribunal');
      if(saidas.some((s,a)=>s.includes(7)&&a!==6))erros.push('Cofre fora do Mercado');
      const custo=Array(10).fill(99);custo[0]=1;
      for(let k=0;k<10;k++)saidas.forEach((s,a)=>s.forEach(d=>custo[d]=Math.min(custo[d],custo[a]+(luta.includes(d)?1:0))));
      if(custo[9]!==5)erros.push('lutas até a Arena: '+custo[9]);
      mapa.forEach((a,i)=>mapa.forEach((b,k)=>{if(i<k&&Math.hypot(a[0]-b[0],a[1]-b[1])<28)erros.push('mapa: '+i+' sobre '+k);}));
      return erros.map(e=>n+': '+e);
    })""")
    assert not ruins, ruins
    # Salas: em cada arranjo, dos dois lados, os pontos usados pelo jogo ficam livres e ligados à entrada.
    ruins = j("""(()=>{
      const erros=[],real=pedraArranjo,nasce=[[0,-6],[-6,-4],[6,-4],[0,-2]],fila=[-2.25,-.75,0,.75,2.25].map(x=>[x,5]);
      const perto=(o,[x,z],r)=>Math.hypot(o.x-x,o.z-z)<o.r+r;
      for(const [sala,lista] of Object.entries(pedraArranjos)){
        const i=+sala;X.cleared=new Set();X.molde=0;pedraEnter(i,true);const antes=obstacles.length;
        X.molde=1;
        lista.forEach((arranjo,n)=>{for(const s of [-1,1]){
          globalThis.__arranjo=arranjo.map(([nome,x,z])=>[nome,x*s,z,s]);
          const g=X.decor,quem=sala+'/'+n+'/'+s;
          obstacles.length=antes;for(const [nome,x,z,q] of globalThis.__arranjo)pedraCobre[nome]({bloco(){},entulho(){},sombra(){},fogo(){},E:pedraEscultor(),obs:addObs},x,z,q);
          const novos=obstacles.slice(antes);X.livre=pedraAlcance(players[0]);
          const livre=([x,z])=>X.livre[pedraNo(Math.round(x/PEDRA_PASSO),Math.round(z/PEDRA_PASSO))];
          for(const p of [...nasce,...pedraEntradas])if(novos.some(o=>perto(o,p,.9)))erros.push(quem+' entrada do inimigo '+p);
          for(const p of fila)if(novos.some(o=>perto(o,p,.6))||!livre(p))erros.push(quem+' jogador '+p);
          for(const p of nasce)if(!livre(p))erros.push(quem+' isolado '+p);
          if(i===3)for(const p of [[-8.7,-1.6],[8.7,-1.6],[-8.2,4.6],[8.2,4.6]])if(!livre(p))erros.push(quem+' túmulo '+p);
          if(i===4)for(const x of [-5,0,5])for(const z of [-3,3])if(novos.some(o=>perto(o,[x,z],1.65)))erros.push(quem+' grelha '+[x,z]);
          const seg=pedraSegredos[i];
          if(seg){let ok=false;for(let a=0;a<6.3;a+=.2)for(let r=.5;r<seg.alcance;r+=.2)ok||=!!livre([seg.x+r*Math.cos(a),seg.z+r*Math.sin(a)]);if(!ok)erros.push(quem+' segredo');}
        }});
      }
      return erros;
    })()""")
    assert not ruins, ruins
    # A mesma semente repete planta e móveis, e toda alternativa aparece em alguma partida.
    vistos = j("""(()=>{const guarda=X.semente,p=new Set(),a={},tudo=new Set();
      const le=()=>JSON.stringify([pedraPlantas.indexOf(pedraPlanta()),...Object.keys(pedraArranjos).map(i=>pedraArranjo(i))]);
      for(let s=0;s<400;s++){X.semente=s*7919;const x=le();if(x!==le())throw Error('não repete');tudo.add(x);
        p.add(pedraPlantas.indexOf(pedraPlanta()));for(const i in pedraArranjos)(a[i]??=new Set()).add(JSON.stringify(pedraArranjo(i)));}
      X.semente=guarda;return [p.size,Object.values(a).map(v=>v.size),tudo.size];})()""")
    assert vistos[0] == 4 and all(n == 7 for n in vistos[1]), vistos
    # Partida guardada antes desta mudança volta para a prisão fixa.
    assert j("X.molde=0;pedraPlanta()===pedraPlantas[0]&&Object.keys(pedraArranjos).every(i=>!pedraArranjo(i).length)")
    # Sala montada de verdade em cada arranjo, sem erro.
    j("X.molde=1;for(let s=0;s<24;s++){X.semente=s*104729;for(const i in pedraArranjos)pedraEnter(+i,true);}")
    # Trio de inimigos corpo a corpo dá a volta nos móveis e chega em quem está parado do outro lado.
    presos = j("""(()=>{const out=[],p=players[0];
    for(const i in pedraArranjos)for(let n=0;n<4;n++)for(const lado of [1,-1]){
      X.molde=1;let s=0;for(;;s++){X.semente=s;if(JSON.stringify(pedraArranjo(i))===JSON.stringify(pedraArranjos[i][n].map(([a,x,z])=>[a,x*lado,z,lado])))break;}
      X.cleared=new Set([0,1,2,3,4,5,6,7,8]);pedraEnter(+i,true);
      for(const alvo of [[0,5],[-7,3.5],[7,3.5],[3,-6]])for(const grupo of [['osso','osso','osso'],['osso','pr_guarda','preso'],['carrasco','osso','osso']]){
        for(const e of enemies){scene.remove(e.mesh);e.bar.remove();}enemies.length=0;for(const t of teles)scene.remove(t.g);teles.length=0;
        X.ev=X.luta=X.resto=null;p.dead=false;p.hp=p.maxHp;p.pos.set(alvo[0],0,alvo[1]);
        const norte=alvo[1]<0,es=grupo.map((t,k)=>nasce(t,[0,-6,6][k],norte?[7,5,5][k]:[-6,-4,-4][k])),ok=new Set();let t=0;
        for(;t<14&&ok.size<3;t+=.05){p.pos.set(alvo[0],0,alvo[1]);p.invuln=99;p.hp=p.maxHp;tick(.05);
          es.forEach((e,k)=>{if(Math.hypot(e.pos.x-p.pos.x,e.pos.z-p.pos.z)<4||e.technique||e.acao)ok.add(k);});}
        if(ok.size<3)out.push([i+'/'+n+'/'+lado,alvo,grupo,es.map((e,k)=>ok.has(k)?'ok':e.pos.x.toFixed(1)+','+e.pos.z.toFixed(1))].join(' '));
      }}
    return out;})()""")
    assert not presos, presos
    j("for(const e of enemies){scene.remove(e.mesh);e.bar.remove();}enemies.length=0")
    # Continuar devolve a mesma prisão. A partida guardada sem molde volta para a fixa.
    j("X.inicio=false;S.mode='play';X.molde=1;X.semente=7919;X.cleared=new Set([0]);pedraEnter(2,true);globalThis.antes=JSON.stringify([X.semente,pedraPlanta(),pedraArranjo(2)]);"
      "X.semente=1;X.molde=0;X.retoma=pedraLeSalvo();")
    j("localStorage.setItem('copia',localStorage.getItem(PEDRA_SALVO));pedraRetoma()")
    assert j("X.room===2&&JSON.stringify([X.semente,pedraPlanta(),pedraArranjo(2)])===antes"), 'Continuar mudou a prisão'
    j("{const s=JSON.parse(localStorage.getItem('copia'));delete s.molde;localStorage.setItem(PEDRA_SALVO,JSON.stringify(s));X.retoma=pedraLeSalvo();pedraRetoma();}")
    assert j("X.molde===0&&pedraPlanta()===pedraPlantas[0]"), 'Partida antiga mudou de prisão'
print('Variações OK ·', vistos[2], 'prisões diferentes em 400')
