# MelodyManager - Control de Alumnos y Cobros

MelodyManager es una herramienta web interactiva diseñada para administrar de manera eficiente la inscripción de alumnos y el registro mensual de pagos en tu academia de música. 

## Características principales

1. **Dashboard de Resumen**: Visualiza ingresos recaudados en el mes, cobros pendientes y recargos aplicados en tiempo real. Cuenta además con un gráfico dinámico de inscriptos por clase (Piano, Guitarra, Canto, Batería).
2. **Registro de Alumnos**: Altas, modificaciones, bajas y visualización del historial cronológico completo de mensualidades de cada alumno.
3. **Cálculo Automático de Recargo por Mora**:
   - La tolerancia de pago es del **1 al 15 de cada mes** inclusive.
   - Cualquier pago registrado después del día 15 de su respectivo período mensual tendrá un **recargo automático del 30%**.
   - Los cobros no abonados después del día 15 del mes actual figurarán automáticamente en estado **Vencido** e incluirán el recargo del 30% en el importe pendiente.
4. **Respaldo e Importación JSON**: Permite descargar toda la base de datos en un archivo `.json` y volver a importarla en cualquier momento, asegurando que tus datos nunca se pierdan.
5. **Persistencia en LocalStorage**: Toda la información se guarda automáticamente de manera local en tu navegador.

## Cómo ejecutar la aplicación

Dado que es una aplicación web estática (SPA) moderna, no requiere bases de datos complejas en servidores externos. 

### Opción 1: Apertura Directa (Recomendada y Rápida)
Simplemente haz doble clic en el archivo `index.html` para abrirlo en cualquier navegador web moderno (Google Chrome, Firefox, Microsoft Edge, Safari, etc.).

### Opción 2: Servidor Local (Ej. VS Code Live Server o NPM)
Si deseas simular un entorno de producción, puedes abrir la carpeta en VS Code y usar la extensión **Live Server**, o bien ejecutar desde tu terminal:
```bash
npx live-server
```

## Estructura del Proyecto

* **[index.html](file:///C:/Users/rafaa/.gemini/antigravity/scratch/music-academy-manager/index.html)**: Estructura HTML semántica del dashboard, listas de alumnos, tablas de cobros y modales interactivos.
* **[style.css](file:///C:/Users/rafaa/.gemini/antigravity/scratch/music-academy-manager/style.css)**: Estilos en modo oscuro premium con estética de luces de neón, efectos de glassmorphism y micro-animaciones responsivas.
* **[app.js](file:///C:/Users/rafaa/.gemini/antigravity/scratch/music-academy-manager/app.js)**: Lógica de la aplicación, control del estado de alumnos y pagos, regla de negocio del 30% de recargo e importación/exportación de archivos.
