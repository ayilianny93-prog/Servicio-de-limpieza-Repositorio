// =====================================================
// Cotizador de servicios de limpieza
// =====================================================

// ---------- Elementos de la pÃ¡gina ----------
const formulario = document.getElementById("formulario");
const divErrores = document.getElementById("errores");
const divResumen = document.getElementById("resumen");
const campoFecha = document.getElementById("fecha");

// ---------- Datos de las reglas de cotizaciÃ³n ----------
const multiplicadorTamano = { pequeno: 1, mediano: 1.5, grande: 2 };
const nombreTamano = { pequeno: "PequeÃ±o", mediano: "Mediano", grande: "Grande" };
const descuentoModalidad = { unica: 0, semanal: 10, mensual: 5 };
const nombreModalidad = { unica: "Ãšnica vez", semanal: "Semanal", mensual: "Mensual" };
const recargoSabado = 10;   // porcentaje
const descuentoVarios = 5;  // porcentaje

// ---------- Guardar y recuperar la posiciÃ³n de la pÃ¡gina ----------
// Cada vez que el usuario hace scroll, guardamos la posiciÃ³n
window.addEventListener("scroll", function () {
  localStorage.setItem("posicionScroll", window.scrollY);
});

// Al cargar la pÃ¡gina, volvemos a la posiciÃ³n guardada
window.addEventListener("load", function () {
  const posicionGuardada = localStorage.getItem("posicionScroll");
  if (posicionGuardada !== null) {
    window.scrollTo({ top: Number(posicionGuardada), behavior: "instant" });
  }
});

// ---------- La fecha mÃ­nima es hoy ----------
const hoy = new Date();
const mes = String(hoy.getMonth() + 1).padStart(2, "0");
const dia = String(hoy.getDate()).padStart(2, "0");
const fechaHoy = hoy.getFullYear() + "-" + mes + "-" + dia;
campoFecha.min = fechaHoy;

// ---------- Evento: enviar el formulario ----------
formulario.addEventListener("submit", function (evento) {
  // Evitamos que la pÃ¡gina se recargue
  evento.preventDefault();

  // 1. Leer los datos del formulario (DOM)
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
    errores.push("Debes seleccionar el tamaÃ±o del espacio.");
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
    errores.push("Escribe tu nombre completo (mÃ­nimo 3 letras).");
  }

  // El telÃ©fono debe tener 10 nÃºmeros (se ignoran guiones y espacios)
  const soloNumeros = telefono.replace(/[^0-9]/g, "");
  if (telefono === "") {
    errores.push("Debes escribir tu telÃ©fono.");
  } else if (soloNumeros.length !== 10) {
    errores.push("El telÃ©fono debe tener 10 nÃºmeros. Ejemplo: 809-000-0000.");
  }

  // El correo debe tener @ y un punto despuÃ©s
  if (correo === "") {
    errores.push("Debes escribir tu correo electrÃ³nico.");
  } else if (!correo.includes("@") || !correo.includes(".") || correo.length < 6) {
    errores.push("El correo no tiene un formato vÃ¡lido.");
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
