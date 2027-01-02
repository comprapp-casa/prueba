// Añadir: lo que está por ubicar y las formas de meter cosas en casa. También, gastar con el código.

import { h, boton } from '../util/dom.js';
import { euros } from '../util/texto.js';
import * as m from '../datos/modelo.js';
import { articulos } from '../datos/estado.js';
import { firebaseConfig } from '../config.js';
import { ubicar } from '../acciones.js';
import { escanearSeguido } from '../servicios/escaner.js';
import { anadirCodigo, gastarCodigo } from '../dialogos/escanear.js';
import { abrirFormulario } from '../dialogos/producto.js';
import { abrirTicket } from '../dialogos/ticket.js';
import { abrirVarios } from '../dialogos/varios.js';
import { ir } from '../navegacion.js';
import { apartado, miniatura, opcion } from './piezas.js';
import { importarArchivo } from './opciones.js';

const nuevo = (p) => h('article', { class: 'nuevo' },
  h('div', { class: 'f-linea', onclick: () => abrirFormulario(p) },
    miniatura(p),
    h('button', { type: 'button', class: 'f-info f-centro', onclick: (e) => { e.stopPropagation(); abrirFormulario(p); } },
      p.name, h('small', {}, `×${p.quantity}${p.price === undefined ? '' : `, ${euros(p.price)}`}`))),
  h('div', { class: 'destinos' }, m.ORDEN_SITIOS.map((s) => boton('', () => ubicar(p, s), m.SITIOS[s].nombre))));

export function anadir() {
  const nuevos = articulos().filter((p) => p.unplaced);
  const escanear = opcion('Escanear', 'Lo que has comprado, uno tras otro', () => escanearSeguido(anadirCodigo), { dibujo: 'camara' });
  const aMano = opcion('A mano', 'Fruta, carne del mostrador…', () => abrirFormulario(null), { dibujo: 'lapiz' });
  const varios = opcion('Varios de golpe', 'Especias, latas… con una foto', abrirVarios, { dibujo: 'caja' });
  if (!articulos().length) {
    return {
      titulo: 'Empezar',
      subtitulo: 'Lo más rápido es el ticket de tu última compra: entra todo de una vez.',
      contenido: [
        boton('primario', abrirTicket, 'Meter un ticket'),
        apartado('O poco a poco'), escanear, varios, aMano,
        apartado('¿Ya se usa ComprApp en casa?'),
        firebaseConfig && opcion('Me han invitado a una casa', 'Entras con un código y ves lo mismo', () => ir('casa')),
        opcion('Tengo una copia', 'De ComprApp o de Nevera', importarArchivo),
      ],
    };
  }
  return {
    titulo: 'Añadir',
    contenido: [
      nuevos.length > 0 && [apartado('Por ubicar'), nuevos.map(nuevo)],
      apartado(nuevos.length ? 'Algo más' : '¿Qué quieres añadir?'),
      escanear, aMano,
      opcion('Ticket de la compra', 'Entra toda la compra de una vez', abrirTicket, { dibujo: 'ticket' }),
      varios,
      apartado('¿Has gastado algo?'),
      opcion('Escanear para gastar', 'Resta uno cada vez', () => escanearSeguido(gastarCodigo), { dibujo: 'camara' }),
    ],
  };
}
