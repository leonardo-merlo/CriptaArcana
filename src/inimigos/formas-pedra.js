// Porte de assets/modelos-low-poly/formas.py. Mesmas formas e mesma pintura do trio original,
// geradas no navegador. Uma peça por articulação, um material por personagem.
const PEDRA_METAIS=new Set([0x8992A6,0xE1DAD1,0x68728D,0x38374A,0xD8D4CC,0x687683,0x899AB9,0xE4E7F1,
  0xFFB452,0xECA451,0xEAAF58,0xE9A64B]);
function pedraEscultor(metais=[]){
  const metal=new Set([...PEDRA_METAIS,...metais]);
  let verts=[],faces=[];
  const E={
    // Vértices em coordenadas do jogo: x lateral, y altura, z frente.
    face(indices,color){faces.push([indices,color]);},
    loft(color,rows,n=8){
      const start=verts.length;
      let base=start;
      rows.forEach(([x,y,z,w,d],k)=>{
        base=verts.length;
        for(let i=0;i<n;i++){
          const a=TAU*(i+.5)/n;
          verts.push([x+w*Math.cos(a),y,z-d*Math.sin(a)]);
          if(k){const u=base+i,v=base+(i+1)%n;E.face([u-n,v-n,v,u],color);}
        }
      });
      const ring=i=>Array.from({length:n},(_,k)=>i+k);
      E.face(ring(start).reverse(),color);E.face(ring(base),color);
    },
    oval(color,x,y,z,w,h,d,n=8){
      E.loft(color,[[-1,.28],[-.35,.95],[.32,1],[1,.25]].map(([t,r])=>[x,y+h*t,z,w*r,d*r]),n);
    },
    panel(color,x,y,z,points,depth=.018){
      const start=verts.length,n=points.length;
      let area=0;
      points.forEach(([a,b],i)=>{const [c,d]=points[(i+1)%n];area+=a*d-b*c;});
      if(area<0)points=points.slice().reverse();
      for(const dz of [0,depth])for(const [u,v] of points)verts.push([x+u,y+v,z+dz]);
      const back=points.map((_,i)=>start+i);
      E.face(back.slice().reverse(),color);E.face(back.map(i=>i+n),color);
      for(let i=0;i<n;i++){const a=start+i,b=start+(i+1)%n;E.face([a,b,b+n,a+n],color);}
    },
    pleat(color,x,y,z,points,depth=.018){
      const n=points.length;
      E.panel(color,x,y,z,points,depth);
      const [ring]=faces.splice(faces.length-n-1,1)[0],center=verts.length;
      verts.push([x+points.reduce((s,p)=>s+p[0],0)/n,y+points.reduce((s,p)=>s+p[1],0)/n,z+depth+.035]);
      ring.forEach((a,i)=>E.face([a,ring[(i+1)%n],center],color));
    },
    band(color,y,w,d,thickness,x=0,z=0,n=8){E.loft(color,[[x,y,z,w,d],[x,y+thickness,z,w,d]],n);},
    clasp(x,y,z,w,h,rim,center){
      for(const [k,c] of [[1,rim],[.68,center]]){
        const a=w*k,b=h*k;E.panel(c,x,y,z,[[-a,-b],[a,-b],[a,b],[-a,b]],.012);z+=.013;
      }
    },
    keyhole(x,y,z,k,rim){
      const s=p=>p.map(([u,v])=>[u*k,v*k]);
      E.panel(rim,x,y,z,s([[0,.23],[.16,.115],[.16,-.14],[.1,-.14],[.1,-.21],[-.1,-.21],[-.1,-.14],[-.16,-.14],[-.16,.115]]));
      E.panel(0x190F18,x,y,z+.02,s([[-.052,-.135],[-.028,-.012],[-.069,.031],[-.062,.096],[0,.128],[.062,.096],[.069,.031],[.028,-.012],[.052,-.135]]),.008);
    },
    // Volume entre pontos livres: membros dobrados, chifres, elos e correntes.
    tube(color,points,n=7,squash=1){
      const start=verts.length,up=new THREE.Vector3(),side=new THREE.Vector3(),dir=new THREE.Vector3();
      let base=start;
      points.forEach(([x,y,z,r],k)=>{
        const a=points[Math.max(0,k-1)],b=points[Math.min(points.length-1,k+1)];
        dir.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
        if(!k)side.set(Math.abs(dir.x)>.9?0:1,0,Math.abs(dir.x)>.9?1:0);
        up.crossVectors(dir,side).normalize();side.crossVectors(up,dir).normalize();
        base=verts.length;
        for(let i=0;i<n;i++){
          const t=TAU*(i+.5)/n,c=Math.cos(t)*r,s=Math.sin(t)*r*squash;
          verts.push([x+side.x*c+up.x*s,y+side.y*c+up.y*s,z+side.z*c+up.z*s]);
          if(k){const u=base+i,v=base+(i+1)%n;E.face([u-n,v-n,v,u],color);}
        }
      });
      const ring=i=>Array.from({length:n},(_,k)=>i+k);
      E.face(ring(start).reverse(),color);E.face(ring(base),color);
    },
    // Marca de onde começar para mover, girar ou espelhar o que vier depois.
    mark(){return [verts.length,faces.length];},
    transform([v,f],fn,flip=false){
      for(let i=v;i<verts.length;i++)verts[i]=fn(...verts[i]);
      if(flip)for(let i=f;i<faces.length;i++)faces[i][0].reverse();
    },
    // Fecha a peça e pinta sombra na base, luz no topo e reflexo no metal, como no Blender.
    finish(){
      const pos=[],nor=[],col=[],a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),color=new THREE.Color();
      for(const [ids,hex] of faces){
        const p=ids.map(i=>verts[i]);
        // Normal de Newell: aceita polígonos com pontos coincidentes.
        c.set(0,0,0);
        p.forEach((u,i)=>{const v=p[(i+1)%p.length];
          c.x+=(u[1]-v[1])*(u[2]+v[2]);c.y+=(u[2]-v[2])*(u[0]+v[0]);c.z+=(u[0]-v[0])*(u[1]+v[1]);});
        if(c.lengthSq()<1e-14)continue;
        c.normalize();
        const rgb=[hex>>16&255,hex>>8&255,hex&255],shiny=metal.has(hex);
        const ys=p.map(v=>v[1]),low=Math.min(...ys),high=Math.max(...ys);
        const paint=p.map(([x,y,z])=>{
          const slope=high-low>.012?(y-low)/(high-low)-.5:0;
          let tint=1.08+.23*c.y-.11*c.x+.08*c.z+slope*(shiny?.43:.29);
          let lift=Math.max(...rgb)>60?.08*Math.max(0,c.y)**2:0;
          if(shiny){lift+=.26*Math.max(0,.92*Math.cos(14*x+3*y)+.08)**6+.09*Math.max(0,c.y);tint-=.12;}
          color.setRGB(...rgb.map(v=>Math.max(0,Math.min(1,v*tint/255+lift))),THREE.SRGBColorSpace);
          return [color.r,color.g,color.b];
        });
        // Contorno côncavo usa o triangulador do Three.js no plano dominante.
        let tris;
        if(p.length>4){
          const ax=Math.abs(c.x),ay=Math.abs(c.y),az=Math.abs(c.z);
          const flat=p.map(v=>ax>ay&&ax>az?new THREE.Vector2(v[1]*Math.sign(c.x),v[2]):ay>az?new THREE.Vector2(v[2]*Math.sign(c.y),v[0]):new THREE.Vector2(v[0]*Math.sign(c.z),v[1]));
          tris=THREE.ShapeUtils.triangulateShape(flat,[]);
        }else tris=p.slice(2).map((_,i)=>[0,i+1,i+2]);
        for(const t of tris)for(const i of t){pos.push(...p[i]);nor.push(c.x,c.y,c.z);col.push(...paint[i]);}
      }
      verts=[];faces=[];
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
      return geo;
    }
  };
  return E;
}
// Peça esculpida, criada uma vez e compartilhada entre as cópias do personagem.
function pedraEsculpida(parent,key,mat,sculpt,x=0,y=0,z=0,metais){
  return part(parent,G('esc-'+key,()=>{const feita=armaDoBlender(key)||armaTres(key)||prisaoPeca(key);if(feita)return feita;const E=pedraEscultor(metais);sculpt(E);return E.finish();}),mat,x,y,z);
}
// Forma feita no Blender com o mesmo nome da peça. O final _luz só avisa que ela emite luz.
function armaDoBlender(key){
  return armasModel&&(armasModel.getObjectByName(key)||armasModel.getObjectByName(key+'_luz'))?.geometry;
}
// Modelos esculpidos por tipo. Quem não estiver aqui usa pedraActor de modelos-pedra.js.
const PEDRA_ATORES={};
