
/*MENÚ — Marcar página activa */
function marcarPaginaActiva() {
    const pagina = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-menu a').forEach(link => {
        if (link.getAttribute('href') === pagina) {
            link.classList.add('active');
        }
    });
}

/*CARRITO*/
function obtenerCarrito() {
    try {
        return JSON.parse(localStorage.getItem('marketvibe_carrito')) || [];
    } catch (e) { return []; }
}

function guardarCarrito(carrito) {
    localStorage.setItem('marketvibe_carrito', JSON.stringify(carrito));
}

function actualizarContadorMenu() {
    const carrito = obtenerCarrito();
    const total   = carrito.reduce((sum, item) => sum + item.cantidad, 0);
    document.querySelectorAll('.cart-count').forEach(el => {
        el.textContent = total > 0 ? total : '';
        el.style.display = total > 0 ? 'inline-flex' : 'none';
    });
}

function agregarAlCarrito(producto) {
    const carrito = obtenerCarrito();
    const idx     = carrito.findIndex(p => p.id === producto.id);
    if (idx >= 0) {
        carrito[idx].cantidad += 1;
    } else {
        carrito.push({ ...producto, cantidad: 1 });
    }
    guardarCarrito(carrito);
    actualizarContadorMenu();
}

/*INICIO — Mensaje dinámico*/
function mostrarMensajeDinamico() {
    const el = document.getElementById('mensaje-dinamico');
    if (!el) return;
    const ahora = new Date();
    const hora  = ahora.getHours();
    const dias  = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
    const meses = ['enero','febrero','marzo','abril','mayo','junio',
                   'julio','agosto','septiembre','octubre','noviembre','diciembre'];
    let saludo;
    if (hora >= 5 && hora < 12)        saludo = '¡Buenos días';
    else if (hora >= 12 && hora < 19)  saludo = '¡Buenas tardes';
    else                                saludo = '¡Buenas noches';
    const fechaStr = `${dias[ahora.getDay()]} ${ahora.getDate()} de ${meses[ahora.getMonth()]} de ${ahora.getFullYear()}`;
    el.textContent = `${saludo}! Hoy es ${fechaStr}. ¡Gracias por visitar MarketVibe!`;
}

/*REGISTRO — Botón deshabilitado + validación*/
function iniciarRegistro() {
    const form      = document.getElementById('form-registro');
    const checkbox  = document.getElementById('terms');
    const btnSubmit = document.getElementById('btn-submit');
    const msgExito  = document.getElementById('msg-exito');
    if (!form) return;

    btnSubmit.disabled = true;

    checkbox.addEventListener('change', () => {
        btnSubmit.disabled = !checkbox.checked;
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const nombre   = document.getElementById('nombre').value.trim();
        const apellido = document.getElementById('apellido').value.trim();
        const email    = document.getElementById('email').value.trim();
        const password = document.getElementById('contrasena').value;
        const fechaNac = document.getElementById('fecha-nac').value;
        const telefono = document.getElementById('telefono').value.trim();
        const regexEmail = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;

        if (!nombre || !apellido || !email || !password || !fechaNac || !telefono) {
            alert('Por favor completa todos los campos.');
            return;
        }
        if (!regexEmail.test(email)) {
            alert('Por favor ingresa un correo electrónico válido.');
            return;
        }
        if (password.length < 6) {
            alert('La contraseña debe tener al menos 6 caracteres.');
            return;
        }
        if (!checkbox.checked) {
            alert('Debes aceptar los términos y condiciones.');
            return;
        }
        form.style.display   = 'none';
        msgExito.style.display = 'block';
    });
}

/* QUIÉNES SOMOS — Ver más / Ver menos*/
function iniciarVerMas() {
    const btn   = document.getElementById('btn-ver-mas');
    const extra = document.getElementById('extra-info');
    if (!btn || !extra) return;
    btn.addEventListener('click', () => {
        if (extra.style.display === 'none' || extra.style.display === '') {
            extra.style.display = 'block';
            btn.textContent = 'Ver menos información';
        } else {
            extra.style.display = 'none';
            btn.textContent = 'Ver más información';
        }
    });
}

/*CATÁLOGO — Agregar al carrito + contador*/
function iniciarCatalogo() {
    document.querySelectorAll('.btn-agregar').forEach(btn => {
        btn.addEventListener('click', () => {
            const article   = btn.closest('article');
            const nombre    = article.querySelector('h2').textContent.trim();
            const img       = article.querySelector('img').getAttribute('src');
            const precioStr = article.querySelector('.precio-valor').textContent.replace(/[$,\s]/g, '');
            const precio    = parseFloat(precioStr) || 0;
            const id        = nombre.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

            agregarAlCarrito({ id, nombre, img, precio });

            btn.textContent = '✓ Agregado';
            btn.disabled    = true;
            btn.classList.add('btn-agregado');
            setTimeout(() => {
                btn.textContent = 'Agregar al Carrito';
                btn.disabled    = false;
                btn.classList.remove('btn-agregado');
            }, 1500);
        });
    });
}

/*CARRITO — Renderizar desde localStorage*/
function iniciarCarrito() {
    if (!document.getElementById('cuerpoCarrito')) return;
    renderizarCarrito();
}

function renderizarCarrito() {
    const tbody   = document.getElementById('cuerpoCarrito');
    const vacio   = document.getElementById('carrito-vacio');
    const resumen = document.getElementById('resumen-carrito');
    const carrito = obtenerCarrito();

    tbody.innerHTML = '';

    if (carrito.length === 0) {
        if (vacio)   vacio.style.display   = 'block';
        if (resumen) resumen.style.display = 'none';
        calcTotal();
        return;
    }

    if (vacio)   vacio.style.display   = 'none';
    if (resumen) resumen.style.display = 'block';

    carrito.forEach((producto, idx) => {
        const subtotal = producto.precio * producto.cantidad;
        const tr = document.createElement('tr');
        tr.dataset.idx = idx;
        tr.innerHTML = `
            <td><img src="${producto.img}" alt="${producto.nombre}" width="80" onerror="this.src=''"></td>
            <td><strong>${producto.nombre}</strong></td>
            <td>
                <button class="qty-btn minus" data-idx="${idx}">−</button>
                <input type="number" value="${producto.cantidad}" min="1" max="99" data-idx="${idx}">
                <button class="qty-btn plus" data-idx="${idx}">+</button>
            </td>
            <td class="col-precio">$${producto.precio.toLocaleString('es-MX')}</td>
            <td class="subtotal col-subtotal">$${subtotal.toLocaleString('es-MX')}</td>
            <td><button class="btn-eliminar" data-idx="${idx}">✕ Eliminar</button></td>
        `;
        tbody.appendChild(tr);
    });

    /* Botón − */
    tbody.querySelectorAll('.qty-btn.minus').forEach(btn => {
        btn.addEventListener('click', () => {
            const c = obtenerCarrito();
            const i = parseInt(btn.dataset.idx);
            if (c[i].cantidad > 1) { c[i].cantidad -= 1; guardarCarrito(c); renderizarCarrito(); }
        });
    });

    /* Botón + */
    tbody.querySelectorAll('.qty-btn.plus').forEach(btn => {
        btn.addEventListener('click', () => {
            const c = obtenerCarrito();
            const i = parseInt(btn.dataset.idx);
            c[i].cantidad += 1;
            guardarCarrito(c);
            renderizarCarrito();
        });
    });

    /* Input directo */
    tbody.querySelectorAll('input[type="number"]').forEach(input => {
        input.addEventListener('change', () => {
            const c   = obtenerCarrito();
            const i   = parseInt(input.dataset.idx);
            const val = parseInt(input.value);
            if (!isNaN(val) && val >= 1) { c[i].cantidad = val; guardarCarrito(c); renderizarCarrito(); }
        });
    });

    /* Eliminar con animación */
    tbody.querySelectorAll('.btn-eliminar').forEach(btn => {
        btn.addEventListener('click', () => {
            const tr = btn.closest('tr');
            tr.classList.add('removing');
            tr.addEventListener('animationend', () => {
                const c = obtenerCarrito();
                const i = parseInt(btn.dataset.idx);
                c.splice(i, 1);
                guardarCarrito(c);
                renderizarCarrito();
                actualizarContadorMenu();
            });
        });
    });

    calcTotal();
    actualizarContadorMenu();
}

function calcTotal() {
    const carrito = obtenerCarrito();
    const total   = carrito.reduce((sum, p) => sum + p.precio * p.cantidad, 0);
    const fmt     = '$' + total.toLocaleString('es-MX');
    const subEl   = document.getElementById('sub-total');
    const grandEl = document.getElementById('grand-total');
    if (subEl)   subEl.textContent   = fmt;
    if (grandEl) grandEl.textContent = fmt;
}

function iniciarBtnVaciar() {
    const btn = document.getElementById('btn-vaciar');
    if (!btn) return;
    btn.addEventListener('click', () => {
        if (confirm('¿Deseas vaciar el carrito completo?')) {
            guardarCarrito([]);
            renderizarCarrito();
            actualizarContadorMenu();
        }
    });
}

/* BÚSQUEDA — Mostrar mensaje de texto + productos ficticios*/
const PRODUCTOS_FICTICIOS = [
    { nombre: 'Vela aromática de soya',       img: 'imgs/vela.png',      categoria: 'Hogar y Decoración',      precio: 459  },
    { nombre: 'Macetas de cerámica',           img: 'imgs/maseta.png',    categoria: 'Hogar y Decoración',      precio: 250  },
    { nombre: 'Fundas para laptop',            img: 'imgs/funda.png',     categoria: 'Tecnología y Accesorios', precio: 700  },
    { nombre: 'Lámparas LED para lectura',     img: 'imgs/lampara.png',   categoria: 'Tecnología y Accesorios', precio: 325  },
    { nombre: 'Mochilas de tela impermeable',  img: 'imgs/mochila.png',   categoria: 'Moda y Accesorios',       precio: 599  },
    { nombre: 'Pulseras de piedras naturales', img: 'imgs/pulsera.png',   categoria: 'Moda y Accesorios',       precio: 100  },
    { nombre: 'Kits de jabones artesanales',   img: 'imgs/jabones.png',   categoria: 'Cuidado Personal',        precio: 1000 },
    { nombre: 'Aceites esenciales naturales',  img: 'imgs/aceite.png',    categoria: 'Cuidado Personal',        precio: 800  },
    { nombre: 'Posavasos de silicona',         img: 'imgs/posavasos.png', categoria: 'Oficina en Casa',         precio: 350  },
    { nombre: 'Agendas ecológicas',            img: 'imgs/agenda.png',    categoria: 'Oficina en Casa',         precio: 650  },
];

function iniciarBusqueda() {
    const form  = document.getElementById('search-form');
    const input = document.getElementById('search-input');
    if (!form || !input) return;
    form.addEventListener('submit', (e) => { e.preventDefault(); doSearch(); });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') doSearch(); });
}

function doSearch() {
    const input = document.getElementById('search-input');
    const label = document.getElementById('results-label');
    const list  = document.getElementById('results-list');
    if (!input || !label || !list) return;

    const query = input.value.trim();
    if (!query) {
        label.textContent = 'Ingresa un término para buscar.';
        list.innerHTML    = '';
        return;
    }

    /* Requisito: mostrar el texto ingresado */
    label.innerHTML = `Resultados para la búsqueda de <strong>"${query}"</strong>:`;

    const queryLower = query.toLowerCase();
    let results = PRODUCTOS_FICTICIOS.filter(p =>
        p.nombre.toLowerCase().includes(queryLower) ||
        p.categoria.toLowerCase().includes(queryLower)
    );

    /* Si no hay coincidencias, mostrar ficticios igual */
    if (results.length === 0) {
        results = PRODUCTOS_FICTICIOS.slice(0, 4);
    }

    list.innerHTML = '';
    results.forEach((p, i) => {
        const li = document.createElement('li');
        li.innerHTML = `
            <div class="resultado-producto">
                <img src="${p.img}" alt="${p.nombre}" onerror="this.src=''">
                <h3>${p.nombre}</h3>
                <span class="categoria">${p.categoria}</span>
                <span class="precio">$${p.precio.toLocaleString('es-MX')}</span>
                <button class="btn-agregar-resultado">Agregar al Carrito</button>
            </div>`;
        list.appendChild(li);
    });

    list.querySelectorAll('.btn-agregar-resultado').forEach((btn, i) => {
        btn.addEventListener('click', () => {
            const p = results[i];
            agregarAlCarrito({
                id: p.nombre.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
                nombre: p.nombre,
                img: p.img,
                precio: p.precio
            });
            btn.textContent = '✓ Agregado';
            btn.disabled = true;
            setTimeout(() => { btn.textContent = 'Agregar al Carrito'; btn.disabled = false; }, 1500);
        });
    });
}

/*MENÚ HAMBURGUESA */
function iniciarNavToggle() {
    const toggle = document.getElementById('nav-toggle');
    const menu   = document.getElementById('nav-menu');
    if (!toggle || !menu) return;
    toggle.addEventListener('click', () => {
        menu.classList.toggle('open');
    });
    /* Cerrar menú al hacer clic en un enlace */
    menu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => menu.classList.remove('open'));
    });
}

/* INIT*/
document.addEventListener('DOMContentLoaded', () => {
    iniciarNavToggle();
    marcarPaginaActiva();
    actualizarContadorMenu();
    mostrarMensajeDinamico();
    iniciarRegistro();
    iniciarVerMas();
    iniciarCatalogo();
    iniciarCarrito();
    iniciarBtnVaciar();
    iniciarBusqueda();
});