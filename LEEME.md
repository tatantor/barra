# Barra: calistenia a tu horario

App para iPhone y Android. Funciona sin internet; solo lo usa para el primer ingreso y para copiar datos y fotos a Drive u OneDrive.

## 1. Probarla en el computador

Con Python instalado, desde esta carpeta:

```
python -m http.server 8080 -d www
```

Abre http://localhost:8080 en el navegador.

## 2. Ponerla en los teléfonos (gratis, con GitHub)

1. Instala **GitHub Desktop**, agrega esta carpeta como repositorio nuevo (File > Add local repository) y publícala como repositorio **público**, en la rama `main`. No uses la página web para subirla: solo acepta 100 archivos por vez y suele omitir la carpeta oculta `.github`.
2. En el repositorio: **Settings > Pages > Source: GitHub Actions**.
3. En **Actions**, abre "Publicar Barra" y ejecútalo (Run workflow).
4. Al terminar tendrás:
   - **iPhone:** la dirección `https://tatantor.github.io/barra/`. Ábrela en Safari, toca Compartir y luego "Agregar a inicio". Queda como una app y abre sin internet.
   - **Android:** el archivo `barra.apk` en la sección **Releases**. Descárgalo en el teléfono, ábrelo y permite la instalación. También sirve la dirección web con "Instalar app" en Chrome.

Cuando cambies algo de `www`, sube el número de `VERSION` en `www/sw.js` para que los teléfonos tomen la versión nueva.

## 3. Activar el ingreso con Google y Microsoft

Los identificadores van en `www/js/config.js`. No son contraseñas. Los menús de las consolas pueden cambiar de nombre.

### Google (Gmail y Drive)

1. Entra a https://console.cloud.google.com, crea un proyecto y activa **Google Drive API**.
2. En la pantalla de consentimiento elige **Externo** y agrega el permiso `.../auth/drive.file`. Mientras esté en modo de prueba, agrega como usuarios de prueba los correos que van a entrar; después publícala.
3. En **Credenciales > Crear > ID de cliente de OAuth** crea:
   - **Aplicación web.** Orígenes autorizados: `https://tatantor.github.io` y `http://localhost:8080`. Copia el ID en `google.web`.
   - **Android.** Paquete `co.barra.calistenia`, SHA-1 del APK de pruebas: `D3:63:91:09:E6:20:F5:A6:1D:DC:07:07:9B:A8:DF:5F:8C:E4:01:61`. Este ID no se copia en ningún lado, solo debe existir.
   - **iOS** (solo si compilas la app nativa de iPhone). Paquete `co.barra.calistenia`. Copia el ID en `google.ios` y agrega el ID invertido (`com.googleusercontent.apps.XXXX`) en `ios/App/App/Info.plist`, dentro de `CFBundleURLSchemes`.

### Microsoft (Outlook, Hotmail, cuentas de trabajo o estudio, y OneDrive)

1. Entra a https://entra.microsoft.com, **Registros de aplicaciones > Nuevo registro**. Elige cuentas de cualquier organización **y cuentas personales**.
2. En **Autenticación** agrega:
   - Plataforma **Aplicación de página única**: `https://tatantor.github.io/barra/` (con la barra final) y `http://localhost:8080/`.
   - Plataforma **Aplicaciones móviles y de escritorio**: `co.barra.calistenia://auth/microsoft`.
3. En **Permisos de API > Microsoft Graph > Delegados**: `User.Read`, `Files.ReadWrite.AppFolder`, `offline_access`.
4. Copia el **ID de aplicación (cliente)** en `microsoft.id`.

Con correos institucionales, el administrador de la entidad puede exigir su aprobación antes de permitir el ingreso.

## 4. App nativa de iPhone y tiendas

- iPhone: hace falta un Mac con Xcode. `npm ci`, luego `npm run ios`, elige tu equipo en *Signing* y ejecútala en el teléfono. Para TestFlight o App Store se necesita la cuenta de desarrollador de Apple (de pago, anual). Apple suele exigir además una opción de ingreso que proteja la privacidad, como "Iniciar sesión con Apple", cuando hay ingreso con Google.
- Google Play: cuenta de desarrollador (pago único) y una firma propia. **No uses `pruebas.keystore` para publicar.** Registra en Google Cloud el SHA-1 de la firma definitiva.
- Ambas tiendas piden una política de privacidad.
- Requiere Node 24 y, para Android, Java 21 o Android Studio.

## Qué cambia según la versión

| | APK de Android / app nativa iPhone | Web instalada desde Safari o Chrome |
|---|---|---|
| Abre sin internet | Sí | Sí |
| Alarmas con la app cerrada | Sí | Se pasan al calendario del teléfono (Alarmas > Pasar al calendario) |
| Histórico, fotos, calendario | Sí | Sí |
| Drive y OneDrive | Sí | Sí |

Las alarmas nativas son notificaciones con sonido. Se programan las siguientes 60 (hasta 14 días) y se renuevan cada vez que se abre la app.

## Dónde está cada cosa

- `www/js/datos.js`: ejercicios, progresiones y consejos.
- `www/js/retos.js`: niveles, requisitos para subir, retos y marcas.
- `www/js/plan.js`: cómo se eligen días y horas, festivos y alarmas.
- `www/js/nube.js`: ingreso, Drive y OneDrive.
- `www/js/figura.js`: las figuras animadas.
- `www/js/app.js` y `www/css/app.css`: pantallas y aspecto.
