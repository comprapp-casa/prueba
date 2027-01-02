// Piezas que se repiten en varias pantallas: la fila de un producto, los grupos que se pliegan y sus dibujos.

import { h, boton } from '../util/dom.js';
import { dibujo, icono } from '../util/dibujos.js';
import { ventana, elegir } from '../util/dialogo.js';
import { corta, diasHasta } from '../util/fechas.js';
import { plural } from '../util/texto.js';
import * as m from '../datos/modelo.js';
import * as acciones from '../acciones.js';
import { estaPlegado, plegar, refrescar } from '../navegacion.js';
import { abrirFormulario } from '../dialogos/producto.js';
import { abrirMover } from '../dialogos/mover.js';

export const vacio = (texto) => h('p', { class: 'vacio' }, texto);
export const apartado = (texto) => h('h2', { class: 'apartado' }, texto);

/** La foto del producto (se amplía al tocarla) o, si no tiene o prefiere el dibujo, su dibujo. */
export function miniatura(p, { ampliar = true } = {}) {
  if (!m.conFoto(p)) return h('span', { class: 'mini', 'aria-hidden': 'true' }, dibujo(p.name));
  // Una foto del catálogo puede no cargar sin conexión: entonces, el dibujo.
  const foto = h('img', { src: p.image, alt: '', loading: 'lazy', onerror: () => foto.parentNode?.replaceWith(h('span', { class: 'mini', 'aria-hidden': 'true' }, dibujo(p.name))) });
  return ampliar
    ? h('button', { type: 'button', class: 'mini', 'aria-label': `Ver la foto de ${p.name}`, onclick: (e) => { e.stopPropagation(); e.preventDefault(); verFoto(p); } }, foto)
    : h('span', { class: 'mini' }, foto);
}

function verFoto(p) {
  const v = ventana({ titulo: p.name, clase: 'foto', cuerpo: h('div', { class: 'pila' },
    h('img', { src: p.image, alt: `Foto de ${p.name}` }),
    boton('', () => { v.cerrar(); abrirFormulario(p); }, 'Ver el producto')) });
}

/** Fila con dibujo que lleva a algún sitio o hace algo. */
export const opcion = (texto, detalle, fn, { dibujo: cual, valor } = {}) =>
  boton('opcion', fn, cual && icono(cual), h('span', {}, texto, detalle && h('small', {}, detalle)), valor && h('b', {}, valor));

// ---------- Cuánto queda ----------

async function pedirNivel(p, unidad) {
  const granel = !!p.bulk && !unidad;
  const nivel = await elegir(`¿Cuánto queda de ${p.name}?`, [
    ...m.NIVELES.map((n) => [n, m.textoNivel(n, granel)]),
    ['fin', 'Gastado'],
  ], unidad && `Abierto el ${corta(unidad.openedAt)}`);
  if (nivel === 'fin') await (unidad ? acciones.terminarAbierto(p, unidad) : acciones.gastarUnidades(p));
  else if (nivel) await acciones.cambiarNivel(p, nivel, unidad);
}

/** Los tres cuadraditos. Al tocarlos se elige cuánto queda. */
export function botonNivel(p, unidad) {
  const nivel = (unidad ?? p).level ?? 'lleno';
  return h('button', {
    type: 'button', class: `nivel ${nivel}`,
    'aria-label': `${unidad ? 'Abierto' : 'Queda'}: ${m.textoNivel(nivel, !!p.bulk && !unidad)}. Cambiar`,
    onclick: (e) => { e.stopPropagation(); pedirNivel(p, unidad); },
  }, h('span', { 'aria-hidden': 'true' }, h('i'), h('i'), h('i')));
}

// ---------- Días ----------

const LEJOS = 20; // con más días, la columna se queda vacía y se dice debajo del nombre

/** Lo que falta hasta una fecha, en pocas letras. Una orientativa que ya pasó no dice «pasado». */
export function cuando({ expiry, approx }) {
  const d = diasHasta(expiry);
  if (d < 0) return approx ? 'Aprox.' : 'Pasado';
  if (d < 2) return d ? 'mañana' : 'hoy';
  return d <= 60 ? `${d} días` : d <= 365 ? `${Math.round(d / 30)} meses` : 'más de un año';
}

function columnaDias(fecha) {
  const d = fecha ? diasHasta(fecha.expiry) : Infinity;
  const texto = d <= LEJOS ? cuando(fecha) : '';
  return h('span', { class: `f-dias ${d <= m.DIAS_PRONTO ? 'pronto' : ''}` }, d <= 1 && texto !== 'Aprox.' ? h('b', {}, texto) : texto);
}

export const conDias = (p) => { const c = m.primeraCaducidad(p); return !!c && diasHasta(c.expiry) <= LEJOS; };

// ---------- Filas ----------

let tocada = null; // la fila que enseña sus botones
export const soltarFila = () => { tocada = null; };

function fila({ clave, p, nota, niveles, cantidad, dias, botones, extra }) {
  const abierta = tocada === clave;
  const alternar = () => { tocada = abierta ? null : clave; refrescar(); };
  return h('article', { class: 'fila' },
    h('div', { class: 'f-linea', onclick: alternar },
      miniatura(p),
      h('div', { class: 'f-centro' },
        h('button', { type: 'button', class: 'f-info', 'aria-expanded': String(abierta), onclick: (e) => { e.stopPropagation(); alternar(); } },
          p.name, nota && h('small', {}, nota)),
        niveles.length > 0 && h('div', { class: 'niveles' }, niveles)),
      cantidad && h('span', { class: 'f-cant' }, cantidad),
      dias, extra),
    abierta && h('div', { class: 'acciones' }, botones.filter(Boolean).map(([texto, fn]) => boton('b', fn, texto))));
}

const enSitio = (p) => (p.unplaced ? 'Por ubicar' : m.SITIOS[p.location].nombre);
const botonLista = (p) => [m.enLista(p) ? 'Quitar de la lista' : 'A la lista', () => acciones.alternarLista(p)];

/** Fila de un producto. conSitio: dice dónde está. columna: false si aquí nadie tiene fecha cercana. extra: un botón a la derecha. */
export function filaProducto(p, { conSitio = false, columna = true, extra } = {}) {
  const fecha = m.primeraCaducidad(p);
  const fechas = new Set([...p.lots, ...p.opened].map((x) => x.expiry));
  const nota = [
    conSitio && enSitio(p),
    !p.quantity && 'no queda',
    fecha && diasHasta(fecha.expiry) > LEJOS && cuando(fecha),
    fechas.size > 1 && 'varias fechas',
    m.pocoStock(p) && 'queda poco',
    p.pending && 'sin completar',
    m.enLista(p) && 'en la lista',
  ].filter(Boolean).join(', ');
  return fila({
    clave: p.id, p, extra,
    nota: nota && nota[0].toUpperCase() + nota.slice(1),
    niveles: [...p.opened.map((u) => botonNivel(p, u)), ...(m.cerradas(p) && m.llevaNivel(p) ? [botonNivel(p)] : [])],
    cantidad: p.quantity ? `×${p.quantity}` : '–',
    dias: columna && columnaDias(fecha),
    botones: [
      p.quantity > 0 && ['Gastar 1', () => acciones.gastarUnidades(p, 1, { abiertasPrimero: true })],
      [p.quantity ? 'Añadir 1' : 'He comprado 1', () => acciones.sumarUnidades(p)],
      botonLista(p),
      p.location === 'congelador' && !p.unplaced && m.cerradas(p) > 0 && ['A la nevera', () => (m.cerradas(p) > 1 ? abrirMover(p, 'nevera') : acciones.moverUnidades(p, 'nevera', 1))],
      ['Más', () => abrirFormulario(p)],
    ],
  });
}

/** Fila de una unidad abierta, en «Caducan». */
export function filaAbierto(p, unidad) {
  return fila({
    clave: `${p.id}/${p.opened.indexOf(unidad)}`, p,
    nota: `${enSitio(p)}, abierto el ${corta(unidad.openedAt)}`,
    niveles: [botonNivel(p, unidad)],
    dias: columnaDias(unidad),
    botones: [
      ['Gastado', () => acciones.terminarAbierto(p, unidad)],
      ['Lo he tirado', () => acciones.tirar(p, unidad)],
      p.location === 'despensa' && ['A la nevera', () => acciones.abiertoALaNevera(p, unidad)],
      botonLista(p),
      ['Más', () => abrirFormulario(p)],
    ],
  });
}

/** Grupo que se pliega y se acuerda de cómo estaba. mas: lo que hace su botón +. */
export function grupo({ id, titulo, cuenta, mas, plegadoAlPrincipio = false }, ...contenido) {
  const clave = plegadoAlPrincipio ? `ver:${id}` : id;
  const el = h('details', { class: 'grupo', open: estaPlegado(clave) === plegadoAlPrincipio, ontoggle: () => plegar(clave, el.open === plegadoAlPrincipio) },
    h('summary', {},
      h('span', { class: 'g-titulo' }, titulo),
      h('span', { class: 'g-cuenta', 'aria-label': plural(cuenta, 'producto') }, String(cuenta)),
      mas && h('button', { type: 'button', class: 'g-mas', 'aria-label': `Añadir a ${titulo}`, onclick: (e) => { e.preventDefault(); mas(); } }, '+')),
    contenido);
  return el;
}
