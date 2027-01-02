// Pantalla de inicio: la cocina, ajustada al alto del móvil.

import { h, boton, deMarcado, trazo } from '../util/dom.js';
import { plural } from '../util/texto.js';
import * as m from '../datos/modelo.js';
import { ajuste, alCambiar, articulos, casaActual, ponerAjuste, productos } from '../datos/estado.js';
import { tocaCopia } from '../datos/copia.js';
import { alCambiarSincro, cuantosQuedan } from '../servicios/sincro.js';
import { ir, pantallaActual } from '../navegacion.js';
import { BOLSA, COCINILLA, DESPENSERO, HOGAR, LAMPARA, PLANTA, RELOJ } from './cocina-dibujo.js';
import { aplicarTema } from './opciones.js';
import { cuando } from './piezas.js';

const cuentas = Object.fromEntries([...m.ORDEN_SITIOS, 'total', 'caducan', 'comprar'].map((id) => [id, h('span')]));
const punto = h('i', { class: 'aviso-punto', hidden: true });
const nota = h('button', { type: 'button' });
const faltanEnviar = boton('sin-enviar', () => ir('casa'));
faltanEnviar.hidden = true;

/** Abre la puerta y entra. */
function entrar(sitio, mueble) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return ir(sitio);
  mueble.classList.add('abre');
  return setTimeout(() => { if (pantallaActual() === 'inicio') ir(sitio); }, 260);
}

const puerta = (sitio) => h('button', { type: 'button', class: 'puerta', onclick: (e) => entrar(sitio, e.currentTarget.parentNode) },
  h('b', {}, m.SITIOS[sitio].nombre), h('small', {}, cuentas[sitio]));
const mueble = (sitio, clase, ...dibujo) => h('button', { type: 'button', class: clase, onclick: (e) => entrar(sitio, e.currentTarget) },
  dibujo, h('span', { class: 'et' }, `${m.SITIOS[sitio].nombre}, `, cuentas[sitio]));
const contador = (id, cual, texto, pantalla) => h('button', { type: 'button', onclick: () => ir(pantalla) },
  h('span', { class: `dib ${id}` }, deMarcado(cual), h('b', {}, cuentas[id])), h('span', {}, texto));

const oscuro = () => { const t = ajuste('tema', 'auto'); return t === 'oscuro' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches); };
async function cambiarLuz() {
  await ponerAjuste('tema', oscuro() ? 'claro' : 'oscuro');
  aplicarTema();
}

const ajustes = h('button', { type: 'button', 'aria-label': 'Ajustes', onclick: () => ir('opciones') },
  trazo('<path d="M3 7h10M19 7h2M3 17h2M11 17h10"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>'), punto);
export const pantallaInicio = h('div', { id: 'inicio' }, h('div', { class: 'cocina' },
  h('div', { class: 'suelo' }),
  h('div', { class: 'arr' },
    h('button', { type: 'button', onclick: () => ir('buscar') }, trazo('<circle cx="10.5" cy="10.5" r="7"/><path d="M16 16l5 5"/>'), 'Buscar en casa'), ajustes),
  h('div', { class: 'bal' },
    contador('total', DESPENSERO, 'en casa', 'todo'),
    contador('caducan', RELOJ, 'caducan', 'caducan'),
    contador('comprar', BOLSA, 'por comprar', 'lista'),
    h('button', { type: 'button', class: 'luz', 'aria-label': 'Encender o apagar la luz', onclick: cambiarLuz }, deMarcado(LAMPARA))),
  h('div', { class: 'nev' },
    h('div', { class: 'hueco' }, puerta('congelador'), faltanEnviar),
    h('div', { class: 'hueco' }, puerta('nevera'), nota)),
  mueble('despensa', 'desp', h('span', { class: 'fondo' }), h('span', { class: 'hoja izq' }), h('span', { class: 'hoja der' })),
  mueble('hogar', 'hog', deMarcado(HOGAR)),
  h('button', { type: 'button', class: 'coc', onclick: () => ir('receta') }, deMarcado(COCINILLA), h('span', { class: 'et' }, 'Cocinar')),
  deMarcado(PLANTA)));

// ---------- La nota de la nevera ----------

let urgentes = [];
const cabe = () => nota.offsetTop + nota.offsetHeight <= nota.parentNode.offsetHeight - 8;

/** Lo primero que hay que gastar. Si no cabe todo, dice cuántos más hay. */
function ajustarNota() {
  if (pantallaInicio.hidden) return;
  const vacia = !articulos().length;
  nota.className = `papelito ${vacia ? 'vacia' : ''}`;
  nota.onclick = () => ir(vacia ? 'anadir' : 'caducan');
  if (vacia) {
    const texto = h('span', {}, 'Mete tu última compra y se llena sola.');
    nota.replaceChildren(h('b', {}, 'Tu cocina está vacía'), texto, h('i', {}, 'Empezar'));
    texto.hidden = !cabe();
    return;
  }
  for (let n = Math.min(4, urgentes.length); n >= 0; n--) {
    nota.replaceChildren(h('b', {}, urgentes.length ? 'Gasta primero' : 'Nada urgente'),
      ...urgentes.slice(0, n).map(({ p, fecha }) => h('span', {}, h('u', {}, p.name.split(' ')[0]), h('i', {}, cuando(fecha)))),
      ...(urgentes.length > n ? [h('span', {}, `y ${urgentes.length - n} más`)] : []));
    if (cabe()) return;
  }
}
new ResizeObserver(ajustarNota).observe(pantallaInicio);
document.fonts.ready.then(ajustarNota);

// ---------- Cambios de la casa sin enviar ----------

const ESPERA_MS = 2000; // lo normal es que salgan enseguida: no hace falta avisar
let reloj;
function mirarEnvios() {
  clearTimeout(reloj);
  reloj = setTimeout(async () => {
    const n = casaActual() ? await cuantosQuedan() : 0;
    faltanEnviar.hidden = !n;
    faltanEnviar.textContent = `${n} sin enviar`;
  }, ESPERA_MS);
}
alCambiarSincro(mirarEnvios);
alCambiar(mirarEnvios);

// ---------- Datos ----------

export function pintarInicio() {
  const todos = articulos();
  const enCasa = todos.filter((p) => p.quantity > 0 && !p.unplaced);
  const caduca = m.caducanPronto(todos);
  for (const s of m.ORDEN_SITIOS) {
    const n = enCasa.filter((p) => p.location === s).length;
    cuentas[s].textContent = cuentas[s].closest('.puerta') ? plural(n, 'producto') : n;
  }
  cuentas.total.textContent = enCasa.length;
  cuentas.caducan.textContent = caduca.total;
  cuentas.comprar.textContent = productos().filter((p) => m.enLista(p) && !p.ticked).length;
  // Un producto abierto y además con unidades cerradas sale una sola vez, con su primera fecha.
  urgentes = [...new Set([...caduca.abiertos.map((x) => x.p), ...caduca.cerrados])]
    .map((p) => ({ p, fecha: m.primeraCaducidad(p) }))
    .sort((a, b) => a.fecha.expiry.localeCompare(b.fecha.expiry));
  punto.hidden = !tocaCopia();
  ajustes.setAttribute('aria-label', punto.hidden ? 'Ajustes' : 'Ajustes. Conviene hacer una copia');
  pantallaInicio.querySelectorAll('.abre').forEach((x) => x.classList.remove('abre'));
  ajustarNota();
}
