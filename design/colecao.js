// Ampliar imagens da galeria sem sair da página (sem JS, o link abre a imagem).
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[data-ampliar]');
  if (!a) return;
  e.preventDefault();
  var g = a.closest('.galeria'), alt = a.querySelector('img').alt;
  var d = document.createElement('div');
  d.className = 'ampliada'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', alt);
  var b = document.createElement('button'); b.type = 'button'; b.textContent = (g && g.dataset.fechar) || 'Fechar';
  var i = document.createElement('img'); i.src = a.href; i.alt = alt;
  d.appendChild(b); d.appendChild(i); document.body.appendChild(d); b.focus();
  function fechar() { d.remove(); document.removeEventListener('keydown', tecla); a.focus(); }
  function tecla(ev) { if (ev.key === 'Escape') fechar(); }
  d.addEventListener('click', fechar); document.addEventListener('keydown', tecla);
});
