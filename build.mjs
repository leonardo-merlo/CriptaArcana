import { existsSync, readFileSync, writeFileSync } from 'node:fs';

import {packMonsters} from './pack-monsters.mjs';
import {packCourtyard} from './pack-courtyard.mjs';

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const order = JSON.parse(read('src/ordem.json'));
const css = read('src/interface/jogo.css') + read('src/interface/pedra.css');
// O índice é o número do poder. 15 a 19 são os lendários, que aparecem em 3D.
const icones = Array.from({length:40}, (_, i) => i>14 && i<20 ? '' : 'data:image/webp;base64,' + readFileSync(new URL('assets/icones/poder-'+i+'.webp', import.meta.url)).toString('base64'));
// --testar monta o testar.html, com tudo do jogo aprovado mais o que ainda espera o ok do Léo.
const testar = process.argv.includes('--testar');
// Cartas do personagem: a que ainda não tem carta-<nome>.webp usa o símbolo provisório. Fora do testar.html nenhuma entra.
const cartas = Object.fromEntries((testar ? ['rastro','dupla','empurra','escudo','colhe','levanta','vida','golpe'] : [])
  .map(nome => [nome, new URL('assets/icones/carta-'+nome+'.webp', import.meta.url)]).filter(([, url]) => existsSync(url))
  .map(([nome, url]) => [nome, 'data:image/webp;base64,' + readFileSync(url).toString('base64')]));
// Gravações da voz do Skarn: assets/sons/skarn-<som>-<variante>.mp3.
const gravacoes = Object.fromEntries(Object.entries({desperta:2,rugido:2,brada:3,agonia:1,rosna:3,sopro:1})
  .map(([nome, n]) => ['skarn-'+nome, Array.from({length:n}, (_, i) => readFileSync(new URL('assets/sons/skarn-'+nome+'-'+(i+1)+'.mp3', import.meta.url)).toString('base64'))]));
const model = name => readFileSync(new URL('assets/modelos-low-poly/'+name+'.glb', import.meta.url)).toString('base64');
const game = order.map(file => read('src/' + file)).join('')
  .replace('__PEDRA_ICONES__', () => JSON.stringify(icones))
  .replace('__GRAVACOES__', () => JSON.stringify(gravacoes))
  .replace('__CARTAS_ICONES__', () => JSON.stringify(cartas))
  .replace('__PRISON_KIT__', model('pedra-negra'))
  .replace('__ADVENTURER__', model('dara'))
  .replace('__GUARD__', model(testar ? 'guarda-v2' : 'guarda'))
  .replace('__ARCHER__', model(testar ? 'arqueiro-v2' : 'arqueiro'))
  .replace('__TORAN__', model('toran'))
  .replace('__EM_TESTE__', String(testar))
  .replace('__LIRA__', () => model('lira'))
  .replace('__KAEL__', () => model('kael'))
  // O Léo aprovou o Grum versão 1. A versão 2 espera o ok dele.
  .replace('__GRUM__', () => model(testar ? 'grum' : 'grum-v1'))
  .replace('__BRASA__', () => model('brasa'))
  .replace('__NIX__', () => model('nix'))
  .replace('__ESG_VEXA__', () => model('criaturas/vexa'))
  .replace('__ESG_AFOGADO__', () => model('criaturas/afogado'))
  .replace('__ESG_ESCAFANDRO__', () => model('criaturas/escafandrista'))
  .replace('__ESG_RATO__', () => model('criaturas/rato'))
  .replace('__CORROMPIDO__', () => testar ? model('criaturas/corrompido') : '')
  .replace('__EXECUTOR__', () => testar ? model('criaturas/executor') : '')
  .replace('__ESQUELETO__', () => testar ? model('criaturas/esqueleto') : '')
  .replace('__CARCEREIRO__', () => testar ? model('criaturas/carcereiro') : '')
  .replace('__GEL_LOBO__', () => testar ? model('criaturas/lobo') : '')
  .replace('__GEL_ESPIRITO__', () => testar ? model('criaturas/espirito') : '')
  .replace('__GEL_ESTILHACO__', () => testar ? model('criaturas/estilhaco') : '')
  .replace('__GEL_YETI__', () => testar ? model('criaturas/yeti') : '')
  .replace('__GEL_SKARN__', () => testar ? model('criaturas/skarn') : '')
  .replace('__GELEIRA__', () => testar ? model('cenario/geleira') : '')
  .replace('__DES_ESCARAVELHO__', () => testar ? model('criaturas/escaravelho') : '')
  .replace('__DES_ESCORPIAO__', () => testar ? model('criaturas/escorpiao') : '')
  .replace('__DES_MUMIA__', () => testar ? model('criaturas/mumia') : '')
  .replace('__DES_SACERDOTE__', () => testar ? model('criaturas/sacerdote') : '')
  .replace('__DES_SEKHET__', () => testar ? model('criaturas/sekhet') : '')
  .replace('__FLR_JAVALI__', () => testar ? model('criaturas/javali') : '')
  .replace('__FLR_COGUMELO__', () => testar ? model('criaturas/cogumelo') : '')
  .replace('__FLR_VAGALUME__', () => testar ? model('criaturas/vagalume') : '')
  .replace('__FLR_ENT__', () => testar ? model('criaturas/ent') : '')
  .replace('__FLR_SYLVARA__', () => testar ? model('criaturas/sylvara') : '')
  .replace('__FLORESTA__', () => testar ? model('cenario/floresta') : '')
  .replace('__DESERTO__', () => testar ? model('cenario/deserto') : '')
  .replace('__ACAMPAMENTO__', () => testar ? model('cenario/acampamento') : '')
  .replace('__FERREIRA__', () => testar ? model('ferreira') : '')
  .replace('__ESG_SALAS__', () => model('cenario/esgotos-salas'))
  .replace('__ESG_CISTERNA__', () => model('cenario/cisterna'))
  .replace('__ARMAS__', model('armas'))
  .replace('__ARMAS_TRES__', () => testar ? model('armas-tres') : '')
  .replace('__KAYKIT_COURTYARD__',packCourtyard).replace('__MOB_ASSETS__',packMonsters).replace('__MOB_LOADER__', () => 'data:text/javascript;base64,' + Buffer.from(read('vendor/three-gltf.min.mjs')).toString('base64'));
// As partes viram um módulo só: um nome repetido entre arquivos impede o jogo de abrir.
const nomes = new Map();
for (const file of order) for (const [, nome] of read('src/' + file).matchAll(/^(?:const|let|function|async function|class) +([\w$]+)/gm)) {
  if (nomes.has(nome)) throw new Error(`Nome repetido: ${nome} em ${nomes.get(nome)} e ${file}`);
  nomes.set(nome, file);
}
const template = read('src/index.template.html');
for (const marker of ['<!-- GAME_STYLE -->', '<!-- GAME_MODULE -->']) {
  if (template.split(marker).length !== 2) throw new Error('Marcador inválido: ' + marker);
}
const html = template
  .replace('<!-- GAME_STYLE -->', () => css)
  .replace('<!-- GAME_MODULE -->', () => game);
if(process.argv.includes('--lab')){
  const {buildLab}=await import('./src/laboratorio/montar.mjs');
  writeFileSync(new URL('laboratorio.html',import.meta.url),buildLab(html,read));
}else writeFileSync(new URL(testar ? 'testar.html' : 'index.html', import.meta.url), testar ? html.replace(/<title>[^<]*/, '$& · em teste') : html);
