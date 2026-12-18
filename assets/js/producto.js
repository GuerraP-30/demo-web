document.addEventListener('DOMContentLoaded', () => {
    const catalogoProductos = {
        polera: {
            categoria: 'poleras',
            titulo: 'POLERA DE ALGODÓN',
            precio: 'S/. 49.99 PEN',
            descripcion: 'Polera confeccionada en algodón peruano 100% jersey de tacto ultra suave y cuello acanalado resistente.',
            fit: 'Corte regular relajado. El modelo mide 1.78m y usa talla M.',
            colores: [
                { nombre: 'NEGRO', hex: '#1c1c1c', imagen: 'assets/img/polera.webp' },
                { nombre: 'BLANCO', hex: '#FFFFFF', imagen: 'assets/img/polera-blanco.webp' },
                { nombre: 'GRIS MELANGE', hex: '#CCCAC9', imagen: 'assets/img/polera-gris.webp' }
            ]
        },
        casaca: {
            categoria: 'casacas',
            titulo: 'CASACA DE DENIM',
            precio: 'S/. 79.99 PEN',
            descripcion: 'Casaca de denim rígido de 12 oz con acabado vintage lavado y botones metálicos.',
            fit: 'Corte boxy ligeramente holgado ideal para usar sobre poleras.',
            colores: [
                { nombre: 'AZUL DENIM', hex: '#4a6484', imagen: 'assets/img/casaca.webp' },
                { nombre: 'NEGRO', hex: '#000000', imagen: 'assets/img/casaca-negro.webp' }
            ]
        },
        cargo: {
            categoria: 'pantalones',
            titulo: 'PANTALÓN CARGO',
            precio: 'S/. 59.99 PEN',
            descripcion: 'Pantalón cargo en drill resistente con bolsillos laterales amplios y ajuste en botapié.',
            fit: 'Tiro medio con pierna recta relajada.',
            colores: [
                { nombre: 'VERDE OLIVO', hex: '#4b5338', imagen: 'assets/img/cargo.webp' },
                { nombre: 'BEIGE ARENA', hex: '#d2c5b0', imagen: 'assets/img/cargo-beige.webp' },
                { nombre: 'NEGRO', hex: '#000000', imagen: 'assets/img/cargo-negro.webp' }
            ]
        },
        gorra: {
            categoria: 'accesorios',
            titulo: 'GORRA URBANA',
            precio: 'S/. 29.99 PEN',
            descripcion: 'Gorra de 6 paneles en sarga de algodón peinado con correa posterior regulable.',
            fit: 'Talla única ajustable (55cm - 61cm).',
            colores: [
                { nombre: 'NEGRO', hex: '#000000', imagen: 'assets/img/gorra.webp' },
                { nombre: 'VINO', hex: '#722F37', imagen: 'assets/img/gorra-vino.webp' },
                { nombre: 'CREMA', hex: '#FFFDD0', imagen: 'assets/img/gorra-crema.webp' }
            ]
        }
    };

    const modal = document.getElementById('pdp-modal');
    if (!modal) return; // Evita errores si una página no tiene el modal

    const overlay = document.getElementById('pdp-overlay');
    const btnCerrar = document.getElementById('pdp-cerrar');
    const imgPrincipal = document.getElementById('pdp-imagen');
    const tituloEl = document.getElementById('pdp-titulo');
    const precioEl = document.getElementById('pdp-precio');
    const colorNombreEl = document.getElementById('pdp-color-nombre');
    const coloresListaEl = document.getElementById('pdp-colores-lista');
    const descripcionEl = document.getElementById('pdp-descripcion');
    const fitEl = document.getElementById('pdp-fit');

    function abrirProducto(idProducto) {
        const producto = catalogoProductos[idProducto];
        if (!producto) return;

        tituloEl.textContent = producto.titulo;
        precioEl.textContent = producto.precio;
        descripcionEl.textContent = producto.descripcion;
        fitEl.textContent = producto.fit;

        // La gorra es talla única
        document.getElementById('pdp-tallas-lista').closest('.pdp-bloque').hidden = idProducto === 'gorra';

        coloresListaEl.innerHTML = '';
        producto.colores.forEach((color, index) => {
            const btnColor = document.createElement('button');
            btnColor.type = 'button';
            btnColor.className = 'color-swatch' + (index === 0 ? ' activo' : '');
            btnColor.setAttribute('aria-label', color.nombre);

            const circulo = document.createElement('span');
            circulo.style.background = color.hex;
            btnColor.appendChild(circulo);

            btnColor.addEventListener('click', () => {
                document.querySelectorAll('.color-swatch').forEach(b => b.classList.remove('activo'));
                btnColor.classList.add('activo');
                colorNombreEl.textContent = color.nombre;
                imgPrincipal.src = color.imagen;
                imgPrincipal.alt = `${producto.titulo} - ${color.nombre}`;
            });

            coloresListaEl.appendChild(btnColor);
        });

        const primerColor = producto.colores[0];
        colorNombreEl.textContent = primerColor.nombre;
        imgPrincipal.src = primerColor.imagen;
        imgPrincipal.alt = `${producto.titulo} - ${primerColor.nombre}`;

        modal.classList.add('abierto');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function cerrarProducto() {
        modal.classList.remove('abierto');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    document.querySelectorAll('.producto-item').forEach(card => {
        const id = card.getAttribute('data-id');
        // La categoría sale del catálogo
        if (catalogoProductos[id]) card.dataset.categoria = catalogoProductos[id].categoria;
        card.querySelectorAll('.abrir-detalle, .btn').forEach(el => {
            el.addEventListener('click', (e) => {
                e.preventDefault(); // Evita navegación si se hace clic en el botón "Ver producto"
                abrirProducto(id);
            });
        });
    });

    btnCerrar.addEventListener('click', cerrarProducto);
    overlay.addEventListener('click', cerrarProducto);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('abierto')) {
            cerrarProducto();
        }
    });

    document.querySelectorAll('.talla-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.talla-btn').forEach(b => b.classList.remove('activa'));
            btn.classList.add('activa');
        });
    });

    document.querySelectorAll('.pdp-acordeon-header').forEach(header => {
        header.addEventListener('click', () => {
            const item = header.parentElement;
            const icono = header.querySelector('.pdp-icono');
            const estaAbierto = item.classList.toggle('abierto');
            icono.textContent = estaAbierto ? '−' : '+';
        });
    });
});