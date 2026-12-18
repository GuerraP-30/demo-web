// Número que recibe los pedidos: código de país + número, sin "+" ni espacios. Ej: '51987654321'
const NUMERO_WHATSAPP = '51960591340';

document.addEventListener('DOMContentLoaded', () => {
    const CLAVE = 'carritoTienda';
    let items = [];

    function leer() {
        try { items = JSON.parse(localStorage.getItem(CLAVE)) || []; } catch (e) { /* sin almacenamiento */ }
    }
    function guardar() {
        try { localStorage.setItem(CLAVE, JSON.stringify(items)); } catch (e) { /* sin almacenamiento */ }
        pintar();
    }

    const soles = n => `S/. ${n.toFixed(2)}`;
    const total = () => items.reduce((s, p) => s + p.precio * p.cantidad, 0);
    const unidades = () => items.reduce((s, p) => s + p.cantidad, 0);

    const panel = document.createElement('div');
    panel.className = 'carro';
    panel.inert = true;
    panel.innerHTML = '<div class="carro-fondo" data-accion="cerrar"></div><aside class="carro-panel" role="dialog" aria-label="Carrito"></aside>';
    document.body.appendChild(panel);
    const lateral = panel.querySelector('.carro-panel');

    // En carro.html el carrito también se muestra dentro de la página
    const pagina = document.getElementById('carro-pagina');

    function plantilla(esPanel) {
        const n = unidades();
        const lista = items.map((p, i) => `
            <li class="carro-item">
                <img src="${p.imagen}" alt="${p.nombre}">
                <div class="carro-datos">
                    <strong>${p.nombre}</strong>
                    <span>COLOR: ${p.color}</span>
                    <span>TALLA: ${p.talla}</span>
                    <div class="carro-cantidad">
                        <button data-accion="menos" data-i="${i}" aria-label="Quitar una unidad">−</button>
                        <span>${p.cantidad}</span>
                        <button data-accion="mas" data-i="${i}" aria-label="Agregar una unidad">+</button>
                    </div>
                </div>
                <div class="carro-lado">
                    <span>${soles(p.precio * p.cantidad)}</span>
                    <button class="carro-eliminar" data-accion="eliminar" data-i="${i}">ELIMINAR</button>
                </div>
            </li>`).join('');

        return `
            <div class="carro-cabecera">
                <span>${n} ${n === 1 ? 'PRODUCTO' : 'PRODUCTOS'} EN TU CARRITO</span>
                ${esPanel ? '<button data-accion="cerrar">CERRAR ✕</button>' : ''}
            </div>
            <ul class="carro-lista">${lista || '<li>Tu carrito está vacío. <a href="producto.html"><u>Ver productos</u></a></li>'}</ul>
            ${n ? '<button class="carro-vaciar" data-accion="vaciar">VACIAR CARRITO</button>' : ''}
            <div class="carro-total"><span>TOTAL ESTIMADO</span><span>${soles(total())} PEN</span></div>
            <div class="carro-botones">
                <button class="carro-comprar" data-accion="comprar" ${n ? '' : 'disabled'}>FINALIZAR PEDIDO</button>
                ${esPanel ? '<a href="carro.html">VER CARRITO</a>' : ''}
            </div>`;
    }

    function pintar() {
        document.querySelectorAll('.carrito-badge').forEach(el => el.textContent = unidades());
        lateral.innerHTML = plantilla(true);
        if (pagina) pagina.innerHTML = plantilla(false);
    }

    function abrir() {
        panel.inert = false;
        panel.classList.add('abierto');
        document.body.style.overflow = 'hidden';
    }
    function cerrar() {
        panel.inert = true;
        panel.classList.remove('abierto');
        document.body.style.overflow = '';
    }

    function enviarPedido() {
        const detalle = items.map((p, i) =>
            `${i + 1}. ${p.nombre}\n   Color: ${p.color}\n   Talla: ${p.talla}\n   Cantidad: ${p.cantidad}\n   Precio unitario: ${soles(p.precio)}\n   Subtotal: ${soles(p.precio * p.cantidad)}`
        ).join('\n\n');
        const mensaje = `Hola, quiero hacer este pedido:\n\n${detalle}\n\n*Total estimado: ${soles(total())}*`;
        window.open(`https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`, '_blank', 'noopener');
    }

    document.addEventListener('click', e => {
        const boton = e.target.closest('[data-accion]');
        if (!boton) return;
        const { accion, i } = boton.dataset;
        if (accion === 'cerrar') return cerrar();
        if (accion === 'comprar') return enviarPedido();
        if (accion === 'vaciar') {
            items = [];
        }
        if (accion === 'mas') items[i].cantidad++;
        if (accion === 'menos' && items[i].cantidad > 1) items[i].cantidad--;
        if (accion === 'eliminar') items.splice(i, 1);
        guardar();
    });

    // Conector: toma lo elegido en el detalle del producto y lo agrega al carrito
    const btnAgregar = document.getElementById('pdp-btn-agregar');
    if (btnAgregar) {
        btnAgregar.addEventListener('click', e => {
            e.preventDefault();
            const texto = id => document.getElementById(id).textContent.trim();
            const sinTalla = document.getElementById('pdp-tallas-lista').closest('.pdp-bloque').hidden;
            const nuevo = {
                nombre: texto('pdp-titulo'),
                precio: parseFloat(texto('pdp-precio').match(/\d+\.\d+/)[0]),
                color: texto('pdp-color-nombre'),
                talla: sinTalla ? 'Única' : document.querySelector('.talla-btn.activa').textContent.trim(),
                imagen: document.getElementById('pdp-imagen').getAttribute('src'),
                cantidad: 1
            };
            const igual = items.find(p => p.nombre === nuevo.nombre && p.color === nuevo.color && p.talla === nuevo.talla);
            if (igual) igual.cantidad++; else items.push(nuevo);
            document.getElementById('pdp-cerrar').click();
            guardar();
            abrir();
        });
    }

    document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
    window.addEventListener('pageshow', () => { leer(); pintar(); });
    leer();
    pintar();
});
