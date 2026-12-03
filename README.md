# BRAINROT THIEF 3D

Juego web 3D de criaturas originales, monedas y bases. Este proyecto reemplaza la antigua aplicación Android PoolLinesAndroid.

## Versión 0.1 — prototipo jugable
- Mundo 3D construido con Three.js.
- Movimiento con WASD/flechas y controles táctiles.
- Salto, monedas coleccionables y criaturas con precio.
- Base inicial y panel de administrador de demostración.
- Interfaz adaptable a móvil y escritorio.

## Ejecutar
Abre `index.html` mediante un servidor web local o publica el repositorio con GitHub Pages. Three.js se carga desde jsDelivr, por lo que se necesita conexión a internet.

## Estado online
Esta versión es un prototipo local: todavía no incluye multijugador real, cuentas, base de datos ni permisos de administrador seguros. Esas funciones requieren un backend autoritativo y autenticación; no se deben implementar privilegios reales únicamente en el navegador.

## Próximas etapas
1. Mejorar mapa, animaciones y criaturas.
2. Añadir registro/inicio de sesión y guardado en servidor.
3. Crear servidores públicos/privados y sincronización multijugador.
4. Implementar permisos de administrador verificados en backend.


## Cuentas Google/Gmail y Facebook — preparación
Se agregó un panel de cuenta y el flujo de autenticación con Firebase Authentication en `auth.js`.
Para activarlo antes de publicar:
1. Crear un proyecto en Firebase Console y registrar una aplicación web.
2. Copiar la configuración web en `firebase-config.js` (reemplazar todos los valores de ejemplo).
3. En Firebase Authentication > Sign-in method, habilitar Google y Facebook.
4. Para Facebook, crear una aplicación en Meta for Developers, configurar el producto Facebook Login y copiar el App ID y App Secret en la configuración del proveedor de Firebase. No publicar el App Secret en este repositorio.
5. En Firebase Authentication > Settings > Authorized domains, autorizar el dominio de GitHub Pages: `jordyleandro.github.io`.
6. Probar inicio y cierre de sesión desde la web publicada.

**Importante:** esta etapa autentica cuentas, pero todavía no guarda monedas/criaturas ni ofrece multijugador. Para eso falta una base de datos y reglas de seguridad del lado del servidor. El panel ADMIN actual sigue siendo demostrativo; no concede permisos reales.
