// O que muda no jogo para o personagem contornar os móveis. SO_COPIA separa a partida guardada das cópias e não vai para o jogo.
export {SO_COPIA} from '../mapa-continuo/ligacoes.mjs';
export const NOVOS=[['personagens/desliza.js','personagens/jogadores.js']];
export const LIGACOES=[['personagens/jogadores.js',
  ['    P.pos.x += P.iv.x * dt; P.pos.z += P.iv.z * dt;\n','    DESLIZA.x = P.pos.x; DESLIZA.z = P.pos.z; DESLIZA.anda = ml > 0;\n    P.pos.x += P.iv.x * dt; P.pos.z += P.iv.z * dt;\n'],
  ['  collide(P.pos, P.r);\n  if (P.storm > 0) {','  collide(P.pos, P.r); desliza(P, dt);\n  if (P.storm > 0) {']]];
