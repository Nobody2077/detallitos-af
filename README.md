# Detallitos A&F · Catálogo de ramos con pedido por WhatsApp

**[Ver la página en vivo →](https://detallitos-af.netlify.app/)**

**Proyecto real** para **Detallitos A&F**, un emprendimiento de ramos hechos a mano en La Paz y El Alto
(Bolivia). La dueña vendía solo por TikTok: los ramos se perdían entre videos y cada pedido empezaba de cero
por chat. Ahora tiene un **catálogo propio** que se recorre como historias. La clienta elige un ramo, completa la
ocasión y la frase de la banda, y el pedido le llega por WhatsApp **ya armado, con el link a la foto**.

La página está en uso, aprobada por la dueña, y se publica aquí con su permiso.

![Cuatro pantallas de celular: portada, temporada de graduaciones, un ramo K-pop y la ventana del pedido](docs/capturas/celular.jpg)

## Qué resuelve

| Antes | Ahora |
|---|---|
| Los ramos estaban perdidos entre videos de TikTok | Un catálogo ordenado por colecciones: Graduación, K-pop, Superhéroes, Para él y Rosas eternas |
| Cada pedido empezaba con «¿cuánto cuesta el de la foto?» | El mensaje llega con el nombre del ramo, el link a su foto, la ocasión, la frase y la fecha |
| No había un link para la biografía | `detallitos-af.netlify.app`, con su vista previa al compartirlo por WhatsApp |

## Recorrido

Cada ramo ocupa una pantalla completa y la foto va en un **marco de arco**. Al deslizar, el fondo cambia al color
de la colección. Las pastillas de arriba llevan directo a cada colección.

![Más pantallas: un ramo de superhéroe, rosas azules con mariposa y el final «Lo armamos a tu gusto» con TikTok y WhatsApp](docs/capturas/colecciones.jpg)

## En la computadora

La foto pasa a la izquierda y la ficha a la derecha.

![Portada en computadora: el logo de Detallitos y el ramo K-pop gigante](docs/capturas/pc_portada.jpg)

![Ramo negro y dorado con autito en computadora](docs/capturas/pc_ramo.jpg)

## Temporada: Navidad y graduaciones

En diciembre la página se viste de fiesta: paleta navideña, guirnalda de luces y nieve. La colección principal
pasa a ser **Graduación**, que es lo que más se pide en esta época.

![Temporada de graduaciones en computadora: tres ramos en abanico y el botón para pedir](docs/capturas/pc_graduacion.jpg)

Todo el tema vive en un solo atributo: `<html data-tema="navidad">`. Si lo quitas, la página vuelve a su estilo
de siempre, sin tocar nada más.

## Cómo está hecho

**El feed vertical**
- Es un scroll **nativo** con `scroll-snap`. Funciona con el dedo sin programar gestos y se ve completo aunque
  el JavaScript no cargue.
- Un `IntersectionObserver` detecta qué pantalla está a la vista. Con eso cambia el color del fondo
  (`html[data-cat]` y variables CSS) y marca la pastilla de esa colección.

**El marco de arco**
- Es un `border-radius` elíptico con la proporción real de cada foto, para que la punta sea siempre un
  semicírculo perfecto, sea la foto alta o ancha.

**El pedido**
- Usa `<dialog>` nativo: Esc, el foco del teclado y el bloqueo del fondo los da el navegador.
- El mensaje se arma con `wa.me` y `encodeURIComponent`. Incluye el link `#id` del ramo, así la dueña ve
  exactamente cuál le piden.
- La fecha no acepta días pasados: usa la hora local del teléfono, no UTC.

**La nieve**
- Es un `<canvas>` liviano: unos 36 copos en el celular y hasta 90 en la computadora.
- Se pausa cuando la pestaña no está a la vista y no se dibuja si el teléfono pide **reducir movimiento**.

**Las fotos**
- Las fotos son reales, de los ramos de la tienda. **No se usó IA generativa**: ningún ramo fue inventado ni
  cambiado, solo se ajustó la luz.
- [`herramientas/retrato.py`](herramientas/retrato.py) hace un «modo retrato»: con
  [rembg](https://github.com/danielgatis/rembg) saca solo la máscara del ramo, desenfoca y tiñe el fondo, y
  recorta lo que no debe salir, como precios escritos o chats. Exporta en **WebP**.
- [`herramientas/vista_previa.py`](herramientas/vista_previa.py) genera la imagen de 1200×630 que se ve al
  compartir el link.

**Diseño y movimiento**
- Revisado con auditorías de diseño y accesibilidad: el texto blanco tiene un contraste de al menos 4,7:1 y los
  botones miden 44 px para el dedo.
- Animaciones cortas con ease-out que solo mueven `transform` y `opacity`.
- El hover solo existe en dispositivos con mouse, y se respeta «reducir movimiento».

## Tecnología

HTML, CSS y JavaScript **sin frameworks ni compilación**. Publicada en **Netlify** con despliegue continuo: cada
`git push` a `main` actualiza la página en vivo.

## Verla en tu PC

```bash
cd detallitos-af
npx serve .
```

O en VS Code con la extensión **Live Server**.

## Archivos

```
detallitos-af/
├── index.html         portada, graduación, ramos, final y ventana del pedido
├── css/estilo.css     diseño, colores por colección, marco de arco y tema navideño
├── js/main.js         pantalla activa, compartir, pedido por WhatsApp y nieve
├── img/fotos/         fotos de los ramos (WebP)
├── herramientas/      scripts de Python: modo retrato y vista previa
├── extras/            adornos guardados para otras temporadas
└── docs/capturas/     capturas del README
```

---

*Las fotos, el nombre y la marca son de Detallitos A&F. El código sirve como referencia, pero las fotos no se
pueden reutilizar.*
