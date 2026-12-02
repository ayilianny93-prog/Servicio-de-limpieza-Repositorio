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
