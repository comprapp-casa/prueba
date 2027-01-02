// Gastos: por mes o por día, en qué se va el dinero, lo tirado y cómo cambian los precios.

import { h, boton, selector, pista } from '../util/dom.js';
import { dibujo, icono } from '../util/dibujos.js';
import { hacer, confirmar, ventana } from '../util/dialogo.js';
import { hoy, larga, mesCorto, moverMes, nombreMes } from '../util/fechas.js';
import { euros, plural, comparable } from '../util/texto.js';
import * as m from '../datos/modelo.js';
import { articulos, bajas, compras, guardar, borrar } from '../datos/estado.js';
import { ir, refrescar } from '../navegacion.js';
import { pedirReparto } from '../dialogos/reparto.js';
import { corregirCompra } from '../dialogos/compra.js';
import { abrirTicket } from '../dialogos/ticket.js';
import { apartado, miniatura, opcion, vacio } from './piezas.js';

const MESES_VISIBLES = 6;
let mes = hoy().slice(0, 7);
let vista = 'meses';
let dia = null;

const suma = (lista, fn) => lista.reduce((t, x) => t + fn(x), 0);
const deMes = (lista, cual) => lista.filter((x) => x.date.startsWith(cual));
const gastoDelMes = (cual = hoy().slice(0, 7)) => suma(deMes(compras(), cual), m.miParte);

// ---------- Gráfico ----------

/** Un tope redondo (1, 2 o 5 seguido de ceros) para que el eje se lea bien. */
function tope(maximo) {
  if (maximo <= 0) return 10;
  const base = 10 ** Math.floor(Math.log10(maximo));
  return [1, 2, 5, 10].find((n) => n * base >= maximo) * base;
}
const eje = (n) => (n >= 10 || n === 0 ? `${Math.round(n)} €` : `${n.toFixed(1).replace('.', ',')} €`);

/** barras: [{ texto, nombre, valor, elegida, alTocar }] */
function grafico(titulo, barras, clase = '') {
  const maximo = tope(Math.max(...barras.map((b) => b.valor)));
  return h('div', { class: `grafico ${clase}`, role: 'group', 'aria-label': titulo },
    h('div', { class: 'g-eje', 'aria-hidden': 'true' }, [maximo, maximo / 2, 0].map((n) => h('span', {}, eje(n)))),
    h('div', { class: 'g-barras' }, barras.map((b) =>
      h('button', {
        type: 'button', 'aria-pressed': String(b.elegida), 'aria-label': `${b.nombre}: ${euros(b.valor)}`, onclick: b.alTocar,
      },
        h('span', { class: 'g-zona' },
          b.elegida && h('span', { class: 'g-valor' }, euros(b.valor)),
          h('span', { class: 'g-barra', style: `height:${b.valor > 0 ? Math.max(2, (b.valor / maximo) * 82) : 0}%` })),
        h('span', { class: 'g-texto' }, b.texto)))));
}

const graficoMeses = () =>
  grafico('Gasto por mes', Array.from({ length: MESES_VISIBLES }, (_, i) => {
    const cual = moverMes(hoy().slice(0, 7), i - MESES_VISIBLES + 1);
    return { texto: mesCorto(cual), nombre: nombreMes(cual), valor: gastoDelMes(cual), elegida: cual === mes, alTocar: () => { mes = cual; refrescar(); } };
  }));

function graficoDias() {
  const [a, n] = mes.split('-').map(Number);
  const dias = new Date(a, n, 0).getDate();
  return grafico(`Gasto por día en ${nombreMes(mes)}`, Array.from({ length: dias }, (_, i) => {
    const fecha = `${mes}-${String(i + 1).padStart(2, '0')}`;
    return {
      texto: i === 0 || (i + 1) % 5 === 0 ? String(i + 1) : '', nombre: larga(fecha),
      valor: suma(compras().filter((c) => c.date === fecha), m.miParte),
      elegida: dia === fecha, alTocar: () => { dia = dia === fecha ? null : fecha; refrescar(); },
    };
  }), 'dias');
}

// ---------- Resumen del mes ----------

function selectorMes() {
  const cambiar = (n) => { mes = moverMes(mes, n); dia = null; refrescar(); };
  return h('div', { class: 'mes' },
    h('button', { type: 'button', 'aria-label': 'Mes anterior', onclick: () => cambiar(-1) }, '‹'),
    h('strong', {}, nombreMes(mes)),
    h('button', { type: 'button', 'aria-label': 'Mes siguiente', disabled: mes >= hoy().slice(0, 7), onclick: () => cambiar(1) }, '›'));
}

function comparacion(total) {
  const anterior = gastoDelMes(moverMes(mes, -1));
  if (!anterior) return null;
  const pct = Math.round(((total - anterior) / anterior) * 100);
  const enCurso = mes === hoy().slice(0, 7) ? ' (mes sin terminar)' : '';
  return h('span', { class: `${pct > 0 ? 'sube' : pct < 0 ? 'baja' : ''}` },
    `${pct > 0 ? '▲' : pct < 0 ? '▼' : '='} ${Math.abs(pct)} % frente a ${mesCorto(moverMes(mes, -1))}${enCurso}`);
}

function dondeSeVa(delMes) {
  const totales = new Map();
  for (const c of delMes) {
    const total = m.totalCompra(c);
    const proporcion = total ? m.miParte(c) / total : 0;
    for (const l of c.lines) {
      const importe = m.importeLinea(l) * proporcion;
      if (importe <= 0) continue;
      const clave = comparable(l.name);
      totales.set(clave, { nombre: l.name, total: (totales.get(clave)?.total ?? 0) + importe });
    }
  }
  return [...totales.values()].sort((a, b) => b.total - a.total).slice(0, 5);
}

const linea = (nombre, detalle, valor, cual = dibujo(nombre)) => h('div', { class: 'linea' },
  cual, h('span', {}, nombre, detalle && h('small', {}, detalle)), h('span', {}, valor));

/** Productos cuyo último precio es distinto del anterior. */
function preciosCambiados() {
  const cambios = articulos()
    .filter((p) => !p.varies) // a peso, pagar más puede ser solo llevar más
    .map((p) => {
      const precios = m.historialPrecios(p, compras());
      const ultimo = precios.at(-1);
      const previo = precios.findLast((x) => x.price !== ultimo?.price);
      return ultimo && previo ? { p, ultimo, previo, pct: Math.round((ultimo.price / previo.price - 1) * 100) } : null;
    })
    .filter((c) => c && c.pct !== 0)
    .sort((a, b) => b.ultimo.date.localeCompare(a.ultimo.date))
    .slice(0, 6);
  return cambios;
}

/** En qué se va el dinero del mes, lo que se ha tirado y los precios que han cambiado. */
export function detalle() {
  const delMes = deMes(compras(), mes);
  const primeros = dondeSeVa(delMes);
  const tirado = deMes(bajas(), mes).sort((a, b) => b.date.localeCompare(a.date));
  const valor = suma(tirado, (b) => (b.price ?? 0) * b.qty);
  const cambios = preciosCambiados();
  return {
    titulo: 'En qué se va',
    subtitulo: `${nombreMes(mes)}: ${plural(delMes.length, 'compra')}${delMes.length ? `, ${euros(suma(delMes, m.miParte) / delMes.length)} de media` : ''}.`,
    contenido: [
      primeros.length > 0 && [apartado('Donde más gastas'), primeros.map((x) => linea(x.nombre, '', euros(x.total)))],
      apartado(`Lo que se ha tirado${valor ? `, ${euros(valor)}` : ''}`),
      tirado.length ? tirado.slice(0, 20).map((b) => linea(b.name, '', `×${b.qty}`)) : vacio('Nada este mes. Cuando algo se estropee, usa «Lo he tirado» en el producto para llevar la cuenta.'),
      cambios.length > 0 && [apartado('Precios que han cambiado'), cambios.map(({ p, ultimo, previo, pct }) =>
        linea(p.name, `antes ${euros(previo.price)}`, [`${euros(ultimo.price)} `, h('b', { class: pct > 0 ? 'sube' : 'baja' }, `${pct > 0 ? '+' : '−'}${Math.abs(pct)} %`)], miniatura(p)))],
    ],
  };
}

// ---------- Compras ----------

function cambiarReparto(c) {
  const { name, split, mine, ...resto } = c;
  return pedirReparto('Nombre y reparto', m.totalCompra(c), c, 'Guardar', {
    exacto: c.lines.every((l) => l.price !== undefined),
    guardar: (datos) => hacer([guardar('compras', { ...resto, ...datos }, c)], 'Compra actualizada'),
  });
}

async function eliminarCompra(c) {
  if (!(await confirmar('Se quitará de Gastos. Lo que tienes en casa no cambia.', { titulo: '¿Eliminar esta compra?', aceptar: 'Eliminar', peligro: true }))) return;
  await hacer([borrar('compras', c.id)], 'Compra eliminada');
}

const nombreDe = (c) => c.name ?? 'Compra';

function verCompra(c) {
  const total = m.totalCompra(c);
  const mia = m.miParte(c);
  const y = (fn) => () => { v.cerrar(); fn(c); };
  const v = ventana({
    titulo: nombreDe(c),
    cuerpo: h('div', { class: 'pila' },
      pista(larga(c.date)),
      h('div', {},
        c.lines.map((l) => linea(l.name, l.discount ? 'Descuento' : `${l.qty}${l.units > 1 ? `, trae ${l.units}` : ''}`,
          l.price === undefined ? 'sin precio' : euros(m.importeLinea(l)), l.discount ? icono('moneda') : dibujo(l.name))),
        h('div', { class: 'linea' }, h('b', {}, 'Total'), h('b', {}, euros(total))),
        mia !== total && h('div', { class: 'linea' }, h('b', {}, 'Tu parte'), h('b', {}, euros(mia))))),
    pie: [boton('', y(corregirCompra), 'Corregir'), boton('', y(cambiarReparto), 'Repartir'), boton('peligro', y(eliminarCompra), 'Eliminar')],
  });
}

function filaCompra(c) {
  const sinPrecio = c.lines.filter((l) => l.price === undefined).length;
  return opcion(nombreDe(c), [
    larga(c.date), plural(c.lines.length, 'línea'),
    m.miParte(c) !== m.totalCompra(c) && 'tu parte', sinPrecio > 0 && `${sinPrecio} sin precio`,
  ].filter(Boolean).join(', '), () => verCompra(c), { dibujo: 'ticket', valor: euros(m.miParte(c)) });
}

export function gastos() {
  if (!compras().length && !bajas().length) {
    return {
      titulo: 'Gastos',
      contenido: [
        vacio('Aquí verás cuánto llevas gastado en el súper. Se apunta solo al meter un ticket o al terminar una compra.'),
        boton('primario', abrirTicket, 'Meter un ticket')],
    };
  }
  if (vista === 'dias' && dia && !dia.startsWith(mes)) dia = null;
  const delMes = deMes(compras(), mes);
  const visibles = delMes
    .filter((c) => vista !== 'dias' || !dia || c.date === dia)
    .sort((a, b) => b.date.localeCompare(a.date));
  const total = suma(delMes, m.miParte);
  return {
    titulo: 'Gastos',
    contenido: [
      selectorMes(),
      h('p', { class: 'cifra' }, euros(total)),
      h('p', { class: 'cambio' }, comparacion(total) ?? plural(delMes.length, 'compra')),
      selector([['meses', 'Por meses'], ['dias', 'Por días']], vista, (v) => { vista = v; dia = null; refrescar(); }),
      vista === 'meses' ? graficoMeses() : graficoDias(),
      opcion('En qué se va el dinero', 'Lo que más gastas, lo tirado y los precios que cambian', () => ir('detalle')),
      apartado(vista === 'dias' && dia ? larga(dia) : 'Compras del mes'),
      visibles.map(filaCompra),
      !visibles.length && vacio('No hay compras en estas fechas.'),
    ],
  };
}
