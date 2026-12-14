var FOTOS = {
  cup: "img/cupcake_banana.jpg", sen: "img/cake_sencillo.jpg", com: "img/cake_completo.jpg",
  esp: "img/cake_especial.jpg", nav: "img/relleno_navideno.jpg", logo: "img/icono-192.png"
};
var productos = [
  { nombre:"Cupcakes de Banana", desc:"Con chispas de chocolate. ¡A solo $1 cada uno!", precio:1, foto:"cup", nuevo:true },
  { nombre:"Cake Sencillo", desc:"Banana tradicional con chips de chocolate", precio:5, foto:"sen" },
  { nombre:"Cake Completo", desc:"Banana con manjar y crema de avellanas. ¡Doble sabor!", precio:7, foto:"com" },
  { nombre:"Cake Especial", desc:"Banana con frutos secos, arándanos, nueces y ciruelas pasas", precio:8, foto:"esp" },
  { nombre:"Relleno Navideño", desc:"Para tu cena de Navidad", precio:12, foto:"nav" }
];
var fechaNavidad = new Date("2026-12-14T00:00:00-05:00");
var MAXIMO = 20;
var cantidades = [0,0,0,0,0];
var enCarrito = false;

document.getElementById("logo").src = FOTOS.logo;
document.getElementById("fotoHero").src = FOTOS.sen;
document.getElementById("fotoNav").src = FOTOS.nav;

function disponible(i){ return i !== 4 || new Date() >= fechaNavidad; }

function dibujarTarjetas(){
  var html = "";
  for (var i = 0; i < 4; i++){
    var p = productos[i];
    html += '<article class="tarjeta"><div class="foto"><img src="' + FOTOS[p.foto] + '" alt="' + p.nombre + '" loading="lazy">' +
      (p.nuevo ? '<span class="nuevo">Nuevo</span>' : '') + '</div><div class="cuerpo">' +
      '<div class="fila-titulo"><h3>' + p.nombre + '</h3><span class="precio">$' + p.precio + '</span></div>' +
      '<p class="desc">' + p.desc + '</p>' +
      '<div class="paso"><div class="contador">' +
      '<button type="button" data-menos="' + i + '" aria-label="Quitar uno de ' + p.nombre + '">−</button>' +
      '<output id="cant' + i + '">0</output>' +
      '<button type="button" data-mas="' + i + '" aria-label="Agregar uno de ' + p.nombre + '">+</button>' +
      '</div><span class="subtotal" id="sub' + i + '"></span></div></div></article>';
  }
  document.getElementById("rejilla").innerHTML = html;
}

function totalProductos(){ var n = 0; for (var i = 0; i < 5; i++) n += cantidades[i]; return n; }
function totalDinero(){ var t = 0; for (var i = 0; i < 5; i++) t += cantidades[i] * productos[i].precio; return t; }

function actualizar(){
  for (var i = 0; i < 5; i++){
    var c = document.getElementById("cant" + i);
    if (c) c.textContent = cantidades[i];
    var s = document.getElementById("sub" + i);
    if (s) s.textContent = cantidades[i] > 0 ? "$" + cantidades[i] * productos[i].precio : "";
  }
  var botones = document.querySelectorAll("[data-menos]");
  for (var b = 0; b < botones.length; b++){
    var i1 = Number(botones[b].getAttribute("data-menos"));
    botones[b].disabled = cantidades[i1] === 0 || !disponible(i1);
  }
  var masBotones = document.querySelectorAll("[data-mas]");
  for (var m = 0; m < masBotones.length; m++){
    var i2 = Number(masBotones[m].getAttribute("data-mas"));
    masBotones[m].disabled = cantidades[i2] >= MAXIMO || !disponible(i2);
  }
  var n = totalProductos(), t = totalDinero();
  document.getElementById("contadorCab").textContent = n;
  document.getElementById("barra").classList.toggle("visible", n > 0 && !enCarrito);
  document.getElementById("barraTxt").textContent = n === 1 ? "1 producto" : n + " productos";
  document.getElementById("barraTotal").textContent = "$" + t;
  document.getElementById("totalCarrito").textContent = "$" + t;
  document.getElementById("lateralTotal").textContent = "$" + t;
  dibujarLista();
}

function dibujarLista(){
  var html = "", lateral = "", hay = false;
  for (var i = 0; i < 5; i++){
    if (cantidades[i] === 0) continue;
    hay = true;
    var p = productos[i];
    html += '<div class="item-carro"><img src="' + FOTOS[p.foto] + '" alt="">' +
      '<div><strong>' + p.nombre + '</strong><span>$' + p.precio + ' c/u</span></div>' +
      '<div class="contador"><button type="button" data-menos="' + i + '" aria-label="Quitar uno de ' + p.nombre + '">−</button>' +
      '<output>' + cantidades[i] + '</output>' +
      '<button type="button" data-mas="' + i + '" aria-label="Agregar uno de ' + p.nombre + '"' + (cantidades[i] >= MAXIMO ? ' disabled' : '') + '>+</button></div></div>';
    lateral += '<li><span>' + cantidades[i] + ' × ' + p.nombre + '</span><b>$' + cantidades[i] * p.precio + '</b></li>';
  }
  document.getElementById("listaCarrito").innerHTML = html;
  document.getElementById("lateralLista").innerHTML = lateral;
  document.getElementById("carritoVacio").hidden = hay;
  document.getElementById("btnPedir").disabled = !hay;
}


document.addEventListener("click", function(e){
  var mas = e.target.closest("[data-mas]");
  var menos = e.target.closest("[data-menos]");
  if (mas){
    var i = Number(mas.getAttribute("data-mas"));
    if (cantidades[i] < MAXIMO && disponible(i)) cantidades[i]++;
    actualizar();
  }
  if (menos){
    var j = Number(menos.getAttribute("data-menos"));
    if (cantidades[j] > 0) cantidades[j]--;
    actualizar();
  }
});

var CLAVE_DATOS = "datosCliente", CLAVE_UBIC = "ubicaciones", CLAVE_PEDIDO = "ultimoPedido";
var ubicacion = null;
var ubicaciones = [];
var cuentaMensaje = null;

function leer(clave){
  try { return JSON.parse(localStorage.getItem(clave)); } catch (e) { return null; }
}
function guardar(clave, valor){
  try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (e) {}
}
function borrar(clave){
  try { localStorage.removeItem(clave); } catch (e) {}
}
function el(id){ return document.getElementById(id); }

function mostrarMensaje(texto){
  var m = el("mensaje");
  m.textContent = texto;
  m.hidden = false;
  clearTimeout(cuentaMensaje);
  cuentaMensaje = setTimeout(function(){ m.hidden = true; }, 3500);
}

function fechaHoy(){
  var d = new Date();
  return d.getFullYear() + "-" + dos(d.getMonth() + 1) + "-" + dos(d.getDate());
}

function abrirCarrito(){
  enCarrito = true;
  document.querySelector("main").hidden = true;
  document.querySelector("footer").hidden = true;
  el("pantallaCarrito").hidden = false;
  el("barraPedir").classList.add("visible");
  actualizar();
  window.scrollTo(0, 0);
}
function cerrarCarrito(){
  enCarrito = false;
  document.querySelector("main").hidden = false;
  document.querySelector("footer").hidden = false;
  el("pantallaCarrito").hidden = true;
  el("barraPedir").classList.remove("visible");
  actualizar();
  window.scrollTo(0, 0);
}
el("abrirCarrito").addEventListener("click", abrirCarrito);
el("verPedido").addEventListener("click", abrirCarrito);
el("btnVolver").addEventListener("click", cerrarCarrito);

/* datos guardados */
function cargarDatos(){
  var d = leer(CLAVE_DATOS);
  if (d && d.nombre){
    el("nombre").value = d.nombre;
    el("telefono").value = d.telefono || "";
    el("btnBorrarDatos").hidden = false;
  }
}
el("btnBorrarDatos").addEventListener("click", function(){
  borrar(CLAVE_DATOS);
  el("nombre").value = "";
  el("telefono").value = "";
  el("btnBorrarDatos").hidden = true;
  mostrarMensaje("Borramos tus datos guardados");
});

/* ubicaciones guardadas */
function dibujarChips(){
  var html = "";
  for (var i = 0; i < ubicaciones.length; i++){
    html += '<button type="button" data-ubic="' + i + '">📍 ' + ubicaciones[i].nombre + '</button>';
  }
  el("chipsUbicaciones").innerHTML = html;
  el("zonaGuardadas").hidden = ubicaciones.length === 0;
}
el("chipsUbicaciones").addEventListener("click", function(e){
  var b = e.target.closest("[data-ubic]");
  if (!b) return;
  var u = ubicaciones[Number(b.getAttribute("data-ubic"))];
  el("direccion").value = u.direccion || "";
  ubicacion = { lat: u.lat, lon: u.lon, link: "https://maps.google.com/?q=" + u.lat + "," + u.lon };
  marcarUbicacion();
});
function marcarUbicacion(){
  el("textoUbicacion").innerHTML = '✅ Ubicación marcada. <a href="' + ubicacion.link + '" target="_blank" rel="noopener">Verla en Google Maps</a>';
  el("btnMapa").textContent = "🗺️ Cambiar ubicación en el mapa";
  el("zonaGuardarUbic").hidden = false;
}
el("btnGuardarUbic").addEventListener("click", function(){
  if (!ubicacion) return;
  var nombre = el("nombreUbic").value.trim() || "Mi ubicación";
  ubicaciones.push({ nombre: nombre, direccion: el("direccion").value.trim(), lat: ubicacion.lat, lon: ubicacion.lon });
  guardar(CLAVE_UBIC, ubicaciones);
  dibujarChips();
  mostrarMensaje("Ubicación guardada: " + nombre);
});

/* mapa */
var mapa = null, marcadorYo = null;
function abrirMapa(){
  if (typeof L === "undefined"){
    mostrarMensaje("No se pudo cargar el mapa. Escribe tu dirección 😊");
    return;
  }
  el("mensaje").hidden = true;
  el("pantallaMapa").hidden = false;
  if (mapa === null){
    var centro = [-3.2581, -79.9554], zoom = 15;
    if (ubicacion){ centro = [ubicacion.lat, ubicacion.lon]; zoom = 18; }
    mapa = L.map("mapa", { zoomControl: false }).setView(centro, zoom);
    L.control.zoom({ position: "bottomright" }).addTo(mapa);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "&copy; OpenStreetMap" }).addTo(mapa);
  }
  setTimeout(function(){ mapa.invalidateSize(); }, 100);
}
function cerrarMapa(){ el("pantallaMapa").hidden = true; }
el("btnMapa").addEventListener("click", abrirMapa);
el("btnCerrarMapa").addEventListener("click", cerrarMapa);

el("btnMiUbicacion").addEventListener("click", function(){
  var boton = el("btnMiUbicacion");
  if (!navigator.geolocation){
    mostrarMensaje("No te encontramos 😊 Desliza el mapa hasta tu casa");
    return;
  }
  boton.textContent = "⏳ Buscando tu ubicación…";
  boton.disabled = true;
  navigator.geolocation.getCurrentPosition(function(posicion){
    var punto = [posicion.coords.latitude, posicion.coords.longitude];
    if (marcadorYo === null){
      var icono = L.divIcon({ className: "", html: '<div class="punto-yo"></div>', iconSize: [30, 30], iconAnchor: [15, 15] });
      marcadorYo = L.marker(punto, { icon: icono }).addTo(mapa);
    } else {
      marcadorYo.setLatLng(punto);
    }
    mapa.setView(punto, 18);
    boton.textContent = "📍 Mi ubicación actual";
    boton.disabled = false;
  }, function(error){
    if (error.code === 1) mostrarMensaje("Activa el permiso de ubicación en tu navegador 😊");
    else mostrarMensaje("No te encontramos 😊 Desliza el mapa hasta tu casa");
    boton.textContent = "📍 Mi ubicación actual";
    boton.disabled = false;
  }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
});

el("btnConfirmarPunto").addEventListener("click", function(){
  var boton = el("btnConfirmarPunto");
  var centro = mapa.getCenter();
  var lat = centro.lat.toFixed(6);
  var lon = centro.lng.toFixed(6);
  ubicacion = { lat: lat, lon: lon, link: "https://maps.google.com/?q=" + lat + "," + lon };
  boton.textContent = "⏳ Buscando la dirección…";
  boton.disabled = true;
  fetch("https://nominatim.openstreetmap.org/reverse?format=jsonv2&accept-language=es&lat=" + lat + "&lon=" + lon)
    .then(function(respuesta){ return respuesta.json(); })
    .then(function(datos){
      if (datos.address){
        var a = datos.address;
        var partes = [a.road, a.house_number, a.neighbourhood || a.suburb, a.city || a.town || a.village];
        var texto = partes.filter(function(p){ return p; }).join(", ");
        if (texto !== "") el("direccion").value = texto;
      }
    })
    .catch(function(){})
    .finally(function(){
      boton.textContent = "✅ Confirmar este punto";
      boton.disabled = false;
      cerrarMapa();
      marcarUbicacion();
      mostrarMensaje("Ubicación marcada ✅");
    });
});

/* pago */
var radiosPago = document.querySelectorAll("input[name=pago]");
for (var r = 0; r < radiosPago.length; r++){
  radiosPago[r].addEventListener("change", function(){
    el("avisoTransferencia").hidden = el("pagoTransfer").checked === false;
  });
}

/* pedido */
function normalizarTelefono(t){
  t = t.replace(/[\s-]/g, "");
  if (t.indexOf("+593") === 0) t = "0" + t.slice(4);
  return t;
}
function armarMensaje(nombre, telefono, direccion, fecha, pago, notas){
  var texto = "*NUEVO PEDIDO - Tradición Gourmet* 🍌\n\n";
  for (var i = 0; i < 5; i++){
    if (cantidades[i] > 0) texto += "• " + cantidades[i] + " x " + productos[i].nombre + " = $" + cantidades[i] * productos[i].precio + "\n";
  }
  texto += "\n*TOTAL: $" + totalDinero() + "*\n\n";
  texto += "👤 Nombre: " + nombre + "\n📞 Teléfono: " + telefono + "\n🏠 Dirección: " + (direccion || "No indicada") + "\n";
  var link = ubicacion ? ubicacion.link : "No enviada";
  texto += "📍 Ubicación: " + link + "\n";
  var p = fecha.split("-");
  texto += "📅 Entrega: " + p[2] + "/" + p[1] + "/" + p[0] + "\n💳 Pago: " + pago + "\n📝 Notas: " + (notas || "Ninguna");
  return texto;
}
el("btnPedir").addEventListener("click", function(){
  var nombre = el("nombre").value.trim();
  var telefono = normalizarTelefono(el("telefono").value);
  var direccion = el("direccion").value.trim();
  var fecha = el("fecha").value;
  var radio = document.querySelector("input[name=pago]:checked");
  var notas = el("notas").value.trim();

  if (totalProductos() === 0) return mostrarMensaje("Agrega al menos un producto");
  if (!nombre) return mostrarMensaje("Escribe tu nombre");
  if (!/^09[0-9]{8}$/.test(telefono)) return mostrarMensaje("Escribe un celular válido, por ejemplo 0991234567");
  if (!direccion && !ubicacion) return mostrarMensaje("Escribe tu dirección o marca tu ubicación en el mapa");
  if (!fecha) return mostrarMensaje("Elige la fecha de entrega");
  if (fecha < fechaHoy()) return mostrarMensaje("La fecha de entrega no puede ser anterior a hoy");
  if (!radio) return mostrarMensaje("Elige cómo vas a pagar");

  var ultimo = Number(leer(CLAVE_PEDIDO));
  if (ultimo && Date.now() - ultimo < 60000) return mostrarMensaje("Espera un minuto antes de enviar otro pedido");

  var texto = armarMensaje(nombre, telefono, direccion, fecha, radio.value, notas);
  el("resumenPedido").textContent = texto.replace(/\*/g, "");
  el("enlaceEnviar").href = "https://wa.me/593987558870?text=" + encodeURIComponent(texto);
  el("velo").hidden = false;
  el("confirmacion").hidden = false;
});
function cerrarConfirmacion(){
  el("velo").hidden = true;
  el("confirmacion").hidden = true;
}
el("btnCancelarEnvio").addEventListener("click", cerrarConfirmacion);
el("velo").addEventListener("click", cerrarConfirmacion);
el("enlaceEnviar").addEventListener("click", function(){
  if (el("guardarDatos").checked){
    guardar(CLAVE_DATOS, { nombre: el("nombre").value.trim(), telefono: normalizarTelefono(el("telefono").value) });
  }
  guardar(CLAVE_PEDIDO, Date.now());
  cerrarConfirmacion();
});
document.addEventListener("keydown", function(e){
  if (e.key !== "Escape") return;
  cerrarConfirmacion();
  el("pantallaMapa").hidden = true;
});

el("fecha").min = fechaHoy();
ubicaciones = leer(CLAVE_UBIC) || [];
cargarDatos();
dibujarChips();


function dos(n){ return String(n).padStart(2, "0"); }
function cuentaRegresiva(){
  var falta = fechaNavidad - new Date();
  var aviso = document.getElementById("avisoNav");
  if (falta <= 0){
    document.getElementById("cuenta").style.display = "none";
    aviso.textContent = "¡Ya puedes pedirlo!";
    actualizar();
    return false;
  }
  var seg = Math.floor(falta / 1000);
  document.getElementById("cd").textContent = dos(Math.floor(seg / 86400));
  document.getElementById("ch").textContent = dos(Math.floor((seg % 86400) / 3600));
  document.getElementById("cm").textContent = dos(Math.floor((seg % 3600) / 60));
  document.getElementById("cs").textContent = dos(seg % 60);
  return true;
}
var reloj = setInterval(function(){ if (!cuentaRegresiva()) clearInterval(reloj); }, 1000);

var sol = document.getElementById("sol"), marco = document.getElementById("cajaMarco");
var quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var esperando = false;
function mover(){
  esperando = false;
  var y = window.scrollY;
  if (y > 900) return;
  sol.style.transform = "translateY(" + (y * 0.14) + "px)";
  marco.style.transform = "translateY(" + (y * -0.05) + "px)";
}
if (!quieto){
  window.addEventListener("scroll", function(){
    if (!esperando){ esperando = true; requestAnimationFrame(mover); }
  }, { passive: true });
}

dibujarTarjetas();
cuentaRegresiva();
actualizar();
/* ---- tema navideño ---- */
var lienzo = document.getElementById("nieve");
var pincel = lienzo.getContext("2d");
var copos = [];
var nieveCorriendo = false;
var navidadActiva = false;

function estaEnEpoca(){
  var hoy = new Date();
  var mes = hoy.getMonth();
  var dia = hoy.getDate();
  return mes === 11 || (mes === 0 && dia <= 6);
}
function textoDiasNavidad(){
  var hoy = new Date();
  var mes = hoy.getMonth();
  var dia = hoy.getDate();
  if (mes === 11 && dia < 24){
    var dias = Math.round((new Date(hoy.getFullYear(), 11, 25) - new Date(hoy.getFullYear(), mes, dia)) / 86400000);
    return "🎅 Faltan " + dias + " días para Navidad";
  }
  if (mes === 11 && dia === 24) return "🎅 ¡Mañana es Navidad!";
  if (mes === 11 && dia === 25) return "🎄 ¡Feliz Navidad!";
  return "✨ ¡Feliz Año Nuevo!";
}
function crearCopos(){
  var cantidad = Math.min(70, Math.round(window.innerWidth / 14));
  copos = [];
  for (var i = 0; i < cantidad; i++){
    copos.push({ x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight,
      radio: 1.5 + Math.random() * 3, velocidad: 0.15 + Math.random() * 0.4, vaiven: Math.random() * Math.PI * 2 });
  }
}
function ajustarLienzo(){
  var escala = Math.min(window.devicePixelRatio || 1, 2);
  lienzo.width = window.innerWidth * escala;
  lienzo.height = window.innerHeight * escala;
  pincel.setTransform(escala, 0, 0, escala, 0, 0);
  crearCopos();
}
function dibujarNieve(){
  if (!nieveCorriendo) return;
  pincel.clearRect(0, 0, window.innerWidth, window.innerHeight);
  pincel.fillStyle = "rgba(255,255,255,0.95)";
  pincel.strokeStyle = "rgba(110,140,180,0.45)";
  pincel.lineWidth = 1;
  for (var i = 0; i < copos.length; i++){
    var c = copos[i];
    c.y = c.y + c.velocidad;
    c.vaiven = c.vaiven + 0.012;
    c.x = c.x + Math.sin(c.vaiven) * 0.3;
    if (c.y > window.innerHeight + 5){ c.y = -5; c.x = Math.random() * window.innerWidth; }
    pincel.beginPath();
    pincel.arc(c.x, c.y, c.radio, 0, Math.PI * 2);
    pincel.fill();
    pincel.stroke();
  }
  requestAnimationFrame(dibujarNieve);
}
function empezarNieve(){
  if (nieveCorriendo || quieto || document.hidden) return;
  nieveCorriendo = true;
  ajustarLienzo();
  dibujarNieve();
}
function pararNieve(){
  nieveCorriendo = false;
  pincel.clearRect(0, 0, lienzo.width, lienzo.height);
}
function aplicarTema(){
  document.body.classList.toggle("tn", navidadActiva);
  if (navidadActiva){
    document.getElementById("diasNavidad").textContent = textoDiasNavidad();
    empezarNieve();
  } else {
    pararNieve();
  }
}
window.addEventListener("resize", function(){ if (nieveCorriendo) ajustarLienzo(); });
document.addEventListener("visibilitychange", function(){
  if (document.hidden) nieveCorriendo = false;
  else if (navidadActiva) empezarNieve();
});
navidadActiva = estaEnEpoca();
aplicarTema();
