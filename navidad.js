const CLAVE_TEMA = "temaNavidad";
const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let temaActivo = false;
let nieveCorriendo = false;
let copos = [];
const lienzo = document.getElementById("nieve");
const pincel = lienzo.getContext("2d");

function estaEnEpoca() {
  const hoy = new Date();
  const mes = hoy.getMonth();
  const dia = hoy.getDate();
  return mes === 11 || (mes === 0 && dia <= 6);
}

function leerPreferencia() {
  try {
    const valor = localStorage.getItem(CLAVE_TEMA);
    if (valor === "si") {
      return true;
    }
    if (valor === "no") {
      return false;
    }
  } catch (e) {
  }
  return null;
}

function guardarPreferencia(activo) {
  try {
    localStorage.setItem(CLAVE_TEMA, activo ? "si" : "no");
  } catch (e) {
  }
}

function textoCuentaRegresiva() {
  const hoy = new Date();
  const mes = hoy.getMonth();
  const dia = hoy.getDate();

  if (mes === 11 && dia < 24) {
    const navidad = new Date(hoy.getFullYear(), 11, 25);
    const hoySinHora = new Date(hoy.getFullYear(), mes, dia);
    const dias = Math.round((navidad - hoySinHora) / 86400000);
    return "🎅 Faltan " + dias + " días para Navidad";
  }
  if (mes === 11 && dia === 24) {
    return "🎅 ¡Mañana es Navidad!";
  }
  if (mes === 11 && dia === 25) {
    return "🎄 ¡Feliz Navidad!";
  }
  return "✨ ¡Feliz Año Nuevo!";
}

function crearCopos() {
  const cantidad = Math.min(70, Math.round(window.innerWidth / 14));
  copos = [];
  for (let i = 0; i < cantidad; i++) {
    copos.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      radio: 1.5 + Math.random() * 3,
      velocidad: 0.4 + Math.random() * 1.1,
      vaiven: Math.random() * Math.PI * 2
    });
  }
}

function ajustarLienzo() {
  const escala = Math.min(window.devicePixelRatio || 1, 2);
  lienzo.width = window.innerWidth * escala;
  lienzo.height = window.innerHeight * escala;
  pincel.setTransform(escala, 0, 0, escala, 0, 0);
  crearCopos();
}

function dibujarNieve() {
  if (!nieveCorriendo) {
    return;
  }
  pincel.clearRect(0, 0, window.innerWidth, window.innerHeight);
  pincel.fillStyle = "rgba(255, 255, 255, 0.95)";
  pincel.strokeStyle = "rgba(110, 140, 180, 0.45)";
  pincel.lineWidth = 1;

  for (let i = 0; i < copos.length; i++) {
    const c = copos[i];
    c.y = c.y + c.velocidad;
    c.vaiven = c.vaiven + 0.02;
    c.x = c.x + Math.sin(c.vaiven) * 0.5;
    if (c.y > window.innerHeight + 5) {
      c.y = -5;
      c.x = Math.random() * window.innerWidth;
    }
    pincel.beginPath();
    pincel.arc(c.x, c.y, c.radio, 0, Math.PI * 2);
    pincel.fill();
    pincel.stroke();
  }
  requestAnimationFrame(dibujarNieve);
}

function empezarNieve() {
  if (nieveCorriendo || reducirMovimiento || document.hidden) {
    return;
  }
  nieveCorriendo = true;
  ajustarLienzo();
  dibujarNieve();
}

function pararNieve() {
  nieveCorriendo = false;
  pincel.clearRect(0, 0, lienzo.width, lienzo.height);
}

function aplicarTema() {
  document.body.classList.toggle("navidad", temaActivo);
  const boton = document.getElementById("btnTema");
  boton.setAttribute("aria-pressed", temaActivo ? "true" : "false");
  boton.classList.toggle("apagado", !temaActivo);
  document.querySelector('meta[name="theme-color"]').setAttribute("content", temaActivo ? "#16452A" : "#4E2A14");

  if (temaActivo) {
    document.getElementById("cuentaRegresiva").textContent = textoCuentaRegresiva();
    empezarNieve();
  } else {
    pararNieve();
  }
}

function cambiarTema() {
  temaActivo = !temaActivo;
  guardarPreferencia(temaActivo);
  aplicarTema();
  if (typeof mostrarMensaje === "function") {
    mostrarMensaje(temaActivo ? "Tema navideño activado 🎄" : "Tema navideño desactivado");
  }
}

const preferencia = leerPreferencia();
temaActivo = preferencia === null ? estaEnEpoca() : preferencia;
aplicarTema();

document.getElementById("btnTema").addEventListener("click", cambiarTema);

window.addEventListener("resize", function () {
  if (nieveCorriendo) {
    ajustarLienzo();
  }
});

document.addEventListener("visibilitychange", function () {
  if (document.hidden) {
    nieveCorriendo = false;
  } else if (temaActivo) {
    empezarNieve();
  }
});
