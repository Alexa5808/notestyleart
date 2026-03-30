# Libreta Nova - Tienda por Email

Proyecto web estatico para mostrar 3 productos y generar solicitudes de compra por email usando `mailto:`.

## Estructura

- `index.html`: contenido de la pagina (hero, catalogo, formulario).
- `styles.css`: estilos visuales y responsive.
- `app.js`: logica para precargar productos y abrir el cliente de correo.

## Como usar

1. Abre `index.html` en tu navegador.
2. Elige un producto o completa el formulario.
3. Pulsa **Enviar solicitud** para abrir tu correo con los datos listos.

## Modificacion rapida del email destino

El email de destino se modifica en un solo lugar:

- Archivo: `app.js`
- Constante: `STORE_EMAIL`

Ejemplo:

```js
const STORE_EMAIL = "ventas@libretanova.com";
```

Cambia ese valor por el correo que quieras usar.

## Que hace cada bloque en app.js

- `STORE_EMAIL`: define a que correo llegan las solicitudes.
- `form`: referencia al formulario para validar y manejar el envio.
- `productSelect`: permite rellenar automaticamente el producto elegido.
- `requestButtons`: botones en las tarjetas para llevar al formulario.
- `openEmailRequest(details)`: arma el asunto y cuerpo del correo, luego abre `mailto:`.
- Evento `submit` del formulario: valida campos, toma datos y llama a `openEmailRequest`.

## Notas tecnicas

- El envio depende de que el usuario tenga un cliente de correo configurado.
- No hay backend ni almacenamiento de pedidos.
- Los precios y productos actuales estan hardcodeados en HTML.
