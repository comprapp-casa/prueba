// Lista de la compra y modo compra.

import { h, boton, conAviso, campoNumero } from '../util/dom.js';
import { mensaje, hacer, elegir, avisar, camposBien, preguntar } from '../util/dialogo.js';
import { COMA, euros, leerApuntes, MAX_UNIDADES, plural, porNombre, simple, enCampo, errorPrecio, precioDeCampo } from '../util/texto.js';
import * as m from '../datos/modelo.js';
import { PASILLOS, ORDEN_PASILLOS, pasilloDe } from '../datos/clasificar.js';
import { productos, articulos, ajuste, guardar as guardarEn } from '../datos/estado.js';
import * as acciones from '../acciones.js';
import { compartirTexto } from '../servicios/compartir.js';
import { ir, refrescar } from '../navegacion.js';
import { abrirFormulario } from '../dialogos/producto.js';
import { abrirTicket } from '../dialogos/ticket.js';
import { pedirReparto } from '../dialogos/reparto.js';
import { apartado, filaProducto, grupo, miniatura } from './piezas.js';

const enLaLista = () => productos().filter(m.enLista).sort(porNombre);
const importe = (lista) => lista.reduce((t, p) => t + m.importeEstimado(p, m.cantidadLista(p)), 0);

/** El orden de los pasillos lo eliges en Ajustes; los que falten van al final. */
export function ordenPasillos() {
  const elegido = (ajuste('pasillos') ?? []).filter((p) => PASILLOS[p]);
  return [...elegido, ...ORDEN_PASILLOS.filter((p) => !elegido.includes(p))];
}

const porPasillos = (lista) =>
  ordenPasillos()
    .map((id) => ({ ...PASILLOS[id], id, productos: lista.filter((p) => pasilloDe(p) === id) }))
    .filter((g) => g.productos.length);

// ---------- Apuntar rápido ----------
// El campo se conserva entre refrescos para no perder lo escrito ni el teclado.

const campo = h('input', {
  type: 'text', placeholder: '3 tomates, pan…', 'aria-label': 'Apuntar en la lista', autocomplete: 'off', enterKeyHint: 'done',
});
const sugerencias = h('div', { class: 'sugerencias' });
const apuntador = h('form', { class: 'apuntar', onsubmit: (e) => { e.preventDefault(); apuntar(); } },
  campo, h('button', { class: 'primario', 'aria-label': 'Apuntar' }, '+'));

const leer = (texto) => leerApuntes(texto, (nombre) => productos().some((p) => simple(p.name) === simple(nombre)));

async function apuntar(apuntes = leer(campo.value)) {
  campo.focus();
  if (!apuntes.length) return;
  const mala = apuntes.find((a) => a.qty !== undefined && !(a.qty >= 1 && a.qty <= MAX_UNIDADES));
  if (mala) { mensaje(`«${mala.qty} ${mala.name}»: la cantidad va de 1 a ${MAX_UNIDADES}. Corrígela y vuelve a apuntar.`); return; }
  const escrito = campo.value;
  campo.value = '';
  sugerir();
  if (!(await acciones.apuntar(apuntes))) campo.value = escrito;
  campo.focus();
}

/** Sugiere para lo último que se está escribiendo: lo de antes de la coma se conserva. */
function sugerir() {
  const trozos = campo.value.split(COMA);
  const ultimo = leer(trozos.pop())[0];
  const buscado = simple(ultimo?.name);
  const lista = buscado.length < 2 ? [] : articulos().filter((p) => simple(p.name).includes(buscado)).sort(porNombre).slice(0, 6);
  sugerencias.replaceChildren(...lista.map((p) =>
    boton('', () => apuntar([...trozos.flatMap(leer), { ...ultimo, name: p.name }]), h('span', {}, p.name),
      h('small', {}, m.enLista(p) ? 'En la lista' : `Tienes ${p.quantity}`))));
}
campo.addEventListener('input', sugerir);

// ---------- Lista ----------

// Cambiar cantidad y precio en la propia fila. Se conserva entre refrescos, como el de apuntar.
let editor = null; // { id, el, alDia(p) }
const cerrarEditor = () => { editor = null; refrescar(); };
window.addEventListener('hashchange', () => { editor = null; });

const unidadDe = (p) => (p.varies ? p.price : m.precioUd(p));

function abrirEditor(p) {
  if (editor?.id === p.id) return cerrarEditor();
  // Siempre sobre lo que hay guardado ahora: la fila puede llevar abierta un rato.
  const cambiar = (cambio) => { const ahora = acciones.vigente(p); return ahora && hacer([guardarEn('productos', { ...ahora, ...cambio(ahora) }, ahora)]); };
  const cantidad = campoNumero({
    valor: m.cantidadLista(p), min: 1, nombre: `cantidad de ${p.name}`,
    alFijar: (n = 1) => { if (camposBien(cantidad.el)) cambiar(() => ({ listQty: n })); },
  });
  const precio = conAviso(h('input', {
    inputMode: 'decimal', value: enCampo(unidadDe(p)), placeholder: '0,00',
    onchange: () => {
      if (!precio.reportValidity()) return;
      cambiar((ahora) => { const nuevo = precioDeCampo(precio.value, unidadDe(ahora)); return nuevo === unidadDe(ahora) ? {} : { price: nuevo, priceUnits: undefined }; });
    },
  }), (x) => errorPrecio(x, unidadDe(p)));
  const renombrar = async () => {
    const nombre = await preguntar('Nombre', { valor: p.name, error: (x) => (x ? '' : 'Escribe un nombre.') });
    if (nombre) cambiar(() => ({ name: nombre }));
  };
  editor = {
    id: p.id,
    el: h('div', { class: 'l-editar' }, cantidad.el,
      h('label', {}, p.varies ? '€, a peso' : '€ cada uno', precio),
      boton('enlace', () => (p.freeText ? renombrar() : abrirFormulario(acciones.vigente(p))), p.freeText ? 'Cambiar el nombre' : 'Más')),
    alDia: (ahora) => {
      if (!cantidad.el.contains(document.activeElement) || document.activeElement.type === 'button') cantidad.poner(m.cantidadLista(ahora));
      if (document.activeElement !== precio) precio.value = enCampo(unidadDe(ahora));
    },
  };
  return refrescar();
}

/** conQuitar: en el modo compra no hay ✕, para no tocarla sin querer. */
function fila(p, conQuitar = true) {
  const n = m.cantidadLista(p);
  const abierto = editor?.id === p.id;
  if (abierto) editor.alDia(p);
  return h('article', { class: `fila ${p.ticked ? 'tachado' : ''}` },
    h('div', { class: 'l-linea' },
      h('button', { type: 'button', class: 'l-marca', 'aria-pressed': String(!!p.ticked), onclick: () => { navigator.vibrate?.(20); acciones.tachar(p); } },
        h('span', { class: 'casilla', 'aria-hidden': 'true' }, p.ticked ? '✓' : ''),
        miniatura(p, { ampliar: false }),
        h('span', {}, p.name, conQuitar && !p.freeText && h('small', {}, p.quantity ? `Tienes ${p.quantity}` : 'No queda'))),
      h('button', { type: 'button', class: 'l-cant', 'aria-expanded': String(abierto), 'aria-label': `Cambiar cantidad y precio de ${p.name}`, onclick: () => abrirEditor(p) },
        `×${n}`, h('small', {}, p.price === undefined ? '+ €' : euros(m.importeEstimado(p, n)))),
      conQuitar && h('button', { type: 'button', class: 'quitar', 'aria-label': `Quitar ${p.name} de la lista`, onclick: () => acciones.quitarDeLista(p) }, '✕')),
    abierto && editor.el);
}

async function compartir(pendientes) {
  const grupos = porPasillos(pendientes).map((g) =>
    [`${g.icono} ${g.nombre}`, ...g.productos.map((p) => `☐ ${p.name}${m.cantidadLista(p) > 1 ? ` ×${m.cantidadLista(p)}` : ''}`)].join('\n'));
  const total = importe(pendientes);
  const texto = [`🛒 Lista de la compra (${pendientes.length})`, ...grupos, ...(total ? [`Total estimado: ${euros(total)}`] : [])].join('\n\n');
  const resultado = await compartirTexto('Lista de la compra', texto);
  if (resultado === 'copiado') mensaje('Lista copiada. Pégala donde quieras.');
  if (resultado === 'nada') avisar(texto, 'Copia la lista');
}

/** Al terminar: con ticket (precios reales) o tal cual está la lista. */
export async function terminarCompra() {
  const lista = acciones.tachados();
  if (!lista.length) return mensaje('Aún no has tachado nada.');
  const opcion = await elegir('Terminar la compra', [
    ['ticket', 'Tengo el ticket', 'Lo más exacto: precios reales y nada duplicado'],
    ['lista', 'Guardarlo todo en casa', `${plural(lista.length, 'producto')}, ${euros(importe(lista))}`],
    ['quitar', 'Solo quitar lo tachado', 'No se suma a casa ni a Gastos'],
  ]);
  if (opcion === 'ticket') return abrirTicket();
  if (opcion === 'quitar') { await acciones.quitarTachados(); return ir('lista'); }
  if (opcion === 'lista') {
    const datos = await pedirReparto('Guardar la compra', importe(lista), {}, 'Guardar');
    if (!datos) return undefined;
    await acciones.guardarTachados(datos);
    ir('lista');
  }
  return undefined;
}

const cuenta = (todos) => {
  const sinPrecio = todos.filter((p) => p.price === undefined).length;
  return `Llevas ${euros(importe(todos.filter((p) => p.ticked)))} de unos ${euros(importe(todos))}${sinPrecio ? `, ${sinPrecio} sin precio` : ''}`;
};
const pasillos = (lista, pintarFila) => porPasillos(lista).map((g) => [apartado(g.nombre), g.productos.map(pintarFila)]);

export function lista() {
  const todos = enLaLista();
  const pendientes = todos.filter((p) => !p.ticked);
  const hechos = todos.filter((p) => p.ticked);
  const faltan = articulos().filter((p) => p.quantity === 0 && !m.enLista(p)).sort(porNombre);
  return {
    titulo: pendientes.length ? `${pendientes.length === 1 ? 'Falta' : 'Faltan'} ${plural(pendientes.length, 'cosa')}` : todos.length ? 'Ya está todo' : 'Lista vacía',
    subtitulo: todos.length ? cuenta(todos) : 'Escribe aquí lo que necesites. Los productos esenciales entran solos cuando queda poco.',
    contenido: [
      apuntador, sugerencias,
      h('div', { class: 'botonera' },
        todos.length > 0 && boton('', () => ir('compra'), 'Modo compra'),
        boton('', abrirTicket, 'Ticket'),
        pendientes.length > 0 && boton('', () => compartir(pendientes), 'Compartir')),
      pasillos(pendientes, (p) => fila(p)),
      hechos.length > 0 && [apartado(`En el carro, ${hechos.length}`), hechos.map((p) => fila(p))],
      faltan.length > 0 && grupo({ id: 'falta', titulo: 'Se ha acabado', cuenta: faltan.length, plegadoAlPrincipio: true },
        porPasillos(faltan).map((g) => [h('h3', { class: 'subgrupo' }, g.nombre),
          g.productos.map((p) => filaProducto(p, { columna: false, extra: h('button', { type: 'button', class: 'f-boton', 'aria-label': `Apuntar ${p.name}`, onclick: (e) => { e.stopPropagation(); acciones.ponerEnLista(p); } }, 'Apuntar') }))])),
    ],
    barra: hechos.length > 0 && h('div', { class: 'barra' }, boton('primario', terminarCompra, 'Terminar la compra')),
  };
}

// ---------- Modo compra: letra grande y un solo toque ----------

export function compra() {
  const todos = enLaLista();
  const pendientes = todos.filter((p) => !p.ticked);
  const hechos = todos.filter((p) => p.ticked);
  const sinPrecio = hechos.filter((p) => p.price === undefined).length;
  return {
    titulo: pendientes.length ? `Te ${pendientes.length === 1 ? 'falta' : 'faltan'} ${pendientes.length}` : todos.length ? 'Lo llevas todo' : 'Lista vacía',
    subtitulo: todos.length ? `${'wakeLock' in navigator ? 'La pantalla no se apaga. ' : ''}Toca para tachar. Toca la cantidad para cambiarla, y el precio.` : 'No hay nada apuntado.',
    contenido: h('div', { class: 'granel' },
      pasillos(pendientes, (p) => fila(p, false)),
      hechos.length > 0 && [apartado(`En el carro, ${hechos.length}`), hechos.map((p) => fila(p, false))]),
    barra: h('div', { class: 'barra' },
      h('p', {}, `En el carro, ${euros(importe(hechos))}${sinPrecio ? ` y ${sinPrecio} sin precio` : ''}`),
      boton('primario', terminarCompra, 'Terminar')),
  };
}
