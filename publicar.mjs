// Monta a página publicada na Vercel, em publico/: a campanha do testar.html com o jogo comprimido.
// O testar.html tem mais de 130 MB. Aqui o código vai em um arquivo gzip que a página baixa e abre.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const caminho = nome => fileURLToPath(new URL(nome, import.meta.url));
if (!process.argv.includes('--sem-montar')) execFileSync(process.execPath, [caminho('build.mjs'), '--testar'], { stdio: 'inherit' });

const html = readFileSync(caminho('testar.html'), 'utf8');
const abre = '<script type="module">', fecha = '</script>';
const inicio = html.indexOf(abre), fim = html.lastIndexOf(fecha);
if (inicio < 0 || html.indexOf(abre, inicio + 1) >= 0 || fim < inicio) throw new Error('O módulo do jogo não foi encontrado no testar.html');

const jogo = gzipSync(html.slice(inicio + abre.length, fim), { level: 6 });
const nome = 'jogo-' + createHash('sha256').update(jogo).digest('hex').slice(0, 12);
// Em pedaços, para o navegador guardar tudo: um arquivo só, desse tamanho, seria baixado de novo a cada recarga.
const PEDACO = 6e6;
const pedacos = Array.from({ length: Math.ceil(jogo.length / PEDACO) }, (_, i) => [nome + '-' + i + '.bin', jogo.subarray(i * PEDACO, (i + 1) * PEDACO)]);

const carregador = `<script>
(async () => {
  const aviso = document.getElementById('load');
  try {
    if (!('DecompressionStream' in window)) throw new Error('navegador antigo');
    let lido = 0;
    const partes = await Promise.all(${JSON.stringify(pedacos.map(([arquivo]) => arquivo))}.map(async arquivo => {
      const resposta = await fetch(arquivo);
      if (!resposta.ok) throw new Error('resposta ' + resposta.status);
      const conta = new TransformStream({ transform(parte, saida) {
        lido += parte.length;
        aviso.textContent = 'Baixando o jogo... ' + Math.min(100, Math.round(lido / ${jogo.length} * 100)) + '%';
        saida.enqueue(parte);
      } });
      return new Response(resposta.body.pipeThrough(conta)).blob();
    }));
    const codigo = await new Response(new Blob(partes).stream().pipeThrough(new DecompressionStream('gzip'))).blob();
    aviso.textContent = 'Acendendo as tochas da cripta...';
    await import(URL.createObjectURL(new Blob([codigo], { type: 'text/javascript' })));
  } catch (erro) {
    console.error(erro);
    aviso.textContent = 'O jogo não abriu. Confira a internet, use Chrome ou Edge atualizado no computador e recarregue a página.';
  }
})();
</script>`;

const pagina = (html.slice(0, inicio) + carregador + html.slice(fim + fecha.length)).replace(' · em teste</title>', '</title>');
rmSync(caminho('publico'), { recursive: true, force: true });
mkdirSync(caminho('publico'));
for (const [arquivo, parte] of pedacos) writeFileSync(caminho('publico/' + arquivo), parte);
writeFileSync(caminho('publico/index.html'), pagina);
console.log(nome, pedacos.length + ' pedaços', (jogo.length / 1e6).toFixed(1) + ' MB', 'página', (pagina.length / 1e6).toFixed(2) + ' MB');
