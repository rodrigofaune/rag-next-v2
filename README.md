# RAG Chat v2

Un sistema de chat inteligente que combina un backend de Python con RAG (Retrieval Augmented Generation) y un frontend de Next.js.

## Arquitectura

- **Backend**: Python con FastAPI y motor de agentes RAG
- **Frontend**: Next.js con TypeScript y Tailwind CSS
- **Gestión de dependencias**: UV para Python, npm/yarn para Node.js

## Estructura del Proyecto

```
.
├── app/                    # Backend Python
│   ├── api/               # API REST con FastAPI
│   ├── rag_agent/         # Motor de agentes RAG
│   └── server_v2.py       # Servidor principal
├── nextjs/                # Frontend Next.js
│   ├── src/
│   │   ├── app/          # App Router de Next.js
│   │   ├── features/     # Características del chat
│   │   ├── services/     # Servicios de API
│   │   └── shared/       # Componentes compartidos
│   └── public/           # Archivos estáticos
└── Makefile              # Comandos de desarrollo
```

## Inicio Rápido

### Requisitos Previos

- Python 3.12+
- Node.js 18+
- UV (gestor de paquetes Python)

### Instalación

1. Clona el repositorio:

```bash
git clone git@github.com:rodrigofaune/rag-next-v2.git
cd rag-next-v2
```

2. Configura el backend:

```bash
make setup-python
```

3. Configura el frontend:

```bash
make setup-nextjs
```

### Desarrollo

Ejecutar el proyecto completo:

```bash
make dev
```

O ejecutar cada servicio por separado:

Backend:

```bash
make run-python
```

Frontend:

```bash
make run-nextjs
```

## Comandos Disponibles

- `make setup-python` - Configura el entorno Python
- `make setup-nextjs` - Configura el entorno Next.js
- `make run-python` - Ejecuta el backend
- `make run-nextjs` - Ejecuta el frontend
- `make dev` - Ejecuta ambos servicios
- `make test` - Ejecuta las pruebas
- `make clean` - Limpia archivos temporales

## Desarrollo

### Backend (Python)

El backend utiliza FastAPI y está estructurado con:

- **API REST**: Endpoints para chat y sesiones
- **Motor RAG**: Sistema de recuperación y generación aumentada
- **Configuración**: Variables de entorno y configuración centralizada

### Frontend (Next.js)

El frontend está construido con:

- **Next.js 14+** con App Router
- **TypeScript** para tipado estático
- **Tailwind CSS** para estilos
- **Componentes modulares** para el chat

## Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -am 'Añade nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

## Licencia

Este proyecto está bajo la Licencia MIT.
