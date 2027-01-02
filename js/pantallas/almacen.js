// Lo que hay en casa: los cuatro sitios, todo junto, lo que caduca, el buscador y las categorías.

import { h, boton, selector } from '../util/dom.js';
import { hacer, preguntar } from '../util/dialogo.js';
import { plural, porNombre, simple } from '../util/texto.js';
import * as m from '../datos/modelo.js';
import { articulos, categorias as todasLasCategorias, guardar, borrar, guardarProducto } from '../datos/estado.js';
import { estaPlegado, ir, plegar, refrescar } from '../navegacion.js';
import { abrirFormulario } from '../dialogos/producto.js';
import { apartado, conDias, filaAbierto, filaProducto, grupo, vacio } from './piezas.js';

// ---------- Categorías ----------

const SIN_ORDEN = Number.MAX_SAFE_INTEGER;
const categoriasDe = (sitio) =>
  todasLasCategorias()
    .filter((c) => c.location === sitio)
    .sort((a, b) => (a.order ?? SIN_ORDEN) - (b.order ?? SIN_ORDEN) || a.name.localeCompare(b.name, 'es'));

function moverCategoria(sitio, categoria, salto) {
  const lista = categoriasDe(sitio);
  const i = lista.findIndex((c) => c.id === categoria.id);
  [lista[i], lista[i + salto]] = [lista[i + salto], lista[i]];
  return hacer(lista.map((c, order) => guardar('categorias', { ...c, order })));
}

async function renombrarCategoria(sitio, categoria) {
  const nombre = await preguntar(`Categoría «${categoria.name}»`, {
    valor: categoria.name,
    ayuda: 'Déjalo vacío para quitar la categoría. Los productos no se borran.',
  });
  if (nombre === null || nombre === categoria.name) return;
  const clave = m.claveCategoria(categoria.name);
  const afectados = articulos().filter((p) => p.location === sitio && m.claveCategoria(p.category) === clave);
  const id = m.idCategoria(sitio, nombre);
  await hacer([
    borrar('categorias', categoria.id),
    ...(nombre ? [guardar('categorias', { ...categoria, id, name: nombre })] : []),
    ...afectados.map((p) => guardarProducto({ ...p, category: nombre || undefined })),
  ], nombre ? `«${categoria.name}» → «${nombre}»` : `Categoría «${categoria.name}» quitada`);
}

/** Ordenar las categorías de cada sitio, cambiarles el nombre o quitarlas. */
let sitioElegido = 'nevera';
export function categorias() {
  const lista = categoriasDe(sitioElegido);
  const cuantos = (c) => articulos().filter((p) => p.location === sitioElegido && p.quantity > 0 && m.claveCategoria(p.category) === m.claveCategoria(c.name)).length;
  return {
    titulo: 'Categorías',
    subtitulo: 'En este orden salen dentro de cada sitio.',
    contenido: [
      selector(m.ORDEN_SITIOS.map((s) => [s, m.SITIOS[s].nombre]), sitioElegido, (s) => { sitioElegido = s; refrescar(); }, 'sitios'),
      !lista.length && vacio('Aquí no hay categorías. Se crean al ponerle una a un producto.'),
      lista.map((c, i) => h('div', { class: 'orden' },
        h('button', { type: 'button', onclick: () => renombrarCategoria(sitioElegido, c) }, c.name, h('small', {}, `${plural(cuantos(c), 'producto')}. Toca para cambiar`)),
        h('button', { type: 'button', class: '', 'aria-label': `Subir ${c.name}`, disabled: i === 0, onclick: () => moverCategoria(sitioElegido, c, -1) }, '↑'),
        h('button', { type: 'button', class: '', 'aria-label': `Bajar ${c.name}`, disabled: i === lista.length - 1, onclick: () => moverCategoria(sitioElegido, c, 1) }, '↓'))),
    ],
  };
}

// ---------- Por categorías o por fecha ----------

let porFecha = false;
const enCasa = (sitio) => articulos().filter((p) => p.quantity > 0 && !p.unplaced && (!sitio || p.location === sitio)).sort(porNombre);
const SIN_FECHA = '9999';
const primero = (p) => m.primeraCaducidad(p)?.expiry ?? SIN_FECHA;
const ordenados = (lista) => [...lista].sort((a, b) => primero(a).localeCompare(primero(b)));
const verPor = (fecha) => { porFecha = fecha; refrescar(); };

/** [{ id, nombre, productos }], con las vacías y, al final, lo que no tiene categoría. */
function porCategorias(sitio, productos) {
  const grupos = categoriasDe(sitio).map((c) => ({
    id: `cat:${c.id}`, nombre: c.name, category: c.name,
    productos: productos.filter((p) => m.claveCategoria(p.category) === m.claveCategoria(c.name)),
  }));
  const puestos = new Set(grupos.flatMap((g) => g.productos));
  const sueltos = productos.filter((p) => !puestos.has(p));
  return sueltos.length ? [...grupos, { id: `cat:${sitio}:`, nombre: 'Sin categoría', productos: sueltos }] : grupos;
}

export const almacen = (sitio) => () => {
  const productos = enCasa(sitio);
  const grupos = porCategorias(sitio, productos);
  const columna = productos.some(conDias);
  const anadir = (category) => abrirFormulario(null, { location: sitio, category });
  const algunoCerrado = grupos.some((g) => estaPlegado(g.id));
  return {
    titulo: m.SITIOS[sitio].nombre,
    contenido: [
      h('div', { class: 'utiles' },
        grupos.length > 0 && boton('enlace', () => verPor(!porFecha), porFecha ? 'Por categoría' : 'Por fecha'),
        grupos.length > 0 && !porFecha && boton('enlace', () => { grupos.forEach((g) => plegar(g.id, !algunoCerrado)); refrescar(); }, algunoCerrado ? 'Abrir grupos' : 'Plegar grupos'),
        boton('enlace', () => anadir(), 'Añadir')),
      !productos.length && vacio('Aún no hay nada aquí. Con «Añadir» metes lo primero.'),
      porFecha ? ordenados(productos).map((p) => filaProducto(p, { columna }))
        : grupos.map((g) => grupo({ id: g.id, titulo: g.nombre, cuenta: g.productos.length, mas: () => anadir(g.category) },
          g.productos.map((p) => filaProducto(p, { columna })),
          !g.productos.length && h('p', { class: 'g-vacio' }, 'Vacía'))),
    ],
  };
};

export function todo() {
  const productos = enCasa();
  return {
    titulo: productos.length ? `${plural(productos.length, 'producto')} en casa` : 'Nada en casa',
    contenido: productos.length ? [
      selector([[false, 'Por categoría'], [true, 'Por fecha']], porFecha, verPor),
      m.ORDEN_SITIOS.map((s) => {
        const suyos = productos.filter((p) => p.location === s);
        return suyos.length > 0 && [
          h('h2', { class: 'sitio-titulo' }, `${m.SITIOS[s].nombre}, ${suyos.length}`),
          porFecha ? ordenados(suyos).map((p) => filaProducto(p))
            : porCategorias(s, suyos).filter((g) => g.productos.length).map((g) => [
              h('h3', { class: 'subgrupo' }, g.nombre, h('small', {}, String(g.productos.length))), g.productos.map((p) => filaProducto(p))]),
        ];
      }),
    ] : [vacio('Aquí verás todo lo que tienes, sitio por sitio.'), boton('primario', () => ir('anadir'), 'Añadir lo primero')],
  };
}

export function caducan() {
  const todos = articulos();
  const { cerrados, total } = m.caducanPronto(todos);
  const pronto = new Set(cerrados.map((p) => p.id));
  const semana = m.caducanPronto(todos, m.DIAS_SEMANA).cerrados.filter((p) => !pronto.has(p.id));
  const abiertos = todos.filter((p) => !p.unplaced).flatMap((p) => p.opened.map((u) => ({ p, u }))).sort((a, b) => a.u.expiry.localeCompare(b.u.expiry));
  const fila = (p) => filaProducto(p, { conSitio: true });
  return {
    titulo: total ? `${plural(total, 'cosa')} para gastar ya` : 'Nada urgente',
    contenido: [
      abiertos.length > 0 && [apartado('Abiertos'), abiertos.map(({ p, u }) => filaAbierto(p, u))],
      apartado(`Sin abrir, en ${m.DIAS_PRONTO} días o menos`),
      cerrados.length ? cerrados.map(fila) : vacio(`Nada sin abrir caduca en los próximos ${m.DIAS_PRONTO} días.`),
      semana.length > 0 && [apartado('Esta semana'), semana.map(fila)],
      total > 0 && boton('primario fin', () => ir('receta'), 'Cocinar con esto'),
    ],
  };
}

const MAX_RESULTADOS = 40;
export function buscar({ busqueda }) {
  const buscado = simple(busqueda);
  const lista = buscado ? articulos().filter((p) => simple(p.name).includes(buscado) || simple(p.category).includes(buscado)).sort(porNombre) : [];
  return {
    titulo: 'Buscar',
    buscador: true,
    contenido: [
      !buscado && vacio('Busca en toda la casa, también lo que se ha acabado o está por ubicar.'),
      buscado && !lista.length && vacio(`Aquí no hay nada con «${busqueda.trim()}».`),
      lista.slice(0, MAX_RESULTADOS).map((p) => filaProducto(p, { conSitio: true })),
      lista.length > MAX_RESULTADOS && vacio(`Y ${lista.length - MAX_RESULTADOS} más. Escribe algo más para encontrarlos.`),
    ],
  };
}
