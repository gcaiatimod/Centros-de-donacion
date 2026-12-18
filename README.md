# Colectas Externas y Registros Móviles (INCUCAI)

Sitio estático basado en Bootstrap 3.4.1 y el Sistema de Diseño Poncho (`Argentina.gob.ar`).

## Estructura del proyecto

```text
colectas-externas/
├── colectas.html                  # Página principal
├── js/
│   ├── colectas-data.js           # Configuración (URL de preinscripción) y listado de colectas
│   └── colectas.js                # Lógica de filtrado, renderizado de tarjetas y paginación mobile
├── dist/
│   ├── css/
│   │   ├── poncho.min.css         # Estilos base Poncho (local scoped)
│   │   └── icono-arg.css          # Tipografía de íconos oficiales Poncho
│   └── fonts/                     # Fuentes locales (Font Awesome)
├── archive/
│   └── colectas-externas-poncho.html  # Borrador inicial archivado
└── README.md
```

## Actualización de datos

Para agregar, modificar o quitar colectas/registros móviles, editar el arreglo `items` en `js/colectas-data.js`. Cada fila sigue el formato:

```js
[fecha, provincia, localidad, horario, lugar, direccion, tipo] // tipo: "S" | "H" | "SH"
```
