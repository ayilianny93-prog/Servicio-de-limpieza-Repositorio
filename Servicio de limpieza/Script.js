// =====================================================
// Cotizador de servicios de limpieza
// =====================================================

// ---------- Elementos de la pagina ----------
const formulario = document.getElementById("formulario");
const divErrores = document.getElementById("errores");
const divResumen = document.getElementById("resumen");
const campoFecha = document.getElementById("fecha");

// ---------- Datos de las reglas de cotizacion ----------
const multiplicadorTamano = { pequeno: 1, mediano: 1.5, grande: 2 };
const nombreTamano = { pequeno: "Pequeño", mediano: "Mediano", grande: "Grande" };
const descuentoModalidad = { unica: 0, semanal: 10, mensual: 5 };
const nombreModalidad = { unica: "Ãšnica vez", semanal: "Semanal", mensual: "Mensual" };
const recargoSabado = 10;   // porcentaje
const descuentoVarios = 5;  // porcentaje

// ---------- Guardar y recuperar la posicion de la pagina ----------
// Cada vez que el usuario hace scroll, guardamos la posicion
window.addEventListener("scroll", function () {
  localStorage.setItem("posicionScroll", window.scrollY);
});

// Al cargar la pagina, volvemos a la posicion guardada
window.addEventListener("load", function () {
  const posicionGuardada = localStorage.getItem("posicionScroll");
  if (posicionGuardada !== null) {
    window.scrollTo({ top: Number(posicionGuardada), behavior: "instant" });
  }
});

// ---------- La fecha maxima es hoy ----------
const hoy = new Date();
const mes = String(hoy.getMonth() + 1).padStart(2, "0");
const dia = String(hoy.getDate()).padStart(2, "0");
const fechaHoy = hoy.getFullYear() + "-" + mes + "-" + dia;
campoFecha.min = fechaHoy;

// ---------- Evento: enviar el formulario ----------
formulario.addEventListener("submit", function (evento) {
  // Evitamos que la pagina se recargue
  evento.preventDefault();

  // 1. Leer los datos del formulario
  const serviciosMarcados = document.querySelectorAll('input[name="servicio"]:checked');
  const tamano = document.getElementById("tamano").value;
  const modalidadMarcada = document.querySelector('input[name="modalidad"]:checked');
  const fecha = campoFecha.value;
  const hora = document.getElementById("hora").value;
  const nombre = document.getElementById("nombre").value.trim();
  const telefono = document.getElementById("telefono").value.trim();
  const correo = document.getElementById("correo").value.trim();

  // 2. Validar
  const errores = [];

  if (serviciosMarcados.length === 0) {
    errores.push("Debes seleccionar al menos un servicio.");
  }
  if (tamano === "") {
    errores.push("Debes seleccionar el tamaño del espacio.");
  }
  if (modalidadMarcada === null) {
    errores.push("Debes seleccionar una modalidad.");
  }

  if (fecha === "") {
    errores.push("Debes indicar la fecha.");
  } else if (fecha < fechaHoy) {
    errores.push("La fecha no puede ser anterior a hoy.");
  } else if (new Date(fecha + "T00:00:00").getDay() === 0) {
    errores.push("No trabajamos los domingos. Elige otra fecha.");
  }

  if (hora === "") {
    errores.push("Debes indicar la hora.");
  } else if (hora < "08:00" || hora > "18:00") {
    errores.push("La hora debe estar entre 8:00 a.m. y 6:00 p.m.");
  }

  if (nombre.length < 3) {
    errores.push("Escribe tu nombre completo (mínimo 3 letras).");
  }

  // El telefono debe tener 10 numeros (se ignoran guiones y espacios)
  const soloNumeros = telefono.replace(/[^0-9]/g, "");
  if (telefono === "") {
    errores.push("Debes escribir tu telefono.");
  } else if (soloNumeros.length !== 10) {
    errores.push("El teléfono debe tener 10 números. Ejemplo: 809-000-0000.");
  }

  // El correo debe tener @ y un punto despuÃ©s
  if (correo === "") {
    errores.push("Debes escribir tu correo electrónico.");
  } else if (!correo.includes("@") || !correo.includes(".") || correo.length < 6) {
    errores.push("El correo no tiene un formato válido.");
  }

  // 3. Si hay errores, los mostramos y no seguimos
  if (errores.length > 0) {
    mostrarErrores(errores);
    return;
  }

  // 4. Calcular la cotizaciÃ³n
  calcularCotizacion(serviciosMarcados, tamano, modalidadMarcada.value, fecha, hora, nombre);
});

// ---------- Mostrar los errores en la pÃ¡gina ----------
function mostrarErrores(lista) {
  let html = "<strong>Por favor corrige lo siguiente:</strong><ul>";
  for (let i = 0; i < lista.length; i++) {
    html += "<li>" + lista[i] + "</li>";
  }
  html += "</ul>";

  divErrores.innerHTML = html;
  divErrores.classList.remove("oculto");
  divResumen.classList.add("oculto");
}
// ---------- Calcular y mostrar el resumen ----------
function calcularCotizacion(servicios, tamano, modalidad, fecha, hora, nombre) {
  const reglas = [];
  const nombresServicios = [];
  let total = 0;

  // Sumar las tarifas base de los servicios elegidos
  for (let i = 0; i < servicios.length; i++) {
    total = total + Number(servicios[i].dataset.precio);
    nombresServicios.push(servicios[i].value);
  }
  reglas.push("Suma de tarifas base: " + formatearDinero(total));

  // Regla 1: tamaño del espacio
  const multiplicador = multiplicadorTamano[tamano];
  if (multiplicador > 1) {
    total = total * multiplicador;
    reglas.push("Espacio " + nombreTamano[tamano].toLowerCase() + ": tarifa x" + multiplicador);
  } else {
    reglas.push("Espacio pequeño: sin ajuste (x1)");
  }

  // Regla 2: recargo si es sábado
  const esSabado = new Date(fecha + "T00:00:00").getDay() === 6;
  if (esSabado) {
    total = total + total * recargoSabado / 100;
    reglas.push("Servicio en sábado: recargo de " + recargoSabado + "%");
  }

  // Regla 3: descuento por varios servicios
  if (servicios.length >= 2) {
    total = total - total * descuentoVarios / 100;
    reglas.push("Dos o más servicios: descuento de " + descuentoVarios + "%");
  }

  // Regla 4: descuento por modalidad
  const descuento = descuentoModalidad[modalidad];
  if (descuento > 0) {
    total = total - total * descuento / 100;
    reglas.push("Modalidad " + nombreModalidad[modalidad].toLowerCase() + ": descuento de " + descuento + "%");
  } else {
    reglas.push("Modalidad única vez: sin descuento");
  }

  // Armar el resumen
  let html = "<h3>Resumen de tu cotización</h3>";
  html += "<p><strong>Cliente:</strong> " + nombre + "</p>";
  html += "<p><strong>Servicios:</strong> " + nombresServicios.join(", ") + "</p>";
  html += "<p><strong>Tamaño:</strong> " + nombreTamano[tamano] + "</p>";
  html += "<p><strong>Modalidad:</strong> " + nombreModalidad[modalidad] + "</p>";
  html += "<p><strong>Fecha y hora:</strong> " + fecha + " a las " + hora + "</p>";
  html += "<p><strong>Reglas aplicadas:</strong></p><ul>";
  for (let i = 0; i < reglas.length; i++) {
    html += "<li>" + reglas[i] + "</li>";
  }
  html += "</ul>";
  html += '<p class="total">Cotización estimada: ' + formatearDinero(total) + "</p>";
  html += "<p><em>Esto es una simulación académica. La solicitud no fue enviada ni confirmada.</em></p>";

  divResumen.innerHTML = html;
  divResumen.classList.remove("oculto");
  divErrores.classList.add("oculto");
}

// ---------- Dar formato al dinero ----------
function formatearDinero(numero) {
  return "RD$ " + numero.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

// ---------- Evento: botón limpiar ----------
formulario.addEventListener("reset", function () {
  divErrores.classList.add("oculto");
  divResumen.classList.add("oculto");
});



// =====================================================
// CARRITO DE COMPRAS
// =====================================================

// Elementos del carrito
const contadorCarrito = document.getElementById("contador-carrito");
const carritoItems = document.getElementById("carrito-items");
const carritoVacio = document.getElementById("carrito-vacio");
const carritoPie = document.getElementById("carrito-pie");
const carritoTotal = document.getElementById("carrito-total");
const carritoMensaje = document.getElementById("carrito-mensaje");

// Recuperar el carrito guardado para no perder al refrescar

let carrito = [];
try {
  carrito = JSON.parse(localStorage.getItem("carrito")) || [];
  // Descartar productos guardados con precio inválido (null o NaN)
  carrito = carrito.filter(function (p) {
    return p && Number(p.precio) > 0 && p.cantidad > 0;
  });
} catch (e) {
  carrito = [];
}

// Mostrar el precio en cada tarjeta de producto
document.querySelectorAll(".tarjeta-producto").forEach(function (tarjeta) {
  tarjeta.querySelector(".valor-precio").textContent =
    Number(tarjeta.dataset.precio).toLocaleString("en-US");
});

// Guardar el carrito y volver a dibujarlo

function guardarCarrito() {
  dibujarCarrito();
  // si el navegador bloquea localStorage, el carrito igual funciona
  try {
    localStorage.setItem("carrito", JSON.stringify(carrito));
  } catch (e) {}
}

// Dibujar el carrito en la página
function dibujarCarrito() {
  let html = "";
  let total = 0;
  let cantidadTotal = 0;

  for (let i = 0; i < carrito.length; i++) {
    const p = carrito[i];
    const subtotal = p.precio * p.cantidad;
    total += subtotal;
    cantidadTotal += p.cantidad;

    html += '<div class="item-carrito">' +
      '<div class="info"><strong>' + p.nombre + '</strong><br>' +
      formatearDinero(p.precio) + ' c/u</div>' +
      '<div class="cantidad">' +
      '<button type="button" data-accion="restar" data-indice="' + i + '">-</button>' +
      p.cantidad +
      '<button type="button" data-accion="sumar" data-indice="' + i + '">+</button>' +
      '</div>' +
      '<div>' + formatearDinero(subtotal) + '</div>' +
      '<button type="button" class="btn-quitar" data-accion="quitar" data-indice="' + i + '">Quitar</button>' +
      '</div>';
  }

  carritoItems.innerHTML = html;
  contadorCarrito.textContent = cantidadTotal;
  carritoTotal.textContent = "Total: " + formatearDinero(total);

  const vacio = carrito.length === 0;
  carritoVacio.classList.toggle("oculto", !vacio);
  carritoPie.classList.toggle("oculto", vacio);
}

// Evento: botones "Añadir al carrito" en los productos
document.querySelectorAll(".btn-carrito").forEach(function (boton) {
  boton.addEventListener("click", function () {
    const tarjeta = boton.closest(".tarjeta-producto");
    const nombre = tarjeta.querySelector("h3").textContent;
    const precio = Number(tarjeta.dataset.precio);

    // Si ya está en el carrito, solo aumentamos la cantidad
    const existente = carrito.find(function (p) { return p.nombre === nombre; });
    if (existente) {
      existente.cantidad++;
    } else {
      carrito.push({ nombre: nombre, precio: precio, cantidad: 1 });
    }

    carritoMensaje.classList.add("oculto");
    guardarCarrito();

    // Pequeño aviso visual en el botón
    boton.textContent = "¡Añadido!";
    boton.classList.add("agregado");
    setTimeout(function () {
      boton.textContent = "Añadir al carrito";
      boton.classList.remove("agregado");
    }, 900);
  });
});

// Evento: sumar, restar y quitar dentro del carrito
carritoItems.addEventListener("click", function (evento) {
  const accion = evento.target.dataset.accion;
  if (!accion) return;
  const i = Number(evento.target.dataset.indice);

  if (accion === "sumar") {
    carrito[i].cantidad++;
  } else if (accion === "restar") {
    carrito[i].cantidad--;
    if (carrito[i].cantidad <= 0) carrito.splice(i, 1);
  } else if (accion === "quitar") {
    carrito.splice(i, 1);
  }
  guardarCarrito();
});

// Evento: vaciar carrito
document.getElementById("btn-vaciar").addEventListener("click", function () {
  carrito = [];
  guardarCarrito();
});

// Evento: finalizar compra (simulación)
document.getElementById("btn-comprar").addEventListener("click", function () {
  carritoMensaje.innerHTML = "<strong>¡Gracias por tu compra!</strong> " +
    "<em>Esto es una simulación: no se realizó ningún pedido real.</em>";
  carritoMensaje.classList.remove("oculto");
  carrito = [];
  guardarCarrito();
});

// Dibujar el carrito al cargar la página
dibujarCarrito();


