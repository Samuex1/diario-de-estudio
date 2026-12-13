# AGENTS.md — Diario de Estudio

Web estática para registrar sesiones de estudio y motivarse viendo la racha de días seguidos. Proyecto didáctico: el código debe poder entenderlo alguien que empieza a programar.

> Este archivo vive en la carpeta del proyecto `diario-de-estudio/`. La carpeta superior (`C:\Users\Samuel`) es la carpeta personal de Windows, no un repositorio Git; no toques otros archivos sin que se pida.

## Stack y estructura
- HTML, CSS y JavaScript puros: sin frameworks, librerías, npm, bundler ni build.
- `index.html` (estructura), `styles.css` (estilos), `app.js` (lógica y datos).
- Debe funcionar abriendo `index.html` con doble clic (`file://`): nada de módulos ES (`type="module"`), `fetch` a archivos locales ni nada que requiera servidor.

## Convenciones
- Textos de la interfaz en español.
- Código simple, nombres descriptivos y comentarios solo donde aporten.
- Diseño limpio y responsive; cualquier pantalla nueva debe verse bien en el móvil.

## Datos
- localStorage, clave actual `diarioDeEstudio.sesiones`: array de `{ fecha: "AAAA-MM-DD", tema, minutos }`.
- Si cambias la forma de los datos, mantén compatibilidad con lo ya guardado o el usuario perderá sus sesiones.
- No renombres la clave ni los campos sin una migración que conserve los datos existentes.
- La mejor racha no se guarda: se calcula desde las sesiones existentes.

## Fechas y racha (fácil equivocarse)
- Trabaja siempre con la fecha local del usuario. Nunca uses `toISOString()` ni `new Date("AAAA-MM-DD")`: se interpretan en UTC y desplazan el día.
- Racha = días consecutivos con al menos 1 sesión que terminan hoy. Si hoy no hay sesión pero ayer sí, la racha sigue viva y se cuenta desde ayer.
- Mejor racha = la tirada más larga de días consecutivos con al menos 1 sesión en todo el historial. Incluye la racha actual y no tiene que terminar hoy.
- Varias sesiones el mismo día cuentan como un solo día. Las fechas futuras no suman a ninguna de las dos rachas.
- Para avanzar o retroceder un día, usa `setDate` sobre una fecha local; no restes milisegundos, porque los cambios de hora pueden fallar.

## Forma de trabajar
- Haz solo lo que se pide: no añadas funcionalidades por tu cuenta.
- Cambios pequeños y enfocados; no reescribas lo que ya funciona.
- Al terminar, resume qué has cambiado y cualquier decisión que deba revisar.

## Límites
- ✅ Siempre: respetar las reglas de fechas y racha, mantener los textos en español.
- ✅ Siempre: actualizar `MEMORY.md` al terminar cada tarea
- ⚠️ Pregunta antes: crear archivos nuevos, cambiar el formato de los datos guardados.
- 🚫 Nunca: añadir dependencias, frameworks o un paso de build.

## Verificación
- No hay tests ni lint. Probar abriendo `index.html` en el navegador.
- Para empezar de cero: DevTools → Application → Local Storage → borrar la clave `diarioDeEstudio.sesiones`.

## MEMORY.md — Memoria del proyecto

Memoria del proyecto entre sesiones. Al empezar, revisa esta sección; al terminar cada tarea, actualízala con el estado actual, las decisiones importantes (y su porqué) y los errores a evitar. Mantenla breve (máximo ~50 líneas) y no guardes datos sensibles.

### Estado actual
- v1.1 funcionando: registrar sesiones (fecha, tema, minutos), racha actual, mejor racha y lista de sesiones.
- Datos en localStorage.

### Decisiones (y por qué)
- Sin backend ni dependencias: cualquiera debe poder abrirlo con doble clic.
- Fecha editable en el formulario: permite registrar días pasados y ver la racha crecer.
- Mejor racha calculada desde las sesiones, sin guardar un récord aparte: evita duplicar estado y no necesita migración.
- Fechas futuras excluidas de la mejor racha: no representan días estudiados y no deben inflar el récord.

### Aprendizajes y errores a evitar
- La mejor racha se recalcula al añadir sesiones antiguas y puede subir; no es un valor fijo.

### Próximos pasos
- (vacío por ahora)
