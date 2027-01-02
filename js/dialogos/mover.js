// Mover unidades cerradas de un sitio a otro.

import { h, boton, campoNumero, selector, pista } from '../util/dom.js';
import { ventana } from '../util/dialogo.js';
import * as m from '../datos/modelo.js';
import { moverUnidades } from '../acciones.js';

/** Para decir «en la nevera». */
export const CON_ARTICULO = { nevera: 'la nevera', congelador: 'el congelador', despensa: 'la despensa', hogar: 'hogar' };

/** haciaYa: el sitio ya elegido. Entonces solo se pregunta cuántas, y se propone 1. */
export function abrirMover(p, haciaYa = null) {
  const tengo = m.cerradas(p);
  const destinos = m.ORDEN_SITIOS.filter((s) => s !== p.location);
  let destino = haciaYa;
  const cantidad = campoNumero({ valor: haciaYa ? 1 : tengo, min: 1, nombre: 'Cuántas' });
  const mover = boton('primario', () => {
    v.cerrar();
    moverUnidades(p, destino, Math.min(tengo, cantidad.leer() || 1));
  }, 'Mover');
  mover.disabled = !destino;
  const v = ventana({
    titulo: haciaYa ? `Pasar a ${CON_ARTICULO[haciaYa]}` : `Mover «${p.name}»`, clase: 'pequena',
    cuerpo: h('div', { class: 'pila' },
      pista(`Tienes ${tengo} sin abrir de «${p.name}» en ${CON_ARTICULO[p.location]}.`),
      !haciaYa && selector(destinos.map((s) => [s, m.SITIOS[s].nombre]), null, (s) => { destino = s; mover.disabled = false; }),
      tengo > 1 && h('div', { class: 'campo' }, h('span', {}, 'Cuántas'), cantidad.el)),
    pie: [boton('', () => v.cerrar(), 'Cancelar'), mover],
  });
}
