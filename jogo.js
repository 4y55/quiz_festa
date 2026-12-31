'use strict';
const $ = id => document.getElementById(id);
const CHAVE = 'quiz_festa_v1';
const VISUAL = {
  'cultura-pop': ['#ff5d8f', '<path d="M4 4h16a1.500 1.500 0 0 1 1.500 1.500v10A1.500 1.500 0 0 1 20 17h-8l-5 4v-4H4a1.500 1.500 0 0 1-1.500-1.500v-10A1.500 1.500 0 0 1 4 4z"/><path d="M12 14l-3.200-3.200a2 2 0 0 1 3.200-2.300 2 2 0 0 1 3.200 2.300z"/>'],
  'filmes': ['#c6e645', '<path d="M3 10h18v10H3zM3 10l1-4 17-3 .7 4zM8 5.300l2 3.500M13.500 4.400l2 3.400"/>'],
  'musica': ['#ff9a3d', '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'],
  'ciencias': ['#4fd38a', '<path d="M9 3h6M10 3v6l-5.500 9.500A1.700 1.700 0 0 0 6 21h12a1.700 1.700 0 0 0 1.500-2.500L14 9V3M7.500 15h9"/>'],
  'politica-sem-treta': ['#ffd23f', '<path d="M3 9l9-6 9 6zM3 21h18M6 9v9M10 9v9M14 9v9M18 9v9"/>'],
  'esportes': ['#45b8ff', '<path d="M7 3h10v7a5 5 0 0 1-10 0zM7 5H3v2a4 4 0 0 0 4 4M17 5h4v2a4 4 0 0 1-4 4M12 15v5M8 21h8"/>'],
  'brasil-e-mundo': ['#2fd6c8', '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.500 3 3.500 15 0 18M12 3c-3.500 3-3.500 15 0 18"/>'],
  'comida-e-bebida': ['#ff7a5c', '<path d="M6 3v18M3 3v5a3 3 0 0 0 6 0V3M17 21v-7M17 14c-3 0-3-11 0-11s3 11 0 11z"/>'],
  'desenhos-e-infancia': ['#b58cff', '<path d="M3 8h18v12H3zM8 3l4 5 4-5M17 12v.01M17 16v.01M6 11h8v6H6z"/>'],
  'animes': ['#f49ae0', '<circle cx="12" cy="12" r="9"/><path d="M12 7l1.500 3.200 3.500.400-2.600 2.400.700 3.500L12 14.800 8.900 16.500l.700-3.500L7 10.600l3.500-.400z"/>'],
  'sabedoria-popular': ['#f6e7c1', '<path d="M2 4h20M3.500 4v11l2.500-2.500L8.500 15V4M9.500 4v15l2.500-2.500 2.500 2.500V4M15.500 4v11l2.500-2.500 2.500 2.500V4"/>'],
  'conhecimentos-gerais': ['#b8c4d9', '<path d="M9 18h6M10 21.500h4M12 2.500a6.500 6.500 0 0 0-4 11.600c.700.600 1 1.200 1 2v1.900h6v-1.900c0-.800.300-1.400 1-2a6.500 6.500 0 0 0-4-11.600z"/>'],
};
// Categoria nova sem visual próprio recebe uma destas cores e o ícone de estrela.
const CORES_EXTRAS = ['#8fb4ff', '#e8b98a', '#9fe8d0', '#ffb3b3'];
CATEGORIAS.filter(c => !VISUAL[c.id]).forEach((c, i) => {
  VISUAL[c.id] = [CORES_EXTRAS[i % CORES_EXTRAS.length], '<path d="M12 3l2.700 5.800 6.300.800-4.600 4.400 1.200 6.300L12 17.200 6.400 20.300 7.600 14 3 9.600l6.300-.800z"/>'];
});
const icone = id => `<svg viewBox="0 0 24 24" aria-hidden="true">${VISUAL[id][1]}</svg>`;

// usadas: ids já sorteados. atual: pergunta aberta, para o F5 não perder nada.
let estado = { usadas: [], atual: null, tempo: 30 };
try { estado = { ...estado, ...JSON.parse(localStorage.getItem(CHAVE)) }; } catch {}
const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch {} };
const restantes = c => c.perguntas.filter(q => !estado.usadas.includes(q.id));

let audio;
function som(notas) {
  try {
    audio ??= new AudioContext();
    audio.resume();
    notas.forEach(([hz, inicio, dur, tipo]) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + inicio;
      o.type = tipo; o.frequency.value = hz;
      g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dur);
    });
  } catch {}
}
const somErro = () => som([[170, 0, .35, 'square']]);
const somAcerto = () => som([[523, 0, .2, 'triangle'], [659, .12, .2, 'triangle'], [784, .24, .5, 'triangle']]);

// Cronômetro: T ou clique dispara; de novo, cancela e volta ao tempo cheio.
let relogio = null;
function pararRelogio() {
  clearInterval(relogio); relogio = null;
  $('relogio').className = ''; $('segundos').textContent = estado.tempo;
}
function alternarRelogio() {
  if (relogio) return pararRelogio();
  if (!estado.atual || estado.atual.acertou) return;
  const fim = performance.now() + estado.tempo * 1000;
  let ultimo = null;
  const passo = () => {
    const s = Math.ceil((fim - performance.now()) / 1000);
    if (s === ultimo) return;
    ultimo = s;
    if (s <= 0) {
      clearInterval(relogio); relogio = null;
      $('relogio').className = 'fim'; $('segundos').textContent = 'Tempo!';
      return som([[440, 0, .25, 'square'], [330, .25, .25, 'square'], [220, .5, .6, 'square']]);
    }
    $('segundos').textContent = s;
    $('relogio').className = 'correndo' + (s <= 5 ? ' alerta' : '');
    if (s <= 5) som([[880, 0, .08, 'triangle']]);
  };
  som([[660, 0, .12, 'triangle']]);
  relogio = setInterval(passo, 100); passo();
}

function mostrarCategorias() {
  pararRelogio();
  estado.atual = null; salvar();
  $('pergunta').hidden = true; $('categorias').hidden = false;
  const total = CATEGORIAS.length, colunas = total <= 8 ? 4 : total <= 10 ? 5 : total <= 12 ? 4 : total <= 15 ? 5 : 6;
  $('grade').style.setProperty('--colunas', colunas);
  $('grade').style.setProperty('--linhas', Math.max(2, Math.ceil(total / colunas)));
  $('grade').className = total > 10 ? 'compacta' : total > 8 ? 'media' : '';
  $('grade').replaceChildren(...CATEGORIAS.map(c => {
    const n = restantes(c).length, b = document.createElement('button');
    b.className = 'cat'; b.disabled = !n; b.style.setProperty('--cor', VISUAL[c.id][0]);
    b.innerHTML = `${icone(c.id)}<div><strong>${c.nome}</strong><span>${n ? n + (n > 1 ? ' perguntas' : ' pergunta') : 'Esgotada'}</span></div>`;
    b.onclick = () => sortear(c);
    return b;
  }));
}

function sortear(c) {
  if (estado.atual) return;               // clique duplo não gasta duas perguntas
  const livres = restantes(c);
  if (!livres.length) return;
  const q = livres[Math.floor(Math.random() * livres.length)];
  estado.usadas.push(q.id);
  estado.atual = { id: q.id, erradas: [], acertou: false, visiveis: 0 };
  pararRelogio(); salvar(); mostrarPergunta();
}

// Cada toque mostra uma alternativa.
function revelar() {
  const a = estado.atual;
  if (!a || a.acertou) return;
  const q = CATEGORIAS.flatMap(c => c.perguntas).find(q => q.id === a.id), de = a.visiveis;
  if (de >= q.opcoes.length) return;
  a.visiveis = de + 1;
  som([[520, 0, .08, 'triangle']]);
  salvar(); mostrarPergunta(de);
}

function mostrarPergunta(novasDesde = Infinity) {
  const c = CATEGORIAS.find(c => c.perguntas.some(q => q.id === estado.atual?.id));
  if (!c) return mostrarCategorias();
  const q = c.perguntas.find(q => q.id === estado.atual.id), { erradas, acertou, visiveis } = estado.atual;
  $('categorias').hidden = true; $('pergunta').hidden = false;
  $('pergunta').style.setProperty('--cor', VISUAL[c.id][0]);
  $('nome').innerHTML = icone(c.id) + c.nome;
  $('texto').textContent = q.texto;
  $('texto').className = q.texto.length > 65 ? 'longo' : '';
  $('opcoes').replaceChildren(...q.opcoes.map((o, i) => {
    const b = document.createElement('button'), letra = document.createElement('b');
    letra.textContent = 'ABCD'[i];
    b.append(letra, o);
    b.className = 'op' + (erradas.includes(i) ? ' errada' : acertou ? (i === q.certa ? ' certa' : ' neutra') : '')
      + (i >= visiveis ? ' oculta' : i >= novasDesde ? ' nova' : '');
    b.disabled = acertou || erradas.includes(i) || i >= visiveis;
    b.onclick = () => responder(q, i);
    return b;
  }));
  $('revelar').hidden = acertou || visiveis >= q.opcoes.length;
  $('relogio').hidden = acertou;
  $('comentario').textContent = acertou ? q.comentario || '' : '';
  $('proxima').textContent = acertou ? 'Escolher categoria' : 'Pular pergunta';
  $('proxima').className = acertou ? '' : 'discreto';
}

function responder(q, i) {
  const a = estado.atual;
  if (!a || a.acertou || a.erradas.includes(i) || i >= a.visiveis) return;
  pararRelogio();
  if (i === q.certa) { a.acertou = true; somAcerto(); } else { a.erradas.push(i); somErro(); }
  salvar(); mostrarPergunta();
}

function mostrarBanco() {
  $('lista').replaceChildren(...CATEGORIAS.map(c => {
    const usadas = c.perguntas.length - restantes(c).length, li = document.createElement('li');
    li.append(`${c.nome}: ${usadas} de ${c.perguntas.length}`, botaoReset('Resetar', !usadas, () => {
      const ids = new Set(c.perguntas.map(q => q.id));
      estado.usadas = estado.usadas.filter(id => !ids.has(id));
    }));
    return li;
  }));
  const tudo = botaoReset('Resetar tudo', !estado.usadas.length, () => { estado.usadas = []; });
  tudo.id = 'resetTudo'; $('resetTudo').replaceWith(tudo);
}
function botaoReset(rotulo, desligado, acao) {   // pede um segundo clique para confirmar
  const b = document.createElement('button');
  b.className = 'acao'; b.textContent = rotulo; b.disabled = desligado;
  b.onclick = () => {
    if (!b.classList.contains('confirma')) {
      b.classList.add('confirma'); b.textContent = 'Clique para confirmar';
      setTimeout(() => { b.classList.remove('confirma'); b.textContent = rotulo; }, 4000);
      return;
    }
    acao(); mostrarCategorias(); mostrarBanco();
  };
  return b;
}

$('revelar').onclick = revelar;
$('relogio').onclick = alternarRelogio;
$('tempo').onchange = e => {
  estado.tempo = Math.min(300, Math.max(5, Math.round(+e.target.value) || 30));
  e.target.value = estado.tempo; salvar(); pararRelogio();
};
$('proxima').onclick = mostrarCategorias;
$('abrirBanco').onclick = () => { mostrarBanco(); $('tempo').value = estado.tempo; $('banco').showModal(); };
$('fechar').onclick = () => $('banco').close();
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.altKey || e.metaKey || e.repeat || $('banco').open) return;
  const k = e.key.toUpperCase();
  if (k === 'F') return void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen());
  if (!estado.atual) { const c = CATEGORIAS['1234567890-='.indexOf(k)]; if (c) sortear(c); return; }
  if (k === ' ' || k === 'ARROWRIGHT' || k === 'PAGEDOWN') { e.preventDefault(); return revelar(); }
  if (k === 'T') return alternarRelogio();
  const q = CATEGORIAS.flatMap(c => c.perguntas).find(q => q.id === estado.atual.id);
  const i = 'ABCD'.indexOf(k);
  if (k.length === 1 && i >= 0) responder(q, i);
});
pararRelogio(); mostrarPergunta();
