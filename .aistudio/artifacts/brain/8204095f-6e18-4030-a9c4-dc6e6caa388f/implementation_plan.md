# Aislamiento de Edición de Productos en Panel de Administración & Optimización UX/UI

Plan integral para restringir las funciones de edición y gestión de catálogo exclusivamente al Panel de Administración autenticado, eliminando los accesos visibles para clientes del catálogo público, e incorporando mejoras de experiencia de usuario (UX) e interfaz (UI) tanto en la tienda pública como en la tabla interna de inventario.

---

### User Review & Critical Decisions

> [!IMPORTANT]
> **Decisiones confirmadas por el usuario:**
> - **Aislamiento de la edición:** Los botones de "Editar" en las tarjetas de productos y en el modal de ficha técnica del catálogo público serán removidos en su totalidad. Ningún visitante o cliente externo podrá ver ni accionar controles de edición.
> - **Acceso exclusivo para el administrador:** El acceso al panel se mantiene mediante un candado discreto en el encabezado y en el pie de página, protegido por inicio de sesión seguro (correo y contraseña).
> - **Prioridad de UX/UI:** Optimizar la tabla del Panel de Administración con edición universal completa (nombre, categoría, precio minorista/mayorista, descripción, fotos, especificaciones y stock numérico), buscador rápido en tiempo real y ajuste ágil de inventario.

---

### 1. Overview & Core Concept

- **Qué resuelve:** Protege la privacidad y seguridad comercial de Blikem al ocultar cualquier botón administrativo de la vista de los clientes. Centraliza la administración de catálogo en un backoffice intuitivo y seguro con persistencia en Google Cloud Firestore.
- **Audiencia objetivo:**
  - *Clientes finales y profesionales (electricistas, arquitectos, contratistas):* Disfrutan de un catálogo limpio, profesional, sin botones de edición confusos, con visualización clara de stock inmediato o bajo pedido.
  - *Administrador del negocio:* Cuenta con una interfaz de gestión completa para buscar, filtrar, editar stock y actualizar precios con respuesta inmediata y sincronización en la nube.
- **Valor principal:** Imagen comercial de primer nivel hacia el cliente, sin exponer herramientas internas, y máxima agilidad operativa para el administrador.

---

### 2. User Experience & Visual Design

#### A. Experiencia del Catálogo Público (Cliente)
- **Tarjetas de Producto Limpias:**
  - Se eliminan definitivamente los botones flotantes de "Editar" tanto de las tarjetas del catálogo como del modal de detalles técnicos.
  - La tarjeta destaca la fotografía del producto, la categoría, el SKU, el nombre comercial, el precio aplicable (con soporte para alternar modo mayorista/minorista) y el badge informativo de disponibilidad.
  - **Badges de Stock (Anti-Slop):** Sustitución de puntos parpadeantes ornamentales por indicadores tipográficos limpios con bordes suaves (`En Stock: X un.` en verde esmeralda suave / `Bajo Pedido` en ámbar o neutro cuando no hay stock inmediato).
  - Botón principal de acción en tarjeta: "Agregar al Presupuesto" (o "Consultar Stock" si está agotado).
- **Acceso Discreto al Admin:**
  - En el Header: Ícono de candado discreto en la barra superior junto al carrito de compras.
  - En el Footer: Enlace sutil "Acceso Admin" en la barra inferior de copyright.
  - Al hacer clic, abre un modal de login seguro con fondo desenfocado (backdrop blur).

#### B. Experiencia del Panel de Administración (Backoffice)
- **Barra de Métricas de Inventario:**
  - Resumen en tiempo real: Total de Productos, Disponibles, Agotados y Alerta de Bajo Stock (≤ 10 un.).
- **Buscador & Filtros Predictivos:**
  - Input de búsqueda instantánea por SKU, nombre de producto, marca o categoría.
  - Filtros combinables: Categoría y Estado de Stock (Todos, Disponibles, Agotados, Bajo Stock).
- **Tabla de Gestión Integral:**
  - Cada fila muestra miniatura, SKU, nombre del producto, categoría, precio minorista, precio mayorista, controles rápidos de stock y columna de acciones.
  - **Botón "Editar" Principal:** Abre el formulario modal completo para modificar nombre, SKU, marca, categoría, precios, fotos, descripción, especificaciones técnicas y cantidad de stock.
  - **Ajustes Rápidos de Stock:** Botones `+10`, `-10`, `+1`, `-1` y toggle de disponibilidad con un solo clic, permitiendo cambios masivos sin necesidad de abrir el formulario completo.
  - **Acciones Secundarias:** Duplicar producto (para generar variantes rápidamente) y Eliminar producto (con confirmación de seguridad).

---

### 3. Key Product Decisions & Trade-Offs

- **Decisión 1: Eliminar props de edición del componente público `ProductCatalog`**
  - *Enfoque:* Desacoplar la prop `onEditProduct` de `ProductCatalog.tsx`. Toda la edición se inicia exclusivamente dentro del estado interno de `AdminPanel.tsx` tras validar la autenticación.
  - *Por qué:* Garantiza que un usuario sin privilegios o en modo incógnito nunca vea botones de administración en el DOM del catálogo.
  - *Alternativa descartada:* Mostrar el botón solo si existe una sesión admin activa en cookies/localStorage en la vista pública; se descartó para mantener el catálogo público 100% puro y enfocado en la conversión comercial.

- **Decisión 2: Edición Universal en la Tabla de Administración**
  - *Enfoque:* Mantener disponible el botón "Editar" en la tabla del panel tanto para productos disponibles como para productos agotados, permitiendo modificar cualquier campo y cargar stock nuevo directamente.
  - *Por qué:* Resuelve el requerimiento crítico del cliente de poder editar productos existentes sin importar su estado de inventario.

- **Decisión 3: Estilizado y Tipografía bajo la Constitución Frontend Design**
  - *Enfoque:* Empleo de tipografía sans estructurada con cifras tabulares (`tabular-nums`) para precios y stocks, espaciado uniforme y eliminación de animaciones superfluas o badges sobrecargados.

---

### 4. Technical Architecture & Data Strategy

#### Diagrama de Arquitectura y Flujo de Interacción

```
┌────────────────────────────────────────────────────────────────────────┐
│                        App.tsx (Root Controller)                       │
├──────────────────────────────────┬─────────────────────────────────────┤
│                                  │                                     │
│  [ Header & Nav ]                │  [ Footer ]                         │
│  - Catálogo, Asesoramiento, etc. │  - Info técnica & IRAM              │
│  - Toggle Mayorista / Minorista  │  - Enlace discreto "Acceso Admin"   │
│  - Ícono candado discreto        │                                     │
│         │                        │                                     │
└─────────┼────────────────────────┴───────────────────┬─────────────────┘
          │ (Click en candado)                         │
          ▼                                            ▼
┌────────────────────────────────────────────────────────────────────────┐
│                ProductCatalog.tsx (Storefront Público)                 │
│  - Tarjetas de producto (Sin botones de edición)                       │
│  - Modal de Ficha Técnica (Solo lectura + Agregar al Presupuesto)      │
│  - Filtros por categoría y búsqueda rápida                             │
└────────────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼ (Autenticación requerida)
┌────────────────────────────────────────────────────────────────────────┐
│                   AdminPanel.tsx (Backoffice Seguro)                   │
├────────────────────────────────────────────────────────────────────────┤
│  [ Pantalla 1: Formulario de Login Seguro (admin@blikem.com) ]         │
│  [ Pantalla 2: Dashboard Administrativo ]                              │
│    ├── Métricas de stock (Disponibles / Agotados / Bajo Stock)         │
│    ├── Buscador en tiempo real & Filtros de inventario                 │
│    ├── Tabla con botón "Editar", ajustes "+10/-10" y toggle de estado  │
│    ├── Modal de Edición Completa (Nombre, SKU, Precios, Stock, Fotos)  │
│    └── Gestor de Categorías & Sincronización Cloud                     │
└────────────────────────────────┬───────────────────────────────────────┘
                                 │
                                 ▼
┌────────────────────────────────────────────────────────────────────────┐
│           productService.ts & Google Cloud Firestore Sync              │
│  - Colección 'products': sincronización en tiempo real vía onSnapshot  │
│  - Actualización atómica de documentos (precios, stock, metadatos)     │
└────────────────────────────────────────────────────────────────────────┘
```

#### Plan de Modificaciones de Archivos (Paso a Paso):
1. **`src/components/ProductCatalog.tsx`**:
   - Remover prop `onEditProduct` de `ProductCatalogProps`.
   - Eliminar el botón flotante `<button onClick={onEditProduct}>` en la tarjeta de producto.
   - Eliminar el botón de edición en el modal de ficha técnica.
   - Refinar el diseño visual de los badges de stock a un formato tipográfico sutil y profesional.
2. **`src/App.tsx`**:
   - Quitar el pasaje de `onEditProduct={handleEditProductFromCatalog}` hacia `ProductCatalog`.
   - Mantener el control de apertura del panel administrativo (`isAdminOpen`) únicamente desde Header y Footer.
3. **`src/components/AdminPanel.tsx`**:
   - Pulir la tabla de productos para asegurar que la columna de acciones muestre claramente el botón "Editar", "Duplicar" y "Eliminar".
   - Optimizar el buscador para filtrar al instante por nombre, modelo SKU, marca o especificación.
   - Garantizar que al guardar cualquier edición (disponible o agotado), los campos `name`, `sku`, `category`, `priceRetail`, `priceWholesale`, `description`, `image` y `stockQuantity` se persistan correctamente en Firestore y en el estado local.
4. **Verificación y Testing**:
   - Validar compilación con `compile_applet`.
   - Validar suite de pruebas y ejecutar verificación visual con `playwright-cli` para corroborar que el catálogo público no muestra ningún botón de edición y que el panel de administración permite la edición completa y fluida.
