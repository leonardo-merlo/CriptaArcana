// Cenário das dez salas da expedição. Ondas e regras ficam em expedicao.js.
// Cada sala é uma obra: contorno poligonal, cantaria instanciada do kit, peças esculpidas mescladas
// e um punhado de chamas. Tudo o que é da sala vive em X.decor e é descartado na troca.
const PC={ferro:0x38374A,aco:0x68728D,claro:0xD8D4CC,latao:0xECA451,ouro:0xFFB452,couro:0x674137,
  madeira:0x7a553c,madeiraE:0x4d3528,madeiraC:0x9a704c,vinho:0x902534,rubro:0xC32B3D,osso:0xdfcaaa,
  breu:0x171321,pedra:0x697789,pedraC:0x8794a1,pedraE:0x3b465a,vela:0xf0dcb2,verde:0x2c7a5b,palha:0xc79a4e};
let pedraBase, pedraSala;
// Materiais raros ficam vivos entre salas: recriá-los obrigaria a placa a recompilar o sombreador.
const pedraFixo=(chave,fn)=>pedraBase.fixos[chave]??=fn();

/* ---------- fundação: piso, materiais e texturas que atravessam a expedição ---------- */
function pedraFundar(grit,drawSlate,drawSeal){
  const slate=document.createElement('canvas');slate.width=2048;slate.height=1280;
  const c=slate.getContext('2d');drawSlate(c);
  c.globalCompositeOperation='overlay';c.globalAlpha=.36;
  for(let x=0;x<32;x+=4)for(let y=0;y<20;y+=4)c.drawImage(grit.image,x,y,4,4);
  const tela=canvasTex(2048,1280,()=>{});
  const nevoa=canvasTex(256,256,q=>{
    for(let i=0;i<46;i++){
      const x=sr(0,256),y=sr(0,256),r=sr(24,70),g=q.createRadialGradient(0,0,0,0,0,r);
      g.addColorStop(0,'rgba(255,255,255,.2)');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;
      for(const dx of [-256,0,256])for(const dy of [-256,0,256]){q.save();q.translate(x+dx,y+dy);q.fillRect(-r,-r,2*r,2*r);q.restore();}
    }
  });
  const luz=canvasTex(96,96,q=>{
    const g=q.createRadialGradient(48,48,0,48,48,48);
    for(const [p,a] of [[0,1],[.12,.62],[.36,.24],[.7,.06],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')');
    q.fillStyle=g;q.fillRect(0,0,96,96);
  });
  pedraBase={fixos:{},slate,tela,nevoa,drawSeal,celas:MAP.g.c.slice(),
    piso:std(0xa8c7ce,{map:tela,bumpMap:tela,bumpScale:.052}),
    cantaria:new THREE.MeshLambertMaterial({vertexColors:true,map:grit}),
    peca:Object.assign(prisonFinish(.66),{color:new THREE.Color(0xbcc6d6)}),
    brilho:new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}),
    halo:new THREE.MeshBasicMaterial({map:luz,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false})};
  ticks.push(dt=>{if(!ctAnima(dt))pedraSala?.tick(dt);});
}
// Peças pequenas repetidas. A geometria nasce uma vez e fica no cache comum.
const PEDRA_PECAS={
  elo:['peca',E=>E.tube(0x57535c,Array.from({length:9},(_,i)=>[.24*Math.cos(i*TAU/8),.15*Math.sin(i*TAU/8),0,.05]),4)],
  tigela:['peca',E=>{
    E.loft(PC.ferro,[[0,0,0,.24,.24],[0,.1,0,.2,.2],[0,.16,0,.46,.46],[0,.34,0,.56,.56]],8);
    E.loft(PC.latao,[[0,.33,0,.6,.6],[0,.41,0,.6,.6]],8);E.loft(0x5a2412,[[0,.41,0,.5,.5],[0,.46,0,.34,.34]],8);
  }],
  chama:['brilho',E=>{
    // Corpo claro e três línguas que se torcem para fora.
    E.loft(0xffe08c,[[0,0,0,.18,.18],[0,.16,0,.28,.28],[0,.36,0,.2,.2],[0,.5,0,.06,.06]],7);
    for(const [a,h,r] of [[.4,1,.2],[2.5,.72,.17],[4.5,.84,.18]]){
      const c=Math.cos(a),n=Math.sin(a),p=(d,y,q)=>[d*c-.5*d*d*n,y*h,d*n+.5*d*d*c,q*r/.2];
      E.tube(0xffa632,[p(.06,.1,.17),p(.15,.36,.2),p(.13,.58,.14)],6);E.tube(0xff6a16,[p(.13,.57,.14),p(.06,.78,.08),p(.1,1.02,.008)],6);
    }
  }],
  caveira:['peca',E=>{
    E.oval(PC.osso,0,.23,-.02,.21,.21,.23,7);E.loft(0xc8b08e,[[0,0,.05,.11,.1],[0,.13,.05,.15,.14]],6);
    for(const s of [-1,1])E.panel(PC.breu,s*.085,.2,.165,[[-.055,-.05],[.055,-.05],[.05,.05],[-.05,.05]],.05);
    E.panel(PC.breu,0,.1,.18,[[-.025,0],[.025,0],[0,.06]],.02);
  }],
  moeda:['peca',E=>E.loft(0xe0a03c,[[0,0,0,.13,.13],[0,.05,0,.13,.13]],7)],
  lingote:['peca',E=>pedraCaixa(E,0xc98a34,0,0,0,.5,.18,.24,.05)]
};
function pedraCaixa(E,cor,x,y,z,w,h,d,b=.03){
  const k=Math.SQRT1_2;
  E.loft(cor,b?[[x,y,z,(w-2*b)*k,(d-2*b)*k],[x,y+b,z,w*k,d*k],[x,y+h-b,z,w*k,d*k],[x,y+h,z,(w-2*b)*k,(d-2*b)*k]]
    :[[x,y,z,w*k,d*k],[x,y+h,z,w*k,d*k]],4);
}
// Desenha fn em coordenadas locais e leva o resultado para (x,y,z), girado em y e escalado.
function pedraEm(E,x,y,z,ry,s,fn){
  const m=E.mark(),c=Math.cos(ry)*s,n=Math.sin(ry)*s;fn(E);
  E.transform(m,(a,b,d)=>[x+a*c+d*n,y+b*s,z-a*n+d*c]);
}
// Deita para trás uma peça desenhada em pé, a favor da câmera.
function pedraInclina(E,x,y,z,t,fn){
  const m=E.mark(),c=Math.cos(t),n=Math.sin(t);fn(E);
  E.transform(m,(a,b,d)=>[x+a,y+b*c+d*n,z-b*n+d*c]);
}
// Peça torneada em y, virada para que o topo olhe para a frente com inclinação t.
function pedraDisco(E,x,y,z,t,fn){
  const m=E.mark(),c=Math.cos(t),n=Math.sin(t);fn(E);
  E.transform(m,(a,b,d)=>[x+a,y+b*n-d*c,z+b*c+d*n]);
}

/* ---------- mobília ---------- */
const PM={
  barril(E,k=1){
    for(let i=0;i<9;i++){
      const a=i*TAU/9;
      pedraEm(E,Math.sin(a)*.44*k,0,Math.cos(a)*.44*k,a,k,q=>q.loft(i%2?PC.madeira:PC.madeiraC,[[0,0,-.03,.21,.09],[0,.5,.06,.25,.1],[0,1,-.03,.21,.09]],4));
    }
    E.loft(PC.madeiraE,[[0,.03,0,.42*k,.42*k],[0,.93*k,0,.42*k,.42*k]],9);
    for(const [y,r] of [[.1,.585],[.45,.655],[.79,.585]])E.loft(PC.ferro,[[0,y*k,0,r*k,r*k],[0,(y+.1)*k,0,r*k,r*k]],9);
  },
  caixote(E,s=1){
    pedraCaixa(E,PC.madeiraE,0,.05*s,0,.98*s,.92*s,.98*s,0);
    for(const a of [-1,1])for(const b of [-1,1])pedraCaixa(E,PC.madeiraC,a*.46*s,0,b*.46*s,.18*s,1.04*s,.18*s,.02);
    for(const y of [.02,.86])for(const a of [-1,1]){
      pedraCaixa(E,PC.madeira,0,y*s,a*.47*s,.8*s,.18*s,.14*s,.02);pedraCaixa(E,PC.madeira,a*.47*s,y*s,0,.14*s,.18*s,.8*s,.02);
    }
    for(let i=-1;i<2;i++)pedraCaixa(E,i?PC.madeira:PC.madeiraC,i*.25*s,.94*s,0,.23*s,.09*s,.78*s,.015);
    E.panel(PC.madeiraC,0,.5*s,.49*s,[[-.38*s,-.34*s],[-.26*s,-.34*s],[.38*s,.34*s],[.26*s,.34*s]],.05);
  },
  bau(E,ouro=true){
    pedraCaixa(E,PC.madeira,0,0,0,1.5,.72,.95,.04);
    for(const x of [-.66,0,.66])pedraCaixa(E,PC.latao,x,-.01,0,.14,.76,1.01,.02);
    pedraCaixa(E,PC.latao,0,.64,0,1.58,.12,1.02,.02);
    E.keyhole(0,.44,.5,.9,PC.ouro);
    pedraInclina(E,0,.72,-.46,.62,q=>{
      for(const [c,w,k] of [[PC.madeira,1.46,1],[PC.latao,1.58,.18]]){
        const m=q.mark();
        q.loft(c,[[0,-w/2,0,.5,.34],[0,w/2,0,.5,.34]],8);
        q.transform(m,(a,b,d)=>[b*(k<1?1:1),a*(k<1?1:1)+.46,d]);
        if(k<1)break;
      }
      pedraCaixa(q,PC.breu,0,.12,.28,1.24,.68,.1,0);
    });
    if(ouro){
      E.loft(0xd08e30,[[0,.6,.02,.66,.4],[.04,.86,0,.5,.3],[-.05,1.04,-.05,.2,.14]],9);
      for(const [x,y,z] of [[-.38,.88,.2],[.33,.92,.16],[.02,1.02,.1],[.52,.8,.24],[-.12,.86,.32]])E.oval(0xffc45e,x,y,z,.11,.05,.1,6);
      E.oval(0xd0314a,.22,1,.14,.09,.1,.09,5);
    }
  },
  mesa(E,w=2.2,d=1.1){
    for(const a of [-1,1])for(const b of [-1,1])pedraCaixa(E,PC.madeiraE,a*(w/2-.16),0,b*(d/2-.16),.18,.86,.18,.02);
    pedraCaixa(E,PC.madeiraE,0,.28,0,w-.3,.1,.12,0);
    for(let i=0;i<3;i++)pedraCaixa(E,[PC.madeira,PC.madeiraC,PC.madeira][i],0,.84,(i-1)*d/3,w+(i%2?.08:0),.12,d/3-.02,.02);
  },
  banco(E,w=2.6){
    for(const s of [-1,1]){pedraCaixa(E,PC.madeiraE,s*(w/2-.25),0,0,.2,.5,.6,.02);pedraCaixa(E,PC.madeiraE,s*(w/2-.25),.4,-.32,.18,.8,.14,.02);}
    pedraCaixa(E,PC.madeiraC,0,.46,.08,w,.13,.62,.03);
    pedraCaixa(E,PC.madeira,0,.8,-.34,w,.34,.12,.03);
  },
  saco(E,c=0xa58a63){
    E.loft(c,[[0,0,0,.36,.33],[0,.24,0,.47,.42],[0,.52,0,.36,.33],[.03,.66,0,.13,.12]],7);
    E.loft(PC.couro,[[.03,.64,0,.15,.14],[.03,.7,0,.15,.14]],7);E.loft(c,[[.03,.7,0,.11,.1],[.05,.84,0,.21,.19]],7);
  },
  vela(E,h=.4){E.loft(PC.vela,[[0,0,0,.13,.13],[0,.05,0,.085,.085],[0,h,0,.075,.075]],6);},
  lanterna(E){
    E.loft(PC.ferro,[[0,0,0,.2,.2],[0,.08,0,.27,.27],[0,.13,0,.27,.27]],6);
    for(let i=0;i<6;i++){const a=(i+.5)*TAU/6;pedraCaixa(E,PC.latao,.235*Math.cos(a),.12,-.235*Math.sin(a),.05,.48,.05,0);}
    E.loft(PC.ferro,[[0,.58,0,.31,.31],[0,.64,0,.31,.31],[0,.86,0,.07,.07],[0,.96,0,.05,.05]],6);
  },
  bigorna(E){
    E.loft(PC.madeiraE,[[0,0,0,.62,.62],[0,.12,0,.56,.56],[0,.62,0,.54,.54]],9);
    for(const y of [.1,.45])E.loft(PC.ferro,[[0,y,0,.6,.6],[0,y+.09,0,.6,.6]],9);
    pedraCaixa(E,PC.ferro,0,.62,0,.95,.16,.6,.04);pedraCaixa(E,PC.ferro,0,.76,0,.5,.2,.36,.02);
    pedraCaixa(E,PC.aco,0,.94,0,1.25,.27,.5,.04);
    const m=E.mark();E.loft(PC.aco,[[0,0,0,.17,.22],[0,.42,0,.1,.12],[0,.72,0,.02,.03]],6);
    E.transform(m,(a,b,d)=>[.6+b,1.1-a+b*.05,d]);
    pedraCaixa(E,PC.claro,0,1.2,0,1.18,.025,.42,0);
  },
  // Figura encapuzada: estátuas, contrabandista e réu de pedra usam a mesma talha.
  vulto(E,[manto,sombra,orla,rosto],{maos=true,olhos}={}){
    E.loft(sombra,[[0,0,0,.6,.5],[0,.1,0,.62,.52],[0,.74,0,.44,.37]],10);
    E.loft(manto,[[0,.1,.02,.56,.5],[0,.8,.02,.4,.35],[0,1.22,0,.37,.28],[0,1.5,0,.47,.3],[0,1.63,-.02,.28,.22]],10);
    for(const s of [-1,0,1])E.pleat(s?sombra:manto,s*.24,.07,.43-.05*Math.abs(s),[[-.1,0],[.1,0],[.04,.86],[-.05,.86]],.02);
    E.loft(orla,[[0,.05,.01,.625,.525],[0,.12,.01,.61,.51]],10);
    E.loft(orla,[[0,1.1,0,.4,.31],[0,1.19,0,.4,.31]],10);
    // Capuz com bico para trás e abertura funda.
    E.loft(manto,[[0,1.5,.0,.34,.27],[0,1.68,.02,.32,.3],[0,1.94,-.01,.3,.3],[0,2.13,-.08,.2,.22],[0,2.25,-.2,.05,.08]],9);
    E.panel(orla,0,1.79,.285,[[0,.31],[.17,.17],[.2,-.06],[.11,-.24],[-.11,-.24],[-.2,-.06],[-.17,.17]],.03);
    E.panel(rosto,0,1.78,.31,[[0,.25],[.13,.13],[.155,-.05],[.08,-.2],[-.08,-.2],[-.155,-.05],[-.13,.13]],.025);
    if(olhos)for(const s of [-1,1])E.panel(olhos,0,1.8,.34,[[s*.03,0],[s*.11,.04],[s*.09,-.012]],.012);
    for(const s of [-1,1]){
      E.oval(manto,s*.42,1.44,0,.2,.17,.22,7);
      if(maos){
        E.tube(manto,[[s*.45,1.42,.02,.16],[s*.47,1.12,.14,.16],[s*.22,1.04,.38,.19]],7);
        E.tube(orla,[[s*.25,1.04,.36,.2],[s*.2,1.04,.4,.2]],7);
      }
    }
    if(maos)E.oval(rosto===PC.breu?PC.couro:rosto,0,1.05,.45,.13,.1,.1,6);
  },
  balanca(E,c,k=1){
    const P=(x,y,p)=>E.panel(c,x*k,y*k,0,p.map(([a,b])=>[a*k,b*k]),.05);
    P(0,0,[[-.06,-.8],[.06,-.8],[.06,.72],[0,.86],[-.06,.72]]);P(0,-.8,[[-.34,-.08],[.34,-.08],[.2,.07],[-.2,.07]]);
    P(0,.52,[[-.86,-.05],[0,.05],[.86,-.05],[.86,.05],[0,.17],[-.86,.05]]);
    for(const s of [-1,1]){
      P(s*.82,.05,[[-.03,.42],[.03,.42],[.33,0],[.26,0],[0,.36],[-.26,0],[-.33,0]]);
      P(s*.82,0,[[-.38,.05],[.38,.05],[.2,-.16],[-.2,-.16]]);
    }
  },
  livro(E,c){pedraCaixa(E,c,0,0,0,.42,.1,.3,.02);pedraCaixa(E,PC.vela,.02,.02,.01,.4,.06,.3,0);},
  frasco(E,c){E.oval(c,0,.14,0,.12,.14,.12,6);E.loft(PC.claro,[[0,.24,0,.045,.045],[0,.36,0,.05,.05]],5);}
};

/* ---------- a obra ---------- */
function pedraObra(g,semente){
  let s=semente*7919+13|0;
  const rnd=(a=0,b=1)=>{
    s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;
    return a+((t^t>>>14)>>>0)/4294967296*(b-a);
  };
  const lotes=new Map(),chamas=[],halos=[],anima=[],buracos=[],cor=new THREE.Color(),m4=new THREE.Matrix4();
  const R={g,rnd,E:pedraEscultor(),P:pedraEscultor(),B:pedraEscultor(),tinta:0xffffff,pinturas:[]};
  const lote=n=>lotes.get(n)||lotes.set(n,[]).get(n);
  R.put=(nome,x,y,z,w=1,h=w,d=w,rz=0,ry=0,tom=1,rx=0)=>{
    if(ctCortado(CT.montando,x,y,z))return;
    dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(w,h,d);dummy.updateMatrix();
    cor.set(R.tinta).multiplyScalar(tom);
    const yf=y-(R.fundo||0);if(yf<0){const f=Math.exp(yf*.24);cor.setRGB(cor.r*f*.7,cor.g*f*.95,cor.b*f*1.25);}
    lote(nome).push([dummy.matrix.clone(),cor.clone()]);
  };
  R.bloco=(x,y,z,w,h,d,ry=0,tom=1,rz=0)=>R.put('ashlar'+Math.floor(rnd(0,3)),x,y,z,w,h,d,rz,ry,tom*rnd(.84,1.1));
  R.fala=fn=>anima.push(fn);
  R.luz=(x,y,z,base=34,color=0xff851e,flame=false)=>{const q={x,y,z,base,color,flame};MAP.spots.push(q);return q;};
  R.obs=(x,z,r)=>{if(!ctCortado(CT.montando,x,.5,z))addObs(x,z,r);};
  R.halo=(x,y,z,tam,c=0xff8a24,k=.6,alto=tam)=>{
    // O plano encara a câmera: sobe pela linha de visão até a borda de baixo sair do piso.
    const falta=alto*.273-y;if(y>0&&falta>0){y+=falta;z+=falta*.654;}
    const h={x,y,z,tam,alto,c:new THREE.Color(c),k};halos.push(h);return h;
  };
  R.chama=(x,y,z,e=1,brilho=.55)=>{const q={x,y,z,e,on:1,h:brilho?R.halo(x,y+.35*e,z+.1,2.7*e,0xff8420,brilho):null};chamas.push(q);return q;};
  // Fogaréu: base de cantaria com tigela, como na prancha.
  R.fogo=(x,z,{y=0,alto=.95,luz=34,e=1}={})=>{
    R.bloco(x,y+.12,z,1.24,.24,1.24);R.bloco(x,y+alto/2+.1,z,.92,alto,.92);R.bloco(x,y+alto+.12,z,1.16,.22,1.16,0,1.15);
    R.put('tigela',x,y+alto+.2,z,.95*e);
    if(luz)R.luz(x,y+alto+1,z+.3,luz,0xff851e,true);
    return R.chama(x,y+alto+.55,z,e*1.05);
  };
  // Parede corrida entre dois pontos do plano. vaos: [{s,r,h}] são arcos medidos do meio da parede.
  R.muro=(a,b,{h=4.6,base=0,esp=1,vaos=[],passo=.84,fora,capa=true,sobra=.5,tom=1,plinto=true}={})=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,ry=Math.atan2(-uz,ux);
    const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
    let nx=-uz,nz=ux;
    if(fora?nx*fora[0]+nz*fora[1]<0:nx*mx+nz*mz<0){nx=-nx;nz=-nz;}
    const alt=typeof h==='function'?h:()=>h, em=t=>[mx+ux*t+nx*(esp/2+.08),mz+uz*t+nz*(esp/2+.08)];
    for(let k=0;k<20;k++){
      const y=base+k*passo;let faixas=[[-L/2-sobra,L/2+sobra]];
      for(const v of vaos){
        const alem=y+passo*.5-base-v.h,w=alem<0?v.r:Math.sqrt(Math.max(0,v.r*v.r-alem*alem));
        if(w<.12)continue;
        faixas=faixas.flatMap(([p,q])=>q<=v.s-w||p>=v.s+w?[[p,q]]:[[p,v.s-w],[v.s+w,q]].filter(f=>f[1]-f[0]>.05));
      }
      let fez=false;
      for(const [p,q] of faixas)for(let t=p;t<q-.01;){
        let w=rnd(1.15,2.15);if(q-t-w<.75)w=q-t;
        const [x,z]=em(t+w/2),topo=alt(x,z);t+=w;
        if(y+passo*.55>topo)continue;
        fez=true;
        const fim=y+passo*1.55>topo,sal=rnd(-.05,.05);
        R.bloco(x+nx*sal,y+passo/2,z+nz*sal,w-.03,passo-.03,esp,ry,tom);
        if(!k&&plinto)R.bloco(x-nx*(esp/2),y+.17,z-nz*(esp/2),w,.36,.42,ry,tom*.86);
        if(fim&&capa)R.bloco(x,y+passo+.14,z,w+.03,.3,esp+.42,ry,tom*1.18);
      }
      if(!fez)break;
    }
  };
  // Aduelas e ombreiras de um arco aberto, face para a direção ry.
  R.arco=(x,z,raio,hj,{ry=0,y=0,esp=1.2,larg=.72,tom=1.12,chave=true,pes=true}={})=>{
    const c=Math.cos(ry),n=Math.sin(ry),N=Math.max(7,Math.round(Math.PI*(raio+.35)/.82)|1),rr=raio+larg/2;
    for(let i=0;i<N;i++){
      const a=(i+.5)*Math.PI/N-Math.PI/2,u=rr*Math.sin(a),meio=i===(N-1)/2&&chave;
      R.bloco(x+u*c,y+hj+rr*Math.cos(a)+(meio?.06:0),z-u*n,Math.PI*rr/N+.06,larg+(meio?.3:0),esp+(meio?.24:0),ry,tom*(meio?1.12:1),-a);
    }
    if(pes)for(const s of [-1,1]){
      const k=Math.max(1,Math.round(hj/.8));
      for(let i=0;i<k;i++)R.bloco(x+s*rr*c,y+(i+.5)*hj/k,z-s*rr*n,larg+.06,hj/k-.02,esp,ry,tom*.95);
      R.bloco(x+s*rr*c,y+hj,z-s*rr*n,larg+.3,.2,esp+.22,ry,tom*1.1);
    }
  };
  R.torre=(x,z,h,l=1.5,y0=0,tom=1,passo=1)=>{
    for(let y=y0;y<h-.2;y+=passo)R.bloco(x+rnd(-.03,.03),y+passo/2,z+rnd(-.03,.03),l,passo-.03,l,rnd(-.015,.015),tom);
    R.bloco(x,h+.12,z,l+.42,.36,l+.42,0,tom*1.2);R.bloco(x,h+.42,z,l+.05,.3,l+.05,0,tom*1.02);
  };
  R.escada=(x,z,dir,n=13,larg=4,anda=.5,sobe=dir<0?.24:-.24)=>{
    for(let i=0;i<n;i++){
      const y=i*sobe,zz=z+dir*(i*anda+.25);
      R.bloco(x,y-.13+(dir<0?.1:0),zz,larg,.27,anda+.08,0,1.08);
      if(sobe>0)R.bloco(x,y/2,zz,larg,Math.max(.1,y),anda,0,.8);
      for(const q of [-1,1])R.bloco(x+q*(larg/2+.28),y+.22,zz,.56,.95,anda+.03,0,.95);
    }
  };
  R.corrente=(a,b,queda,passo=.36)=>{
    const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),n=Math.max(2,Math.round((p.distanceTo(q)+queda*1.4)/passo));
    const at=t=>new THREE.Vector3().lerpVectors(p,q,t).setY(p.y+(q.y-p.y)*t-4*queda*t*(1-t));
    const x=new THREE.Vector3(),y=new THREE.Vector3(),z=new THREE.Vector3(),e=new THREE.Vector3(1,1,1);
    for(let i=0;i<n;i++){
      const u=at(i/n),v=at((i+1)/n);x.subVectors(v,u);const l=x.length();x.normalize();
      y.set(0,1,0);if(Math.abs(x.y)>.95)y.set(0,0,1);
      z.crossVectors(x,y).normalize();y.crossVectors(z,x);
      if(i%2){e.copy(y);y.copy(z);z.copy(e).negate();}
      m4.makeBasis(x,y,z).setPosition(u.add(v).multiplyScalar(.5)).scale(e.set(l/.38,1,1));
      lote('elo').push([m4.clone(),cor.set(0xffffff).multiplyScalar(u.y<-.4?Math.exp(u.y*.2):1).clone()]);
    }
  };
  // Corrente largada no chão, em curva.
  R.correnteChao=(x,z,ry,n=16,amp=.55)=>{
    for(let i=0;i<n;i++){
      const u=(i-n/2)*.33,v=amp*Math.sin(i*.55);
      R.put('elo',x+u*Math.cos(ry)+v*Math.sin(ry),.07,z-u*Math.sin(ry)+v*Math.cos(ry),1,1,1,0,ry-amp*Math.cos(i*.55),1,i%2?1.35:.35);
    }
  };
  R.entulho=(x,z,raio,n)=>{
    for(let i=0;i<n;i++){
      const a=rnd(0,TAU),r=raio*Math.sqrt(rnd()),t=rnd(.16,.62)*(1.15-r/raio*.5);
      R.bloco(x+r*Math.cos(a),t*.3,z+r*Math.sin(a),t*1.35,t*.8,t,rnd(0,3),1,rnd(-.3,.3));
    }
  };
  R.pinta=fn=>R.pinturas.push(fn);
  R.sombra=(x,z,rx,rz=rx,k=.6)=>R.pinta(c=>{
    c.save();c.translate(x,z);c.scale(rx,rz);
    const q=c.createRadialGradient(0,0,.35,0,0,1);q.addColorStop(0,'rgba(4,6,12,'+k+')');q.addColorStop(1,'rgba(4,6,12,0)');
    c.fillStyle=q;c.fillRect(-1,-1,2,2);c.restore();
  });
  R.furo=pts=>buracos.push(pts);
  // Contorno: metade direita do norte ao sul, espelhada. Constrói piso, paredes, máscara e sombras de borda.
  R.contorno=(meia,{norte=4.8,vaos=[],lado=z=>1.15+3.2*Math.pow(Math.max(0,(5-z)/15),.8),arestas={},torres=true,sul=true,paredes=true,mascara,escada=true}={})=>{
    const eixo=meia[0][0]===0,pts=(eixo?meia.slice(1):meia).filter(q=>q[0]>0);
    const volta=[...pts,...pts.slice().reverse().map(([x,z])=>[-x,z])],n=volta.length;
    R.volta=volta;
    const dentro=(x,z)=>{let d=false;for(let i=0,j=n-1;i<n;j=i++){
      const [a,b]=volta[i],[c,e]=volta[j];if(b>z!==e>z&&x<(c-a)*(z-b)/(e-b)+a)d=!d;}return d;};
    for(let i=-16;i<16;i++)for(let j=-10;j<10;j++)setCell(i,j,(mascara||dentro)(i+.5,j+.5,dentro)?1:0);
    if(paredes)for(let i=0;i<n;i++){
      const a=volta[i],b=volta[(i+1)%n],mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,L=Math.hypot(b[0]-a[0],b[1]-a[1]);
      let nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;if(nx*mx+nz*mz<0){nx=-nx;nz=-nz;}
      const op=arestas[i<pts.length?i:n-2-i];
      if(op===false)continue;
      if(nz>.35){
        if(!sul)continue;
        const cen=Math.abs(mx)<.1,ry=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);
        for(const [p,q] of cen?[[-L/2,-2.3],[2.3,L/2]]:[[-L/2-.3,L/2+.3]])for(let t=p;t<q-.01;){
          let w=rnd(1.1,2);if(q-t-w<.7)w=q-t;
          const u=t+w/2,x=mx+(b[0]-a[0])/L*u,z=mz+(b[1]-a[1])/L*u;t+=w;
          R.bloco(x+nx*.45,.2,z+nz*.45,w-.03,.62,.9,ry,1.08);
          for(let y=0;y<4;y++)R.bloco(x+nx*(.4+rnd(-.05,.05)),-.55-y*.95,z+nz*.4,w-.03,.92,1,ry);
        }
        if(cen)for(const q of [-1,1])for(let y=0;y<4;y++)R.bloco(q*1.1,-.75-y*.95,mz+.2,2.2,.92,.7,0,.8);
      }else{
        const norteDaqui=nz<-.9;
        R.muro(a,b,{h:norteDaqui?(Math.abs(mx)<.1?norte:(x,z)=>lado(z)+.4):(x,z)=>lado(z),vaos:Math.abs(mx)<.1?vaos:[],...(op||{}),
          ...(op?.vaos&&i>=pts.length?{vaos:op.vaos.map(v=>({...v,s:-v.s}))}:{})});
      }
    }
    if(paredes)volta.forEach(([x,z],i)=>{
      if(!torres||torres!==true&&!torres.includes(i<pts.length?i:n-1-i))return;
      const l=Math.hypot(x,z),baixo=z>5;
      R.torre(x+x/l*.62,z+z/l*.62+(baixo?.2:0),baixo?.75:lado(z)+(z<-6?1:.7),baixo?1.25:1.55,baixo?-3:0);
    });
    if(escada&&(!CT.montando||CT.montando.i===0))R.escada(0,10.35,1);
  };
  R.fecha=()=>{
    if(!R.semPiso){
    const {tela,slate,piso}=pedraBase,c=tela.image.getContext('2d');
    // Piso: polígono com furos, com a textura lida em coordenadas do mundo.
    const volta=(R.pisoPts||R.volta).map(([x,z])=>{const l=Math.hypot(x,z);return new THREE.Vector2(x+(R.pisoPts?0:x/l*.3),z+(R.pisoPts?0:z/l*.3));});
    if(THREE.ShapeUtils.area(volta)<0)volta.reverse();
    const furos=buracos.map(b=>{const v=b.map(q=>new THREE.Vector2(...q));if(THREE.ShapeUtils.area(v)>0)v.reverse();return v;});
    const todos=[...volta,...furos.flat()],pos=[],uv=[];
    for(const t of THREE.ShapeUtils.triangulateShape(volta,furos)){
      const [p,q,r]=t.map(i=>todos[i]),vira=(q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x)>0;
      for(const v of vira?[p,r,q]:[p,q,r]){pos.push(v.x,0,v.y);uv.push((v.x+16)/32,1-(v.y+10)/20);}
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();
    const chao=part(g,geo,R.piso||piso);chao.castShadow=false;chao.receiveShadow=true;chao.userData.unica=true;
    if(!CT.montando?.pintado){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.drawImage(slate,0,0);
    c.setTransform(64,0,0,64,1024,640);
    if(R.tomPiso){c.globalCompositeOperation='multiply';c.fillStyle=R.tomPiso;c.fillRect(-16,-10,32,20);c.globalCompositeOperation='source-over';}
    for(const fn of R.pinturas){c.save();fn(c);c.restore();}
    if(!R.pisoPts)R.volta.forEach((a,i)=>{
      const b=R.volta[(i+1)%R.volta.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
      c.save();c.translate(...a);c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));
      const q=c.createLinearGradient(0,0,0,2.6);q.addColorStop(0,'#04070fb0');q.addColorStop(.35,'#04070f50');q.addColorStop(1,'#04070f00');
      c.fillStyle=q;c.fillRect(-.5,-1,L+1,3.6);
      for(let k=0;k<L*7;k++){
        c.fillStyle=['#5d6b3a55','#7b7c4350','#49583566','#0000002a'][Math.floor(rnd(0,4))];
        c.fillRect(rnd(0,L),Math.pow(rnd(),2)*1.7,rnd(.03,.2),rnd(.02,.09));
      }
      c.restore();
    });
    tela.needsUpdate=true;}
    }
    for(const [chave,mat,sombra] of [['E','peca',true],['P','cantaria',true],['B','brilho',false]]){
      const geo=R[chave].finish();
      if(!geo.attributes.position.count){geo.dispose();continue;}
      if(chave==='P')pedraGrao(geo);
      const m=part(g,geo,pedraBase[mat]);m.castShadow=sombra;m.receiveShadow=sombra;m.userData.unica=true;
    }
    for(const [nome,lista] of lotes){
      const kit=prisonKit.getObjectByName(nome),peca=PEDRA_PECAS[nome];
      const geo=kit?kit.geometry:G('sala-'+nome,()=>{const E=pedraEscultor();peca[1](E);return E.finish();});
      if(kit&&!geo.attributes.uv)pedraGrao(geo);
      const m=new THREE.InstancedMesh(geo,pedraBase[kit?'cantaria':peca[0]],lista.length);
      lista.forEach(([mt,cr],i)=>{m.setMatrixAt(i,mt);m.setColorAt(i,cr);});
      m.castShadow=nome!=='elo'&&nome!=='moeda';m.receiveShadow=true;g.add(m);
    }
    const mc=chamas.length&&new THREE.InstancedMesh(G('sala-chama',()=>{const E=pedraEscultor();PEDRA_PECAS.chama[1](E);return E.finish();}),pedraBase.brilho,chamas.length);
    if(mc){mc.frustumCulled=false;g.add(mc);}
    // Halos já nascem virados para a câmera fixa da partida.
    const mh=halos.length&&new THREE.InstancedMesh(G('sala-halo',()=>{const q=new THREE.PlaneGeometry(1,1);q.rotateX(-Math.atan2(26,17));return q;}),pedraBase.halo,halos.length);
    if(mh){mh.frustumCulled=false;mh.renderOrder=2;g.add(mh);halos.forEach((h,i)=>mh.setColorAt(i,cor.copy(h.c).multiplyScalar(h.k)));}
    const ajusta=()=>{
      const t=S.clock;
      chamas.forEach((f,i)=>{
        dummy.position.set(f.x,f.y,f.z);dummy.rotation.set(0,t*2.1+i,.13*Math.cos(t*8+i*2));
        const v=f.on*f.e;dummy.scale.set(v*(1+.08*Math.sin(t*17+i)),1.35*v*(1+.24*Math.sin(t*12+i*1.7)),v);dummy.updateMatrix();mc.setMatrixAt(i,dummy.matrix);
      });
      if(mc)mc.instanceMatrix.needsUpdate=true;
      dummy.rotation.set(0,0,0);
      halos.forEach((h,i)=>{
        const v=1+.05*Math.sin(t*11+i*1.3);
        dummy.position.set(h.x,h.y,h.z);dummy.scale.set(h.tam*v,h.alto*v,h.alto*v);dummy.updateMatrix();mh.setMatrixAt(i,dummy.matrix);
        mh.setColorAt(i,cor.copy(h.c).multiplyScalar(h.k*(h.f?h.f.on:1)));
      });
      if(mh){mh.instanceMatrix.needsUpdate=true;mh.instanceColor.needsUpdate=true;}
    };
    for(const f of chamas)if(f.h)f.h.f=f;
    ajusta();
    R.tick=dt=>{for(const fn of anima)fn(dt);ajusta();};
  };
  return R;
}
// Projeta o desgaste da pedra pela face dominante.
function pedraGrao(geo){
  const {position:p,normal:n}=geo.attributes,uv=[];
  for(let i=0;i<p.count;i++){
    const lado=Math.abs(n.getX(i))>.7,topo=Math.abs(n.getY(i))>.7;
    uv.push(lado?p.getZ(i):p.getX(i),topo?p.getZ(i):p.getY(i));
  }
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
}
// Lâmina de neblina que se apaga antes da borda.
function pedraMar(R,y,larg,prof,cor,k,z=0){
  const geo=G('sala-mar',()=>{
    const q=new THREE.PlaneGeometry(1,1,14,14);q.rotateX(-Math.PI/2);
    const p=q.attributes.position,c=[];
    for(let i=0;i<p.count;i++){const v=THREE.MathUtils.smoothstep(1-2*Math.hypot(p.getX(i),p.getZ(i)),0,.62);c.push(v,v,v);}
    q.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return q;
  });
  const n=R.mares=(R.mares||0)+1,mt=pedraFixo('mar'+n+(CT.montando?'/'+CT.montando.i:''),()=>new THREE.MeshBasicMaterial({map:pedraBase.nevoa.clone(),vertexColors:true,transparent:true,
    depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
  mt.color.set(cor);mt.opacity=k;
  mt.map.repeat.set(larg/19,prof/19);mt.map.needsUpdate=true;
  const m=part(R.g,geo,mt,0,y,z);m.scale.set(larg,1,prof);m.castShadow=false;
  const vx=.006+.002*(y%3);R.fala(dt=>{mt.map.offset.x+=dt*vx;mt.map.offset.y+=dt*.004;});
  return m;
}
// Peça móvel ou removível da sala: grade, ferreira, chave.
function pedraSolta(R,chave,fn,x=0,y=0,z=0){return pedraEsculpida(R.g,'sala-'+chave,pedraBase.peca,fn,x,y,z);}
function pedraGrade(R,x,z,r,hj){
  const g=pedraJoint(R.g,x,0,z);
  pedraEsculpida(g,'grade'+r+'/'+hj,pedraBase.peca,E=>{
    const n=Math.round(r/.58);
    for(let i=-n;i<=n;i++){
      const u=i*r/n*.96,h=hj+Math.sqrt(Math.max(.05,r*r-u*u));
      E.loft(0x2b2935,[[u,0,0,.02,.02],[u,.2,0,.085,.085],[u,h,0,.085,.085]],4);
    }
    for(const y of [.55,1.4,hj+.95])pedraCaixa(E,0x35323f,0,y,.03,2*(y<hj?r:Math.sqrt(r*r-(y-hj)**2)),.18,.2,.02);
    for(let i=-n;i<=n;i+=1)for(const y of [.64,1.49])E.oval(PC.latao,i*r/n*.96,y,.14,.07,.07,.05,4);
  });
  // Ao subir, a grade se recolhe na espessura da parede em vez de furar o topo.
  const cheia=hj+r;R.fala(()=>{g.children[0].scale.y=Math.min(1,(cheia+.35-g.position.y)/cheia);});
  X.gates.push(g);return g;
}

/* ---------- as dez salas ---------- */
const pedraLuzes=[
  [0xa6c0e8,0x2b3346,.72,0xb8cfff,1.35,0x04060c],[0x86b4e2,0x12303f,.68,0x9cc4ff,1.25,0x02070d],
  [0x93a7c9,0x232a38,.6,0xa9c0ea,1.2,0x030509],[0xaebfb4,0x2a3330,.66,0xc4d8cf,1.2,0x040706],
  [0xc6a8a8,0x54301f,.82,0xecc4ae,1.25,0x0a0504],[0x86c9d8,0x1d4450,.74,0xb6e6f2,1.25,0x030a0e],
  [0xbfaaa2,0x3a2d28,.76,0xffd2b0,1.2,0x080605],[0xbfa890,0x40301f,.74,0xffd6a4,1.15,0x080604],
  [0xa39fd6,0x34233f,.68,0xbdb6f2,1.25,0x060409],[0x9db8ea,0x28324a,.68,0xb3d0ff,1.4,0x03050b]
];
function pedraFlamula(E,x,y,z,k,fn,cor=PC.vinho){
  pedraInclina(E,x,y,z,.16,q=>{
    q.tube(PC.latao,[[-.95*k,0,0,.07],[.95*k,0,0,.07]],6);
    for(const s of [-1,1])q.oval(PC.ouro,s*1*k,0,0,.13,.13,.13,6);
    const L=3.1*k,w=.78*k;
    q.panel(PC.latao,0,0,.02,[[-w,0],[w,0],[w,-L],[w*.45,-L*.9],[0,-L*1.12],[-w*.45,-L*.9],[-w,-L]],.05);
    for(let i=0;i<4;i++){
      const a=-w*.88+i*w*.44,b=a+w*.44,f=u=>-L*(.9+.1*Math.abs(Math.abs(u)/w-.45)/.55)+.1;
      q.panel(cor,0,0,.075+(i%2)*.035,[[a,-.05],[b,-.05],[b,f(b)],[a,f(a)]],.03);
    }
    const m=q.mark();fn(q);q.transform(m,(a,b,d)=>[a*k,b*k-L*.45,d*k+.16]);
  });
}
const pedraFecho=q=>{q.keyhole(0,0,0,2.4,PC.ouro);};
function pedraMadeirame(R,x,z,ry,s,fn){pedraEm(R.E,x,0,z,ry,s,fn);R.sombra(x,z,1.25*s,1.05*s);}

/* ---------- gente da prisão ---------- */
function pedraFerreira(R,x,z,ry){
  if(ferreiraGlb)return ferreiraDaPrisao(R,x,z,ry);
  const pele=0xe39a6c,camisa=0xb8763c,saia=0x3a3044,avental=0x6d432c,cabelo=0xa83a1c,cacho=0xc9532a,luva=0x3d2a2c;
  const g=pedraJoint(R.g,x,0,z);g.rotation.y=ry;
  pedraEsculpida(g,'ferreira',pedraBase.peca,E=>{
    for(const s of [-1,1]){
      E.loft(0x241a20,[[s*.17,0,.06,.135,.215],[s*.17,.05,.06,.135,.215]]);
      E.loft(PC.couro,[[s*.17,.05,.06,.13,.205],[s*.17,.17,.03,.125,.17],[s*.17,.43,0,.145,.15]]);
      E.band(PC.latao,.38,.155,.16,.045,s*.17);E.loft(saia,[[s*.16,.42,0,.12,.13],[s*.14,.9,0,.16,.17]],7);
    }
    E.loft(saia,[[0,.62,0,.31,.25],[0,.92,0,.27,.2]]);
    E.loft(camisa,[[0,.9,0,.25,.19],[0,1.12,0,.225,.18],[0,1.42,0,.315,.21],[0,1.52,0,.2,.15]]);
    E.pleat(avental,0,0,.2,[[-.2,1.4],[.2,1.4],[.25,1],[.29,.5],[0,.42],[-.29,.5],[-.25,1]],.03);
    E.panel(PC.latao,0,0,.225,[[-.21,1.37],[.21,1.37],[.2,1.42],[-.2,1.42]],.02);
    E.band(PC.couro,.95,.3,.25,.1);E.clasp(0,1,.27,.09,.065,PC.latao,luva);
    for(const s of [-1,1])E.panel(avental,0,0,.19,[[s*.15,1.4],[s*.21,1.4],[s*.2,1.53],[s*.13,1.53]],.03);
    E.tube(PC.aco,[[.3,.98,.05,.03],[.34,.62,.1,.03],[.3,.5,.12,.05]],5);
    E.loft(pele,[[0,1.48,0,.09,.09],[0,1.6,.02,.09,.09]],7);
    E.loft(pele,[[0,1.56,.09,.07,.065],[0,1.62,.045,.145,.14],[0,1.72,.03,.175,.165],[0,1.82,.02,.165,.155],[0,1.9,0,.1,.09]],10);
    E.oval(pele,0,1.68,.185,.027,.034,.026,5);
    E.oval(cabelo,0,1.78,-.06,.2,.19,.175,10);E.loft(cabelo,[[0,1.8,0,.195,.19],[0,1.9,-.02,.17,.16],[0,1.97,-.06,.08,.09]],10);
    E.oval(cacho,0,2.02,-.13,.13,.12,.12,7);E.oval(cabelo,.04,1.99,-.2,.1,.1,.09,6);
    for(const s of [-1,1]){
      E.panel(0x4a1c14,0,1.73,.18,[[s*.03,0],[s*.12,.02],[s*.11,.04],[s*.035,.015]],.01);
      E.panel(0x201418,0,1.7,.185,[[s*.04,-.012],[s*.1,-.012],[s*.1,.012],[s*.04,.012]],.01);
      E.loft(cacho,[[s*.15,1.56,.09,.02,.02],[s*.175,1.72,.08,.045,.07],[s*.12,1.88,.1,.08,.07]],6);
      E.oval(PC.latao,s*.075,1.86,.165,.07,.055,.05,6);E.oval(0x7fe0d8,s*.075,1.86,.2,.045,.036,.03,6);
    }
    E.band(luva,1.82,.2,.185,.055);
  });
  const bracos=[-1,1].map(s=>{
    const a=pedraJoint(g,s*.33,1.43,0);
    pedraEsculpida(a,'ferreira-braco'+s,pedraBase.peca,E=>{
      E.oval(camisa,0,-.02,0,.14,.15,.14,7);E.loft(camisa,[[0,-.22,0,.125,.12],[0,0,0,.13,.13]],7);E.band(0x8a5228,-.25,.135,.13,.05);
      E.tube(pele,[[0,-.24,0,.09],[0,-.4,.02,.085],[0,-.5,.12,.08],[0,-.55,.26,.065]],7);
      E.tube(luva,[[0,-.53,.22,.09],[0,-.57,.4,.095]],7);E.oval(luva,0,-.58,.46,.09,.09,.1,6);
      if(s>0){E.tube(PC.madeira,[[0,-.72,.47,.035],[0,-.1,.47,.035]],5);pedraCaixa(E,PC.aco,0,-.14,.5,.18,.2,.42,.03);}
    });
    return a;
  });
  return {g,bracos};
}
function pedraContrabandista(R,x,z){
  const g=pedraJoint(R.g,x,0,z);
  pedraEsculpida(g,'contrabandista',pedraBase.peca,E=>{
    PM.vulto(E,[0x23613f,0x163e2b,PC.latao,PC.breu],{maos:false,olhos:0xffd86a});
    for(const s of [-1,1]){
      E.tube(0x23613f,[[s*.44,1.44,.02,.17],[s*.56,1.16,.22,.17],[s*.46,1.08,.56,.18]],7);
      E.tube(PC.latao,[[s*.47,1.08,.52,.19],[s*.455,1.08,.58,.19]],7);
      E.tube(PC.couro,[[s*.46,1.08,.56,.1],[s*.42,1.06,.74,.1]],6);
    }
    E.tube(PC.couro,[[-.4,1.5,.16,.05],[0,1.2,.4,.05],[.36,.98,.32,.05]],5);E.clasp(0,1.2,.44,.08,.07,PC.latao,PC.breu);
    E.oval(0xb23a4a,.3,.92,.36,.1,.12,.08,6);
  });
  return g;
}

const pedraSalas=[
// 1 · Portaria: portão monumental, estandartes, posto de guarda.
R=>{
  R.contorno([[0,-10],[9,-10],[13.5,-7],[13.5,5.5],[10,10],[0,10]],{norte:6.2,vaos:[{s:0,r:3,h:2}],arestas:{1:{vaos:[{s:-.5,r:1.35,h:1.6}]}}});
  R.arco(0,-10.35,3,2,{esp:1.7,larg:.95});
  for(const s of [-1,1]){
    R.torre(s*4.9,-10.1,6.6,1.9);
    R.fogo(s*4.95,-8.35,{alto:1.05,luz:46});
    pedraFlamula(R.E,s*7.6,5.1,-9.72,1.15,pedraFecho);
    R.fogo(s*2.95,9.95,{alto:.55,luz:26,e:.85});
    pedraCaixa(R.P,PC.pedraE,s*15,-.25,-1.25,3,.24,2.8,0);
    R.arco(s*13.75,-1.25,1.35,1.6,{ry:-s*Math.PI/2,esp:1.1,larg:.6});
    R.halo(s*14.2,1.6,-1.2,4.2,0xff7a1c,.5);
    R.luz(s*13.2,1.5,-1.25,24);
  }
  // A grade só sobe depois da conquista.
  const portao=pedraGrade(R,0,-10.5,2.95,2);X.gates.pop();if(X.cleared.has(0))portao.position.y=3.6;
  R.fala(dt=>{
    if(!X.cleared.has(0)||portao.position.y>=3.6)return;
    if(!portao.position.y)pedraSom('grade',{x:0,z:-10});
    portao.position.y=Math.min(3.6,portao.position.y+dt*3);
  });
  // Pátio em brasa atrás da grade.
  if(CT.montando)portao.visible=false;else{pedraCaixa(R.P,PC.pedraE,0,-.2,-13,8,.2,5,0);R.muro([-4,-14.6],[4,-14.6],{h:4,fora:[0,-1],capa:false});
  R.chama(0,.5,-13,2.1,1.3);R.luz(0,2,-11.7,60,0xff7a1c);R.halo(0,1.8,-11.6,7,0xff6a14,.55);}
  for(let i=0;i<7;i++)R.pinta(c=>{c.fillStyle='#ff9a3c22';c.beginPath();c.moveTo((i-3)*.8-.17,-10);c.lineTo((i-3)*.8+.17,-10);c.lineTo((i-3)*1.35+.34,-4.4);c.lineTo((i-3)*1.35-.34,-4.4);c.fill();});
  pedraMadeirame(R,-10.6,-6.4,.55,1,E=>{PM.mesa(E,2.6,1.3);
    pedraCaixa(E,PC.vela,-.2,.97,.05,1.2,.02,.8,0);
    pedraEm(E,.85,.96,-.25,0,1,q=>PM.vela(q,.35));pedraEm(E,-.95,.96,-.3,.5,1,q=>PM.livro(q,PC.vinho));});
  R.chama(-9.98,1.38,-7.05,.32,.6);
  pedraMadeirame(R,-12.2,-4.2,0,1.15,PM.barril);pedraMadeirame(R,-12.4,-2.9,.5,.85,PM.barril);
  pedraMadeirame(R,11.6,-6.3,.3,1.35,PM.caixote);pedraMadeirame(R,12.2,-4.4,-.25,1.1,PM.caixote);
  pedraEm(R.E,11.7,1.42,-6.35,.9,.85,PM.caixote);pedraMadeirame(R,10.1,-7.4,.2,1,PM.barril);
  // Cabide de lanças.
  pedraEm(R.E,11.9,0,3.6,-Math.PI/2+.1,1,E=>{pedraCaixa(E,PC.madeiraE,0,0,0,2.4,.14,.6);pedraCaixa(E,PC.madeira,0,1,-.1,2.4,.14,.16);
    for(let i=-2;i<3;i++){E.tube(PC.madeiraC,[[i*.48,.1,.12,.05],[i*.46,2.2,-.25,.05]],5);E.loft(PC.claro,[[i*.46,2.2,-.25,.1,.05],[i*.46,2.6,-.3,.01,.01]],4);}});
  R.entulho(-11.6,5.4,1.6,16);R.entulho(8.6,9,1,7);
  for(const [x,z,r] of [[-10.6,-6.4,1.25],[-12.2,-3.8,.95],[11.7,-5.5,1.2],[10.1,-7.4,.65],[4.95,-8.35,.75],[-4.95,-8.35,.75],[12.1,3.6,.95],[-12.2,5.4,.9]])R.obs(x,z,r);
  R.pinta(c=>{c.globalAlpha=.8;c.scale(.7,.7);pedraBase.drawSeal(c);});
},
// 2 · Galeria: a ponte é o chão inteiro. Dos dois lados, só abismo.
R=>{
  R.contorno([[0,-10],[4.5,-10],[4.5,10],[0,10]],{paredes:false,mascara:x=>!CT.montando||Math.abs(x)<4.6});
  R.pisoPts=[[-4.55,-13.6],[4.55,-13.6],[4.55,10.6],[-4.55,10.6]];
  // Lajes atravessadas da ponte com meio gasto.
  R.pinta(c=>{
    for(let z=-14;z<11;z+=1.55){
      c.fillStyle='#0a0f1ab8';c.fillRect(-5,z,10,.07);c.fillStyle='#c8d6e426';c.fillRect(-5,z+.07,10,.04);
      for(const s of [-1,1])c.fillRect(s*3.55-.03,z,.06,1.55);
    }
    for(const s of [-1,1]){const q=c.createLinearGradient(s*4.6,0,s*2.5,0);q.addColorStop(0,'#03060ee6');q.addColorStop(.35,'#03060e70');q.addColorStop(1,'#03060e00');c.fillStyle=q;c.fillRect(s>0?2.5:-4.6,-14,2.1,26);}
  });
  for(const s of [-1,1]){
    for(let z=-9.4;z<9.5;){
      const w=R.rnd(.95,1.5);
      if(R.rnd()<.9)R.bloco(s*4.72,.24,z+w/2,.74,R.rnd(.46,.66),w-.04,0,1.14);
      z+=w;
    }
    for(let z=-9;z<10;z+=1.9)for(let y=0;y<3;y++)R.bloco(s*4.7,-.55-y,z+.4,.9,.96,1.86,0,.9);
    for(const z of [-4.2,1.4,6.4]){R.bloco(s*4.78,.6,z,1.12,1.2,1.12);R.bloco(s*4.78,1.3,z,1.36,.26,1.36,0,1.2);}
    // Contrafortes que descem ao fundo e os arcos quebrados do vão.
    for(const [x,z,h,l] of [[15,-10.5,5.4,2],[15.4,-2.4,4,1.8],[15,5.6,2,1.8],[9.6,-11,3.2,1.6]]){R.torre(s*x,z,h,l,-11,1,1.3);}
    for(const [x,z,h] of [[8.4,-5,-2.2],[11.4,2.2,-3.4],[7.9,6.4,-4.6],[12.6,-6.6,-1.2]])R.torre(s*x,z,h,1.5,-12,1.15,1.3);
    R.arco(s*15.3,-6.5,2.9,.6,{ry:-s*Math.PI/2,esp:1.3,pes:false});R.arco(s*15.3,1.6,2.9,-1.4,{ry:-s*Math.PI/2,esp:1.3,pes:false});
    R.arco(s*12.3,-11,1.8,.2,{esp:1.3,pes:false});R.arco(s*7,-11,1.75,-.4,{esp:1.3,pes:false});
    for(let y=-9;y<-1;y+=1.3)for(let x=6;x<15;x+=1.9)if(Math.abs((x-6)%5.7-1.9)>.5||y<-6)R.bloco(s*x,y,-11.6,1.88,1.27,1,0,.95);
    R.bloco(s*8.2,2.6,-11,2.2,.5,1.5,0,1.15);
    // Correntes do guarda-corpo às torres e lanternas suspensas.
    for(const [z,x2,z2,y2,q] of [[-4.2,14.6,-9.4,3.6,1.5],[1.4,14.8,-2.4,2.6,1.7],[6.4,14.5,5.2,1.4,1.5]])R.corrente([s*5.2,1.25,z],[s*x2,y2,z2],q);
    for(const [x,y,z] of [[8.6,.2,-7],[9.6,-.5,-.4],[9.4,-.8,5.8]]){
      R.corrente([s*x,y+2.05,z],[s*x,y+3.9,z],0,.3);
      pedraEm(R.E,s*x,y,z,.3,1.95,PM.lanterna);R.chama(s*x,y+.35,z,1,1.35);
    }
    R.corrente([s*8.6,4.1,-7],[s*14.4,5,-10],.7);R.corrente([s*8.6,4.1,-7],[s*3.6,4.6,-10.4],.4);
    R.fogo(s*4.85,-9.2,{alto:.9,luz:40});R.fogo(s*4.8,9.7,{alto:.55,luz:24,e:.85});
    R.luz(s*8.7,1.3,-6.2,30,0xff9a3a);R.luz(s*9.5,.6,1.5,26,0xff9a3a);
    // Neblina do fundo.
    R.halo(s*10.5,-6.5,0,15,0x1d6f9e,.5,18);R.halo(s*11,-5,-9,12,0x2a8fc0,.42,9);
  }
  // Portal da saída.
  R.arco(0,-11,2.25,2.5,{esp:1.7,larg:1});
  for(const s of [-1,1])R.torre(s*3.95,-11.1,4.9,1.5,-4);
  R.muro([-4.4,-14.6],[4.4,-14.6],{h:3.4,fora:[0,-1],capa:false,vaos:[{s:0,r:1.4,h:1.5}]});
  R.halo(0,1.8,-12.6,5.5,0xff8424,.75);
  pedraMar(R,-10.5,62,46,0x14506f,.8,-1);pedraMar(R,-6.2,56,40,0x2f7da6,.3,-2);pedraMar(R,-3.1,46,34,0x5fb2d6,.13,-1);
  let pinga=0;
  R.fala(dt=>{
    if((pinga-=dt)<0){pinga=.16;const s=Math.random()<.5?-1:1;emit(s*rand(6,14),rand(-3,2),rand(-9,8),0x7fc4e6,1,{speed:.25,up:.3,life:2.4,size:.34,grav:.12});}
  });
},
// 3 · Celas: duas grandes jaulas de frente, a ferreira atrás das barras.
R=>{
  R.contorno([[0,-10],[14,-10],[14,6],[11,10],[0,10]],{norte:5,vaos:[-8,8].map(s=>({s,r:2.5,h:2})),arestas:{0:{vaos:[{s:-.5,r:1.5,h:1.5},{s:4.4,r:1.3,h:1.1}]}}});
  for(const s of [-1,1]){
    const x=s*8;
    R.arco(x,-10.4,2.5,2,{esp:1.5,larg:.8});{const g=pedraGrade(R,x,-10.45,2.45,2);if(s<0?X.saved:X.feitos.has('cela'))g.position.y=3.5;}
    if(s>0){pedraEm(R.E,x-.2,0,-12.2,0,1.15,PM.bau);R.halo(x-.2,1.1,-11.9,2.4,0xffa030,.3);}
    pedraCaixa(R.P,0x56616f,x,-.2,-12.4,5.6,.2,4,0);R.muro([x-2.8,-13.9],[x+2.8,-13.9],{h:3.6,fora:[0,-1],capa:false,tom:.8});
    for(const k of [-1,1])R.muro([x+k*2.7,-11.2],[x+k*2.7,-14],{h:3.4,fora:[k,0],capa:false,sobra:0,tom:.8});
    R.E.loft(PC.palha,[[x+s*1.2,0,-12.3,1.1,.8],[x+s*1.2,.16,-12.3,.95,.65],[x+s*1.2,.24,-12.3,.4,.3]],9);
    R.corrente([x-s*1.5,3,-13.3],[x-s*1.5,1.1,-13.1],0,.3);
    // Celas laterais, só barras e escuridão.
    for(const [z,r,h] of [[-2.5,1.5,1.5],[2.4,1.3,1.1]]){
      R.arco(s*14.35,z,r,h,{ry:-s*Math.PI/2,esp:1.15,larg:.55});
      pedraEm(R.E,s*14.35,0,z,-s*Math.PI/2,1,E=>{
        for(let i=-3;i<4;i++){const u=i*r/3.4;E.loft(0x2b2935,[[u,0,0,.08,.08],[u,h+Math.sqrt(r*r-u*u),0,.08,.08]],4);}
        pedraCaixa(E,0x35323f,0,.8,.03,2*r,.14,.16,0);});
    }
    R.fogo(s*4.3,-8.9,{alto:1,luz:38});R.fogo(s*2.95,9.95,{alto:.55,luz:24,e:.85});
    R.corrente([s*12.6,3.4,-9.9],[s*11.6,1.4,-9.7],.1,.3);R.corrente([s*3.2,3.6,-9.9],[s*3.2,1.3,-9.8],0,.3);
  }
  R.luz(-8,3.4,-8.9,20,0xffb468);R.halo(-8,2.2,-13,5,0xff9a3c,.4);
  R.luz(8,2.4,-11.9,14,0x7fb2ff,false);R.halo(8,2.8,-13,4.5,0x4f86d8,.35);
  // Pilar central com lanterna.
  R.bloco(0,.35,-9.5,1.9,.7,1.2);for(let y=0;y<5;y++)R.bloco(0,1.1+y*.85,-9.75,1.35,.82,.9);R.bloco(0,5.45,-9.7,1.9,.4,1.3,0,1.2);
  pedraEm(R.E,0,2.5,-8.95,.3,1.7,PM.lanterna);R.E.tube(PC.ferro,[[0,4.5,-9.3,.07],[0,4.6,-8.95,.07],[0,4.1,-8.95,.05]],5);
  R.chama(0,2.85,-8.95,.85,1.1);R.luz(0,2.8,-8.4,30,0xffa040);
  if(!X.saved){
    const f=pedraFerreira(R,-7.71,-11,0);X.smith=f.g;f.g.scale.setScalar(1.18);
    if(!ferreiraGlb)f.bracos[1].children[0].geometry=f.bracos[0].children[0].geometry;
    R.fala(()=>{
      const t=S.clock,som=X.cleared.has(2)?1:.25;
      f.g.rotation.y=.12*Math.sin(t*.9);f.g.position.y=.012*Math.sin(t*2.2);
      f.bracos[0].rotation.x=-1.35+.05*Math.sin(t*2);f.bracos[1].rotation.x=-1.35-som*(.55+.5*Math.sin(t*6));f.bracos[1].rotation.z=.12;
    });
  }
  // Alavanca fora do corredor.
  R.bloco(10.9,.16,-1.4,2.2,.32,1.9);R.bloco(10.9,.5,-1.4,1.5,.42,1.25,0,1.12);pedraCaixa(R.E,PC.ferro,10.9,.7,-1.4,.95,.12,.5);pedraCaixa(R.E,PC.latao,10.9,.8,-1.4,.7,.06,.22,0);
  const al=pedraSolta(R,'alavanca',E=>{E.loft(PC.aco,[[0,0,0,.09,.09],[0,1.15,0,.07,.07]],6);E.oval(PC.rubro,0,1.25,0,.19,.19,.19,7);E.band(PC.latao,1.02,.1,.1,.08,0,0,6);},10.9,.78,-1.4);
  const solta=()=>X.saved||X.feitos.has('cela')?-.65:.65;let gira=solta();R.fala(dt=>{gira+=(solta()-gira)*Math.min(1,dt*7);al.rotation.z=gira;});
  R.obs(10.9,-1.4,1.05);R.obs(0,-9.4,.8);R.obs(4.3,-8.9,.75);R.obs(-4.3,-8.9,.75);
  pedraMadeirame(R,-12.4,-7.6,.3,1.1,PM.barril);pedraMadeirame(R,-10.8,-1.2,Math.PI/2-.2,1,E=>PM.banco(E,2.4));pedraMadeirame(R,12.4,-7.9,.2,1.15,PM.caixote);
  pedraMadeirame(R,-11.6,6,0,1,PM.barril);pedraMadeirame(R,-10.4,6.9,.4,.8,PM.barril);
  R.obs(-12.4,-7.6,.7);R.obs(-10.9,-1.2,.95);R.obs(12.4,-7.9,.75);R.obs(-11.2,6.3,.95);
  R.correnteChao(9.6,4.6,.5,15);R.correnteChao(-6.6,6.9,-.3,11);R.entulho(11.6,5.4,1.2,10);
  // Ralo, palha espalhada e riscos de contagem.
  R.pinta(c=>{
    c.fillStyle='#090c14';c.beginPath();c.arc(0,-.5,1.25,0,TAU);c.fill();c.strokeStyle='#59616e';c.lineWidth=.14;c.beginPath();c.arc(0,-.5,1.3,0,TAU);c.stroke();
    c.lineWidth=.1;for(let i=-4;i<5;i++){const h=Math.sqrt(1.6-i*i*.08);c.beginPath();c.moveTo(i*.28,-.5-h);c.lineTo(i*.28,-.5+h);c.stroke();}
    c.strokeStyle='#c79a4e88';c.lineWidth=.035;
    for(let i=0;i<150;i++){const s=i%2?1:-1,x=s*R.rnd(5.2,10.8),z=-10+Math.pow(R.rnd(),2)*4.4,a=R.rnd(0,3);c.beginPath();c.moveTo(x,z);c.lineTo(x+.3*Math.cos(a),z+.3*Math.sin(a));c.stroke();}
    c.strokeStyle='#d8dce255';c.lineWidth=.045;for(let i=0;i<5;i++)for(let k=0;k<4;k++){c.beginPath();c.moveTo(-12.2+i*.9+k*.14,1.6);c.lineTo(-12.25+i*.9+k*.14,2.15);c.stroke();}
  });
  R.sombra(0,-9.3,1.6,1.2);
},
// 4 · Ossário: abside de nichos altos cheios de crânios.
R=>{
  const v=[-2.95,0,2.95].map(s=>({s,r:1.15,h:2.5}));
  R.contorno([[0,-10],[5,-10],[12.5,-5.5],[13.5,0],[13.5,5],[10,10],[0,10]],{norte:6.2,vaos:[{s:0,r:1.75,h:2.3},{s:-3.7,r:.95,h:2.6},{s:3.7,r:.95,h:2.6}],
    arestas:{0:{h:4.8,vaos:v}},torres:[1,2,3,4,5]});
  const nicho=(x,z,ry,r,h,n)=>{
    const c=Math.cos(ry),q=Math.sin(ry);
    R.arco(x,z,r,h,{ry,esp:1.25,larg:.45,pes:true,tom:1.2});
    pedraEm(R.P,x,0,z,ry,1,E=>{pedraCaixa(E,0x222630,0,0,-.75,2*r+.6,h+r+.3,.3,0);for(let k=0;k<n;k++)pedraCaixa(E,PC.pedraE,0,.14+k*.82,-.2,2*r+.1,.14,.95,0);});
    for(let k=0;k<n;k++){
      const y=.28+k*.82,w=y>h?Math.sqrt(Math.max(0,r*r-(y+.3-h)**2)):r,m=Math.max(1,Math.round(w*2/.5));
      if(w<.3)continue;
      for(let i=0;i<m;i++){const u=(i-(m-1)/2)*.47,d=.02+R.rnd(-.06,.06);
        R.put('caveira',x+u*c+d*q,y,z-u*q+d*c,1.12*R.rnd(.9,1.08),undefined,undefined,0,ry+R.rnd(-.35,.35),R.rnd(.78,1.05));
        if(k<n-1&&R.rnd()<.7)R.put('caveira',x+(u+.2)*c-.3*q,y+.3,z-(u+.2)*q-.3*c,1,undefined,undefined,0,ry+R.rnd(-.4,.4),R.rnd(.6,.85));}
    }
  };
  for(const s of [-1,1]){
    nicho(s*3.7,-10.4,0,.95,2.6,4);
    // Parede diagonal: o meio fica em (8.75,-7.75).
    for(const d of [-2.95,0,2.95]){const L=Math.hypot(7.5,4.5),x=8.75+7.5/L*d,z=-7.75+4.5/L*d;nicho(s*(x+.2),z-.36,-s*Math.atan2(4.5,7.5),1.15,2.5,4);}
    R.fogo(s*2.6,-8.7,{alto:.9,luz:34});R.fogo(s*2.95,9.95,{alto:.55,luz:22,e:.85});
    for(const [x,z,r] of [[10.9,-1.6,.25],[10.4,4.6,-.35]]){
      pedraEm(R.P,s*x,0,z,s*r,1,E=>{
        pedraCaixa(E,PC.pedraE,0,0,0,1.9,.22,3.3,.05);pedraCaixa(E,PC.pedra,0,.2,0,1.6,.75,3,.05);pedraCaixa(E,PC.pedraE,0,.9,0,1.72,.1,3.12,.02);
        const m=E.mark();pedraCaixa(E,PC.pedraC,0,.98,0,1.74,.26,3.1,.09);pedraCaixa(E,0xa3adb5,0,1.22,.1,.24,.1,2,.02);pedraCaixa(E,0xa3adb5,0,1.22,-.45,.95,.1,.24,.02);
        E.transform(m,(a,b,d)=>[a+(z>0?.34:.08),b,d+.06*a]);
      });
      R.sombra(s*x,z,1.7,2.3,.7);R.obs(s*x,z-.85,.95);R.obs(s*x,z+.85,.95);
      if(z>0)for(let i=0;i<3;i++)R.put('caveira',s*(x-1.4)+R.rnd(-.3,.3),0,z+1.2+R.rnd(-.4,.4),1.1,undefined,undefined,0,R.rnd(-1,1));
    }
    // Velas agrupadas.
    for(const [x,z] of [[5.7,-8.4],[8.7,-1.5]])for(let i=0;i<4;i++){
      const a=s*x+R.rnd(-.4,.4),b=z+R.rnd(-.35,.35),h=R.rnd(.2,.62);if(x===8.7&&i>2)continue;
      pedraEm(R.E,a,0,b,0,1.15,E=>PM.vela(E,h));R.chama(a,h*1.15+.02,b,.3,i?0:.7);
    }
    R.entulho(s*12.3,7.2,.8,5);
    for(let i=0;i<7;i++){const x=s*R.rnd(11.6,12.8),z=R.rnd(1,2.6);R.E.tube(PC.osso,[[x,.07,z,.06],[x+.3*Math.cos(i),.09,z+.3*Math.sin(i),.035],[x+.6*Math.cos(i),.07,z+.6*Math.sin(i),.06]],5);}
  }
  // Rei sepultado no arco central, sob luz fria.
  R.arco(0,-10.3,1.75,2.3,{esp:1.7,larg:.85});
  pedraCaixa(R.P,0x20272a,0,0,-11.7,4.2,4.4,.3,0);pedraCaixa(R.P,PC.pedraC,0,0,-10.4,2.6,.5,1.2);
  pedraEm(R.E,0,.5,-10.5,0,1.28,E=>{
    E.loft(0x4b5a4e,[[0,0,0,.42,.3],[0,.8,0,.3,.22],[0,1.1,0,.42,.24],[0,1.3,0,.2,.16]],8);E.pleat(0x36443b,0,.05,.26,[[-.16,0],[.16,0],[.1,.95],[-.1,.95]],.03);
    for(let i=0;i<4;i++)E.band(PC.osso,.72+i*.12,.25+i*.03,.25,.05);
    E.oval(PC.osso,0,1.55,0,.2,.22,.2,8);E.loft(PC.osso,[[0,1.3,.06,.1,.09],[0,1.42,.05,.14,.13]],6);
    for(const s of [-1,1]){E.panel(PC.breu,s*.08,1.54,.17,[[-.05,-.05],[.05,-.05],[.045,.05],[-.045,.05]],.05);
      E.tube(PC.osso,[[s*.4,1.18,0,.07],[s*.42,.8,.16,.055],[s*.1,.86,.36,.06]],6);}
    E.loft(PC.ouro,[[0,1.66,0,.21,.21],[0,1.74,0,.22,.22]],8);for(let i=0;i<8;i++){const a=(i+.5)*TAU/8;E.loft(PC.ouro,[[.2*Math.cos(a),1.73,.2*Math.sin(a),.05,.05],[.21*Math.cos(a),1.9,.21*Math.sin(a),.005,.005]],4);}
    E.loft(PC.claro,[[0,-.05,.42,.01,.01],[0,.12,.42,.07,.03],[0,.75,.42,.08,.03]],4);pedraCaixa(E,PC.latao,0,.74,.42,.42,.07,.09,.01);E.tube(PC.couro,[[0,.8,.42,.04],[0,1.02,.42,.04]],5);
  });
  R.luz(0,2.9,-9.6,30,0x7dffc8,false);R.halo(0,2.3,-10.9,5.4,0x46d69c,.55);
  R.obs(2.6,-8.7,.75);R.obs(-2.6,-8.7,.75);
  R.tomPiso='#cfd8c8';
  R.pinta(c=>{
    c.strokeStyle='#d9ceb09a';c.lineWidth=.07;for(const r of [3.1,3.35]){c.beginPath();c.arc(0,-1,r,0,TAU);c.stroke();}
    for(let i=0;i<12;i++){c.save();c.translate(0,-1);c.rotate(i*TAU/12);c.beginPath();c.moveTo(0,1.2);c.lineTo(.24,2.3);c.lineTo(0,3);c.lineTo(-.24,2.3);c.closePath();c.stroke();c.restore();}
    c.beginPath();c.arc(0,-1,.7,0,TAU);c.stroke();
    for(let i=0;i<420;i++){c.fillStyle='#d8d6c018';c.beginPath();c.arc(R.rnd(-13,13),R.rnd(-10,10),R.rnd(.05,.5),0,TAU);c.fill();}
  });
  let po=0;R.fala(dt=>{if((po-=dt)<0){po=.22;emit(rand(-9,9),rand(.5,2.6),rand(-9,-3),0x8fd6b0,1,{speed:.2,up:.15,life:2.2,size:.24,grav:.04});}});
},
// 5 · Forja: fornalha ao fundo, canaletas de metal e grelhas que avisam antes de queimar.
R=>{
  R.contorno([[0,-10],[13,-10],[14.5,-7.5],[14.5,6],[12,10],[0,10]],{norte:5.2,mascara:(x,z,d)=>d(x,z)&&z>-9});
  // Corpo da fornalha.
  for(const s of [-1,1]){for(let y=0;y<3;y++)R.bloco(s*2.7,.5+y*.98,-9.2,1.7,.96,2.3,0,.9);R.bloco(s*2.7,3.1,-8.95,2.1,.3,2.7,0,1.15);}
  R.arco(0,-8.35,1.62,1.15,{esp:.9,larg:.6,pes:false,tom:1.05});R.bloco(0,3.3,-9.6,3.6,.3,1.6,0,1);
  R.P.loft(0x5d6674,[[0,3.4,-9.5,4.5,1.7],[0,3.65,-9.5,4.5,1.7],[0,5.2,-9.95,1.75,1.15],[0,5.6,-9.95,1.6,1.05]],4);
  for(const [y,w,d,z] of [[3.36,4.62,1.8,-9.5],[5.16,1.86,1.25,-9.95]])R.E.loft(PC.latao,[[0,y,z,w,d],[0,y+.16,z,w,d]],4);
  for(const s of [-1,0,1])pedraInclina(R.E,s*(1.55),3.7,-8.28,.36,E=>{const m=E.mark();pedraCaixa(E,PC.ferro,0,0,0,.24,1.55,.12,.02);for(const y of [.2,1.3])E.oval(PC.latao,0,y,.09,.07,.07,.05,5);E.transform(m,(x,y,z)=>[x-s*y*.42,y,z]);});
  R.torre(0,-10.2,8.6,1.75,5.5,.85,.8);
  pedraCaixa(R.P,0x15121a,0,0,-10,3.7,3.3,.3,0);pedraCaixa(R.E,0x2a1510,0,0,-9.1,3,.34,1.5,.05);
  R.B.panel(0xff5a12,0,.3,-9.8,[[-1.6,0],[1.6,0],[1.55,1.2],[1,2.1],[0,2.5],[-1,2.1],[-1.55,1.2]],.02);
  R.B.panel(0xffa62c,0,.3,-9.74,[[-1.2,0],[1.2,0],[1.1,.7],[.6,1.35],[0,1.6],[-.6,1.35],[-1.1,.7]],.02);
  for(let i=0;i<9;i++)R.B.oval([0xffc24a,0xff7a1c,0xffe39a][i%3],(i-4)*.3,.36,-8.75+.18*Math.sin(i*2),.2,.12,.2,5);
  for(const [x,z,e] of [[-.8,-9,.95],[0,-9.1,1.3],[.8,-9,1],[-.4,-8.75,.6],[.45,-8.75,.65]])R.chama(x,.38,z,e,0);
  R.luz(0,1.5,-6.8,52,0xff6a18);R.luz(0,4.6,-6.6,18,0xff8a3a);R.halo(0,1.2,-7.8,6.5,0xff5a10,.3);
  R.obs(-2.5,-8.9,1.15);R.obs(0,-9,1.25);R.obs(2.5,-8.9,1.15);
  for(const s of [-1,1]){
    // Canaletas ao pé da parede, atrás de uma mureta.
    R.B.loft(0xff6a14,[[s*8,.16,-9.62,6.4,.36],[s*8,.2,-9.62,6.4,.36]],4);R.B.loft(0xffb648,[[s*8,.2,-9.62,6.2,.14],[s*8,.215,-9.62,6.2,.14]],4);
    for(let x=3.7;x<13;x+=1.5)R.bloco(s*x,.22,-9.18,1.46,.46,.34,0,.9);
    for(let x=4.4;x<13;x+=2.9)pedraCaixa(R.E,PC.ferro,s*x,.42,-9.55,.22,.1,1.05,.02);
    R.halo(s*6,.5,-9.4,3.2,0xff5a10,.45,1.8);R.halo(s*10,.5,-9.4,3.2,0xff5a10,.4,1.8);R.luz(s*9.4,1,-8.7,26,0xff5a14,false);
    R.fogo(s*2.95,9.95,{alto:.55,luz:22,e:.85});
    // Correntes, ganchos e pinças no paredão.
    for(const [x,y,q] of [[5.2,1.6,0],[6.3,2.2,1],[11.6,1.8,0]]){R.corrente([s*x,4.7,-9.75],[s*x,y,-9.7],0,.32);
      R.E.tube(PC.aco,[[s*x,y,-9.65,.06],[s*x,y-.25,-9.6,.06],[s*x+.2,y-.42,-9.55,.06],[s*x+.32,y-.2,-9.55,.03]],5);if(q)pedraEm(R.E,s*x,y-1.1,-9.55,.4,1.2,PM.lanterna);}
    pedraCaixa(R.E,PC.madeiraE,s*9,2.9,-9.8,2.9,.22,.2,.02);
    for(let i=-2;i<3;i++)pedraFerramenta(R.E,s*9+i*.55,2.9,-9.62,i);
  }
  // Bancada, bigorna, tina, fole.
  pedraMadeirame(R,-10.4,-6.9,.3,1.15,E=>{PM.mesa(E,2.7,1.2);E.loft(PC.claro,[[-.5,.98,.1,.02,.02],[-.5,1,.1,.6,.09]],4);pedraCaixa(E,PC.aco,.5,.96,-.1,.5,.16,.3,.03);E.tube(PC.madeiraC,[[.9,1,.3,.04],[.4,1,.42,.04]],5);pedraCaixa(E,PC.ferro,.32,.94,.42,.2,.2,.36,.02);});
  R.obs(-11.1,-7,.85);R.obs(-9.6,-6.8,.85);
  pedraMadeirame(R,9.7,-6.5,-.35,1.1,PM.bigorna);R.obs(9.7,-6.5,.8);
  pedraMadeirame(R,12.4,-4.6,0,1.15,E=>{PM.barril(E);E.loft(0x3aa7c4,[[0,.95,0,.4,.4],[0,.97,0,.4,.4]],9);});R.obs(12.4,-4.6,.75);
  for(const [x,z,n] of [[-12.6,-3.4,3],[12.6,-2.4,2]]){R.sombra(x,z,1.2);for(let k=0;k<n;k++)for(let i=0;i<4-k;i++)R.put('lingote',x+(k%2?0:(i-1.5)*.32),k*.2,z+(k%2?(i-1)*.32:0),1.2,1.1,1.2,0,k%2?0:Math.PI/2);R.obs(x,z,.75);}
  pedraMadeirame(R,-12.5,5.2,0,1.1,PM.barril);pedraMadeirame(R,-11.4,6.4,.3,.9,PM.barril);pedraMadeirame(R,12.4,5.6,.2,1.2,PM.caixote);R.obs(-12,5.8,1);R.obs(12.4,5.6,.8);
  // Grelhas embutidas. A fileira resgatada recebe tampas de ferro.
  const brasas=[];
  for(const z of [-3,3])for(const x of [-5,0,5]){
    const fria=X.saved&&z>0,w=1.42,d=1.28;
    pedraCaixa(R.E,PC.ferro,x,-.03,z-d-.1,2*w+.5,.075,.26,.01);pedraCaixa(R.E,PC.ferro,x,-.03,z+d+.1,2*w+.5,.075,.26,.01);
    for(const s of [-1,1]){pedraCaixa(R.E,PC.ferro,x+s*(w+.1),-.03,z,.26,.075,2*d,.01);for(const q of [-1,1])R.E.oval(PC.latao,x+s*(w+.1),.05,z+q*(d+.1),.09,.04,.09,6);}
    if(fria){
      for(let i=-1;i<2;i++)pedraCaixa(R.E,i?0x4b5160:0x575e6e,x+i*.95,-.02,z,.93,.05,2*d,.015);
      for(const s of [-1,1])pedraCaixa(R.E,PC.aco,x,.02,z+s*.7,2*w,.035,.2,.01);
      R.E.tube(PC.latao,[[x-.25,.04,z,.04],[x-.2,.16,z,.04],[x+.2,.16,z,.04],[x+.25,.04,z,.04]],5);continue;
    }
    R.furo([[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]]);
    for(const s of [-1,1]){pedraCaixa(R.P,0x2c2630,x,-.5,z-d-.12,2*w,.48,.24,0);pedraCaixa(R.P,0x2c2630,x+s*(w+.12),-.5,z,.24,.48,2*d+.4,0);}
    for(let i=-3;i<4;i++)pedraCaixa(R.E,0x2e2c38,x+i*.4,-.09,z,.12,.09,2*d,.015);
    pedraCaixa(R.E,0x34313f,x,-.075,z,2*w,.09,.13,.01);
    brasas.push([x,z]);
  }
  const leito=G('sala-brasa',()=>{const E=pedraEscultor();pedraCaixa(E,0xd9481a,0,-.12,0,2.84,.1,2.56,0);
    let k=3;for(let x=-1.2;x<1.3;x+=.36)for(let z=-1.05;z<1.1;z+=.35){k=(k*7+5)%11;E.oval([0xff6a1a,0xff9a30,0xffc85a,0xe2501a][k%4],x+k*.012,0,z-k*.01,.19,.07+k*.006,.18,5);}return E.finish();});
  const ml=new THREE.InstancedMesh(leito,pedraBase.brilho,brasas.length),cb=new THREE.Color();
  dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);brasas.forEach(([x,z],i)=>{dummy.position.set(x,-.34,z);dummy.updateMatrix();ml.setMatrixAt(i,dummy.matrix);ml.setColorAt(i,cb.set(0x2a0c08));});
  ml.frustumCulled=false;R.g.add(ml);
  const ha=brasas.map(([x,z])=>R.halo(x,.25,z,4.6,0xff5a12,.1,3.6)),nivel=brasas.map(()=>.2);
  X.brasa=null;
  R.fala(dt=>{
    const b=X.brasa,limpa=X.cleared.has(4);
    brasas.forEach(([x,z],i)=>{
      const meu=b&&b.z===z&&!limpa,alvo=limpa?.13:meu?b.k<1?.3+.75*b.k:Math.max(.24,1.7-(S.time-b.t)*1.9):.24;
      nivel[i]+=(alvo-nivel[i])*Math.min(1,dt*(alvo>nivel[i]?22:9));
      const q=nivel[i]*(1+.1*Math.sin(S.clock*7+i*2));
      ml.setColorAt(i,cb.setRGB(Math.min(1.3,q*1.15),Math.min(1.2,q*q*.95),Math.min(1,q*q*.55)));ha[i].k=.06+.5*Math.max(0,q-.25);
      if(Math.random()<dt*(meu?14:1.6)*q*2)emit(x+rand(-1.2,1.2),.05,z+rand(-1,1),0xff8a2a,1,{speed:.4,up:meu?3:1.4,life:.8,size:.3,grav:.8});
    });
    ml.instanceColor.needsUpdate=true;
    if(Math.random()<dt*5)emit(rand(-1,1),.8,-8.4,0xffb040,1,{speed:.7,up:2.6,life:.9,size:.26,grav:.6});
  });
  if(X.saved){
    const f=pedraFerreira(R,10.75,-7.5,-.8);f.g.scale.setScalar(1.12);let bate=0;
    f.bracos[0].rotation.x=-.7;
    R.fala(dt=>{
      const a=bate;bate=(bate+dt*.85)%1;
      const k=bate<.55?bate/.55:bate<.68?1-(bate-.55)/.13:0;
      f.bracos[1].rotation.x=-.35-1.9*k*k*(3-2*k);f.g.children[0].rotation.x=.12-.1*k;
      if(a<.68&&bate>=.68)emit(9.8,1.5,-6.5,0xffc45a,9,{speed:2.6,up:2.4,life:.4,size:.24});
    });
  }
  R.tomPiso='#e6d2c8';
  R.pinta(c=>{
    // Chapas de ferro que ligam a fornalha às duas fileiras.
    const chapa=(x,z,w,h)=>{c.fillStyle='#23222cf0';c.fillRect(x-w/2,z-h/2,w,h);c.strokeStyle='#6d6a78aa';c.lineWidth=.04;c.strokeRect(x-w/2+.04,z-h/2+.04,w-.08,h-.08);};
    for(let z=-7.7;z<-4.5;z+=.98)chapa(0,z,1,.94);for(const z of [-3,3])for(const s of [-1,1])chapa(s*2.5,z,1.5,.9);chapa(0,0,1,3);
    for(let i=0;i<240;i++){c.fillStyle='#0d080c22';c.beginPath();c.arc(R.rnd(-14,14),-10+Math.pow(R.rnd(),1.4)*20,R.rnd(.1,.9),0,TAU);c.fill();}
  });
  R.sombra(0,-7.6,5,1.6,.35);
},
// 6 · Capela: santo no nicho, vitrais frios, fonte turquesa.
R=>{
  R.contorno([[0,-10],[4.6,-10],[11.5,-5.6],[12,0],[11.5,5],[7.5,10],[0,10]],{norte:6.2,vaos:[{s:0,r:2.15,h:2.6}],arestas:{0:{h:5,vaos:[{s:-2,r:.8,h:2.4},{s:1.6,r:.8,h:2.4}]}},torres:[0,1,3,4]});
  R.arco(0,-10.4,2.15,2.6,{esp:1.7,larg:.85,tom:1.25});
  pedraCaixa(R.P,0x39505e,0,0,-12.2,5.2,6,.3,0);
  for(const [y,w,d,z] of [[0,5,2.6,-9.3],[.3,4,2.1,-9.6]])pedraCaixa(R.P,PC.pedraC,0,y,z,w,.32,d,.05);
  pedraEm(R.P,0,.6,-9.9,0,1.5,E=>{PM.vulto(E,[0x8d99a6,0x687686,0xa8976a,0x434d59]);E.loft(PC.ouro,[[0,1.12,.52,.05,.05],[0,1.2,.52,.03,.03],[0,1.26,.52,.12,.12],[0,1.4,.52,.13,.13]],7);});
  // Resplendor dourado atrás da cabeça.
  pedraInclina(R.B,0,3.55,-10.75,.3,E=>{
    for(let i=0;i<16;i++){const a=i*TAU/16,l=i%2?1.5:1.95,c=Math.cos(a),n=Math.sin(a);E.panel(i%2?0xffb03a:0xffd06a,0,0,0,[[c*1.02-n*.09,n*1.02+c*.09],[c*l,n*l],[c*1.02+n*.09,n*1.02-c*.09]],.04);}
    for(let i=0;i<24;i++){const a=i*TAU/24,b=a+TAU/24,p=(r,t)=>[r*Math.cos(t),r*Math.sin(t)];E.panel(0xffd884,0,0,.03,[p(.9,a),p(1.04,a),p(1.04,b),p(.9,b)],.05);}
  });
  R.halo(0,3.4,-10.2,7,0xffb24a,.42);R.luz(0,3.4,-7.4,26,0xffb765);
  R.obs(-1.9,-9.4,1);R.obs(0,-9.2,1.15);R.obs(1.9,-9.4,1);
  const velas=[];
  for(const s of [-1,1]){
    for(const [x,z,h,y] of [[2.1,-8.4,.42,.32],[1.55,-8.35,.3,.32],[1.85,-8.75,.6,.32],[1.35,-9,.5,.62]]){pedraEm(R.E,s*x,y,z,0,1.1,E=>PM.vela(E,h));velas.push(R.chama(s*x,y+h*1.1,z,.34,x===2.1?.9:0));}
    // Vitrais nas paredes diagonais.
    const L=Math.hypot(6.9,4.4),ry=-s*Math.atan2(4.4,6.9);
    for(const d of [-2,1.6]){
      const x=8.05+6.9/L*d+.28,z=-7.8+4.4/L*d-.42;
      R.arco(s*x,z,.8,2.4,{ry,esp:1.1,larg:.36,tom:1.25});
      pedraEm(R.B,s*x,0,z-.05,ry,1,E=>{
        const cores=[0x1f8fa8,0x2bb7b4,0x2a5fb0,0x55d8cf,0x5a4ab0,0xd9a441];
        for(let i=0;i<4;i++)for(let k=0;k<6;k++){const a=-.72+i*.36,y=.55+k*.42,m=Math.min(y+.4,2.4+Math.sqrt(Math.max(0,.6-(a+.18)**2)));if(m-y<.1)continue;
          E.panel(cores[(i*5+k*3+(i+k)%2*4)%6],0,0,0,[[a+.03,y+.03],[a+.33,y+.03],[a+.33,m],[a+.03,m]],.03);}
        E.panel(0xf6e2a0,0,1.7,.05,[[0,-.62],[.13,-.13],[.5,0],[.13,.13],[0,.62],[-.13,.13],[-.5,0],[-.13,-.13]],.03);
      });
      pedraEm(R.E,s*x,0,z+.02,ry,1,E=>{for(const u of [-.36,0,.36])pedraCaixa(E,PC.ferro,u,.5,.02,.05,2.6,.06,0);for(let k=1;k<5;k++)pedraCaixa(E,PC.ferro,0,.55+k*.42,.02,1.5,.05,.06,0);});
      R.halo(s*(x-.6),2,z+.9,3.4,0x2fb8c4,.38);
      R.pinta(c=>{c.save();c.translate(s*(x-1.6),z+1.9);c.rotate(-ry*.6);['#35c9c84a','#3f74d84a','#6fe6da42','#7a5fd846'].forEach((q,i)=>{c.fillStyle=q;for(let k=0;k<3;k++)c.fillRect(-1+i*.5,k*.95+(i%2)*.2,.46,.86);});c.restore();});
    }
    pedraFlamula(R.E,s*3.75,4.9,-9.75,.72,q=>q.panel(PC.ouro,0,0,0,[[0,-.6],[.14,-.14],[.42,0],[.14,.14],[0,.7],[-.14,.14],[-.42,0],[-.14,-.14]],.05),0x1f6f78);
    for(const [z,r] of [[-2.4,-.3],[2.2,.25]]){pedraMadeirame(R,s*8.6,z,-s*(Math.PI/2+r),1.1,E=>PM.banco(E,2.8));R.obs(s*8.6,z-.7,.65);R.obs(s*8.6,z+.7,.65);}
    pedraEm(R.E,s*10.3,0,-4.4,0,1,E=>{E.loft(PC.latao,[[0,0,0,.34,.34],[0,.1,0,.1,.1],[0,1.5,0,.07,.07]],7);E.loft(PC.latao,[[0,1.5,0,.12,.12],[0,1.58,0,.36,.36],[0,1.64,0,.36,.36]],8);pedraEm(E,0,1.64,0,0,1,q=>PM.vela(q,.4));});
    velas.push(R.chama(s*10.3,2.06,-4.4,.5,1));R.luz(s*9.6,2.2,-4,16,0xffa850);
    R.fogo(s*2.95,9.95,{alto:.55,luz:22,e:.85});R.obs(s*10.3,-4.4,.4);
    pedraMadeirame(R,s*9.6,6,.3,.95,s>0?PM.caixote:PM.barril);R.obs(s*9.6,6,.7);
  }
  // Fonte.
  R.furo(Array.from({length:16},(_,i)=>[2.05*Math.cos(i*TAU/16),2.05*Math.sin(i*TAU/16)]));
  for(let i=0;i<16;i++){const a=(i+.5)*TAU/16;R.bloco(2.3*Math.sin(a),.3,2.3*Math.cos(a),.98,.62,.62,a,1.2);R.bloco(2.72*Math.sin(a),.07,2.72*Math.cos(a),1.14,.2,.5,a,.95);R.bloco(1.98*Math.sin(a),-.3,1.98*Math.cos(a),.9,.9,.3,a,.9);}
  R.sombra(0,0,4.2,4.2,.7);R.obs(0,0,2.75);
  const agua=pedraFixo('agua',()=>new THREE.MeshBasicMaterial({map:pedraBase.nevoa.clone(),toneMapped:false}));agua.map.repeat.set(1.2,1.2);agua.map.needsUpdate=true;
  const fundo=part(R.g,discGeo(),pedraFixo('fundo',()=>new THREE.MeshBasicMaterial({toneMapped:false})),0,.2,0);fundo.scale.setScalar(2.05);fundo.castShadow=false;
  agua.transparent=true;agua.blending=THREE.AdditiveBlending;agua.depthWrite=false;
  const lamina=part(R.g,discGeo(),agua,0,.32,0);lamina.scale.setScalar(2.05);lamina.castShadow=false;
  const ondas=[0,1].map(i=>{const m=part(R.g,ringGeo(),pedraFixo('onda'+i,()=>fadeMat(0xbffff6,.5)),0,.34,0);m.castShadow=false;return m;});
  const cruz=part(R.g,G('sala-sinal',()=>{const E=pedraEscultor();for(let i=0;i<4;i++){const a=i*Math.PI/2,c=Math.cos(a),n=Math.sin(a),m=E.mark();
    E.panel(0xd9fff6,0,0,0,[[-.06,.15],[.06,.15],[.06,.85],[.22,.85],[0,1.2],[-.22,.85],[-.06,.85]],.02);E.transform(m,(x,y,z)=>[x*c-y*n,z,-x*n-y*c],true);}return E.finish();}),
    pedraFixo('sinal',()=>new THREE.MeshBasicMaterial({color:0xd9fff6,transparent:true,opacity:.8,toneMapped:false,side:THREE.DoubleSide})),0,.35,0);cruz.castShadow=false;
  const jato=R.halo(0,1.7,0,1.1,0x7dfff0,1.1,5),brilho=R.halo(0,.6,0,8,0x28c8c0,.55),lz=R.luz(0,1.7,.2,52,0x3fe6dc,false);
  let usada=X.rest?1:0,t0=0;
  R.fala(dt=>{
    usada+=((X.rest?1:0)-usada)*Math.min(1,dt*1.6);t0+=dt*(1-.75*usada);
    const v=1-usada;
    agua.map.offset.set(t0*.05,t0*.035);agua.color.setRGB(.02+.29*v,.05+.85*v,.07+.79*v);fundo.material.color.setRGB(.005,.014+.1*v,.022+.13*v);
    ondas.forEach((m,i)=>{const k=(t0*.42+i*.5)%1;m.scale.setScalar(.2+1.75*k);m.material.opacity=.5*(1-k)*(.2+.8*v);});
    cruz.rotation.y=t0*.22;cruz.material.opacity=.06+.72*v;jato.k=1.1*v;brilho.k=.05+.5*v;lz.base=9+43*v;
    velas.forEach((f,i)=>f.on=X.rest&&i%2?Math.max(.01,1-usada*1.05):1);
    if(Math.random()<dt*13*v)emit(rand(-.25,.25),.5,rand(-.25,.25),0x8dfff0,1,{speed:.5,up:3.6,life:1,size:.26,grav:-2.2});
    if(Math.random()<dt*3)emit(rand(-6,6),rand(2,3.5),rand(-7,-1),0xffe2a8,1,{speed:.15,up:.05,life:2.4,size:.2,grav:-.05});
  });
  R.tomPiso='#bfd9dc';
  R.pinta(c=>{
    for(const [r,k] of [[3.5,.09],[4.9,.09],[5.1,.05]]){c.strokeStyle='#d6cf9ea8';c.lineWidth=k;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();}
    for(let i=0;i<16;i++){c.save();c.rotate(i*TAU/16);c.fillStyle=i%2?'#8fc8c833':'#d6cf9e44';c.beginPath();c.moveTo(0,3.6);c.lineTo(.42,4.2);c.lineTo(0,4.8);c.lineTo(-.42,4.2);c.fill();c.restore();}
    c.fillStyle='#17485a66';c.fillRect(-1.25,4.9,2.5,5.1);c.fillStyle='#d6cf9e88';for(const s of [-1,1])c.fillRect(s*1.25-.05,4.9,.1,5.1);
  });
},
// 7 · Mercado: toldo da balança, balcão, contrabandista.
R=>{
  R.contorno([[0,-10],[9,-10],[13,-7],[13,5.5],[10,10],[0,10]],{norte:5,mascara:(x,z,d)=>d(x,z)&&!(x>-2&&x<6&&z<-5)&&!(x>-9.5&&x<-3.5&&z<-7)});
  const toldo=(x,z,w,d,y,cores,fn,n=7)=>{
    pedraEm(R.E,x,0,z,0,1,E=>{
      for(const s of [-1,1]){E.tube(PC.madeiraE,[[s*(w/2-.1),0,d,.11],[s*(w/2-.1),y-.85,d,.1]],6);E.tube(PC.madeiraE,[[s*(w/2-.1),0,.2,.11],[s*(w/2-.1),y+.2,.2,.1]],6);
        E.oval(PC.ouro,s*(w/2-.1),y-.7,d,.14,.14,.14,6);}
      E.tube(PC.madeira,[[-w/2,y-.86,d,.08],[w/2,y-.86,d,.08]],6);
      const pw=w/n,t=Math.atan2(1.1,d);
      const L=Math.hypot(d,1.1)+.25,m=E.mark();
      for(let i=0;i<n;i++){const a=-w/2+i*pw,c=cores[i%2],bomba=.05*(i%2);
        E.panel(c,0,0,bomba,[[a,0],[a+pw,0],[a+pw,L],[a,L]],.05);}
      fn(E,L);
      const cc=Math.cos(Math.PI/2-t),nn=Math.sin(Math.PI/2-t);
      E.transform(m,(a,b,k)=>[a,y-.78+b*cc+k*nn,d+.15-b*nn+k*cc]);
      // Sanefa recortada.
      for(let i=0;i<n;i++){const a=-w/2+i*pw;E.panel(cores[(i+1)%2],0,y-.76,d+.14,[[a,0],[a+pw,0],[a+pw,-.34],[a+pw/2,-.6],[a,-.34]],.05);}
      E.tube(PC.latao,[[-w/2,y-.74,d+.18,.05],[w/2,y-.74,d+.18,.05]],5);
    });
  };
  toldo(2,-9.9,7.2,2.7,4.5,[0x2a7a55,0x35936a],(E,L)=>{const m=E.mark();PM.balanca(E,PC.ouro,1.05);E.transform(m,(a,b,k)=>[a,b+L*.52,k+.16]);},8);
  toldo(-6.4,-9.9,4.9,2,3.9,[0x7a4a30,0x935c3a],()=>{},6);
  pedraContrabandista(R,2,-6.75);
  // Balcão de frente entalhada.
  pedraEm(R.E,2,0,-5.55,0,1,E=>{
    pedraCaixa(E,PC.madeiraE,0,0,0,6.4,1,1.05,.04);for(let i=0;i<7;i++)pedraCaixa(E,i%2?PC.madeira:PC.madeiraC,-2.7+i*.9,.08,.5,.82,.8,.12,.03);
    pedraCaixa(E,PC.madeiraC,0,.98,.05,6.8,.16,1.35,.04);pedraCaixa(E,PC.latao,0,.88,.62,6.5,.07,.1,.01);
    E.panel(PC.ouro,0,.5,.62,[[0,-.36],[.36,0],[0,.36],[-.36,0]],.05);E.panel(0x1d5238,0,.5,.66,[[0,-.2],[.2,0],[0,.2],[-.2,0]],.05);
    const y=1.14;for(const [x,z,c] of [[-2.7,0,0xd0314a],[-2.4,.25,0x35b6d8],[-2.1,-.05,0x7a4ac8]])pedraEm(E,x,y,z,0,1.25,q=>PM.frasco(q,c));
    pedraEm(E,2.35,y,.1,.3,1.2,q=>PM.livro(q,PC.vinho));pedraEm(E,2.4,y+.12,.08,-.2,1.05,q=>PM.livro(q,0x2a4f7a));
    pedraEm(E,-1.25,y+.62,.15,.25,.62,q=>PM.balanca(q,PC.ouro));
    E.loft(PC.claro,[[1.35,y+.02,.2,.02,.02],[1.35,y+.05,.2,.55,.07]],4);pedraCaixa(E,PC.latao,1.0,y,.2,.07,.09,.28,.01);
  });
  for(let i=0;i<14;i++)R.put('moeda',2.5+R.rnd(-.35,.35),1.14+.05*(i%4),-5.35+R.rnd(-.25,.25),1);
  // Banca menor: prateleiras de poções.
  pedraEm(R.E,-6.4,0,-8.2,0,1,E=>{pedraCaixa(E,PC.madeiraE,0,0,0,4.2,.95,.9);pedraCaixa(E,PC.madeiraC,0,.92,.05,4.4,.13,1.1);
    for(let i=0;i<3;i++)pedraCaixa(E,PC.madeira,-1.4+i*1.4,.1,.42,1.2,.7,.1,.03);
    for(let i=0;i<8;i++)pedraEm(E,-1.8+i*.52,1.05,.05+.18*(i%2),0,1.3,q=>PM.frasco(q,[0xd0314a,0x39c08a,0x35b6d8,0xe0a030][i%4]));});
  for(const [x,z,y] of [[5.4,-7,2.35],[-1.4,-7,2.35],[-8.7,-7.7,2]]){pedraEm(R.E,x,y,z+.2,.3,1.45,PM.lanterna);R.chama(x,y+.3,z+.2,.7,1.2);}
  R.luz(5.4,2.6,-6.3,34,0xff9a4c);R.luz(-1.4,2.6,-6.3,34,0xff9a4c);R.luz(-7.6,2.2,-6.8,28,0xff9a4c);R.luz(2,2.6,-4,12,0xffc070);
  // Mercadorias em volta.
  const ob=(x,z,ry,s,fn,r=.7)=>{pedraMadeirame(R,x,z,ry,s,fn);R.obs(x,z,r);};
  ob(8.2,-7.6,.2,1.3,PM.caixote,.9);ob(9.8,-6.3,-.3,1.15,PM.caixote,.8);pedraEm(R.E,8.3,1.37,-7.6,.7,.9,PM.caixote);ob(8.1,-5.9,0,1,PM.saco,.55);
  ob(11.3,-3.2,.1,1.35,PM.caixote,.9);ob(11.5,-1.4,.4,1.05,PM.barril,.7);ob(10.3,-2,0,1.05,E=>PM.saco(E,0x8f5a3a),.55);
  ob(-11.3,-5.6,0,1.15,PM.barril,.75);ob(-11.7,-4,.4,1,PM.barril,.65);ob(-10.6,-4.4,.2,1,PM.saco,.55);
  ob(-11.2,3.6,.2,1.25,PM.caixote,.85);ob(-10.9,5.2,0,1,PM.barril,.65);ob(11.2,5,-.2,1.2,PM.caixote,.85);
  // Tapetes enrolados e vaso.
  pedraEm(R.E,-11.2,0,-.6,.15,1,E=>{for(const [z,y,c] of [[-.3,.22,PC.vinho],[.25,.22,0x2a4f7a],[0,.62,0x2c7a5b]]){E.tube(c,[[-.2,y,z-1.1+1.1,.22],[1.9,y,z,.22]],8);E.tube(PC.latao,[[1.86,y,z,.13],[1.94,y,z,.13]],7);}});R.obs(-10.4,-.7,.8);R.sombra(-10.4,-.6,1.6,1);
  pedraEm(R.E,7.2,0,-5.2,0,1,E=>{E.loft(0xa8552f,[[0,0,0,.2,.2],[0,.3,0,.4,.4],[0,.7,0,.36,.36],[0,.95,0,.16,.16],[0,1.1,0,.25,.25]],9);E.band(PC.ouro,.5,.41,.41,.07);});R.obs(7.2,-5.2,.45);
  // Fresta discreta para o Cofre, na parede leste.
  const rasgo=k=>[[-.16,0],[.2,0],[.1,.7],[.25,1.15],[.03,2],[-.06,1.3],[-.21,.8]].map(([x,y])=>[x*k,y*(.4+.6*k)+.12*(1-k)]);
  pedraEm(R.E,12.94,0,.9,-Math.PI/2-.12,1,E=>E.panel(0x07060a,0,0,0,rasgo(1.9),.06));
  pedraEm(R.B,12.86,0,.9,-Math.PI/2-.12,1,E=>E.panel(0xffb03e,0,.1,0,rasgo(.75),.02));
  R.halo(12.5,1.2,.9,2.6,0xffb84a,.5);R.luz(12,1.2,.9,12,0xffc25a,false);
  for(const s of [-1,1])R.fogo(s*2.95,9.95,{alto:.55,luz:24,e:.85});
  R.tomPiso='#efcfae';
  R.pinta(c=>{
    const tapete=(x,z,w,h,ry,cor,orla)=>{c.save();c.translate(x,z);c.rotate(ry);c.fillStyle='#05060a88';c.fillRect(-w/2-.08,-h/2+.02,w+.2,h+.14);c.fillStyle=orla;c.fillRect(-w/2,-h/2,w,h);c.fillStyle=cor;c.fillRect(-w/2+.16,-h/2+.16,w-.32,h-.32);
      c.strokeStyle=orla;c.lineWidth=.06;c.strokeRect(-w/2+.34,-h/2+.34,w-.68,h-.68);for(let i=-1;i<2;i++){const k=i?.55:.85;c.beginPath();c.moveTo(i*w*.29,-k*h*.32);c.lineTo(i*w*.29+k*.6,0);c.lineTo(i*w*.29,k*h*.32);c.lineTo(i*w*.29-k*.6,0);c.closePath();c.stroke();}
      for(let u=-w/2;u<w/2;u+=.13)for(const s of [-1,1]){c.fillRect(u,s*h/2-(s<0?.18:0),.05,.18);}c.restore();};
    tapete(2,-2.9,5.4,2.7,0,'#6d1c2c','#c08a3c');tapete(-6.4,-5.4,3.6,1.9,.05,'#1d4a5a','#b98a4a');
  });
  R.fala(dt=>{if(Math.random()<dt*2.5)emit(rand(-8,8),rand(1.5,3),rand(-7,-2),0xffd59a,1,{speed:.2,up:.1,life:2,size:.2,grav:-.03});});
},
// 8 · Cofre: porta circular com raios, ouro e a laje deslocada.
R=>{
  R.contorno([[0,-10],[6,-10],[11.5,-6.5],[12.5,0],[12.5,5.5],[9.5,10],[0,10]],{norte:6.4,vaos:[{s:0,r:3.5,h:2.6}],torres:[1,2,3,4,5]});
  for(const s of [-1,1])R.torre(s*4.75,-10.2,6.8,1.7);
  const T=.42,cy=2.78,cz=-9.75,K=.86;pedraCaixa(R.P,0x15151c,0,0,-13,8,7,.3,0);
  pedraDisco(R.P,0,cy,cz-.5,T,E0=>pedraEm(E0,0,0,0,0,K,E=>{for(let i=0;i<20;i++){const a=(i+.5)*TAU/20;pedraEm(E,3.5*Math.sin(a),0,3.5*Math.cos(a),a,1,q=>pedraCaixa(q,[PC.pedraC,0x9aa3a8,0x7f8c99][i%3],0,0,0,1.12,1,.95,.07));}}));
  // A roda é uma peça solta: com os cinco selos ela destrava, recua e rola para dentro da parede.
  const eixo=pedraJoint(R.g,0,cy,cz-.5),roda=pedraJoint(eixo,0,0,0);
  let abre=X.bencao?1:0;
  const move=()=>{
    const gira=Math.min(1,abre/.4),rola=clamp((abre-.45)/.55,0,1),s=rola*rola*(3-2*rola);
    eixo.position.set(-6.4*s,cy,cz-.5-1.5*Math.min(1,s*4));roda.rotation.y=gira*1.6+s*2.2;roda.visible=abre<1;
  };
  eixo.rotation.x=Math.PI/2-T;move();
  R.fala(dt=>{if(X.bencao&&abre<1){abre=Math.min(1,abre+dt/2.6);move();if(abre>.45&&Math.random()<dt*20)emit(eixo.position.x,.3,cz,0xa59a90,2,{speed:1.4,up:1.4,life:.6,size:.5,grav:3,spread:1.6});}});
  // Tesouro guardado atrás da roda.
  pedraCaixa(R.P,PC.pedraE,0,-.1,-11.8,7,.2,3.4,0);
  pedraEm(R.E,0,0,-11.5,0,1.5,PM.bau);
  for(const [x,z,k] of [[-1.7,-11.3,1.2],[1.7,-11.3,1.2],[0,-12.3,1.7]])R.E.loft(0xc98a30,[[x,0,z,1.1*k,.8*k],[x,.4*k,z,.7*k,.5*k],[x,.8*k,z,.2*k,.16*k]],11);
  const tesouro=R.halo(0,2,-10.4,6.5,0xffb040,0);R.fala(()=>{tesouro.k=.75*abre;});
  pedraEsculpida(roda,'porta-cofre',pedraBase.peca,E0=>pedraEm(E0,0,0,0,0,K,E=>{
    E.loft(PC.ferro,[[0,.1,0,3.1,3.1],[0,.62,0,3.08,3.08]],28);
    E.loft(0x9a6a2c,[[0,.62,0,3.0,3.0],[0,.74,0,2.92,2.92]],28);E.loft(0x5b4326,[[0,.7,0,2.55,2.55],[0,.8,0,2.5,2.5]],28);
    for(let i=0;i<16;i++){const a=(i+.5)*TAU/16;E.oval(PC.ouro,2.77*Math.sin(a),.76,2.77*Math.cos(a),.11,.08,.11,6);}
    for(let i=0;i<8;i++)pedraEm(E,0,.76,0,i*TAU/8,1,q=>{
      pedraCaixa(q,PC.latao,0,0,1.35,.24,.2,2.1,.04);
      const m=q.mark();q.panel(PC.ouro,0,0,0,[[0,.52],[.34,.02],[.13,.06],[.13,-.2],[-.13,-.2],[-.13,.06],[-.34,.02]],.2);q.transform(m,(a,b,d)=>[a,d+.06,b+2.15],true);
    });
    E.loft(PC.latao,[[0,.74,0,1.06,1.06],[0,1.06,0,.98,.98]],16);E.loft(PC.ouro,[[0,1.04,0,.8,.8],[0,1.2,0,.74,.74]],16);
    const m=E.mark();E.keyhole(0,0,0,2.6,PC.latao);E.transform(m,(a,b,d)=>[a,d+1.21,-b],true);
  }));
  R.halo(0,2.9,-8.4,7.5,0xffa83c,.14);R.luz(0,3.8,-5.6,22,0xffb466);
  R.obs(0,-9.3,1.5);R.obs(-2.2,-9.5,1.2);R.obs(2.2,-9.5,1.2);
  let brilha=0;
  for(const s of [-1,1]){
    const itens=[[5.5,-8.1,.25,1.15],[8.2,-6.7,.75,1.25],[10.3,-4,1.15,1.05]];
    for(const [x,z,r,k] of itens){
      pedraMadeirame(R,s*x,z,-s*r,k,PM.bau);R.obs(s*x,z,.95*k);R.halo(s*x,.95,z+.2,2.2,0xffa030,.16);
      for(let i=0;i<16;i++){const a=R.rnd(0,TAU),q=R.rnd(.8,1.6);R.put('moeda',s*x+q*Math.cos(a),.01+R.rnd(0,.03),z+.5+q*Math.sin(a)*.8,1.15,undefined,undefined,R.rnd(-.25,.25),0,R.rnd(.75,1.05));}
    }
    // Montes de ouro entre os baús.
    for(const [x,z,k] of [[6.9,-7.8,1],[9.8,-5.6,.85]]){R.E.loft(0xc98a30,[[s*x,0,z,1*k,.75*k],[s*x,.24*k,z,.68*k,.5*k],[s*x,.5*k,z,.2*k,.16*k]],11);for(let i=0;i<26;i++){const a=R.rnd(0,TAU),q=Math.sqrt(R.rnd())*.95*k;R.put('moeda',s*x+q*Math.cos(a),(1-q/k)*.46*k+.03,z+q*.75*Math.sin(a),1.1,undefined,undefined,R.rnd(-.5,.5),0,R.rnd(.8,1.15));}}
    for(let k=0;k<3;k++)for(let i=0;i<4-k;i++)R.put('lingote',s*11.3,k*.2,.6+(i-(3-k)/2)*.32,1.3,1.1,1.2,0,0);R.obs(s*11.3,.6,.75);R.sombra(s*11.3,.6,1.1);
    R.fogo(s*3.9,-7.9,{alto:.95,luz:24});R.obs(s*3.9,-7.9,.7);R.fogo(s*2.95,9.95,{alto:.55,luz:24,e:.85});R.luz(s*8.4,2.2,-4.6,18,0xffa94a);
  }
  // Laje falsa e o vão com o último baú.
  R.furo([[6.2,2.1],[9.2,2.1],[9.2,4.5],[6.2,4.5]]);
  pedraCaixa(R.P,0x4a4640,7.7,-1.7,2,3.4,1.66,.3,0);for(const s of [-1,1])pedraCaixa(R.P,0x3a3733,7.7+s*1.62,-1.7,3.3,.3,1.66,2.8,0);pedraCaixa(R.P,0x2a2826,7.7,-1.7,3.3,3.4,.1,2.8,0);
  pedraEm(R.E,7.7,-1.55,3.1,.1,1.05,PM.bau);R.halo(7.7,.1,3.3,3.8,0xffb23c,.55);
  pedraEm(R.P,5.05,0,4.6,.42,1,E=>{const m=E.mark();pedraCaixa(E,0x8f979d,0,0,0,3,.26,2.5,.06);E.transform(m,(a,b,d)=>[a,b+.02+.05*(a+1.5),d]);});
  pedraEm(R.E,5.05,0,4.6,.42,1,E=>{const m=E.mark();E.loft(PC.latao,[[0,.26,0,.78,.78],[0,.3,0,.78,.78]],16);E.loft(0x7f878d,[[0,.27,0,.64,.64],[0,.31,0,.64,.64]],16);pedraCaixa(E,PC.latao,0,.28,0,.1,.05,1.2,0);pedraCaixa(E,PC.latao,0,.28,0,1.2,.05,.1,0);E.transform(m,(a,b,d)=>[a,b+.02+.05*(a+1.5),d]);});
  R.sombra(5.2,4.7,2.2,1.9,.7);R.obs(7,3.3,1.05);R.obs(8.5,3.3,1.05);R.obs(5,4.6,1.25);
  pedraMadeirame(R,-10.6,5.2,.2,1.2,PM.caixote);R.obs(-10.6,5.2,.85);R.entulho(-10.4,3,.8,6);
  R.tomPiso='#f4cfa0';
  R.pinta(c=>{
    c.strokeStyle='#080a10aa';c.lineWidth=.08;for(let x=-12;x<13;x+=3){c.beginPath();c.moveTo(x,-10);c.lineTo(x,10);c.stroke();}for(let z=-9;z<10;z+=3){c.beginPath();c.moveTo(-13,z);c.lineTo(13,z);c.stroke();}
    c.strokeStyle='#e0ac4cb0';c.fillStyle='#e0ac4c66';c.lineWidth=.06;
    for(let x=-12;x<13;x+=3)for(let z=-9;z<10;z+=3){c.beginPath();c.moveTo(x,z-.26);c.lineTo(x+.26,z);c.lineTo(x,z+.26);c.lineTo(x-.26,z);c.closePath();c.fill();c.stroke();}
    for(const r of [2.6,2.85]){c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();}
    for(let i=0;i<8;i++){c.save();c.rotate(i*TAU/8);c.beginPath();c.moveTo(0,.9);c.lineTo(0,2.2);c.moveTo(-.25,1.9);c.lineTo(0,2.4);c.lineTo(.25,1.9);c.stroke();c.restore();}
    c.beginPath();c.arc(0,-.12,.34,0,TAU);c.fill();c.fillRect(-.14,.1,.28,.55);
  });
  R.fala(dt=>{if((brilha-=dt)<0){brilha=.28;const s=Math.random()<.5?-1:1;emit(s*rand(5,10.5),rand(.5,1.1),rand(-8,-4),0xffe9a8,1,{speed:.1,up:.4,life:.7,size:.42,grav:0});}});
},
// 9 · Tribunal: degraus, estandarte da balança, estátuas, machado e chave.
R=>{
  const dais=(x,z)=>(x/6)**2+((z+10)/2.75)**2<1;
  R.contorno([[0,-10],[12,-10],[14.5,-7.5],[14.5,6],[11.5,10],[0,10]],{norte:6.4,mascara:(x,z,d)=>d(x,z)&&!dais(x,z)});
  for(let k=0;k<4;k++){
    const a=6-k*.85,b=2.75-k*.45,y=k*.3,n=22;
    for(let i=0;i<n;i++){const t=(i+.5)*Math.PI/n,x=a*Math.cos(t),z=-10+b*Math.sin(t),q=Math.atan2(Math.cos(t)/a,Math.sin(t)/b);R.bloco(x*.94,y+.15,z-.22,Math.hypot(a*Math.sin(t),b*Math.cos(t))*Math.PI/n+.05,.3,.75,q,1.12+.04*k);}
    R.P.loft(k%2?0x76849a:0x7f8da0,[[0,y,-10,a*.96,b*.93],[0,y+.285,-10,a*.96,b*.93]],20);
  }
  for(const s of [-1,1]){
    for(const [y,h,l] of [[1.1,.4,1.35],[1.5,3.6,.95],[5.1,.35,1.35]]){if(h>1)R.P.loft(PC.pedraC,[[s*2.75,y,-9.75,.52,.52],[s*2.75,y+h,-9.75,.44,.44]],10);else R.bloco(s*2.75,y+h/2,-9.75,l,h,l,0,1.2);}
    // Juízes de pedra.
    R.bloco(s*8.2,.45,-9,2,.9,1.7,0,1.05);R.bloco(s*8.2,.98,-9,1.7,.24,1.45,0,1.25);
    pedraEm(R.P,s*8.2,1.1,-9.05,-s*.16,1.62,E=>PM.vulto(E,[0x7f8a9e,0x5d687c,0x9aa3b4,0x1c1d28]));
    pedraEm(R.E,s*8.2,1.1,-9.05,-s*.16,1.62,E=>{E.loft(PC.aco,[[0,.02,.56,.012,.012],[0,.16,.56,.1,.035],[0,1,.56,.11,.035]],4);pedraCaixa(E,PC.latao,0,.98,.56,.56,.08,.1,.02);E.tube(PC.couro,[[0,1.05,.56,.045],[0,1.32,.56,.045]],5);E.oval(PC.latao,0,1.36,.56,.07,.07,.07,5);});
    R.obs(s*8.2,-9.1,1.1);R.sombra(s*8.2,-8.6,1.9,1.3);
    R.fogo(s*5.35,-8.3,{alto:1.15,luz:40});R.obs(s*5.35,-8.3,.7);R.fogo(s*2.95,9.95,{alto:.55,luz:22,e:.85});
    pedraFlamula(R.E,s*11.1,4.7,-9.72,.85,pedraFecho,0x4a2a63);
    R.luz(s*8.2,3.4,-7.2,16,0xb58cff,false);
  }
  for(let i=-3;i<4;i++)R.bloco(i*1.05,5.65,-9.75,1.03,.55,1.5,0,1.2);
  // Frontão.
  R.P.panel(PC.pedraC,0,5.92,-10.4,[[-3.9,0],[3.9,0],[0,1.35]],1.25);R.P.panel(0x4c566a,0,6.06,-9.12,[[-2.9,0],[2.9,0],[0,1]],.04);
  pedraFlamula(R.E,0,5.5,-9.05,1.36,q=>PM.balanca(q,PC.ouro,.86));
  R.luz(0,3.4,-6,14,0xffa860);
  // Cadafalso: poste, viga, machado cravado no cepo.
  pedraEm(R.E,0,0,0,0,1,E=>{
    pedraCaixa(E,PC.madeiraE,12.9,0,-5.4,.5,5,.5,.04);pedraCaixa(E,PC.madeira,11.4,4.55,-5.4,3.8,.42,.46,.04);
    E.tube(PC.madeira,[[12.7,3.1,-5.4,.16],[11.4,4.6,-5.4,.16]],5);for(const [x,y] of [[12.9,4.4],[12.9,.6]])pedraCaixa(E,PC.ferro,x,y,-5.4,.62,.22,.62,.02);
    pedraCaixa(E,PC.madeiraE,12.9,0,-5.4,1.5,.2,1.5,.04);
  });
  R.corrente([10.1,4.6,-5.4],[10.1,3.75,-5.35],0,.3);
  pedraMadeirame(R,10.1,-4.6,0,1.35,E=>{E.loft(PC.madeira,[[0,0,0,.76,.76],[0,.15,0,.66,.66],[0,.72,0,.64,.64]],10);E.loft(PC.madeiraC,[[0,.72,0,.58,.58],[0,.75,0,.56,.56]],10);E.panel(0x6d1420,0,0,.62,[[-.2,.72],[.12,.72],[.08,.3],[0,.5],[-.12,.2]],.03);});
  // Lâmina em meia-lua suspensa sobre o cepo.
  pedraInclina(R.E,10.1,1.25,-4.75,.36,q=>{
    q.tube(PC.madeiraE,[[0,.9,0,.09],[0,2.45,0,.085]],6);q.oval(PC.latao,0,2.5,0,.14,.14,.14,6);
    const arco=(r,a0,a1,y,n=9)=>Array.from({length:n},(_,i)=>{const a=a0+(a1-a0)*i/(n-1);return [r*Math.sin(a),y-r*Math.cos(a)];});
    q.panel(PC.claro,0,0,-.05,[...arco(1.24,-1.75,1.75,1.24,13),...arco(1.02,1.35,-1.35,1.36,9)],.09);
    q.panel(PC.aco,0,0,-.09,[...arco(1.05,-1.55,1.55,1.27,13),[.42,1.18],[.2,1.55],[-.2,1.55],[-.42,1.18]],.18);
    pedraCaixa(q,PC.latao,0,.95,0,.3,.62,.28,.03);q.panel(PC.ouro,0,.62,.1,[[0,-.2],[.2,0],[0,.2],[-.2,0]],.04);
  });
  R.obs(10.1,-4.6,1);R.obs(12.9,-5.4,.6);R.halo(10.1,1.9,-4.4,3.2,0xff9a4a,.18);
  // Pedestal da chave.
  R.bloco(11.4,.16,1.8,1.9,.32,1.9);R.bloco(11.4,.6,1.8,1.3,.62,1.3,0,1.15);R.bloco(11.4,.98,1.8,1.6,.2,1.6,0,1.25);
  pedraEm(R.E,11.4,1.06,1.8,.1,1,E=>{E.loft(PC.vinho,[[0,0,0,.72,.72],[0,.13,0,.86,.86],[0,.26,0,.72,.72]],4);for(const a of [-1,1])for(const b of [-1,1])E.oval(PC.ouro,a*.58,.13,b*.58,.1,.1,.1,5);});
  const chave=pedraSolta(R,'chave',E=>{const m=E.mark();E.tube(PC.ouro,Array.from({length:9},(_,i)=>[-.42+.24*Math.cos(i*TAU/8),0,.24*Math.sin(i*TAU/8),.06]),5);E.tube(PC.ouro,[[-.2,0,0,.06],[.62,0,0,.06]],6);pedraCaixa(E,PC.ouro,.4,-.04,.16,.12,.08,.26,.01);pedraCaixa(E,PC.ouro,.6,-.04,.14,.12,.08,.22,.01);E.transform(m,(a,b,d)=>[a*1.25,b*1.25,d*1.25]);},11.4,1.46,1.8);
  const luzChave=R.halo(11.4,1.6,1.8,2.8,0xffc64a,.6);R.luz(11.2,2.2,2.4,7,0xffa850);R.obs(11.4,1.8,.95);R.sombra(11.4,1.8,1.7);
  R.fala(()=>{chave.visible=!X.key;luzChave.k=X.key?0:.45+.15*Math.sin(S.clock*2.4);chave.position.y=1.5+.05*Math.sin(S.clock*2);chave.rotation.y=.5+.25*Math.sin(S.clock*.8);});
  // Banco dos réus e gaiola.
  R.put('cage',-12.1,0,-5.4,1.5,1.5,1.5,0,0,2.6);R.obs(-12.1,-5.4,1);R.sombra(-12.1,-5.4,1.7);
  for(const z of [-1.6,1.4]){pedraMadeirame(R,-11.6,z,Math.PI/2,1.1,E=>PM.banco(E,2.4));R.obs(-11.6,z-.6,.6);R.obs(-11.6,z+.6,.6);}
  pedraMadeirame(R,-12.2,5.4,0,1.05,PM.barril);R.obs(-12.2,5.4,.65);R.correnteChao(-8.6,-5.9,.4,11);
  R.tomPiso='#c4c0da';
  R.pinta(c=>{
    for(let x=-5;x<5;x++)for(let z=-4;z<5;z++)if((x+z)%2){c.fillStyle='#0b0d1c4a';c.fillRect(x*3-1.5+1.5,z*2.2-1.1,3,2.2);}
    c.fillStyle='#05060c88';c.fillRect(-1.72,-7.6,3.52,17.7);c.fillStyle='#571a2a';c.fillRect(-1.6,-7.8,3.2,17.8);c.fillStyle='#8a2536';c.fillRect(-1.2,-7.8,2.4,17.8);c.fillStyle='#c8913f';for(const s of [-1,1]){c.fillRect(s*1.4-.05,-7.8,.1,17.8);}
    c.strokeStyle='#5e1826';c.lineWidth=.08;for(let z=-7;z<10;z+=1.7){c.beginPath();c.moveTo(-1.1,z);c.lineTo(0,z+.75);c.lineTo(1.1,z);c.stroke();}
    c.globalCompositeOperation='multiply';c.globalAlpha=.7;c.drawImage(pedraBase.slate,1024-110,140,220,1140,-1.72,-7.8,3.44,17.8);
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
    c.fillStyle='#5a0f1a66';for(const [x,z,r] of [[9.3,-3.3,.6],[10,-2.9,.4],[8.6,-3.7,.26],[10.7,-3.2,.3]]){c.beginPath();c.ellipse(x,z,r,r*.6,.4,0,TAU);c.fill();}
  });
},
// 10 · Arena: selo largo, duas grades e a escada norte.
R=>{
  R.contorno([[0,-10],[13,-10],[16,-7],[16,7],[13,10],[0,10]],{norte:5.2,vaos:[{s:-8,r:2.4,h:1.9},{s:8,r:2.4,h:1.9},{s:0,r:2.1,h:9}],arestas:{1:{vaos:[{s:0,r:1.8,h:1.7}]}}});
  for(let i=0;i<14;i++)R.bloco(0,i*.24+.02,-10.25-i*.46,4.1,.3,.52,0,1.1);
  for(const s of [-1,1]){
    for(let i=0;i<9;i++)R.bloco(s*2.45,i*.42+.35,-10.4-i*.75,.8,1.1+i*.1,.8,0,1.05);
    R.torre(s*2.9,-9.95,5.6,1.35);
    const x=s*8;
    R.arco(x,-10.4,2.4,1.9,{esp:1.5,larg:.8});pedraGrade(R,x,-10.5,2.35,1.9);
    pedraCaixa(R.P,0x4a5260,x,-.2,-12.4,5.4,.2,4,0);R.muro([x-2.8,-13.9],[x+2.8,-13.9],{h:3.6,fora:[0,-1],capa:false,tom:.75});
    R.chama(x,.2,-13,1.35,1.2);R.halo(x,1.6,-11.8,5.4,0xff6a14,.55);R.luz(x,1.9,-10.9,46,0xff7a20);
    R.fogo(s*3.1,-8.75,{alto:1.05,luz:38});R.fogo(s*12,-8.9,{alto:1,luz:0});R.obs(s*3.1,-8.75,.75);R.obs(s*12,-8.9,.75);
    pedraFlamula(R.E,s*4.75,4.7,-9.72,.8,pedraFecho);pedraFlamula(R.E,s*11.4,4.7,-9.72,.8,pedraFecho);
    pedraCaixa(R.P,PC.pedraE,s*17.6,-.25,0,3.2,.24,3.7,0);
    R.arco(s*16.3,0,1.8,1.7,{ry:-s*Math.PI/2,esp:1.2,larg:.6});R.halo(s*16.8,1.6,0,4.6,0xff7a1c,.45);R.luz(s*15.5,1.7,0,28);
    R.fogo(s*2.95,9.95,{alto:.55,luz:24,e:.85});
    // Fossos nos cantos, com gaiola e arco caído.
    R.torre(s*18.6,-9.6,4.6,1.6,-8,.95,1.3);R.torre(s*21.8,-6.2,3.4,1.6,-8,.9,1.3);R.arco(s*20.2,-7.9,1.6,1.2,{ry:-s*.8,esp:1.1,pes:false});
    R.corrente([s*18.2,4.8,-9.4],[s*14.6,5,-9.8],.6);R.put('cage',s*19.4,.6,-3.9,1.25);R.corrente([s*19.4,3.3,-3.9],[s*21.6,3.8,-6],.5);R.halo(s*19.4,1.6,-3.7,3,0xff8a2c,.6);
    R.torre(s*19.8,6.5,1.4,1.6,-7,.95,1.3);R.halo(s*19,-5,-3,13,0x1b5f8c,.5,15);
    R.correnteChao(s*11.4,s>0?-5.4:4.9,s*.5,17);
    pedraMadeirame(R,s*13.4,s>0?6.3:-6.9,.3,1.1,s>0?PM.barril:PM.caixote);R.obs(s*13.4,s>0?6.3:-6.9,.75);
    R.entulho(s*13.6,s>0?-7:6.5,1.1,12);R.obs(s*13.9,s>0?-7.2:6.7,.7);
  }
  pedraMadeirame(R,12.3,7.3,.1,.85,PM.barril);R.obs(12.3,7.3,.55);R.correnteChao(6.4,7.6,-.15,12,.4);
  R.pinta(c=>{
    c.save();c.scale(1.42,1.42);pedraBase.drawSeal(c);c.restore();
    c.strokeStyle='#cc9953a0';c.lineWidth=.07;for(const r of [8.75,8.95]){c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();}
    for(let i=0;i<4;i++){c.save();c.rotate(i*TAU/4);c.fillStyle='#cc995388';c.beginPath();c.moveTo(0,9.75);c.lineTo(.42,8.85);c.lineTo(-.42,8.85);c.fill();c.restore();}
  });
  pedraMar(R,-7,60,40,0x174c6c,.55,-2);
}
];
function pedraFerramenta(E,x,y,z,i){
  E.tube(i%2?PC.madeira:PC.ferro,[[x,y+.05,z,.04],[x,y-1.05,z,.04]],5);
  if(i%3===0)pedraCaixa(E,PC.aco,x,y-1.25,z,.42,.24,.2,.03);
  else if(i%2)for(const s of [-1,1])E.tube(PC.aco,[[x,y-.95,z,.035],[x+s*.13,y-1.15,z,.035],[x+s*.03,y-1.4,z,.03]],4);
  else E.loft(PC.claro,[[x,y-1.5,z,.01,.01],[x,y-1.2,z,.1,.03],[x,y-.9,z,.09,.03]],4);
}
function pedraDecor(i){
  ctPrepara();if(CT.ligado)return ctDecor(i);
  const g=X.decor;
  pedraSala=null;
  g.traverse(o=>{
    if(o.isInstancedMesh)o.dispose();
    if(o.userData.unica)o.geometry.dispose();
  });
  g.clear();obstacles.length=0;MAP.spots.length=0;X.gates=[];X.smith=null;
  for(const t of torches)t.spot=null;
  spotT=0;
  setLighting(pedraLuzes[i],true);
  const R=pedraObra(g,i+1);
  (pedraSalas[i]||pedraSalas[0])(R);
  pedraArranja(R,i);portasMonta(R,i);
  R.fecha();pedraSala=R;
}
