document.addEventListener('DOMContentLoaded', function () {
    console.log('Página cargada, iniciando...');
    cargarPiononos();

    const form = document.getElementById('formInsertarPionono');
    if (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            guardarPionono();
        });
    }

    const btnCancelar = document.getElementById('btnCancelar');
    if (btnCancelar) {
        btnCancelar.addEventListener('click', function () {
            cancelarEdicion();
        });
    }
});

async function cargarPiononos() {
    console.log('Cargando piononos...');

    fetch('/EjemploRestPiononos/pastelservlet/')
        .then(response => {
            console.log('📡 Respuesta recibida:', response.status);
            if (!response.ok) {
                throw new Error('Error al obtener los datos: ' + response.status);
            }
            return response.json();
        })
        .then(datos => {
            console.log('Datos recibidos:', datos);
            const tableBody = document.getElementById('piononosTableBody');
            tableBody.innerHTML = '';

            if (datos.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 2rem;">No hay piononos registrados</td></tr>';
                return;
            }

            datos.forEach(pionono => {
                const fila = document.createElement('tr');
                fila.innerHTML = `
                    <td>${pionono.id}</td>
                    <td>${pionono.nombre}</td>
                    <td>${pionono.sabor}</td>
                    <td>€${pionono.precio.toFixed(2)}</td>
                    <td>${pionono.porciones}</td>
                    <td>
                        <button class="btn-editar" onclick="editarPionono(${pionono.id})">Editar</button>
                        <button class="btn-eliminar" onclick="eliminarPionono(${pionono.id})">Eliminar</button>
                    </td>
                `;
                tableBody.appendChild(fila);
            });
        })
        .catch(error => {
            console.error('Error:', error);
            const tableBody = document.getElementById('piononosTableBody');
            tableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 2rem; color: red;">Error: ${error.message}</td></tr>`;
        });
}

async function guardarPionono() {
    console.log('Guardando pionono...');

    const piononoId = document.getElementById('piononoId').value;
    const nombre = document.getElementById('nombre').value;
    const sabor = document.getElementById('sabor').value;
    const precio = parseFloat(document.getElementById('precio').value);
    const porciones = parseInt(document.getElementById('porciones').value);

    const pionono = {
        nombre: nombre,
        sabor: sabor,
        precio: precio,
        porciones: porciones
    };

    console.log('Datos a enviar:', pionono);

    const url = piononoId ? `/EjemploRestPiononos/pastelservlet/${piononoId}` : '/EjemploRestPiononos/pastelservlet/';
    const method = piononoId ? 'PUT' : 'POST';

    console.log(`🔧 ${method} ${url}`);

    fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(pionono)
    })
        .then(response => {
            console.log('Respuesta:', response.status);
            if (!response.ok) {
                throw new Error('Error al guardar: ' + response.status);
            }
            return response.json();
        })
        .then(data => {
            console.log('Pionono guardado:', data);
            cargarPiononos();
            document.getElementById('formInsertarPionono').reset();
            document.getElementById('piononoId').value = '';
            document.getElementById('formTitle').textContent = 'Agregar nuevo pionono';
            document.getElementById('btnSubmit').textContent = 'Agregar';
            document.getElementById('btnCancelar').style.display = 'none';

            alert('Pionono guardado correctamente');
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Error al guardar el pionono: ' + error.message);
        });
}

function editarPionono(id) {
    console.log('✏Editando pionono ID:', id);

    fetch(`/EjemploRestPiononos/pastelservlet/${id}`)
        .then(response => {
            console.log('📡 Respuesta:', response.status);
            if (!response.ok) {
                throw new Error('Error al obtener el pionono: ' + response.status);
            }
            return response.json();
        })
        .then(pionono => {
            console.log('Pionono obtenido:', pionono);

            document.getElementById('piononoId').value = pionono.id;
            document.getElementById('nombre').value = pionono.nombre;
            document.getElementById('sabor').value = pionono.sabor;
            document.getElementById('precio').value = pionono.precio;
            document.getElementById('porciones').value = pionono.porciones;

            document.getElementById('formTitle').textContent = 'Editar pionono';
            document.getElementById('btnSubmit').textContent = 'Actualizar';
            document.getElementById('btnCancelar').style.display = 'inline-block';

            window.scrollTo({
                top: document.querySelector('.formulario-container').offsetTop - 20,
                behavior: 'smooth'
            });
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Error al cargar el pionono: ' + error.message);
        });
}

function eliminarPionono(id) {
    console.log('🗑Eliminando pionono ID:', id);

    if (confirm('¿Estás seguro de que deseas eliminar este pionono?')) {
        fetch(`/EjemploRestPiononos/pastelservlet/${id}`, {
            method: 'DELETE'
        })
            .then(response => {
                console.log('Respuesta:', response.status);
                if (!response.ok) {
                    throw new Error('Error al eliminar: ' + response.status);
                }
                alert('Pionono eliminado correctamente');
                cargarPiononos();
            })
            .catch(error => {
                console.error('Error:', error);
                alert('Error al eliminar el pionono: ' + error.message);
            });
    }
}

function cancelarEdicion() {
    console.log('Cancelando edición...');
    document.getElementById('piononoId').value = '';
    document.getElementById('formInsertarPionono').reset();
    document.getElementById('formTitle').textContent = 'Agregar nuevo pionono';
    document.getElementById('btnSubmit').textContent = 'Agregar';
    document.getElementById('btnCancelar').style.display = 'none';
}