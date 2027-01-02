// Qué pantalla se ve. La dirección lleva el nombre (#lista), así el botón
// "atrás" del móvil funciona y al recargar sigues donde estabas.

/** Los sitios de casa, en el orden en que se pasa de uno a otro deslizando. */
export const SITIOS_CASA = ['nevera', 'congelador', 'despensa', 'hogar'];
const PESTANAS = ['lista', 'gastos', 'anadir'];
/** De dónde cuelga cada pantalla cuando no se sabe desde cuál se entró (al abrir con su dirección). */
const ENCIMA = { compra: 'lista', detalle: 'gastos', casa: 'opciones', pasillos: 'opciones', categorias: 'opciones' };
const PANTALLAS = ['inicio', ...SITIOS_CASA, ...PESTANAS, 'buscar', 'todo', 'caducan', 'compra', 'detalle', 'receta', 'opciones', 'casa', 'pasillos', 'categorias'];

export function pantallaActual() {
  const nombre = location.hash.slice(1);
  return PANTALLAS.includes(nombre) ? nombre : 'inicio';
}

// Un cambio de pantalla que no viene de aquí es el «atrás» del móvil.
let pedido = false;
export function esAtras() {
  const si = !pedido;
  pedido = false;
  return si;
}

/**
 * Cambia de pantalla. Cada entrada del historial recuerda desde cuál se llegó y cuántas hay debajo:
 * volver a una en la que ya se ha estado retrocede, en vez de llenar el historial.
 * Entre pantallas hermanas se sustituye: "atrás" sale de todas a la vez.
 */
export function ir(pantalla) {
  const actual = pantallaActual();
  if (pantalla === actual) return;
  const { desde, debajo = 0 } = history.state ?? {};
  pedido = true;
  if (debajo && pantalla === 'inicio') history.go(-debajo);
  else if (debajo && pantalla === desde) history.back();
  else if (pantalla === 'inicio' || [SITIOS_CASA, PESTANAS].some((g) => g.includes(actual) && g.includes(pantalla))) {
    location.replace(`#${pantalla}`);
    history.replaceState({ desde, debajo }, '');
  } else {
    location.hash = pantalla;
    history.replaceState({ desde: actual, debajo: debajo + 1 }, '');
  }
}

export const volver = () => ir((history.state?.debajo && history.state.desde) || (ENCIMA[pantallaActual()] ?? 'inicio'));

let pintor = () => {};
export const alRefrescar = (fn) => { pintor = fn; };
export const refrescar = () => pintor();

// ---------- Secciones plegadas (preferencia de pantalla, no son datos) ----------

const CLAVE = 'comprapp.plegado';
const plegado = JSON.parse(localStorage.getItem(CLAVE) ?? '{}');
export const estaPlegado = (id) => !!plegado[id];
export function plegar(id, si) {
  if (si) plegado[id] = true;
  else delete plegado[id];
  localStorage.setItem(CLAVE, JSON.stringify(plegado));
}

// ---------- Repintar sin que se pierda un toque ----------

// Con el dedo puesto no se repinta: el botón que se está tocando desaparecería antes de soltarlo.
let pulsando = false;
const esperan = new Set();
export function alSoltar(fn) {
  if (pulsando) esperan.add(fn);
  else fn();
}
document.addEventListener('pointerdown', () => { pulsando = true; }, true);
for (const fin of ['pointerup', 'pointercancel']) {
  document.addEventListener(fin, () => setTimeout(() => {
    pulsando = false;
    const ya = [...esperan];
    esperan.clear();
    ya.forEach((fn) => fn());
  }), true);
}
