document.addEventListener('DOMContentLoaded', () => {
    // 1. BUSCADOR DESPLEGABLE DEL HEADER
    const btnOpen = document.getElementById('btn-open-search');
    const btnClose = document.getElementById('btn-close-search');
    const dropdown = document.getElementById('search-dropdown');
    const searchInput = document.getElementById('search-input');
    const dom = {
        formReclamaciones: document.getElementById('form-reclamaciones'),
        constanciaReclamo: document.getElementById('constancia-reclamo'),
        buscadorProductos: document.getElementById('buscador-productos'),}

    function openSearch() {
        if (!dropdown) return;
        dropdown.classList.add('is-open');
        dropdown.setAttribute('aria-hidden', 'false');
        if (btnOpen) btnOpen.setAttribute('aria-expanded', 'true');
        if (searchInput) setTimeout(() => searchInput.focus(), 100);
    }

    function closeSearch() {
        if (!dropdown) return;
        dropdown.classList.remove('is-open');
        dropdown.setAttribute('aria-hidden', 'true');
        if (btnOpen) btnOpen.setAttribute('aria-expanded', 'false');
    }

    if (btnOpen && dropdown) {
        btnOpen.addEventListener('click', (e) => {
            e.stopPropagation();
            if (dropdown.classList.contains('is-open')) {
                closeSearch();
            } else {
                openSearch();
            }
        });
    }

    if (btnClose) {
        btnClose.addEventListener('click', closeSearch);
    }

    document.addEventListener('click', (e) => {
        if (dropdown && dropdown.classList.contains('is-open')) {
            const clicEnBoton = btnOpen && btnOpen.contains(e.target);
            if (!dropdown.contains(e.target) && !clicEnBoton) {
                closeSearch();
            }
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && dropdown && dropdown.classList.contains('is-open')) {
            closeSearch();
        }
    });

    // 2. NORMALIZACIÓN Y FILTRADO (MINÚSCULAS, SIN TILDES Y SIN PLURALES)
    function normalizarTexto(texto) {
        return (texto || '')
            .toString()
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function quitarPlural(palabra) {
        if (palabra.endsWith('es') && palabra.length > 4) {
            return palabra.slice(0, -2);
        }
        if (palabra.endsWith('s') && palabra.length > 3) {
            return palabra.slice(0, -1);
        }
        return palabra;
    }

    const tarjetasProductos = document.querySelectorAll('#productos .card, .producto-item');

    function aplicarFiltro(rawCategoria, rawBusqueda) {
        const categoriaParam = normalizarTexto(rawCategoria);
        const busquedaParam = normalizarTexto(rawBusqueda);

        if (tarjetasProductos.length === 0) return;

        // Si no hay filtro, muestra todos los productos
        if (!categoriaParam && !busquedaParam) {
            tarjetasProductos.forEach((card) => {
                const columna = card.closest('.col');
                if (columna) columna.style.display = '';
            });
            return;
        }

        let coincidencias = 0;
        const palabrasBuscadas = busquedaParam
            ? busquedaParam.split(' ').map(quitarPlural)
            : [];

        tarjetasProductos.forEach((card) => {
            const columna = card.closest('.col');
            const categoriaCard = normalizarTexto(card.getAttribute('data-categoria'));
            const idCard = normalizarTexto(card.getAttribute('data-id'));
            const contenidoCompleto = normalizarTexto(
                `${card.textContent} ${categoriaCard} ${idCard}`
            );

            const coincideCategoria = categoriaParam
                ? quitarPlural(categoriaCard) === quitarPlural(categoriaParam)
                : true;

            const coincideBusqueda = palabrasBuscadas.length > 0
                ? palabrasBuscadas.every((palabra) => contenidoCompleto.includes(palabra))
                : true;

            if (coincideCategoria && coincideBusqueda) {
                if (columna) columna.style.display = '';
                coincidencias++;
            } else {
                if (columna) columna.style.display = 'none';
            }
        });

        const subtituloPag = document.querySelector('.titulo-pag__subtitulo');
        if (subtituloPag) {
            if (categoriaParam) {
                subtituloPag.textContent = `Categoría: ${categoriaParam} (${coincidencias})`;
            } else if (busquedaParam) {
                subtituloPag.textContent = coincidencias > 0
                    ? `Resultados para "${busquedaParam}" (${coincidencias})`
                    : `No se encontraron productos para "${busquedaParam}"`;
            }
        }
    }

    // Leer parámetros de la URL al cargar la página
    const params = new URLSearchParams(window.location.search);
    aplicarFiltro(params.get('categoria'), params.get('q'));

    // Si el usuario hace clic en un enlace de sugerencia o categoría estando ya en producto.html
    const enlacesFiltro = document.querySelectorAll('.search-list a');
    enlacesFiltro.forEach((enlace) => {
        enlace.addEventListener('click', (e) => {
            const url = new URL(enlace.href, window.location.origin);
            const esMismaPagina = url.pathname.endsWith('producto.html') &&
                window.location.pathname.endsWith('producto.html');

            if (esMismaPagina) {
                e.preventDefault();
                window.history.pushState({}, '', url.search);
                aplicarFiltro(url.searchParams.get('categoria'), url.searchParams.get('q'));
                closeSearch();
            }
        });
    });
});

//boton hamburguesa
document.addEventListener('DOMContentLoaded', () => {
    const btnMenu = document.getElementById('btn-menu');
    const navMenu = document.getElementById('nav-menu');
    const iconMenu = btnMenu.querySelector('i');

    function toggleMenu() {
        // Alterna la clase 'activo' en el menú
        const isOpen = navMenu.classList.toggle('activo');

        // Actualiza accesibilidad
        btnMenu.setAttribute('aria-expanded', isOpen);
        btnMenu.setAttribute('aria-label', isOpen ? 'cerrar-menu' : 'abrir-menu');

        // Cambia el ícono entre hamburguesa y X
        if (isOpen) {
            iconMenu.classList.remove('fa-bars');
            iconMenu.classList.add('fa-xmark');
        } else {
            iconMenu.classList.remove('fa-xmark');
            iconMenu.classList.add('fa-bars');
        }
    }

    // Abrir/cerrar al hacer clic en el botón
    btnMenu.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMenu();
    });

    // Cerrar el menú automáticamente al hacer clic en un enlace
    navMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            if (navMenu.classList.contains('activo')) {
                toggleMenu();
            }
        });
    });

    // Cerrar si el usuario hace clic fuera del menú
    document.addEventListener('click', (e) => {
        if (navMenu.classList.contains('activo') && !navMenu.contains(e.target) && !btnMenu.contains(e.target)) {
            toggleMenu();
        }
    });
});