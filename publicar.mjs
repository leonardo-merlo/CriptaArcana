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
const arquivo = 'jogo-' + createHash('sha256').update(jogo).digest('hex').slice(0, 12) + '.bin';

const carregador = `<script>
(async () => {
  const aviso = document.getElementById('load');
  try {
    if (!('DecompressionStream' in window)) throw new Error('navegador antigo');
    const resposta = await fetch('${arquivo}');
    if (!resposta.ok) throw new Error('resposta ' + resposta.status);
    let lido = 0;
    const conta = new TransformStream({ transform(parte, saida) {
      lido += parte.length;
      aviso.textContent = 'Baixando o jogo... ' + Math.min(100, Math.round(lido / ${jogo.length} * 100)) + '%';
      saida.enqueue(parte);
    } });
    const codigo = await new Response(resposta.body.pipeThrough(conta).pipeThrough(new DecompressionStream('gzip'))).blob();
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
writeFileSync(caminho('publico/' + arquivo), jogo);
writeFileSync(caminho('publico/index.html'), pagina);
console.log(arquivo, (jogo.length / 1e6).toFixed(1) + ' MB', 'página', (pagina.length / 1e6).toFixed(2) + ' MB');
