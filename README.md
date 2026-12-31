# Alcalde de Pepino

Juego de gestión para el navegador: cuatro años de alcalde en un pueblo de Toledo de 1.700 habitantes. Un presupuesto pequeño, una muralla que se cae a trozos, unas fiestas que hay que mantener y una calle, Pío XII, que se traga el asfalto cada primavera.

![Portada del juego](capturas/portada.png)

![Una partida a medias](capturas/partida.png)

**Jugar:** https://javiergonzalezmartinez.github.io/alcalde-pepino/

También funciona sin servidor: descarga el repositorio y abre `index.html`.

## De qué va

Tomas posesión en el salón de plenos con 34 sillas y 60 personas de pie. Cada trimestre tienes tres cosas sobre la mesa y dinero para una. Cada enero, pleno: el recibo de la basura y la prioridad del año. Y cada trimestre el pueblo se gasta solo: la muralla pierde piedras, el consultorio pierde días y los socavones crecen.

| Lo que cuidas | Cómo se nota |
|---|---|
| **Servicios** | El médico que viene dos días, el bus a Talavera, el tejado del colegio, la guardería |
| **Muralla** | Se cae sola. Apearla cuesta; restaurarla cuesta más; dejarla, se nota en las fotos |
| **Socavones de Pío XII** | Crecen cada trimestre. Hormigón, colector nuevo o parchear otra vez (y volver el año que viene) |
| **Fiestas y vida** | La verbena, la orquesta, la feria del ajo. Se apagan si no las riegas |
| **Popularidad** | No se compra: sigue a cómo está el pueblo de verdad. Los sustos y las fiestas se van diluyendo |
| **Caja** | Ingresos, gastos corrientes que suben cada año y compromisos que firmas para siempre |

Nada es gratis: el médico a jornada completa cuesta 6.000 € cada trimestre para siempre, el centro de datos paga como un grande y bebe del Tajo, y suspender las fiestas deja la caja preciosa y el pueblo helado.

## Qué hay dentro

- **Tres legislaturas**: primera (cuatro años), segundo mandato (difícil: arrastras deuda y socavones) y mandato corto (dos años, para una partida rápida).
- **26 medidas** con su coste, su letra pequeña y quién te la pide: el pediatra, el colector, la orquesta, el cajero, la guardería, el huerto solar del monte.
- **24 sucesos** con dos o tres salidas: se cae un trozo de muralla, una productora quiere rodar en la plaza, el AVE pasa y no para, el Tajo baja seco, un jabalí en la plaza, el youtuber del pueblo abandonado, la Junta con una subvención y tres semanas de plazo.
- **Pleno anual**: recibo de la basura (bajarlo, congelarlo, subirlo) y prioridad del año (calles, servicios, patrimonio o fiestas), que abarata o engorda lo que hagas en esa categoría.
- **Informe de legislatura**: titular de periódico, cierre con gancho, estrellas, lo que has hecho y lo que queda pendiente. Se puede compartir.
- Guardado automático, récord de estrellas por modo y `?demo=1` para ver una partida empezada.

![El informe](capturas/informe.png)

## Cómo se juega

| | Móvil |
|---|---|
| Gastar el trimestre | «Despacho»: tres medidas, eliges cuáles te caben |
| Ver las cuentas | «Cuentas»: ingresos, gastos, deuda y el estado del pueblo |
| Repasar lo que ha pasado | «Diario» |
| Cerrar el trimestre | Botón «Pasar trimestre» |
| Pleno y sucesos | Salen solos y hay que resolverlos para seguir |

La caja aguanta hasta −600.000 €: a partir de ahí la Diputación interviene el ayuntamiento y se acaba la legislatura.

## Cómo está hecho

JavaScript sin bibliotecas, sin compilar y sin imágenes: la muralla, las casas, la iglesia, los socavones y el polígono se dibujan con código en un `canvas`. Lo único externo son dos tipos de letra de Google Fonts.

| Archivo | Qué hace |
|---|---|
| `js/datos.js` | Modos, medidas, prioridades, tasas y los 24 sucesos con sus efectos. Lo primero que tocar para añadir contenido |
| `js/motor.js` | Las reglas: ingresos, gastos, decay de los medidores, popularidad, pleno, sucesos e informe. No toca la pantalla y se ejecuta en Node |
| `js/dibujo.js` | El pueblo visto desde arriba: muralla que se cae, bunting de fiestas, socavones con cono y el polígono |
| `js/escenas.js` | Las ilustraciones de los sucesos |
| `js/juego.js` | Pantallas, paneles, pleno, sucesos, informe y guardado |

## Pruebas

```sh
node --test tests/motor.test.js
```

Veintiocho pruebas del motor: cuentas del trimestre, decay, pleno, prioridades, compras, crédito y quiebra, sucesos que no se repiten, fin de legislatura, informe, determinismo con la misma semilla y un alcalde automático que termina los tres modos.

## Créditos

Pepino existe (Toledo, junto a Talavera de la Reina): la muralla, la iglesia, la N-V, el polígono y los socavones de Pío XII son de verdad. Esta legislatura no: los vecinos, los concejales, las cuentas y los sucesos son inventados, y las cifras son de juego. Nada de aquí son datos reales del ayuntamiento.
