# Prototipo Interactivo - Panadería "La Esperanza"

Este es un prototipo interactivo de baja y media fidelidad diseñado para simular el sistema de gestión de ventas e inventario de la panadería "La Esperanza" (con estilo de dashboard administrativo moderno). El objetivo final de la aplicación es construirse en **Python con Tkinter y MySQL**, por lo que este prototipo web sirve como guía de interfaz, paleta de colores y flujos de interacción.

---

## Archivos del Proyecto

El prototipo consta de los siguientes archivos fundamentales:

*   [index.html](file:///Users/camilapava/Documents/prueba1/panaderia-la-esperanza-prototype/index.html) - Define la estructura y el contenido de las 6 pantallas solicitadas.
*   [style.css](file:///Users/camilapava/Documents/prueba1/panaderia-la-esperanza-prototype/style.css) - Hoja de estilos con la paleta de colores pastel/trigo y diseño responsivo tipo dashboard.
*   [app.js](file:///Users/camilapava/Documents/prueba1/panaderia-la-esperanza-prototype/app.js) - Código JavaScript que maneja la base de datos simulada en LocalStorage, la validación de roles, el carrito de compras y las transacciones.

---

## Pantallas Incluidas

1.  **Inicio de Sesión (Login):** Permite ingresar al sistema seleccionando uno de los dos roles (Administrador o Cajero) y su respectiva contraseña.
2.  **Menú Principal:** Dashboard central con tarjetas rápidas de acceso y métricas financieras/operativas en tiempo real.
3.  **Registrar Venta (POS):** Agrega productos a la compra activa, autocalcula precios y subtotales, valida el stock en tiempo real y guarda la venta.
4.  **Gestión de Productos (CRUD):** Creación, lectura, actualización y eliminación de productos de la base de datos.
5.  **Inventario:** Tabla de existencias con alertas automáticas basadas en colores (Agotado, Bajo Stock, Suficiente) y buscador dinámico.
6.  **Historial de Ventas:** Registro de auditoría financiera con filtros de fechas y suma de totales acumulados.

---

## Roles y Credenciales para Pruebas

Para probar las restricciones de seguridad y perfiles de usuario, ingresa con las siguientes credenciales en la pantalla de inicio:

*   **Administrador:**
    *   **Usuario:** Administrador (admin)
    *   **Contraseña:** `admin123`
    *   *Permisos:* Acceso total a todos los módulos y operaciones.
*   **Cajero / Vendedor:**
    *   **Usuario:** Cajero / Vendedor (cajero)
    *   **Contraseña:** `cajero123`
    *   *Permisos:* Únicamente puede registrar ventas y consultar el inventario. El acceso a *Gestión de Productos* e *Historial de Ventas* le mostrará un banner de aviso de falta de permisos.

---

## Cómo Ejecutar el Prototipo

Para ver e interactuar con el prototipo, puedes hacerlo de dos formas sencillas:

### Método 1: Doble Clic (Directo)
Simplemente navega a la carpeta en tu Finder y haz doble clic sobre el archivo [index.html](file:///Users/camilapava/Documents/prueba1/panaderia-la-esperanza-prototype/index.html) para abrirlo en cualquier navegador web moderno (Safari, Chrome, Firefox).

### Método 2: Servidor Local de Python
Dado que el proyecto final utiliza Python, puedes levantar un servidor web local usando la terminal para una experiencia óptima:

1. Abre tu terminal.
2. Ejecuta el siguiente comando para iniciar el servidor local:
   ```bash
   python3 -m http.server 8000 --directory "/Users/camilapava/Documents/prueba1/panaderia-la-esperanza-prototype"
   ```
3. Abre tu navegador y accede a: [http://localhost:8000](http://localhost:8000)

---

## Mockups de Referencia
Los mockups conceptuales generados como referencia de diseño se encuentran guardados en:
*   [Mockup de Inicio de Sesión](file:///Users/camilapava/Documents/prueba1/panaderia-la-esperanza-prototype/assets/mockup_login.png)
*   [Mockup de Dashboard Administrativo](file:///Users/camilapava/Documents/prueba1/panaderia-la-esperanza-prototype/assets/mockup_dashboard.png)
