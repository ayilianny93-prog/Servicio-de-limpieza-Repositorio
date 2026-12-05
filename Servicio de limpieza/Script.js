// ESPERAR A QUE CARGUE EL DOCUMENTO

document.addEventListener("DOMContentLoaded", function () {

    const formulario = document.getElementById("formulario");

    const errores = document.getElementById("errores");

    const resumen = document.getElementById("resumen");


    // COMPROBAR QUE EXISTAN LOS ELEMENTOS

    if (!formulario || !errores || !resumen) {
        console.error("No se encontraron los elementos del formulario.");
        return;
    }


    // CALCULAR COTIZACIÓN

    formulario.addEventListener("submit", function (event) {

        // EVITAR RECARGAR LA PÁGINA

        event.preventDefault();

        console.log("Botón calcular presionado correctamente.");


        // LIMPIAR RESULTADOS ANTERIORES

        errores.innerHTML = "";
        resumen.innerHTML = "";

        errores.classList.add("oculto");
        resumen.classList.add("oculto");


        // OBTENER DATOS

        const servicios = document.querySelectorAll(
            'input[name="servicio"]:checked'
        );

        const tamano = document.getElementById("tamano").value;

        const modalidad = document.querySelector(
            'input[name="modalidad"]:checked'
        );

        const fecha = document.getElementById("fecha").value;

        const hora = document.getElementById("hora").value;

        const nombre = document.getElementById("nombre").value.trim();

        const telefono = document.getElementById("telefono").value.trim();

        const correo = document.getElementById("correo").value.trim();


        // VALIDAR INFORMACIÓN

        let listaErrores = [];

        if (servicios.length === 0) {
            listaErrores.push("Debes seleccionar al menos un servicio.");
        }

        if (tamano === "") {
            listaErrores.push("Debes seleccionar el tamaño del espacio.");
        }

        if (!modalidad) {
            listaErrores.push("Debes seleccionar una modalidad.");
        }

        if (fecha === "") {
            listaErrores.push("Debes seleccionar una fecha.");
        }

        if (hora === "") {
            listaErrores.push("Debes seleccionar una hora.");
        }
        const soloLetras = /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/;

if (nombre === "") {
    listaErrores.push("Debes escribir tu nombre completo.");
} else if (!soloLetras.test(nombre)) {
    listaErrores.push("El nombre completo solo puede contener letras.");
}

        if (telefono === "") {
            listaErrores.push("Debes introducir tu teléfono.");
        }

        if (correo === "") {
            listaErrores.push("Debes introducir tu correo electrónico.");
        }


        // VALIDAR CORREO

        const expresionCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (correo !== "" && !expresionCorreo.test(correo)) {
            listaErrores.push("El correo electrónico no es válido.");
        }


        // VALIDAR TELÉFONO

        const numerosTelefono = telefono.replace(/\D/g, "");

        if (telefono !== "" && numerosTelefono.length < 10) {
            listaErrores.push("Introduce un número de teléfono válido.");
        }


        // VALIDAR HORA

        if (hora !== "" && (hora < "08:00" || hora > "18:00")) {
            listaErrores.push("El horario permitido es de 8:00 a.m. a 6:00 p.m.");
        }


        // VALIDAR FECHA

        if (fecha !== "") {

            const fechaSeleccionada = new Date(fecha + "T00:00:00");

            const hoy = new Date();

            hoy.setHours(0, 0, 0, 0);

            if (fechaSeleccionada < hoy) {
                listaErrores.push("No puedes seleccionar una fecha pasada.");
            }

        }


        // MOSTRAR ERRORES SI EXISTEN

        if (listaErrores.length > 0) {

            errores.innerHTML = `
                <h3>¡Atención! Revisa los siguientes datos:</h3>

                <ul>
                    ${listaErrores.map(error => `<li>${error}</li>`).join("")}
                </ul>
            `;

            errores.classList.remove("oculto");

            errores.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

            return;

        }


        // INICIAR CÁLCULO

        let total = 0;


        // SUMAR LOS SERVICIOS

        servicios.forEach(function (servicio) {

            total += Number(servicio.dataset.precio);

        });


        // CALCULAR TAMAÑO DEL ESPACIO

        let multiplicador = 1;

        if (tamano === "mediano") {
            multiplicador = 1.5;
        }

        if (tamano === "grande") {
            multiplicador = 2;
        }

        total = total * multiplicador;

        const precioBase = total;


        // RECARGO POR SÁBADO

        const dia = new Date(fecha + "T00:00:00").getDay();

        let recargo = 0;

        if (dia === 6) {

            recargo = total * 0.10;

            total += recargo;

        }


        // DESCUENTO POR VARIOS SERVICIOS

        let descuentoServicios = 0;

        if (servicios.length >= 2) {

            descuentoServicios = total * 0.05;

            total -= descuentoServicios;

        }


        // DESCUENTO POR MODALIDAD

        let descuentoModalidad = 0;

        if (modalidad.value === "semanal") {

            descuentoModalidad = total * 0.10;

        }

        if (modalidad.value === "mensual") {

            descuentoModalidad = total * 0.05;

        }

        total -= descuentoModalidad;


        // FORMATO DE MONEDA

        const dinero = new Intl.NumberFormat("es-DO", {

            style: "currency",

            currency: "DOP"

        });


        // LISTA DE SERVICIOS

        let listaServicios = "";

        servicios.forEach(function (servicio) {

            listaServicios += `<li>${servicio.value}</li>`;

        });


        // OBTENER NOMBRE DEL TAMAÑO

        const nombresTamano = {

            pequeno: "Pequeño",

            mediano: "Mediano",

            grande: "Grande"

        };


        // OBTENER NOMBRE DE LA MODALIDAD

        const nombresModalidad = {

            unica: "Única vez",

            semanal: "Semanal",

            mensual: "Mensual"

        };


        // CONSTRUIR RESULTADO

        resumen.innerHTML = `

            <h2>¡Cotización calculada correctamente!</h2>

            <h3>Información del cliente</h3>

            <p><strong>Nombre:</strong> ${nombre}</p>

            <p><strong>Teléfono:</strong> ${telefono}</p>

            <p><strong>Correo:</strong> ${correo}</p>


            <h3>Detalles del servicio</h3>

            <p><strong>Servicios seleccionados:</strong></p>

            <ul>
                ${listaServicios}
            </ul>

            <p><strong>Tamaño:</strong> ${nombresTamano[tamano]}</p>

            <p><strong>Modalidad:</strong> ${nombresModalidad[modalidad.value]}</p>

            <p><strong>Fecha:</strong> ${fecha}</p>

            <p><strong>Hora:</strong> ${hora}</p>


            <h3>Desglose de la cotización</h3>

            <p>Precio base: ${dinero.format(precioBase)}</p>

            <p>Recargo por sábado: ${dinero.format(recargo)}</p>

            <p>Descuento por servicios: -${dinero.format(descuentoServicios)}</p>

            <p>Descuento por modalidad: -${dinero.format(descuentoModalidad)}</p>


            <div class="total-final">

                TOTAL A PAGAR: ${dinero.format(total)}

            </div>


            <p style="margin-top:20px;">

                Esta cotización es una estimación académica.
                No representa una reserva ni un pago real.

            </p>

        `;


        // MOSTRAR RESULTADO

        resumen.classList.remove("oculto");

        // DESPLAZARSE HASTA EL RESULTADO

        resumen.scrollIntoView({

            behavior: "smooth",

            block: "start"

        });


        console.log("Cotización calculada:", total);

    });



    // BOTÓN LIMPIAR

    formulario.addEventListener("reset", function () {

        errores.innerHTML = "";

        resumen.innerHTML = "";

        errores.classList.add("oculto");

        resumen.classList.add("oculto");

    });


    console.log("Sistema de cotización cargado correctamente.");

});
