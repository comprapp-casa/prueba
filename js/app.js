// Arranque: carga los datos, dibuja la pantalla que toca y la mantiene al día.

import { h, boton, trazo } from './util/dom.js';
import { mensajeFijo, ocultarMensaje } from './util/dialogo.js';
import { firebaseConfig } from './config.js';
import { abrirNube } from './servicios/nube.js';
import { arrancarSincro } from './servicios/sincro.js';
import { articulos, alCambiar, alCambiarCasa, cargar } from './datos/estado.js';
import { protegerDatos } from './datos/copia.js';
import { alRefrescar, alSoltar, esAtras, ir, pantallaActual, SITIOS_CASA, volver } from './navegacion.js';
import { avisarNovedades } from './dialogos/novedades.js';
import { pantallaInicio, pintarInicio } from './pantallas/inicio.js';
import { almacen, buscar, caducan, categorias, todo } from './pantallas/almacen.js';
import { anadir } from './pantallas/anadir.js';
import { compra, lista } from './pantallas/lista.js';
import { detalle, gastos } from './pantallas/gastos.js';
import { receta } from './pantallas/receta.js';
import { aplicarTema, opciones, pasillos } from './pantallas/opciones.js';
import { casa } from './pantallas/casa.js';
import { soltarFila } from './pantallas/piezas.js';

// Cada pantalla es una función que devuelve { titulo, subtitulo?, contenido, barra?, buscador? }.
const PANTALLAS = {
  ...Object.fromEntries(SITIOS_CASA.map((s) => [s, almacen(s)])),
  anadir, buscar, todo, caducan, categorias, lista, compra, gastos, detalle, receta, opciones, pasillos, casa,
};

const raiz = document.querySelector('#app');
const titulo = h('h1');
const subtitulo = h('p');
const buscador = h('input', { type: 'search', placeholder: 'Leche, pollo, papel…', 'aria-label': 'Buscar producto', autocomplete: 'off', oninput: () => pintar() });
const volverArriba = h('button', { type: 'button', id: 'volver', onclick: volver }, 'Volver');
const principal = h('main');
const pie = h('div', { class: 'pie' });
const porUbicar = h('em');
const DESTINOS = [
  ['inicio', 'Casa', '<path d="M3 11l9-8 9 8M5 10v11h14V10M10 21v-6h4v6"/>'],
  ['lista', 'Lista', '<path d="M9 6h12M9 12h12M9 18h12M3 6l1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17"/>'],
  ['gastos', 'Gastos', '<path d="M5 2v20l3-2 2 2 2-2 2 2 2-2 3 2V2zM9 8h6M9 13h6"/>'],
  ['anadir', 'Añadir', '<path d="M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M8 8v8M12 8v8M16 8v8"/>'],
];
const navegacion = h('nav', { class: 'inferior', 'aria-label': 'Principal' }, DESTINOS.map(([id, nombre, dibujo]) =>
  h('button', { type: 'button', 'data-destino': id, onclick: () => ir(id) }, trazo(dibujo), nombre, id === 'anadir' && porUbicar)));
const pantallaNormal = h('div', { id: 'normal' },
  h('header', {}, h('div', { class: 'cabecera' }, titulo, subtitulo), volverArriba),
  principal);
raiz.append(pantallaInicio, pantallaNormal, h('div', { class: 'fijo' }, pie, navegacion));

function pintar() {
  const actual = pantallaActual();
  const enInicio = actual === 'inicio';
  raiz.dataset.pantalla = actual;
  pantallaInicio.hidden = !enInicio;
  pantallaNormal.hidden = enInicio;
  navegacion.hidden = actual === 'compra';
  const nuevos = articulos().filter((p) => p.unplaced).length;
  porUbicar.hidden = !nuevos;
  porUbicar.textContent = nuevos;
  porUbicar.setAttribute('aria-label', `${nuevos} por ubicar`);
  navegacion.querySelectorAll('button').forEach((b) => {
    if (b.dataset.destino === actual) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  volverArriba.hidden = ['lista', 'gastos', 'anadir'].includes(actual); // de estas se sale por la barra
  const foco = document.activeElement;
  const { titulo: t, subtitulo: s = '', contenido, barra, buscador: conBuscador } = enInicio ? {} : PANTALLAS[actual]({ busqueda: buscador.value });
  pie.replaceChildren(...(barra ? [barra] : []));
  raiz.classList.toggle('con-barra', !!barra);
  if (enInicio) {
    document.title = 'ComprApp';
    return pintarInicio();
  }
  document.title = `${t} · ComprApp`;
  titulo.textContent = t;
  subtitulo.textContent = s;
  principal.replaceChildren(...[conBuscador && buscador, contenido].flat(Infinity).filter(Boolean));
  // Los campos que siguen en pantalla no pierden el cursor al refrescar.
  if (foco?.isConnected && foco !== document.activeElement && foco.matches('input')) foco.focus({ preventScroll: true });
  return undefined;
}

// Con la letra del móvil en grande, las filas pasan a dos alturas.
function mirarLetra() {
  const muestra = h('span', { style: 'position:absolute;visibility:hidden;font-size:20px;white-space:nowrap' }, 'Hhhhhhhhhhhhhhhhhhhh');
  document.body.append(muestra);
  const conLaSuya = muestra.offsetWidth;
  muestra.style.webkitTextSizeAdjust = 'none';
  document.documentElement.classList.toggle('letra', conLaSuya / muestra.offsetWidth > 1.12);
  muestra.remove();
}
mirarLetra();
document.fonts.ready.then(mirarLetra);
window.addEventListener('resize', mirarLetra);

// ---------- Cambio de pantalla ----------

let pantallaEncendida = null;
async function mantenerEncendida() {
  const haceFalta = pantallaActual() === 'compra' && document.visibilityState === 'visible';
  if (!haceFalta) {
    pantallaEncendida?.release().catch(() => {});
    pantallaEncendida = null;
  } else if (!pantallaEncendida || pantallaEncendida.released) {
    pantallaEncendida = await navigator.wakeLock?.request('screen').catch(() => null);
  }
}
document.addEventListener('visibilitychange', mantenerEncendida);

const profundidad = () => history.state?.debajo ?? 0;
let anterior = pantallaActual();
let antes = profundidad();
window.addEventListener('hashchange', () => {
  const atras = esAtras() && profundidad() < antes;
  const actual = pantallaActual();
  if (actual === anterior) return;
  const arriba = [...document.querySelectorAll('dialog[open]')].at(-1);
  if (arriba && atras) {
    // «Atrás» con una ventana abierta cierra solo esa ventana, y pregunta si hay algo a medias.
    history.forward();
    if (arriba.salir) arriba.salir();
    else arriba.close();
    return;
  }
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  soltarFila();
  buscador.value = '';
  const [de, a] = [SITIOS_CASA.indexOf(anterior), SITIOS_CASA.indexOf(actual)];
  anterior = actual;
  antes = profundidad();
  pintar();
  window.scrollTo(0, 0);
  if (actual === 'buscar') buscador.focus();
  principal.classList.remove('desde-derecha', 'desde-izquierda');
  if (de >= 0 && a >= 0) {
    void principal.offsetWidth; // reinicia la animación
    principal.classList.add(a > de ? 'desde-derecha' : 'desde-izquierda');
  }
  mantenerEncendida();
});

// Deslizar a los lados para pasar de un sitio a otro.
{
  let origen = null;
  raiz.addEventListener('touchstart', (e) => {
    const { clientX: x, clientY: y } = e.touches[0];
    const vale = e.touches.length === 1 && SITIOS_CASA.includes(pantallaActual()) && x > 24 && x < innerWidth - 24 && !e.target.closest('input');
    origen = vale ? { x, y } : null;
  }, { passive: true });
  raiz.addEventListener('touchend', (e) => {
    if (!origen) return;
    const dx = e.changedTouches[0].clientX - origen.x;
    const dy = e.changedTouches[0].clientY - origen.y;
    origen = null;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const destino = SITIOS_CASA[SITIOS_CASA.indexOf(pantallaActual()) + (dx < 0 ? 1 : -1)];
    if (destino) ir(destino);
  }, { passive: true });
}

// Deslizar el mensaje de abajo a los lados para quitarlo. El de versión nueva vuelve: espera a sus botones.
{
  const caja = document.querySelector('#mensaje');
  let origen = null;
  const soltar = () => { origen = null; caja.style.transform = caja.style.opacity = ''; };
  caja.addEventListener('pointerdown', (e) => { if (e.isPrimary) origen = e.clientX; });
  caja.addEventListener('pointermove', (e) => {
    if (origen === null || !e.isPrimary) return;
    if (!e.buttons) return soltar();
    const dx = e.clientX - origen;
    // Capturar solo al arrastrar: si no, los botones no recibirían el toque.
    if (!caja.hasPointerCapture(e.pointerId)) {
      if (Math.abs(dx) < 10) return;
      caja.setPointerCapture(e.pointerId);
    }
    caja.style.transform = `translateX(${dx}px)`;
    caja.style.opacity = Math.max(0.2, 1 - Math.abs(dx) / 250);
  });
  caja.addEventListener('pointerup', (e) => {
    if (!e.isPrimary) return;
    const quitar = origen !== null && Math.abs(e.clientX - origen) >= 60;
    soltar();
    if (quitar) ocultarMensaje();
  });
  caja.addEventListener('pointercancel', soltar);
  // Al capturar, el texto o botón tocado pierde su propia captura y ese evento también llega aquí.
  caja.addEventListener('lostpointercapture', (e) => { if (e.target === caja) soltar(); });
}

// Si se deja abierta de un día para otro, las caducidades se recalculan al volver.
let ultimoDia = new Date().toDateString();
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && ultimoDia !== new Date().toDateString()) {
    ultimoDia = new Date().toDateString();
    pintar();
  }
});

// ---------- Funcionar sin conexión y actualizarse ----------

async function activarSinConexion() {
  if (!('serviceWorker' in navigator)) return;
  const registro = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
  const ofrecer = (nuevo) => {
    // Sin controlador es la primera visita: no hay nada que actualizar.
    if (!nuevo || !navigator.serviceWorker.controller) return;
    const actualizar = () => {
      navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
      (registro.waiting ?? nuevo).postMessage('activar');
    };
    mensajeFijo('Hay una versión nueva de ComprApp.', [['Actualizar', actualizar], ['Luego', () => {}]]);
  };
  ofrecer(registro.waiting);
  registro.addEventListener('updatefound', () => {
    const nuevo = registro.installing;
    nuevo.addEventListener('statechange', () => { if (nuevo.state === 'installed') ofrecer(nuevo); });
  });
  // El móvil deja la app dormida y la enseña tal cual: al volver también se comprueba.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    ofrecer(registro.waiting);
    registro.update().catch(() => {}); // sin conexión no pasa nada
  });
}

// ---------- En marcha ----------

alCambiar(() => alSoltar(pintar));
alRefrescar(pintar);
// Los datos son otros: una ventana abierta o un «Deshacer» de antes los mezclarían.
alCambiarCasa(() => {
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  ocultarMensaje();
  aplicarTema();
});
try {
  await cargar();
  aplicarTema();
  pintar();
  mantenerEncendida();
  protegerDatos();
  avisarNovedades().catch(console.error);
  if (firebaseConfig) arrancarSincro();
} catch (e) {
  console.error(e);
  raiz.replaceChildren(h('p', { class: 'vacio' }, 'No se han podido abrir los datos. Cierra otras ventanas de ComprApp y vuelve a entrar. Si navegas en modo privado, usa una ventana normal.'));
}
abrirNube().catch((e) => console.warn('Sin compartir:', e));
activarSinConexion().catch((e) => console.warn('Sin modo sin conexión:', e));
