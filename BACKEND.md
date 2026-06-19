# 🛠️ Documentación del Backend - Plataforma DOTICO

Esta documentación proporciona una visión detallada de la arquitectura, modelos de datos, servicios y APIs que componen el backend de la plataforma.

## 🏗️ Arquitectura General

La plataforma está construida sobre **Next.js**, utilizando las siguientes tecnologías clave:

- **Framework**: Next.js 14+ (App Router).
- **ORM**: Prisma para la gestión de la base de datos.
- **Base de Datos**: PostgreSQL (en producción) / SQLite (en desarrollo).
- **Autenticación**: Sistema personalizado basado en JWT (`jose`) y cookies seguras.
- **Validación**: Zod para validación de esquemas en tiempo de ejecución.
- **Correos**: Nodemailer para el envío de notificaciones y verificaciones.

---

## 📊 Modelo de Datos (Prisma Schema)

El sistema utiliza Prisma para interactuar con la base de datos. A continuación se detallan los modelos principales:

### 👤 User
Gestiona la identidad y perfiles de los usuarios.
- `id`: Identificador único (cuid).
- `email`: Correo electrónico único.
- `role`: Roles disponibles: `ADMIN`, `CUSTOMER`, `ALMACEN`.
- `isVerified`: Estado de verificación de cuenta.
- `verificationCode`: Código temporal para verificación por correo.
- `orders`: Relación uno-a-muchos con pedidos.

### 📦 Product
Catálogo de productos de la tienda.
- `name`, `description`, `price`, `stock`.
- `imageUrl`: URL de la imagen del producto.
- `category`: Categoría para filtrado.
- `isOnSale`, `isHotSale`: Flags para promociones.
- `freeShipping`, `fastShipping`: Opciones de logística.

### 🧾 Order & OrderItem
Gestión de ventas y transacciones.
- **Order**: Encabezado del pedido (total, estado, información de envío snapshot).
- **OrderItem**: Detalle de productos comprados, cantidad y precio al momento de la compra.

### 💳 PaymentMethod & SavedCard
- **PaymentMethod**: Configuración de proveedores de pago (Stripe, etc.) activos.
- **SavedCard**: Almacenamiento parcial/tokenizado de tarjetas para usuarios recurrentes.

### 📢 Leads & Slider
- **Lead**: Captura de información de contacto de potenciales clientes.
- **SliderImage**: Configuración dinámica de imágenes para el carrusel principal.

---

## 🔐 Autenticación y Seguridad

El sistema de seguridad implementa una estrategia de **Stateless Sessions** con JWT:

1.  **Cifrado**: Los payloads de sesión se cifran con `jose` utilizando una clave secreta (`JWT_SECRET_KEY`).
2.  **Almacenamiento**: El token se guarda en una cookie `httpOnly`, `secure` y `sameSite: lax`.
3.  **Roles**: El acceso a las APIs administrativas está restringido mediante la verificación del rol en el payload del JWT.
4.  **Middleware/Lib**: La lógica central reside en `src/lib/auth.ts`.

---

## 📡 Referencia de API

Todas las rutas de API se encuentran en `src/app/api/`.

### 🔑 Autenticación (`/api/auth`)
| Ruta | Método | Descripción |
| :--- | :--- | :--- |
| `/login` | `POST` | Autentica al usuario y establece la sesión. |
| `/register` | `POST` | Crea un nuevo usuario y envía correo de verificación. |
| `/logout` | `POST` | Elimina la cookie de sesión. |
| `/verify` | `POST` | Valida el código enviado al correo del usuario. |
| `/delete` | `DELETE` | Permite a un usuario eliminar su propia cuenta. |

### 🛍️ Tienda y Checkout (`/api/checkout`)
| Ruta | Método | Descripción |
| :--- | :--- | :--- |
| `/checkout` | `POST` | Procesa un pedido: valida stock, crea orden y usuario invitado (si aplica). |
| `/payment-methods-public` | `GET` | Retorna los métodos de pago activos y sus llaves públicas. |

### 🛠️ Administración (`/api/admin`)
*Requiere rol ADMIN o ALMACEN.*
| Ruta | Método | Descripción |
| :--- | :--- | :--- |
| `/productos` | `GET/POST` | Gestión del catálogo de productos. |
| `/orders` | `GET/PATCH` | Seguimiento y actualización de pedidos. |
| `/users` | `GET/DELETE` | Administración de la base de usuarios. |
| `/staff` | `GET/POST` | Gestión de usuarios con roles administrativos (Staff). |
| `/payment-methods` | `GET/POST` | Configuración técnica de pasarelas de pago. |
| `/slider` | `GET/POST/DELETE` | Gestión de imágenes para el carrusel de inicio. |
| `/upload` | `POST` | Servicio para subida de imágenes. |
| `/setup` | `POST` | Inicialización de configuraciones críticas del sistema. |
| `/test-data` | `POST` | Generación de datos de prueba para entorno de desarrollo. |

### 👤 Perfil de Usuario (`/api/user`)
| Ruta | Método | Descripción |
| :--- | :--- | :--- |
| `/cards` | `GET/POST/DELETE` | Gestión de tarjetas guardadas por el cliente. |

### 💬 Servicios Adicionales
- `/api/contacto`: Recibe mensajes del formulario de contacto y envía correos al administrador.
- `/api/leads`: Registro rápido de interesados.
- `/api/chatbot/mock`: Simulador de respuestas automáticas para atención al cliente.

---

## 📧 Servicios de Utilidad (`src/lib/`)

### 📩 Email Service (`email.ts`)
Utiliza `nodemailer` para enviar correos transaccionales:
- `sendVerificationEmail`: Envía códigos de 6 dígitos para nuevos registros.
- `sendContactEmail`: Notifica al administrador sobre nuevos mensajes de contacto.

### 💾 Database Client (`db.ts`)
Instancia singleton del `PrismaClient` para evitar conexiones múltiples en desarrollo.

### 📑 Export Utilities (`exportUtils.ts`)
Funciones para generar reportes en formatos como CSV o Excel para la administración.

---

## 🚀 Despliegue y Variables de Entorno

Variables críticas necesarias en el `.env`:
- `DATABASE_URL`: Conexión a Postgres.
- `JWT_SECRET_KEY`: Secreto para cifrado de tokens.
- `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`: Configuración para envío de correos.
