// Cocinar con lo que tengo: prepara el texto para pedir recetas a una IA.

import { h, boton, campoNumero } from '../util/dom.js';
import { mensaje, avisar } from '../util/dialogo.js';
import { textoQuedan } from '../util/fechas.js';
import { plural, simple } from '../util/texto.js';
import { textoLote } from '../datos/caducidades.js';
import * as m from '../datos/modelo.js';
import { articulos, ajuste, ponerAjuste } from '../datos/estado.js';
import { comida, diasDe, porUrgencia, textoRecetas } from '../servicios/ia.js';
import { compartirTexto, copiar } from '../servicios/compartir.js';
import { ir, refrescar } from '../navegacion.js';
import { grupo, miniatura, vacio } from './piezas.js';

const marcas = new Map(); // lo que marcas a mano, mientras la app está abierta

const dias = () => ajuste('recetaDias', m.DIAS_PRONTO);
const marcado = (p) => marcas.get(p.id) ?? (diasDe(p) !== null && diasDe(p) <= dias());
const texto = () => textoRecetas(articulos(), new Set(comida(articulos()).filter(marcado).map((p) => p.id)));

async function enviar(forma) {
  const t = texto();
  if (!t) return mensaje('Todavía no hay comida apuntada en casa.');
  const resultado = forma === 'copiar' ? ((await copiar(t)) ? 'copiado' : 'nada') : await compartirTexto('Receta con lo que tengo', t);
  if (resultado === 'copiado') mensaje('Copiado. Pégalo en Gemini, ChatGPT o la IA que uses.');
  if (resultado === 'nada') avisar('No he podido copiarlo. Despliega «Ver el texto» y cópialo a mano.');
  return undefined;
}

function fila(p) {
  const primera = m.primeraCaducidad(p);
  return h('label', { class: 'receta-fila' },
    h('input', { type: 'checkbox', checked: marcado(p), onchange: (e) => { marcas.set(p.id, e.target.checked); refrescar(); } }),
    miniatura(p),
    h('span', {}, p.name,
      primera && h('small', { class: m.urgencia(primera.expiry) === 'rojo' ? 'pronto' : '' }, primera.opened ? `Abierto. ${textoQuedan(primera.expiry)}` : textoLote(p, primera, m.DIAS_PRONTO))),
    h('b', {}, `×${p.quantity}`));
}

const cuantosDias = campoNumero({
  valor: 0, nombre: 'días', alFijar: async (d = 0) => { await ponerAjuste('recetaDias', Math.min(60, d)); refrescar(); },
});

export function receta({ busqueda }) {
  const todo = comida(articulos()).sort(porUrgencia);
  if (!todo.length) {
    return {
      titulo: 'Cocinar con lo que hay',
      contenido: [vacio('Cuando haya comida en casa, aquí podrás pedir recetas que gasten primero lo que caduca.'), boton('primario', () => ir('anadir'), 'Añadir lo primero')],
    };
  }
  const buscado = simple(busqueda);
  if (!cuantosDias.el.contains(document.activeElement) || document.activeElement.type === 'button') cuantosDias.poner(dias());
  return {
    titulo: 'Cocinar con lo que hay',
    subtitulo: `${plural(todo.filter(marcado).length, 'producto')} para gastar primero, de ${todo.length}`,
    buscador: true,
    contenido: [
      h('div', { class: 'campo-fila' }, h('span', {}, 'Gastar primero lo que caduca en', h('small', {}, 'Días. También puedes marcar a mano.')), cuantosDias.el),
      marcas.size > 0 && boton('enlace', () => { marcas.clear(); refrescar(); }, 'Quitar mis marcas'),
      ['nevera', 'congelador', 'despensa'].map((s) => {
        const lista = todo.filter((p) => p.location === s && (!buscado || simple(p.name).includes(buscado)));
        return lista.length > 0 && grupo({ id: `receta:${s}`, titulo: m.SITIOS[s].nombre, cuenta: lista.length }, lista.map(fila));
      }),
      h('details', {}, h('summary', {}, 'Ver el texto que se enviará'), h('textarea', { readOnly: true, rows: 10, value: texto() })),
    ],
    barra: h('div', { class: 'barra' },
      boton('primario', () => enviar('compartir'), 'Pedir recetas'),
      boton('', () => enviar('copiar'), 'Copiar')),
  };
}
