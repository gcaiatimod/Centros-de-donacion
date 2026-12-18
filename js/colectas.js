(function () {
  var config = window.COLECTAS_CONFIG || {};
  var LINK = config.link || "";
  var D = config.items || [];

  /* =========================================================
      UTILIDADES
      - $()  → atajo de getElementById
      - esc() → escapa caracteres HTML para evitar XSS
      - cap() → convierte cadena a Title Case
  ========================================================= */
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var cap = function (str) {
    return str.toLowerCase().replace(/(^|[\s.-])(\S)/g, function (m, a, b) {
      return a + b.toUpperCase();
    });
  };

  /* =========================================================
      POPULATE FILTRO PROVINCIA
      Extrae provincias únicas del array D, las ordena
      alfabéticamente y las inyecta en el <select #f-prov>
  ========================================================= */
  var provs = [];
  D.forEach(function (d) {
    if (provs.indexOf(d[1]) < 0) { provs.push(d[1]); }
  });
  provs.sort().forEach(function (p) {
    var opt = document.createElement("option");
    opt.value = p;
    opt.textContent = cap(p);
    $("f-prov").appendChild(opt);
  });

  /* =========================================================
      card(d, idx) — GENERADOR DE TARJETA HTML
      Recibe una fila de datos y su índice en los resultados
      filtrados. Devuelve el HTML de la card Bootstrap.
      En mobile, las tarjetas con idx >= visibleCount se ocultan
      con la clase hidden-xs hasta que se presione "Ver más".
  ========================================================= */
  function card(d, idx) {
    var s = d[6].indexOf("S") > -1;
    var h = d[6].indexOf("H") > -1;
    var labels = (s ? '<span class="label label-danger d-inline-block p-05 m-r-1 m-b-xs"><i class="fa fa-tint fa-lg fa-fw" aria-hidden="true"></i> Colecta externa – Sangre</span> ' : '') +
      (h ? '<span class="label label-info d-inline-block p-05 m-b-xs"><i class="fa fa-lg fa-fw smaller icono-arg-hisopo-hisopado" aria-hidden="true"></i> Registro móvil – Hisopado</span>' : '');
    var extraClass = (idx >= visibleCount) ? ' hidden-xs' : '';

    return '<div class="col-xs-12 col-sm-6 col-md-4' + extraClass + '">' +
      '<div class="panel panel-default panel-border-primary">' +
      '<div class="panel-body">' +
      '<h3 class="h4 text-primary m-t-0 m-b-0"><strong>' + esc(d[0]) + '</strong></h3>' +
      '<p class="text-uppercase text-muted small m-t-0 m-b-1"><strong>' + esc(d[1]) + '</strong></p>' +
      '<ul class="list-unstyled m-b-1">' +
      '<li class="m-b-1">' +
      '<i class="fa fa-clock-o fa-fw text-primary" aria-hidden="true"></i> ' +
      '<span>' + esc(d[3]) + '</span>' +
      '</li>' +
      '<li class="m-b-1">' +
      '<i class="fa fa-map-marker fa-fw text-primary" aria-hidden="true"></i> ' +
      '<span><strong>' + esc(d[4]) + '</strong><br>' +
      '<span class="text-muted">' + esc(d[5]) + ', ' + esc(cap(d[2])) + '</span></span>' +
      '</li>' +
      '</ul>' +
      '<p class="m-b-1">' + labels + '</p>' +
      (h ? '<p class="m-b-0"><a class="btn btn-primary btn-md" href="' + LINK + '" target="_blank" rel="noopener">Preinscripción hisopados <i class="fa fa-external-link" aria-hidden="true"></i></a></p>' : '') +
      '</div>' +
      '</div>' +
      '</div>';
  }

  /* =========================================================
    ESTADO DE PAGINACIÓN MOBILE
    visibleCount: cantidad de tarjetas visibles en xs antes
                  de presionar "Ver más" (se resetea en cada
                  nuevo filtrado).
    filteredResults: subconjunto activo de D tras los filtros.
  ========================================================= */
  var visibleCount = 5;
  var filteredResults = [];

  /* =========================================================
      render() — FILTRADO PRINCIPAL
      Lee los valores actuales de los tres controles del panel,
      filtra el array D y llama a updateList() para pintar.
      Siempre resetea visibleCount a 5 al aplicar nuevos filtros.
  ========================================================= */
  function render() {
    var p = $("f-prov").value;
    var t = $("f-tipo").value;
    var q = $("f-texto").value.trim().toLowerCase();

    filteredResults = D.filter(function (d) {
      var matchProv = !p || d[1] === p;
      var matchTipo = !t || d[6].indexOf(t) > -1;
      var matchTexto = !q || (d[2] + " " + d[4] + " " + d[5]).toLowerCase().indexOf(q) > -1;
      return matchProv && matchTipo && matchTexto;
    });

    visibleCount = 5;
    updateList();
  }

  /* =========================================================
    updateList() — RENDERIZADO DE RESULTADOS
    Pinta las tarjetas en #lista, muestra u oculta el mensaje
    de "sin resultados", controla el botón "Ver más" en mobile
    y actualiza el contador de resultados accesible (#contador).
  ========================================================= */
  function updateList() {
    $("lista").innerHTML = filteredResults.map(card).join("");
    if (filteredResults.length === 0) {
      $("sin-resultados").classList.remove("hidden");
    } else {
      $("sin-resultados").classList.add("hidden");
    }

    var btnCont = $("btn-ver-mas-cont");
    if (filteredResults.length > visibleCount) {
      btnCont.classList.remove("hidden");
    } else {
      btnCont.classList.add("hidden");
    }

    $("contador").textContent = filteredResults.length + (filteredResults.length === 1 ? " resultado disponible" : " resultados disponibles");
  }

  /* =========================================================
    EVENT LISTENERS
    - Botón "Ver más": incrementa visibleCount y repinta.
    - Selects provincia/tipo: ejecutan render() en cada cambio.
    - Input texto: ejecuta render() en cada pulsación de tecla.
  ========================================================= */
  $("btn-ver-mas").addEventListener("click", function () {
    visibleCount += 5;
    updateList();
  });

  ["f-prov", "f-tipo"].forEach(function (id) {
    $(id).addEventListener("change", render);
  });
  $("f-texto").addEventListener("input", render);

  /* =========================================================
    COMPORTAMIENTO RESPONSIVE DEL PANEL DE FILTROS
    - En xs (<768px) inicia colapsado para ahorrar espacio.
    - En resize hacia ≥768px vuelve a abrirse automáticamente.
  ========================================================= */
  if (window.innerWidth < 768) {
    var dFiltros = $("details-filtros");
    if (dFiltros) { dFiltros.removeAttribute("open"); }
  }
  window.addEventListener("resize", function () {
    if (window.innerWidth >= 768) {
      var dFiltros = $("details-filtros");
      if (dFiltros && !dFiltros.hasAttribute("open")) {
        dFiltros.setAttribute("open", "");
      }
    }
  });

  /* =========================================================
    INICIALIZACIÓN — primera carga de la grilla
  ========================================================= */
  render();
})();
