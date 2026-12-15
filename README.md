<div align="center">

<img src="img/readme/banner.png" alt="Tradición Gourmet" width="100%">

<br>

<img src="https://readme-typing-svg.demolab.com?font=Figtree&weight=700&size=20&duration=3000&pause=900&color=B5651D&center=true&vCenter=true&width=650&lines=Elige+tu+cake+de+banana;Completa+tus+datos;Confirma+por+WhatsApp+%F0%9F%8D%B0" alt="Texto animado">

<br>

<a href="https://fusionxp.github.io/tradiciongourmet/"><img src="https://img.shields.io/badge/Hacer_un_pedido-Abrir_la_tienda-F2C14E?style=for-the-badge&labelColor=4E2A14"></a>
<a href="https://fusionxp.github.io"><img src="https://img.shields.io/badge/Mi_portafolio-FusionXp-00F0FF?style=for-the-badge&labelColor=0B0B14"></a>

<br>

<img src="https://img.shields.io/badge/HTML-4E2A14?style=flat-square&logo=html5&logoColor=F2C14E">
<img src="https://img.shields.io/badge/CSS-4E2A14?style=flat-square&logo=css&logoColor=F2C14E">
<img src="https://img.shields.io/badge/JavaScript-4E2A14?style=flat-square&logo=javascript&logoColor=F2C14E">
<img src="https://img.shields.io/badge/Leaflet-4E2A14?style=flat-square&logo=leaflet&logoColor=F2C14E">
<img src="https://img.shields.io/badge/Android_(Java)-4E2A14?style=flat-square&logo=android&logoColor=F2C14E">

</div>

---

## 🍰 Sobre el proyecto

**Tradición Gourmet** es la tienda de pedidos de un negocio real de **cakes y cupcakes de banana**. Los clientes eligen sus productos, llenan sus datos y el pedido llega directo al **WhatsApp del negocio**, listo para confirmarse.

Empezó como mi **primera app Android** (Java + Android Studio). Después hice esta **versión web**, porque los clientes con iPhone no podían instalar la app y en Android a muchos les daba desconfianza el aviso del APK. Ahora cualquiera pide desde el navegador, sin instalar nada.

> 📖 La historia completa está en mi **[devlog](https://fusionxp.github.io/devlog/)**.

---

## ✨ Qué puede hacer

| | |
|---|---|
| 🛒 **Carrito de compras** | Agrega productos con `+` y `−` y mira el total al instante. |
| 💬 **Pedido por WhatsApp** | Al confirmar, se abre WhatsApp con todo el pedido ya escrito. |
| 📍 **Ubicación en el mapa** | El cliente marca dónde entregar y el negocio recibe el enlace de Google Maps. |
| 💾 **Datos guardados** | Recuerda el nombre, el celular y las ubicaciones favoritas para la próxima compra. |
| 📅 **Fecha de entrega** | El cliente elige para cuándo quiere su pedido. |
| 💵 **Formas de pago** | Efectivo al recibir o transferencia (los datos se envían por WhatsApp). |
| 🎄 **Edición navideña** | Decoración con nieve y luces que se activa sola del 1 de diciembre al 6 de enero, y un producto especial con cuenta regresiva. |
| 📱 **Se instala como app** | Desde el celular se puede agregar a la pantalla de inicio. |
| 🔒 **Privacidad** | Sin servidor ni base de datos: los datos solo viajan por WhatsApp cuando el cliente confirma. |

---

## 📸 Capturas

<div align="center">
  <img src="img/readme/inicio-pc.jpg" alt="Inicio en computadora" width="100%">
  <sub>Inicio en computadora</sub>
</div>

<br>

<table>
  <tr>
    <td><img src="img/readme/inicio-celular.jpg" alt="Inicio en celular"></td>
    <td><img src="img/readme/productos.jpg" alt="Productos"></td>
    <td><img src="img/readme/carrito.jpg" alt="Carrito"></td>
  </tr>
  <tr>
    <td align="center"><sub>Inicio en celular</sub></td>
    <td align="center"><sub>Productos</sub></td>
    <td align="center"><sub>Carrito y datos</sub></td>
  </tr>
</table>

---

## 🧁 Productos

| Producto | Descripción | Precio |
|---|---|:-:|
| Cupcakes de Banana | Con chispas de chocolate | **$1** |
| Cake Sencillo | Banana tradicional con chips de chocolate | **$5** |
| Cake Completo | Banana con manjar y crema de avellanas | **$7** |
| Cake Especial | Banana con frutos secos, arándanos, nueces y ciruelas pasas | **$8** |
| Relleno Navideño 🎄 | Edición especial para la cena de Navidad | **$12** |

---

## 🛍️ Cómo hacer un pedido

```
1. Elige     →  Toca + en los cakes y cupcakes que quieras
2. Tus datos →  Nombre, celular y marca en el mapa dónde entregamos
3. Confirma  →  Toca "Pedir por WhatsApp" y envía el mensaje
```

El negocio revisa el pedido por WhatsApp y lo prepara para la fecha elegida.

---

## 🛠️ Para desarrolladores

**Archivos principales**

```
index.html      → estructura de la página
estilos.css     → diseño y colores
app.js          → productos, carrito, mapa y envío a WhatsApp
manifest.json   → para instalarla como app
img/            → fotos de los productos e íconos
```

**Probarla en tu PC**

1. Descarga el repo con **Code → Download ZIP** y descomprímelo.
2. Abre `index.html` en el navegador.

**Cambios comunes**

- **Productos y precios:** están al inicio de `app.js`, en la lista de productos.
- **Número de WhatsApp:** aparece en `index.html` y en `app.js`. Si lo cambias, cámbialo en los dos.

**Publicación:** la página se publica con **GitHub Pages** desde la rama `main`.

---

<div align="center">

Hecho para **Tradición Gourmet** · Desarrollado por **[Joel Serrano](https://fusionxp.github.io)** · FusionXp

<sub>"Un legado delicioso" 🍌</sub>

</div>
