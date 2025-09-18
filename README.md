# Taller Node.js (API REST)

**Instituto Tecnológico de Costa Rica**  
Campus Tecnológico Central Cartago  
Escuela de Ingeniería en Computación  

**Curso**: IC4302 Bases de datos II  
**Profesor**: Diego Andres Mora Rojas  
**Semestre**: II Semestre, 2025  

**Estudiante**: Mauricio González Prendas  
**Carné**: 2024143009  
**Correo**: `m.gonzalez.9@estudiantec.cr`

## Datos para probar

- **Usuario:** `bd2`
- **Contraseña:** `5YkEejQmtK9XOeUV`

**Conexión con MongoDB Compass:**

```text
mongodb+srv://bd2:5YkEejQmtK9XOeUV@bd2.zbo2sqn.mongodb.net/
```

**Conexión con `mongosh` (Shell):**

```bash
mongosh "mongodb+srv://bd2.zbo2sqn.mongodb.net/" --apiVersion 1 --username bd2
```

> **Nota:** Estas credenciales tienen acceso únicamente a la base de datos `Users`.

---

## Repositorio

- Repositorio: [itcr-mau/bd2-L3apirest](https://github.com/itcr-mau/bd2-L3apirest)

---

## Descripción

API REST construida con **Node.js**, **Express** y **MongoDB (Mongoose)** para gestionar usuarios y productos de una ferretería. Incluye documentación automática con **Swagger (OpenAPI 3)** y colección de **Postman** para facilitar las pruebas.

## Tecnologías principales

- Node.js
- Express 5
- Mongoose 8
- Swagger UI + swagger-jsdoc
- Nodemon (desarrollo)
- Postman (colecciones de prueba)

## Estructura del proyecto

```text
├── src
│   ├── index.js            # Punto de entrada del servidor
│   ├── models
│   │   ├── user.js         # Modelo User
│   │   └── product.js      # Modelo Product
│   └── routes
│       ├── users.js        # Rutas Users + Swagger docs
│       └── products.js     # Rutas Products + Swagger docs
├── postman
│   ├── ferreteria-api.postman_collection.json
│   └── local.postman_environment.json
├── .env                    # Variables de entorno
├── .gitignore
├── package.json
└── README.md
```

## Variables de entorno

Archivo `.env` de ejemplo (copiar desde `.env.example` y luego editar credenciales):

```env
PORT=3000
MONGODB_URI=mongodb+srv://<usuario>:<password>@<cluster>/<DatabaseName>?retryWrites=true&w=majority
```

| Variable | Descripción | Obligatoria | Ejemplo |
|----------|-------------|-------------|---------|
| PORT | Puerto HTTP | No (default 3000) | 3000 |
| MONGODB_URI | Cadena de conexión a MongoDB Atlas/Local | Sí | mongodb+srv://... |

## Instalación y ejecución

```bash
git clone https://github.com/itcr-mau/bd2-L3apirest.git
cd bd2-L3apirest
npm install
cp .env.example .env
# Editar .env con credenciales y URI correctos
npm start
```

Servidor disponible: `http://localhost:3000`

Documentación Swagger: `http://localhost:3000/api-docs`

Esquema OpenAPI JSON: `http://localhost:3000/api-docs.json`

## Modelos de datos

### User

| Campo | Tipo | Requerido | Notas |
|-------|------|-----------|-------|
| name | String | Sí | - |
| age | Number | Sí | - |
| email | String | Sí (único) | - |
| password | String | Sí | No se expone en select filtrado manual (solo en ejemplo) |
| createdAt / updatedAt | Date | Automático | timestamps |

### Product

| Campo | Tipo | Requerido | Notas |
|-------|------|-----------|-------|
| sku | String | Sí (único) | Código de producto |
| name | String | Sí | - |
| brand | String | No | - |
| category | String | Sí | - |
| unit | String | Sí | pz, caja, m, kg, lt |
| price | Number | Sí | ≥ 0 |
| cost | Number | No | ≥ 0 |
| stock | Number | Sí | ≥ 0 |
| minStock | Number | No | default 0 |
| location | String | No | - |
| supplierId | String | No | - |
| tags | [String] | No | - |
| imageUrl | String | No | URL |
| active | Boolean | No | default true (soft delete) |
| attributes | [{key,value}] | No | Atributos libres |
| createdAt / updatedAt | Date | Automático | timestamps |

## Endpoints principales

Prefijo común: `/api`

### Users

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | /api/users | Crear usuario |
| GET | /api/users | Listar todos |
| GET | /api/users/filter?name=&age= | Filtro (name contiene, age >) |
| GET | /api/users/:id | Obtener por ID |
| PUT | /api/users/:id | Actualizar completo (campos básicos) |
| DELETE | /api/users/:id | Eliminar |

### Products

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | /api/products | Crear producto |
| GET | /api/products | Listar con filtros/paginación |
| GET | /api/products/:id | Obtener por ID |
| PATCH | /api/products/:id | Actualización parcial |
| DELETE | /api/products/:id | Soft delete (active=false) |
| PATCH | /api/products/:id/adjust-stock | Ajustar stock (+/-) |

### Parámetros de consulta en Products

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| q | string | Palabra clave (name, brand, category) |
| minStockAlert | boolean | `true` para productos con `stock <= minStock` |
| limit | number | Límite de documentos (paginación) |
| skip | number | Desplazamiento (paginación) |

### Ejemplos rápidos

Crear Producto:

```json
{
  "sku": "HAM-16OZ-STAN001",
  "name": "Martillo 16oz mango fibra",
  "brand": "Stanley",
  "category": "Herramientas",
  "unit": "pz",
  "price": 12990,
  "cost": 8500,
  "stock": 24,
  "minStock": 5,
  "tags": ["martillo", "obrero"],
  "attributes": [{ "key": "peso", "value": "16oz" }]
}
```

Buscar con alerta de mínimo:

```http
GET /api/products?q=martillo&minStockAlert=true&limit=10&skip=0
```

 Ajustar stock:

```http
PATCH /api/products/<<id>>/adjust-stock
```

```json
{ "amount": -2 }
```

## Soft delete (Products)

`DELETE /api/products/:id` no elimina físicamente el documento; establece `active=false`. Opcionalmente el cliente puede filtrar en listados para excluir inactivos (no implementado por defecto en el endpoint base).

## Postman

Archivos ubicados en `postman/`:

| Archivo | Uso |
|---------|-----|
| `ferreteria-api.postman_collection.json` | Requests Users/Product |
| `local.postman_environment.json` | Variables (`baseUrl`, `userId`, `productId`) |

Importación:

1. Abrir Postman → Import.
2. Seleccionar colección y entorno.
3. Ejecutar en orden: crear → capturar IDs → probar operaciones restantes.

## Swagger / OpenAPI

Las anotaciones JSDoc en `routes/users.js` y `routes/products.js` generan el documento. Disponible en `/api-docs` (UI) y `/api-docs.json` (JSON bruto).

## Índices y búsqueda

El modelo `Product` define un índice de texto sobre `name`, `brand`, `category` para búsquedas flexibles cuando se utilice `q` (internamente se implementó con una expresión regular; el índice puede optimizar escenarios de grandes volúmenes si se adaptara la consulta a `$text`).

## Errores y respuestas

Formato común de error:

```json
{ "message": "Descripción del error" }
```

Casos típicos:

| Código | Escenario |
|--------|----------|
| 400 | Validación Mongoose / parámetros inválidos |
| 404 | Recurso no encontrado |
| 500 | Error interno (excepción no controlada) |

## Scripts npm

| Script | Descripción |
|--------|-------------|
| `npm start` | Inicia el servidor con Nodemon (recarga automática) |

## Notas de desarrollo

- Uso de alias `@` configurado en `jsconfig.json` para importar desde `src`.
- Se utilizan timestamps automáticos en los modelos (`createdAt`, `updatedAt`).
- `adjust-stock` impide que el `stock` quede negativo.
- Soft delete sólo para productos (campo `active`).

---

## Licencia

Este proyecto está licenciado bajo la licencia **MIT**. Consulta el archivo [`LICENSE`](./LICENSE) para el texto completo.
