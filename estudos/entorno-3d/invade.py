"""Confere, ponto por ponto das peças 3D, se alguma tapa um piso ou uma trilha na câmera do jogo.
python invade.py    Mostra por peça quantos pontos passam na frente de um piso, e onde está o pior."""
from abre import *
if __name__ == '__main__':
    with jogo(DEPOIS) as j:
        print(j("""(()=>{const {em,D,F}=flrCampo,v=new THREE.Vector3(),m=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),ruim={};let total=0;
          const paredao=ENT_DADOS.paredao.map(([x,y,z,ry,k,n,t])=>[x,y,z,ry,k,0,ENT_DADOS.nomes.findIndex(a=>a[0]==='paredao'+t)]);
          for(const [x,y,z,ry,k,d,n] of [...ENT_DADOS.arvores,...paredao]){
            const nome=ENT_DADOS.nomes[n][0],P=entPeca(nome).pos;m.compose(v.set(x,y,z),q.setFromAxisAngle(Y,ry),new THREE.Vector3(k,k*(nome.startsWith('paredao')?1:1.08),k));let c=0,pior=0;
            for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);total++;
              // Segue a linha de visão para trás do ponto até a altura do piso.
              for(let t=0;t<14;t+=.5){const b=v.z-t*17/26,h=v.y-t;if(em(D,v.x,b)<-.45){const f=em(F,v.x,b);if(h>f-.1){if(h<f+.6||t===0){c++;pior=Math.max(pior,h-f);}}}}}
            if(c){const r=ruim[nome]??={pecas:0,pontos:0,pior:0,onde:null};r.pecas++;r.pontos+=c;if(pior>=r.pior){r.pior=+pior.toFixed(2);r.onde=[x,y,z,+em(D,x,z).toFixed(2),+em(F,x,z).toFixed(2)];}}}
          return JSON.stringify({pecas:ENT_DADOS.arvores.length+paredao.length,pontos:total,ruim});})()"""), j.erros)
