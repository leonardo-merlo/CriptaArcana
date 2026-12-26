;(()=>{
  const panel=document.querySelector('#lab'), ui=id=>panel.querySelector('#'+id), p=players[0];
  const names={hero:'Aventureiro',pr_guarda:'Guarda',pr_besteiro:'Arqueiro',osso:'Esqueleto',preso:'Corrompido',mago:'Necromante',carrasco:'Executor',chaves:'Carcereiro'};
  const families=['espada','adagas','grimorio'];
  for(const [key,name] of Object.entries(names)){
    ui('subject').add(new Option(name,key));
    ui('compare').add(new Option(name,key));
  }
  ui('compare').add(new Option('Sem comparação',''),0);
  ui('compare').selectedIndex=0;
  for(const [id,list] of Object.entries({family:['Espada','Adagas','Grimório','Martelo','Arco'],spell:pedraNames,place:pedraRooms}))
    list.forEach((s,i)=>ui(id).add(new Option(s,i)));
  let tab='actor', main, other, grid, paused=false, step=false, capture=false, action='', until=0, last=performance.now(), count=0, sample=last;
  const report=s=>ui('report').textContent=s;
  function add(type,x,z){
    if(type==='hero'){p.pos.set(x,0,z);return p;}
    const e=spawnEnemy(type,x,z);
    e.spawnT=0;e.mesh.scale.setScalar(e.baseScale);e.labStatic=tab==='actor'||!ui('live').checked;
    return e;
  }
  function blocks(){
    if(grid){scene.remove(grid);grid.geometry.dispose();grid.material.dispose();grid=null;}
    if(tab!=='room'||!ui('grid').checked)return;
    const pts=[];
    for(let x=-16;x<=16;x+=.5)for(let z=-10;z<=10;z+=.5)
      if(blocked(x,z,p.r))pts.push(new THREE.Vector3(x,.13,z));
    grid=new THREE.Points(new THREE.BufferGeometry().setFromPoints(pts),new THREE.PointsMaterial({size:.14,color:0xff5341,depthTest:false}));
    grid.renderOrder=1000;scene.add(grid);
  }
  function reset(){
    for(const e of enemies){clearTechnique(e);scene.remove(e.mesh);e.bar.remove();if(e.line)scene.remove(e.line);}
    enemies.length=0;
    pedraMenuFecha();P=p;S.mode='play';S.loseT=S.endT=0;action='';paused=step=false;
    X.boss=null;X.cellTimer=Infinity;X.saved=ui('rescued').checked;X.ready.fill(0);
    X.cleared=new Set(pedraRooms.map((_,i)=>i));
    const phase=ui('phase').selectedIndex,id=+ui('spell').value;
    const family=tab==='power'?pedraTypes.findIndex((_,i)=>pedraPrimeiro(i)===id-id%5):tab==='weapon'?+ui('family').value:0;
    resetHeroState(p,true);pedraEnter(tab==='room'?+ui('place').value:tab==='boss'?9:0);
    p.mesh.rotation.z=0;p.cut=p.solta=p.hurtFrom=null;p.combo=0;p.invuln=99999;p.mana=100;p.mesh.visible=true;
    equipWeapon(p,p.weapons[family]);X.page[family]=id%5;
    main=p;other=null;
    if(tab==='actor'){
      const a=ui('subject').value,b=ui('compare').value;
      const pair=b&&a!==b;
      main=add(a,pair?-1.7:0,0);
      if(pair)other=add(b,1.7,0);
      p.mesh.visible=main===p||other===p;
    }else if(tab==='boss'){
      main=add(phase?'chaves':'carrasco',0,0);
      if(phase){X.boss=main;main.phase=phase;main.hp=main.maxHp*[0,1,.58,.25][phase];}
      ui('transition').disabled=!phase||phase===3;
      ui('closeAction').textContent=phase?'Curta distância':'Machado';
      ui('farAction').textContent=phase?'Investida':'Aproximação';
    }else if(tab!=='room'){
      const d=tab==='weapon'?+ui('distance').value:family===2?5:2;
      p.pos.z=d/2;other=add('pr_guarda',0,-d/2);other.hp=other.maxHp=10000;
    }
    p.mesh.position.copy(p.pos);snapCam();blocks();
    panel.querySelectorAll('[data-show]').forEach(el=>el.hidden=!el.dataset.show.split(' ').includes(tab));
    panel.querySelectorAll('[data-tab]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.tab===tab));
    ui('description').textContent=pedraInfo[id]+' · '+pedraCooldown[id]+' s';
    ui('meters').textContent=ui('distance').value;
    const ref={actor:main===p||['pr_guarda','pr_besteiro'].includes(main.type)?'elenco-v1':main.type==='chaves'?'carcereiro-v1':'inimigos-v1',room:'salas-v1',boss:phase?'carcereiro-v1':'inimigos-v1',weapon:families[family]+'-v2',power:'poderes-'+families[family]+'-v2'};
    ui('concept').href='docs/referencias/'+ref[tab]+'.png';
    report('Cena pronta');
  }
  window.__bot=(pl,I)=>{
    if(tab==='room')return;
    const t=tab==='boss'?main:other;
    pl.aim.set(t?.pos.x??pl.pos.x,0,t?.pos.z??pl.pos.z+4);
    if(tab==='actor')pl.aim.set(pl.pos.x,0,pl.pos.z+4);
    I.shield=action==='guard';I.dash=action==='dodge';I.mz=action==='move'&&main===p?1:0;
    return I;
  };
  function run(key){
    if(key==='hide'){panel.hidden=!panel.hidden;return;}
    if(key==='pause'){paused=!paused;return;}
    if(key==='step'){paused=step=true;return;}
    if(key==='capture'){capture=true;return;}
    if(key==='reset'||p.dead||main.dead)reset();
    if(key==='reset')return;
    paused=false;action=key;until=S.time+(key==='combo'?1.55:key==='dodge'?.08:1);
    P=p;
    if(key==='add'||key==='archer')add(key==='add'?'osso':'pr_besteiro',enemies.length%2?2:-2,-enemies.length);
    if(key==='hurt'){if(main===p){p.invuln=0;hurtPlayer(5,null);p.invuln=99999;}else hurtEnemy(main,5);}
    if(key==='die'){if(main===p)playerDie();else killEnemy(main);}
    if(key==='cast'){
      const id=+ui('spell').value;
      if(ui('unlimited').checked){X.ready[id]=X.lock=0;p.mana=100;}
      p.aim.copy(other.pos);pedraCast(p,'q');
      report(p.windup||X.ready[id]>S.time?'Mana '+Math.round(p.mana)+' · recarga '+Math.max(0,X.ready[id]-S.time).toFixed(1)+' s':'Confira alvo e mana');
    }
    if(['close','far','transition','strike'].includes(key)&&main!==p){
      if(tab==='boss')reset();
      main.labStatic=false;main.atk=0;main.techniqueDelay=100;
      p.pos.set(main.pos.x,0,main.pos.z+(key==='far'?9:main.type==='chaves'?4:main.type==='pr_besteiro'?6:1.8));
      if(key==='transition'){main.hp=main.maxHp*(main.phase===1?.6:.25);X.cellTimer=1;}
    }
  }
  panel.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.tab){tab=b.dataset.tab;reset();}else run(b.dataset.do);
    b.blur();
  };
  panel.onchange=e=>{
    const id=e.target.id;
    if(id==='live')enemies.forEach(o=>o.labStatic=!e.target.checked);
    if(id==='grid')blocks();
    if(['subject','compare','phase','distance','family','spell','place','rescued'].includes(id))reset();
    if(id==='camera')updCamera(0);
  };
  window.addEventListener('keydown',e=>{
    if(e.code==='KeyH'&&!e.repeat)run('hide');
    if(tab!=='room'||!['KeyW','KeyA','KeyS','KeyD'].includes(e.code))e.stopImmediatePropagation();
  },true);
  function display(now){
    const dt=step?1/60:Math.min(.05,(now-last)/1000)*Number(ui('speed').value);last=now;
    if(!paused||step){
      step=false;S.mode='play';
      if(S.time>=until)action='';
      if(action==='move'&&main!==p)moveE(main,0,1,2,dt);
      if(action==='combo'||action==='basic'||action==='strike'&&main===p){
        P=p;window.__bot(p,{});tryCast('basic');if(action!=='combo')action='';
      }
      tick(dt);
      if(p.dead&&S.loseT<.35)paused=true;
    }
    ui('pauseLab').textContent=paused?'Continuar':'Pausar';
    const inspect=ui('camera').selectedIndex;
    ui('orbit').hidden=!inspect;
    ui('degrees').textContent=ui('angle').value+'°';
    if(tab==='actor'&&main!==p&&other!==p){
      p.mesh.visible=p.ring.visible=p.aimRing.visible=false;
    }else p.ring.visible=true;
    if(inspect&&!panel.hidden&&innerWidth>700)
      camera.setViewOffset(innerWidth,innerHeight,panel.offsetWidth/2,0,innerWidth,innerHeight);
    else if(camera.view?.enabled)camera.clearViewOffset();
    if(inspect){
      const center=main.pos.clone();
      if(other)center.lerp(other.pos,.5);
      center.y=1.2;
      const a=ui('angle').value*Math.PI/180,d=+ui('zoom').value;
      camera.position.set(center.x+d*Math.sin(a),center.y+d*.31,center.z+d*Math.cos(a));camera.lookAt(center);
    }
    const light=ui('light').selectedIndex,h=hemi.color.getHex(),s=sun.color.getHex();
    if(light){hemi.color.setHex(0xffffff);sun.color.setHex([0,0xffffff,0x90caff,0xffaa52][light]);}
    renderer.render(scene,camera);
    if(light){hemi.color.setHex(h);sun.color.setHex(s);}
    if(capture){
      capture=false;const link=document.createElement('a');link.download='cripta-'+tab+'-'+Date.now()+'.png';
      link.href=renderer.domElement.toDataURL();link.click();
    }
    count++;
    if(now-sample>=500){
      if(tab==='power')report('Mana '+Math.round(p.mana)+' · '+(p.windup?'Preparando':Math.max(0,X.ready[+ui('spell').value]-S.time).toFixed(1)+' s de recarga'));
      ui('stats').textContent=Math.round(count*1000/(now-sample))+' FPS · '+renderer.info.render.calls+' chamadas · '+enemies.length+' alvos';
      sample=now;count=0;
    }
    requestAnimationFrame(display);
  }
  window.__game.labCooldown=id=>Math.max(0,X.ready[id]-S.time);
  reset();requestAnimationFrame(display);
})();
