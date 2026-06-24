// === SELECCIÓN DE ELEMENTOS DEL DOM ===
const inputTarea = document.getElementById('input-tarea');
const btnAgregar = document.getElementById('btn-agregar');
const listaTareas = document.getElementById('lista-tareas');
const contador = document.getElementById('contador');
const btnLimpiar = document.getElementById('btn-limpiar');
const filtros = document.querySelectorAll('.filtro');

// === ESTADO DE LA APLICACIÓN ===
let tareas = [];          // Arreglo que guarda todas las tareas
let filtroActual = 'todas'; // Filtro activo: 'todas', 'activas' o 'completadas'

// === CARGAR TAREAS DESDE localStorage AL INICIAR ===
document.addEventListener('DOMContentLoaded', () => {
  const tareasGuardadas = localStorage.getItem('tareas');
  if (tareasGuardadas) {
    tareas = JSON.parse(tareasGuardadas);
  }
  renderizarTareas();
});

// === GUARDAR TAREAS EN localStorage ===
function guardarEnLocalStorage() {
  localStorage.setItem('tareas', JSON.stringify(tareas));
}

// === AGREGAR UNA NUEVA TAREA ===
function agregarTarea(texto) {
  // Validar que no esté vacío
  if (texto.trim() === '') {
    alert('Por favor escribe una tarea.');
    return;
  }

  const nuevaTarea = {
    id: Date.now(),          // Identificador único basado en la fecha actual
    texto: texto.trim(),     // El texto de la tarea
    completada: false        // Por defecto la tarea no está completada
  };

  tareas.push(nuevaTarea);  // Agregar al arreglo
  guardarEnLocalStorage();   // Persistir en localStorage
  renderizarTareas();        // Volver a pintar la lista
  inputTarea.value = '';     // Limpiar el input
  inputTarea.focus();        // Mantener el foco
}

// === ELIMINAR UNA TAREA POR SU ID ===
function eliminarTarea(id) {
  tareas = tareas.filter(tarea => tarea.id !== id);
  guardarEnLocalStorage();
  renderizarTareas();
  inputTarea.focus();
}

// === CAMBIAR EL ESTADO COMPLETADA DE UNA TAREA ===
function toggleCompletada(id) {
  const tarea = tareas.find(t => t.id === id);
  if (tarea) {
    tarea.completada = !tarea.completada;
    guardarEnLocalStorage();
    renderizarTareas();
  }
}

// === OBTENER TAREAS FILTRADAS SEGÚN EL FILTRO ACTUAL ===
function obtenerTareasFiltradas() {
  switch (filtroActual) {
    case 'activas':
      return tareas.filter(t => !t.completada);
    case 'completadas':
      return tareas.filter(t => t.completada);
    default:
      return [...tareas];
  }
}

// === ACTUALIZAR EL CONTADOR DE TAREAS PENDIENTES ===
function actualizarContador() {
  const pendientes = tareas.filter(t => !t.completada).length;
  contador.textContent = `${pendientes} tarea${pendientes !== 1 ? 's' : ''} pendiente${pendientes !== 1 ? 's' : ''}`;
}

// === RENDERIZAR LAS TAREAS EN EL DOM ===
function renderizarTareas() {
  const tareasFiltradas = obtenerTareasFiltradas();

  // Si no hay tareas, mostrar mensaje vacío
  if (tareasFiltradas.length === 0) {
    listaTareas.innerHTML = `
      <li class="tarea" style="justify-content: center; color: #aaa; border-bottom: none;">
        ${tareas.length === 0 ? 'No hay tareas aún. ¡Agrega una!' : 'No hay tareas que mostrar.'}
      </li>
    `;
    actualizarContador();
    return;
  }

  // Construir la lista de tareas como HTML
  let html = '';
  tareasFiltradas.forEach(tarea => {
    html += `
      <li class="tarea ${tarea.completada ? 'completada' : ''}" data-id="${tarea.id}">
        <input type="checkbox" ${tarea.completada ? 'checked' : ''}>
        <span class="texto">${tarea.texto}</span>
        <button class="btn-eliminar">&times;</button>
      </li>
    `;
  });

  listaTareas.innerHTML = html;
  actualizarContador();
}

// === ELIMINAR TODAS LAS TAREAS COMPLETADAS ===
function limpiarCompletadas() {
  tareas = tareas.filter(t => !t.completada);
  guardarEnLocalStorage();
  renderizarTareas();
}

// === CAMBIAR EL FILTRO ACTIVO ===
function cambiarFiltro(filtro) {
  filtroActual = filtro;

  // Actualizar la clase 'activo' visualmente
  filtros.forEach(btn => {
    btn.classList.remove('activo');
    if (btn.dataset.filtro === filtro) {
      btn.classList.add('activo');
    }
  });

  renderizarTareas();
}

// === EVENTOS ===

// Agregar tarea al hacer clic en el botón
btnAgregar.addEventListener('click', () => {
  agregarTarea(inputTarea.value);
});

// Agregar tarea al presionar Enter
inputTarea.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    agregarTarea(inputTarea.value);
  }
});

// Delegación de eventos en la lista (clic en checkbox o botón eliminar)
listaTareas.addEventListener('click', (e) => {
  const tareaLi = e.target.closest('.tarea');

  if (!tareaLi) return;

  const id = Number(tareaLi.dataset.id);

  // Si se hizo clic en el checkbox
  if (e.target.type === 'checkbox') {
    toggleCompletada(id);
  }

  // Si se hizo clic en el botón de eliminar
  if (e.target.classList.contains('btn-eliminar')) {
    eliminarTarea(id);
  }
});

// Eventos para los botones de filtro
filtros.forEach(btn => {
  btn.addEventListener('click', () => {
    cambiarFiltro(btn.dataset.filtro);
  });
});

// Evento para limpiar tareas completadas
btnLimpiar.addEventListener('click', limpiarCompletadas);
