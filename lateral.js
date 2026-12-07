function actualizarLateral() {
  const lista = document.getElementById("lateralLista");
  const total = document.getElementById("lateralTotal");
  if (lista === null || total === null) {
    return;
  }

  let html = "";
  for (let i = 0; i < cakes.length; i++) {
    if (cantidades[i] > 0) {
      html += "<li><span>" + cantidades[i] + " × " + escapar(cakes[i].nombre) + "</span><b>$" + (cantidades[i] * cakes[i].precio) + "</b></li>";
    }
  }
  if (html === "") {
    html = '<li class="vacio-lateral">Aún no agregas productos</li>';
  }
  lista.innerHTML = html;
  total.textContent = "$" + totalPrecio();
}

actualizarLateral();
