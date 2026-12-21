# Guía de puesta en marcha

Cómo está montado:

- **Web**: GitHub Pages → https://jorvilaco.github.io/tablon-actividades/
- **Servidor + base de datos + bot**: Cloudflare Worker `tablon-actividades` con la base de datos D1 `tablon` → https://tablon-actividades.vharenorgame.workers.dev

Mientras `config.js` tenga `api: ''`, la web funciona en modo demostración (datos de ejemplo en el navegador).

## 1. Crear la aplicación de Discord (Jorge)

En https://discord.com/developers/applications → **New Application** → nombre «Tablón».

1. **General Information**: copia el **Application ID** y la **Public Key**.
2. **OAuth2 → Redirects**: añade
   `https://tablon-actividades.vharenorgame.workers.dev/callback`
3. **Bot**: desactiva **Public Bot** (así solo tú puedes invitarlo).
4. Los dos secretos se guardan en Cloudflare con tu terminal, desde la carpeta `worker/`.
   Cada comando pide pegar el valor:
   - **OAuth2 → Client Secret → Reset Secret**, cópialo y ejecuta:
     `npx wrangler secret put DISCORD_CLIENT_SECRET`
   - **Bot → Reset Token**, cópialo y ejecuta:
     `npx wrangler secret put DISCORD_BOT_TOKEN`

   No pegues estos dos valores en ningún chat ni en el código.

## 2. Copiar los ID del servidor (Jorge)

En Discord: **Ajustes de usuario → Avanzado → Modo desarrollador**. Luego, con clic derecho → **Copiar ID**:

- el **servidor** del regimiento;
- el **canal** donde el bot publicará las actividades;
- los **roles** que corresponden a Recluta, Soldado, Oficial y Mando (clic derecho sobre el rol en el perfil de alguien que lo tenga);
- los **roles a los que se podrá avisar** (Logística, Constructores…), si se quieren menciones reales.

Con el Application ID, la Public Key y estos ID se rellena `worker/wrangler.toml` y se vuelve a desplegar (`npx wrangler deploy`).

## 3. Invitar el bot (administrador del servidor)

Enlace (cambia `APPLICATION_ID`):

`https://discord.com/oauth2/authorize?client_id=APPLICATION_ID&scope=bot&permissions=84992`

Permisos que pide: ver el canal, enviar mensajes, insertar enlaces y leer el historial. Nada más.

Para que el bot pueda mencionar un rol, ese rol debe tener activado **«Permitir que cualquiera @mencione este rol»**. Si no, el aviso sale igual, pero sin notificar a nadie.

## 4. Activar los botones del mensaje de Discord (Jorge)

Cuando la Public Key ya esté en `wrangler.toml` y desplegada: **General Information → Interactions Endpoint URL**:
`https://tablon-actividades.vharenorgame.workers.dev/interactions` → Guardar. Discord comprueba la dirección al guardar.

## 5. Encender la web

En `config.js` pon:

```js
window.TABLON_CONFIG = { api: 'https://tablon-actividades.vharenorgame.workers.dev' };
```

y sube el cambio a GitHub.

## Cómo funciona el rango

Al entrar con Discord, el servidor lee los roles de la persona en el servidor del regimiento y le asigna el rango más alto que tenga (`RANGOS` en `wrangler.toml`). Se vuelve a comprobar cada 15 minutos, así que si alguien asciende o se va del servidor, la web lo sabe sin que haga nada. El rango se comprueba siempre en el servidor, nunca en el navegador, y no se puede falsear.

## Probar en local

```
cd worker
npx wrangler d1 execute tablon --local --file=schema.sql
npx wrangler dev --port 8787
```

Con `DEV_LOGIN=1` en `worker/.dev.vars`, `http://localhost:8787/dev-login?id=1&name=Prueba&rank=mando` entra sin Discord. Esto solo existe en local.
