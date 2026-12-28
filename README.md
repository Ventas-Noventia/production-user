# Noventia Productividad 6 · Spark


## Actualizar desde la versión 5

La versión 6 usa el logo original, la fuente Inter y Font Awesome Free 6.7.2. No requiere instalar paquetes. Los recursos de marca se sirven desde public y funcionan sin una CDN.

1. Si usas Live Server o ya tienes el sistema publicado, reemplaza todo el contenido de public, incluidas las carpetas css y webfonts y el archivo logo.webp. Conserva tus ajustes locales de config.js si los modificaste.
2. Si usas los servidores Node incluidos, sustituye también servir.js y probar-demo.js y reinicia el servidor. Las versiones anteriores de estos archivos bloquean imágenes y fuentes.
3. Recarga con Cmd + Shift + R. Las reglas, los datos y la configuración de Firebase de la versión 5 se mantienen.
4. Para ver el diseño sin tocar datos reales, ejecuta node probar-demo.js y abre http://127.0.0.1:8188 en tu navegador.

Los colores principales se configuran en :root en public/style.css. Las licencias de Font Awesome e Inter se incluyen en public.

## Actualizar desde la versión 4

1. Publica las reglas de firestore.rules en la base (default) de produccion-noventia. Las reglas nuevas aceptan name como campo opcional y mantienen los perfiles anteriores. No borres documentos ni cambies los UID.
2. Sustituye la carpeta public completa, incluido el SDK actualizado y cuenta.js. Recarga con Cmd + Shift + R. El menú Accesos es exclusivo del superadmin.
3. Agrega un nombre a los perfiles que aparecen como Sin nombre. Cada persona puede pulsar su nombre o perfil en la barra superior para modificar su nombre visible o cambiar su propia contraseña con verificación de la actual. El nombre pertenece a la app y es independiente del registro de Personal.
4. Para otra cuenta, Restablecer contraseña solicita un enlace de Firebase al correo indicado, previa confirmación. Verifica que coincida con el correo del UID en Authentication. La app no consulta contraseñas ni las almacena en Firestore. La demo no cambia contraseñas ni envía correos.
5. Eliminar acceso cambia role a inactivo sin eliminar la cuenta, las revisiones ni el historial. Para reactivar usa Editar y asigna un perfil activo. Las reglas impiden nuevas lecturas y escrituras operativas de perfiles inactivos. La versión 5 observa el perfil y cierra la sesión de la app al recibir la revocación. Los datos ya vistos o exportados no se pueden retirar.
6. Si ves Perfil sin acceso, el superadmin inicial debe estar dado de alta en accesos con el UID exacto de Authentication, role igual a superadmin y email igual al correo de la cuenta. No se asignan permisos automáticamente.
Proyecto configurado para produccion-noventia. Se conecta directamente a Authentication y Firestore. No requiere Cloud Functions, Blaze ni instalar dependencias para abrir el sitio con Live Server.

## Activación

1. Extrae el ZIP en una carpeta nueva. Usa todos los archivos de public juntos. Si tienes abierta la versión anterior en Live Server, cierra esa pestaña y abre esta carpeta nueva.
2. En https://console.firebase.google.com/project/produccion-noventia/firestore abre la base (default). Si todavía no existe, créala en modo producción. En Datos revisa la colección accesos. El documento de tu usuario debe tener por ID el UID exacto de Authentication. Conserva el documento existente si es correcto. Los campos son role (cadena, superadmin) y email (cadena, tu correo). Si ya creaste la cuenta no necesitas volver a registrarte.
3. En Firestore Database → Reglas guarda una copia de las reglas actuales. Solo si el proyecto está dedicado a Productividad, reemplaza el contenido con el archivo firestore.rules y pulsa Publicar. Estas reglas deniegan otras colecciones. Si compartes el proyecto con otra aplicación, integra los bloques específicos con sus reglas antes de publicar y revisa que ninguna regla general conceda escrituras.
4. Abre public/index.html con Live Server desde VS Code. También puedes ejecutar node servir.js en la raíz de esta carpeta y entrar en http://127.0.0.1:8189. Usa el servidor de desarrollo solo en tu equipo. Para un sitio web ya publicado actualiza todos los archivos de public en el mismo destino. No subas pruebas ni archivos de administración al directorio web.
5. Inicia sesión. La página de Producción debe mostrar el menú Personal y, como superadmin, Accesos. Si todavía ves internal, confirma que estés usando la carpeta nueva, recarga con Cmd + Shift + R en Mac y revisa que la pestaña diga Spark. Ante permission-denied revisa el proyecto, el UID, el campo role y las reglas publicadas.
6. En Authentication crea las demás cuentas de correo y contraseña. Desde Accesos pega el UID de cada usuario y su correo. Selecciona Admin o Revisión. La autorización depende del UID, el correo es informativo. No asignes permisos a un UID sin comprobar a quién corresponde. Para desactivar selecciona Sin acceso. El superadmin no puede cambiar su propio acceso desde la app.

## Prueba de aceptación

Usa un empleado de prueba si vas a registrar actividad real. Los registros son definitivos. Captura 2, 0, 0 y 0. En Revisión aprueba un producto, registra el SKU y el motivo del error del otro y márcalo corregido. Al actualizar en otra sesión espera 2 registrados, 1 error y 1 neto. La tarjeta queda verde. Con 11 errores o más permanece roja. Al terminar puedes desactivar al empleado. El historial se conserva.

## Datos y límites

- La versión 5 conserva accesos y empleados. Guarda un documento por horario en dias/{fecha}/turnos/{empleado}_{número}. Los horarios van de 0 a 3. Los reportes calculan totales directamente desde esos documentos. La versión 3 usaba jornadas. Si ya tienes registros allí, consérvalos y migra antes de capturar de nuevo. No se borran ni se importan automáticamente.
- Todos los perfiles activos pueden leer empleados y turnos para revisar. Solo los administradores capturan. El perfil Revisión carece de pantallas administrativas y de reportes. Los datos necesarios para revisar incluyen las cantidades y los errores del día consultado.
- Las reglas bloquean edición de cantidades, SKU, observaciones, productos cerrados y borrado. Cada producto pasa de pendiente a correcto o con error. Solo un error abierto puede pasar a corregido. No se recupera la unidad descontada. Un SKU con error por horario y empleado. Solo se cierra el día con cuatro capturas y sin pendientes. La hora de referencia es Ciudad de México. Pulsa Actualizar para ver los cambios de otros usuarios.
- Los reportes incluyen jornadas abiertas y se pueden exportar a CSV. En Spark revisa Uso de Firestore. Cada registro y cambio de estado escribe un documento. Los reportes consumen lecturas. Diseñado para el volumen habitual de decenas o cientos de productos por horario, sujeto al límite de tamaño de documento de Firestore.
- Para probar solo datos ficticios ejecuta node probar-demo.js y abre http://127.0.0.1:8188. Esta demo usa almacenamiento local y lleva el indicador DEMO. No uses ese comando para trabajar con Firebase.
- Opcional con Firebase CLI para desplegar únicamente las reglas en el proyecto dedicado, desde la raíz ejecuta firebase login y luego firebase deploy --project produccion-noventia --only firestore:rules. Para Hosting, solo si deseas sustituir el sitio predeterminado, ejecuta firebase deploy --project produccion-noventia --only hosting.

## Desarrollo

El SDK web ya está incluido. Para regenerarlo instala firebase@11.10.0 y esbuild@0.28.2 y ejecuta npx esbuild sdk-entry.js --bundle --format=iife --global-name=FB --minify --legal-comments=eof --outfile=public/firebase-sdk.js. Licencia en LICENSE-firebase.

Pruebas locales con Node 22 y node --test pruebas/core.test.js. Para probar reglas y flujo instala firebase@11.10.0 y @firebase/rules-unit-testing@4. Con el emulador Firestore en 127.0.0.1 puerto 8193, proyecto demo-noventia y datos vacíos, ejecuta node pruebas/reglas.cjs y node pruebas/flujo.cjs. Los scripts de prueba no se ejecutan en producción.
# production-user
