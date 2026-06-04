# CaseTech SCM - Sistema de Gestión de Cadena de Suministro

**Proyecto Formativo - ADSO (Trimestre IV)**  
**SENA - Centro de Gestión de Mercados, Logística y TI**

Este repositorio contiene la implementación del prototipo del software **CaseTech SCM** para la gestión automatizada e integrada de inventarios, proveedores, pedidos y despacho de casetones, alineado rigurosamente con la lista de chequeo del **Trimestre IV**.

---

## 🚀 Credenciales de Prueba por Defecto

Al iniciar el servidor backend, la base de datos se poblará automáticamente con datos semilla. Puedes usar estas credenciales para iniciar sesión en la interfaz web:

*   **Usuario:** `admin@casetech.com`
*   **Contraseña:** `admin123`
*   **Rol:** Administrador

---

## 🛠️ Estructura del Proyecto

*   **`database/`**: Contiene el esquema relacional base (`init.sql`) y la lógica programada en PostgreSQL:
    *   [functions.sql](file:///C:/Users/andre/OneDrive/Desktop/proyecto-sena/database/functions.sql) - Cálculo de costos de pedidos.
    *   [procedures.sql](file:///C:/Users/andre/OneDrive/Desktop/proyecto-sena/database/procedures.sql) - Procesamiento transaccional de facturas y pagos.
    *   [triggers.sql](file:///C:/Users/andre/OneDrive/Desktop/proyecto-sena/database/triggers.sql) - Sincronización automática de inventario y materiales.
*   **`backend/`**: Servidor API REST construido en **FastAPI (Python)** con documentación interactiva y pruebas unitarias.
*   **`frontend/`**: Interfaz de usuario SPA moderna construida en **React + TypeScript (Vite)** utilizando estilos premium en Vanilla CSS (Dark Mode y Glassmorphic panels).
*   **`docs/`**: Documentación técnica complementaria del proyecto:
    *   [propuesta_tecnica.md](file:///C:/Users/andre/OneDrive/Desktop/proyecto-sena/docs/propuesta_tecnica.md) - Alcance, justificación de stack, Gantt, costos y análisis de riesgos.
    *   [gestion_proyecto.md](file:///C:/Users/andre/OneDrive/Desktop/proyecto-sena/docs/gestion_proyecto.md) - Sprints, backlog e impedimentos.
    *   [postman_collection.json](file:///C:/Users/andre/OneDrive/Desktop/proyecto-sena/docs/postman_collection.json) - Colección para pruebas en Postman.

---

## 💻 Requisitos Previos

Asegúrate de tener instalados los siguientes componentes:
*   [Docker](https://www.docker.com/) (para la base de datos PostgreSQL).
*   [Python 3.10+](https://www.python.org/) (para el Backend).
*   [Node.js 18+](https://nodejs.org/) (para el Frontend).

---

## 🚀 Guía de Instalación y Arranque Rápido

Sigue estos tres sencillos pasos para levantar toda la aplicación:

### Paso 1: Levantar la Base de Datos (Docker)
En la raíz del proyecto, ejecuta:
```bash
docker-compose up -d
```
*Esto levantará un contenedor de PostgreSQL en el puerto `5433` inicializando el esquema automáticamente desde `database/init.sql`.*

---

### Paso 2: Levantar el Backend (FastAPI)
1. Navega al directorio del backend:
   ```bash
   cd backend
   ```
2. Crea e instala un entorno virtual de Python:
   ```bash
   python -m venv venv
   # En Windows (PowerShell/CMD):
   .\venv\Scripts\activate
   # En Linux/macOS:
   source venv/bin/activate
   ```
3. Instala las dependencias:
   ```bash
   pip install -r requirements.txt
   ```
4. Inicia el servidor de desarrollo:
   ```bash
   uvicorn app.main:app --reload
   ```
*El API estará disponible en `http://localhost:8000`. Puedes explorar la documentación interactiva en `http://localhost:8000/docs`.*

---

### Paso 3: Levantar el Frontend (React + Vite)
1. Abre una nueva terminal y navega al directorio del frontend:
   ```bash
   cd frontend
   ```
2. Instala las dependencias del proyecto:
   ```bash
   npm install
   ```
3. Inicia la aplicación en modo desarrollo:
   ```bash
   npm run dev
   ```
*La interfaz web estará lista para usar en `http://localhost:5173`.*

---

## 🧪 Pruebas Unitarias y Calidad de Código

### Backend (Pytest y Ruff)
Para correr las pruebas unitarias automatizadas del servidor:
```bash
cd backend
python -m pytest tests/
```

Para verificar que el código sigue las pautas oficiales de estilo de Python (PEP 8):
```bash
ruff check .
```

### Frontend (TypeScript y ESLint)
Para compilar y comprobar que no existan errores de tipado en TypeScript:
```bash
cd frontend
npm run build
```

Para auditar el linter en la aplicación web:
```bash
npm run lint
```
