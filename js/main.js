// Detallitos A&F · catálogo vivo
// 1) Qué pantalla se ve: le pone la clase «activa» (para que entre animada) y cambia el color del fondo.
// 2) Compartir un ramo: el menú de compartir del celular, o copiar el link.
// 3) El pedido: una ventana que arma el mensaje de WhatsApp con lo que elige la clienta.
// La página se ve completa aunque este archivo no cargue; aquí solo se agrega movimiento y comodidad.

const NUMERO_WHATSAPP = '59168179879'; // 591 + número, sin "+" ni espacios

document.documentElement.classList.add('js');
const slides = [...document.querySelectorAll('.slide')];

// ---------- 0. El arco de cada foto ----------
// El CSS necesita la proporción ancho/alto de cada foto para que la punta del arco sea un semicírculo perfecto.
document.querySelectorAll('.foto img').forEach((img) => {
  img.style.setProperty('--ar', (img.getAttribute('width') / img.getAttribute('height')).toFixed(3));
});
const chips = [...document.querySelectorAll('.categorias a')];
const menosMovimiento = matchMedia('(prefers-reduced-motion: reduce)');

// ---------- 1. La pantalla activa ----------
// IntersectionObserver avisa cuando una pantalla ocupa más de la mitad: esa es la activa.
// Es mucho más liviano que revisar la posición en cada evento de scroll.
function activar(slide) {
  slides.forEach((s) => s.classList.toggle('activa', s === slide));
  const cat = slide.dataset.cat;
  document.documentElement.dataset.cat = cat;                    // el CSS cambia el color con transición
  chips.forEach((c) => c.setAttribute('aria-current', String(c.dataset.cat === cat)));
  const chip = chips.find((c) => c.dataset.cat === cat);
  // que se vea la categoría; sin deslizar animado si el teléfono pide reducir movimiento
  chip?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: menosMovimiento.matches ? 'auto' : 'smooth' });
  const color = getComputedStyle(document.documentElement).getPropertyValue('--c1').trim();
  document.querySelector('meta[name="theme-color"]').content = color; // la barra del navegador también cambia
}
const observador = new IntersectionObserver((entradas) => {
  entradas.forEach((e) => { if (e.isIntersecting) activar(e.target); });
}, { threshold: 0.55 });
slides.forEach((s) => observador.observe(s));
activar(slides[0]);

// ---------- 2. Compartir ----------
const toast = document.getElementById('toast');
function avisar(texto) {
  toast.textContent = texto;
  toast.classList.add('ver');
  clearTimeout(avisar.t);
  avisar.t = setTimeout(() => toast.classList.remove('ver'), 2200);
}
document.querySelectorAll('.js-compartir').forEach((boton) => boton.addEventListener('click', async () => {
  const slide = boton.closest('.slide');
  const url = `${location.origin}${location.pathname}#${slide.id}`; // link directo a ESTE ramo
  const datos = { title: `${slide.dataset.ramo} · Detallitos A&F`, text: 'Mira este ramo 💜', url };
  try {
    if (navigator.share) { await navigator.share(datos); return; }   // menú de compartir del celular
    await navigator.clipboard.writeText(url);
    avisar('Link copiado ✓');
  } catch (e) {
    if (e.name !== 'AbortError') avisar('No se pudo compartir');     // AbortError = la persona canceló
  }
}));

// ---------- 3. El pedido ----------
const ventana = document.getElementById('pedido');
const form = document.getElementById('formPedido');
const titulo = document.getElementById('tituloPedido');
const foto = document.getElementById('pedidoFoto');
const enviar = document.getElementById('enviar');
let ramoElegido = '';
let linkRamo = ''; // link directo a la foto: así Ana sabe EXACTAMENTE cuál es (dos ramos pueden llamarse igual)

function armarMensaje() {
  const datos = new FormData(form);
  const lineas = [`Hola Detallitos A&F 💜 Vi el catálogo y quiero pedir: *${ramoElegido}*`];
  if (datos.get('ocasion')) lineas.push(`Ocasión: ${datos.get('ocasion')}`); // si no eligió, no se menciona
  const grupo = datos.get('grupo').trim();
  const frase = datos.get('frase').trim();
  const fecha = datos.get('fecha');
  if (grupo) lineas.push(`Grupo / idol / personaje: ${grupo}`);
  if (frase) lineas.push(`Frase de la banda: ${frase}`);
  if (fecha) lineas.push(`Lo necesito para: ${fecha.split('-').reverse().join('/')}`);
  if (linkRamo) lineas.push(`Foto: ${linkRamo}`);
  lineas.push('¿Cuál sería el precio?');
  enviar.href = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(lineas.join('\n'))}`;
}
form.addEventListener('input', armarMensaje);

document.querySelectorAll('.js-pedir').forEach((boton) => boton.addEventListener('click', () => {
  const slide = boton.closest('.slide');
  ramoElegido = slide.dataset.ramo;
  linkRamo = slide.classList.contains('ramo') ? `${location.origin}${location.pathname}#${slide.id}` : '';
  titulo.textContent = ramoElegido;
  // la foto del ramo; en «Graduación» usa el ramo del medio; en «A tu gusto» no hay foto y la miniatura se oculta
  const img = slide.querySelector('.foto img, .trio .t2');
  foto.hidden = !img;
  if (img) foto.src = img.currentSrc || img.src;
  form.reset();
  // la fecha no puede ser antes de hoy (fecha local del teléfono, no UTC)
  const hoy = new Date();
  form.fecha.min = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
  armarMensaje();
  ventana.showModal();
  titulo.focus(); // sin esto el navegador enfoca la ✕ y le dibuja el anillo de foco
}));
ventana.addEventListener('click', (e) => { if (e.target === ventana) ventana.close(); }); // tocar fuera cierra

// ---------- 4. Nieve de temporada (solo con <html data-tema="navidad">) ----------
// Un <canvas> con copos que caen lento y se mecen. Es liviano: pocos copos, sin imágenes,
// se pausa cuando la pestaña no se ve y no se dibuja si el teléfono pide reducir movimiento.
(function nevar() {
  const lienzo = document.getElementById('nieve');
  if (!lienzo || document.documentElement.dataset.tema !== 'navidad' || menosMovimiento.matches) return;
  const ctx = lienzo.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5); // nitidez suficiente sin gastar batería
  let ancho = 0, alto = 0, copos = [];

  function medir() {
    ancho = innerWidth; alto = innerHeight;
    lienzo.width = ancho * dpr; lienzo.height = alto * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cantidad = Math.round(Math.min(90, ancho * alto / 9000)); // ~36 en celular, ~90 en PC
    copos = Array.from({ length: cantidad }, () => nuevo(true));
  }
  function nuevo(enCualquierAltura) {
    const r = 1 + Math.random() * 2.6; // los grandes parecen más cerca: caen más rápido y brillan más
    return { x: Math.random() * ancho, y: enCualquierAltura ? Math.random() * alto : -6,
             r, v: 18 + r * 14, fase: Math.random() * 6.28, a: .45 + r / 6 };
  }
  let antes = performance.now();
  function cuadro(ahora) {
    const dt = Math.min((ahora - antes) / 1000, .05); antes = ahora; // segundos desde el cuadro anterior
    ctx.clearRect(0, 0, ancho, alto);
    for (const c of copos) {
      c.y += c.v * dt;
      c.fase += dt * .9;
      const x = c.x + Math.sin(c.fase) * 10 * (c.r / 3); // vaivén
      if (c.y > alto + 6) Object.assign(c, nuevo(false));
      ctx.globalAlpha = c.a;
      ctx.beginPath(); ctx.arc(x, c.y, c.r, 0, 6.283); ctx.fillStyle = '#fff'; ctx.fill();
    }
    if (!document.hidden) requestAnimationFrame(cuadro);
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { antes = performance.now(); requestAnimationFrame(cuadro); }
  });
  addEventListener('resize', medir);
  medir(); requestAnimationFrame(cuadro);
})();
