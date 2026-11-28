// Leão que muda de expressão em ordem aleatória, no ritmo da música (100 BPM, troca a cada 2 tempos = 1,2 s).
// A música (feita por código, 8 compassos) é tocada em loop pela Web Audio, sem emenda; só carrega quando se liga.
(function () {
  var s = document.querySelector('.palco-leao'); if (!s) return;
  var img = s.querySelector('.palco img'), bSom = s.querySelector('.som'), bPausa = s.querySelector('.pausa');
  var base = s.getAttribute('data-base'), PASSO = 1.2, srcs = [], bag = [], atual = 0;
  for (var i = 1; i <= 10; i++) { srcs.push(base + 'img/' + (i < 10 ? '0' + i : i) + '-p.jpg'); new Image().src = srcs[i - 1]; }
  function proxima() {
    if (!bag.length) {
      for (var k = 0; k < 10; k++) bag.push(k);
      for (k = 9; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)), t = bag[k]; bag[k] = bag[j]; bag[j] = t; }
    }
    var n = bag.pop();
    if (n === atual && bag.length) { var m = bag.pop(); bag.unshift(n); n = m; }
    return n;
  }
  function mostra() { atual = proxima(); img.src = srcs[atual]; }
  var reduz = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var parado = reduz, timer = null, ctx = null, buf = null, fonte = null, t0 = 0, ultimo = -1, raf = 0;
  function ritmoSemSom() { clearInterval(timer); timer = null; if (!parado && !fonte && !document.hidden) timer = setInterval(mostra, PASSO * 1000); }
  function ritmoComSom() {
    if (!fonte) return;
    var p = Math.floor((ctx.currentTime - t0) / PASSO);
    if (p !== ultimo) { ultimo = p; if (!parado) mostra(); }
    raf = requestAnimationFrame(ritmoComSom);
  }
  function rotulos() {
    bSom.setAttribute('aria-pressed', fonte ? 'true' : 'false');
    bSom.textContent = fonte ? bSom.getAttribute('data-desligar') : bSom.getAttribute('data-ligar');
    bPausa.setAttribute('aria-pressed', parado ? 'true' : 'false');
    bPausa.textContent = parado ? bPausa.getAttribute('data-continuar') : bPausa.getAttribute('data-pausar');
  }
  function tocar() {
    fonte = ctx.createBufferSource(); fonte.buffer = buf; fonte.loop = true; fonte.connect(ctx.destination);
    t0 = ctx.currentTime + 0.05; fonte.start(t0); ultimo = -1; clearInterval(timer); timer = null;
    cancelAnimationFrame(raf); raf = requestAnimationFrame(ritmoComSom); rotulos();
  }
  bSom.addEventListener('click', function () {
    if (fonte) { fonte.stop(); fonte = null; cancelAnimationFrame(raf); rotulos(); ritmoSemSom(); return; }
    try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    if (ctx.state === 'suspended') ctx.resume();
    if (buf) { tocar(); return; }
    bSom.disabled = true;
    fetch(base + 'musica-leao.flac').then(function (r) { return r.arrayBuffer(); })
      .then(function (a) { return new Promise(function (ok, erro) { ctx.decodeAudioData(a, ok, erro); }); })
      .then(function (b) { buf = b; bSom.disabled = false; tocar(); })
      .catch(function () { bSom.disabled = false; bSom.hidden = true; });
  });
  bPausa.addEventListener('click', function () { parado = !parado; rotulos(); ritmoSemSom(); });
  document.addEventListener('visibilitychange', ritmoSemSom);
  rotulos(); ritmoSemSom();
})();
