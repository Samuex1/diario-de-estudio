// Clave con la que guardamos las sesiones en localStorage.
const CLAVE_SESIONES = "diarioDeEstudio.sesiones";

// Elementos de la página.
const formulario = document.querySelector("#formulario-sesion");
const campoFecha = document.querySelector("#fecha");
const campoTema = document.querySelector("#tema");
const campoMinutos = document.querySelector("#minutos");
const mensajeError = document.querySelector("#mensaje-error");
const elementoRacha = document.querySelector("#racha");
const textoRacha = document.querySelector("#racha-texto");
const elementoMejorRacha = document.querySelector("#mejor-racha");
const textoMejorRacha = document.querySelector("#mejor-racha-texto");
const listaSesiones = document.querySelector("#lista-sesiones");

// Cada sesión se guarda así: { fecha: "2026-12-12", tema: "Matemáticas", minutos: 45 }
let sesiones = cargarSesiones();

// --- Fechas ---

// Devuelve una fecha local en formato "AAAA-MM-DD".
// Usamos los métodos locales para no pasar por UTC.
function aTextoFecha(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

// Convierte "AAAA-MM-DD" en una fecha local.
function aFecha(texto) {
  const partes = texto.split("-");
  const anio = Number(partes[0]);
  const mes = Number(partes[1]);
  const dia = Number(partes[2]);
  return new Date(anio, mes - 1, dia);
}

// Texto bonito para la lista: "Vie, 12 dic 2026".
function formatearFecha(texto) {
  const fecha = aFecha(texto);
  const formateada = new Intl.DateTimeFormat("es-ES", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(fecha);

  return formateada.charAt(0).toUpperCase() + formateada.slice(1);
}

// --- Racha ---

function calcularRacha(lista) {
  // Días que tienen al menos una sesión.
  const diasConSesion = new Set(lista.map((sesion) => sesion.fecha));

  const cursor = new Date();
  const hoy = aTextoFecha(cursor);

  // Si hoy aún no hay sesión, la racha sigue viva si ayer sí se estudió.
  if (!diasConSesion.has(hoy)) {
    cursor.setDate(cursor.getDate() - 1);
    if (!diasConSesion.has(aTextoFecha(cursor))) {
      return 0;
    }
  }

  // Contamos hacia atrás, día a día.
  let racha = 0;
  while (diasConSesion.has(aTextoFecha(cursor))) {
    racha += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return racha;
}

// Indica si "actual" es el día siguiente a "anterior".
function esDiaSiguiente(anterior, actual) {
  const fecha = aFecha(anterior);
  fecha.setDate(fecha.getDate() + 1);
  return aTextoFecha(fecha) === actual;
}

function calcularMejorRacha(lista) {
  const hoy = aTextoFecha(new Date());

  // Fechas únicas hasta hoy; las futuras no suman.
  // El formato AAAA-MM-DD permite ordenarlas como texto.
  const dias = [...new Set(lista.map((sesion) => sesion.fecha))]
    .filter((fecha) => fecha <= hoy)
    .sort();

  let mejor = 0;
  let seguidos = 0;

  for (let i = 0; i < dias.length; i += 1) {
    if (i > 0 && esDiaSiguiente(dias[i - 1], dias[i])) {
      seguidos += 1;
    } else {
      seguidos = 1;
    }

    if (seguidos > mejor) {
      mejor = seguidos;
    }
  }

  return mejor;
}

// --- Guardado ---

function cargarSesiones() {
  try {
    const guardado = localStorage.getItem(CLAVE_SESIONES);
    if (!guardado) {
      return [];
    }

    const datos = JSON.parse(guardado);
    return Array.isArray(datos) ? datos : [];
  } catch (error) {
    return [];
  }
}

function guardarSesiones() {
  try {
    localStorage.setItem(CLAVE_SESIONES, JSON.stringify(sesiones));
  } catch (error) {
    mostrarError("No se han podido guardar los datos en este navegador.");
  }
}

// --- Pantalla ---

function textoDias(cantidad) {
  return cantidad === 1 ? "día seguido" : "días seguidos";
}

function mostrarRachas() {
  const racha = calcularRacha(sesiones);
  const mejor = calcularMejorRacha(sesiones);

  elementoRacha.textContent = racha;
  elementoMejorRacha.textContent = mejor;
  textoRacha.textContent = textoDias(racha);
  textoMejorRacha.textContent = textoDias(mejor);
}

function mostrarSesiones() {
  listaSesiones.innerHTML = "";

  if (sesiones.length === 0) {
    const vacio = document.createElement("li");
    vacio.className = "vacio";
    vacio.textContent = "Todavía no hay sesiones. ¡Registra la primera!";
    listaSesiones.appendChild(vacio);
    return;
  }

  // Copia ordenada de la más reciente a la más antigua.
  const ordenadas = [...sesiones].sort(function (a, b) {
    if (a.fecha === b.fecha) {
      return 0;
    }
    return a.fecha < b.fecha ? 1 : -1;
  });

  for (const sesion of ordenadas) {
    const elemento = document.createElement("li");
    elemento.className = "sesion";

    const info = document.createElement("div");

    const tema = document.createElement("p");
    tema.className = "sesion-tema";
    tema.textContent = sesion.tema;

    const fecha = document.createElement("p");
    fecha.className = "sesion-fecha";
    fecha.textContent = formatearFecha(sesion.fecha);

    info.append(tema, fecha);

    const minutos = document.createElement("span");
    minutos.className = "sesion-minutos";
    minutos.textContent = `${sesion.minutos} min`;

    elemento.append(info, minutos);
    listaSesiones.appendChild(elemento);
  }
}

function mostrarTodo() {
  mostrarRachas();
  mostrarSesiones();
}

function mostrarError(texto) {
  mensajeError.textContent = texto;
  mensajeError.hidden = false;
}

function ocultarError() {
  mensajeError.textContent = "";
  mensajeError.hidden = true;
}

// --- Formulario ---

formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();

  const fecha = campoFecha.value;
  const tema = campoTema.value.trim();
  const minutos = Number(campoMinutos.value);

  if (!fecha) {
    mostrarError("Elige una fecha.");
    return;
  }

  if (!tema) {
    mostrarError("Escribe el tema de la sesión.");
    return;
  }

  if (!Number.isFinite(minutos) || minutos <= 0) {
    mostrarError("Los minutos deben ser un número mayor que 0.");
    return;
  }

  sesiones.unshift({ fecha: fecha, tema: tema, minutos: minutos });
  ocultarError();
  guardarSesiones();
  mostrarTodo();

  // Dejamos la fecha elegida para poder apuntar varias sesiones del mismo día.
  campoTema.value = "";
  campoMinutos.value = "";
  campoTema.focus();
});

// Al empezar, la fecha del formulario es hoy.
campoFecha.value = aTextoFecha(new Date());
mostrarTodo();
