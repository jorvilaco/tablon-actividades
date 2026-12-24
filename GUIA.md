# Guía de puesta en marcha

Cómo está montado:

- **Web**: https://1erbh.com/ (Cloudflare, proyecto `tablon-web`). La dirección antigua, https://jorvilaco.github.io/tablon-actividades/, lleva a la nueva.
- **Servidor + base de datos + bot**: Cloudflare Worker `tablon-actividades` con la base de datos D1 `tablon` → https://api.1erbh.com

Mientras `config.js` tenga `api: ''`, la web funciona en modo demostración (datos de ejemplo en el navegador).

## 1. Crear la aplicación de Discord (Jorge)

En https://discord.com/developers/applications → **New Application** → nombre «Actividades 1erBH».

1. **General Information**: copia el **Application ID** y la **Public Key**.
2. **OAuth2 → Redirects**: añade
   `https://api.1erbh.com/callback`
3. **Bot**: deja **Public Bot** activado hasta que el administrador del servidor lo haya invitado; con esa opción apagada solo puede invitarlo el dueño de la aplicación. Después, desactívalo.
4. Los dos secretos se guardan en Cloudflare con tu terminal.
   Cada comando pide pegar el valor:
   - **OAuth2 → Client Secret → Reset Secret**, cópialo y ejecuta:
     `npx -y wrangler@4 secret put DISCORD_CLIENT_SECRET --name tablon-actividades`
   - **Bot → Reset Token**, cópialo y ejecuta:
     `npx -y wrangler@4 secret put DISCORD_BOT_TOKEN --name tablon-actividades`

   No pegues estos dos valores en ningún chat ni en el código.

## 2. Copiar el ID del canal (Jorge)

En Discord, clic derecho en el canal → **Copiar enlace**. El último número del enlace es el ID:

- el **canal** donde el bot publicará las actividades (lo mejor es uno nuevo, por ejemplo #actividades).

Con el Application ID, la Public Key y estos ID se rellena `worker/wrangler.toml` y se vuelve a desplegar (`npx wrangler deploy`).

Los roles **no hace falta copiarlos por ID**: en `RANGOS` y `MENCIONES` se pueden poner por nombre, y el bot los busca en el servidor. Ya está puesto el ID del servidor del 1erBH (`721822132060946484`) y este reparto, a confirmar con el mando:

| Nivel en la web | Roles de Discord |
|---|---|
| Recluta | Recluta |
| Tropa | Soldado Raso, Soldado Primero, Cabo |
| Oficiales | Sargento, Teniente y todos los «Oficial …» |
| Mando | General, Mariscal, Comandante, Ingeniero Jefe y todos los «Director de …» y «Subdirector de …» |

En la web se ve el rango real de cada persona (Cabo, Teniente…); el nivel solo decide qué puede crear.

## 3. Invitar el bot (administrador del servidor)

Enlace:

`https://discord.com/oauth2/authorize?client_id=1585017108729823264&scope=bot&permissions=84992`

Permisos que pide: ver el canal, enviar mensajes, insertar enlaces y leer el historial. Nada más.

Para que el bot pueda mencionar un rol, ese rol debe tener activado **«Permitir que cualquiera @mencione este rol»**. Si no, el aviso sale igual, pero sin notificar a nadie.

## 4. Activar los botones del mensaje de Discord (Jorge)

Cuando la Public Key ya esté en `wrangler.toml` y desplegada: **General Information → Interactions Endpoint URL**:
`https://api.1erbh.com/interactions` → Guardar. Discord comprueba la dirección al guardar.

## 5. Encender la web

En `config.js` pon:

```js
window.TABLON_CONFIG = { api: 'https://api.1erbh.com' };
```

y publica la web (ver abajo).

## Publicar cambios

- **Web**: desde la raíz del repo, `npx wrangler deploy`. Solo se publican los archivos que copia `wrangler.toml`.
- **Servidor**: desde `worker/`, `npx wrangler deploy`.

Subir a GitHub guarda el código, pero no cambia lo que se ve en 1erbh.com.

## Cómo funciona el rango

Al entrar con Discord, el servidor lee los roles de la persona en el servidor del regimiento y le asigna el rango más alto que tenga (`RANGOS` en `wrangler.toml`). Quien está en el Discord pero no tiene ningún rol de rango no es del batallón: no entra ni puede usar los botones del bot, y ve la web como un visitante (`RANGO_POR_DEFECTO = "no"`; se cambia en Ajustes → «Rangos y roles de Discord»). Se vuelve a comprobar cada 15 minutos, así que si alguien asciende o se va del servidor, la web lo sabe sin que haga nada. El rango se comprueba siempre en el servidor, nunca en el navegador, y no se puede falsear.

## Listas de vehículos y objetos

`objetos.js` lo genera `herramientas/catalogo.py` con los datos extraídos del juego (github.com/C1ach0/fde), contrastados con foxhole.wiki.gg. Cuando salga una actualización del juego:

```
python3 -I herramientas/catalogo.py /tmp/foxhole 69
```

(cambia 69 por el número nuevo). Si aparece un vehículo u objeto que no conoce, lo avisa para traducirlo en ese archivo. Las actividades de cada categoría están en `actividades.js`.

## Probar en local

```
cd worker
npx wrangler d1 execute tablon --local --file=schema.sql
npx wrangler dev --port 8787
```

Con `DEV_LOGIN=1` en `worker/.dev.vars`, `http://localhost:8787/dev-login?id=1&name=Prueba&rank=mando` entra sin Discord. Esto solo existe en local.

## Imágenes

- `img/logo*`, `favicon.png`, `icono.png`, `bot.png` y `portada.jpg` salen del logo del regimiento. `bot.png` es para el icono de la aplicación en Discord y `portada.jpg` es la imagen que sale al compartir el enlace.
- Los paisajes de la portada, El batallón y Æsir se dibujan con `python3 -I herramientas/paisajes.py`. La bandera warden está en `herramientas/bandera.py`, que además la pone en la cabecera y rehace `img/bot-banner.png`.
- Las insignias y escenas se dibujan con `python3 -I herramientas/insignias.py` (los dibujos quedan en `herramientas/svg`) y se pasan a `img/*.webp` con `python3 -I herramientas/exportar.py`. La web usa solo las imágenes ya pintadas: con Foxhole abierto, el navegador se queda sin memoria gráfica para pintar dibujos SVG complejos.

## Ajustes desde la web

Los altos cargos (nivel Mando) tienen dos pestañas más en 1erbh.com:

- **Ajustes:** qué roles de Discord dan cada nivel, qué puede crear y hacer cada nivel, canal de cada tipo de actividad, menciones, recordatorios y textos de la portada pública. Se ve quién hizo el último cambio de cada apartado.
- **Mensajes:** escribir en Discord con el nombre del bot.

Lo que se guarda ahí manda sobre los valores de `worker/wrangler.toml`, que solo son los de partida.

**Modo pruebas:** mientras está activado, el bot solo publica en el canal `CHANNEL_ID` de `wrangler.toml` y no menciona a ningún rol, aunque en Ajustes ponga otra cosa. Solo lo quita quien lleva la web, en Ajustes.

## Páginas

- `/` (`index.html`): portada con lo último de Propaganda y las próximas actividades.
- `/batallon`: quiénes somos, qué hacemos, cuadro de honor y cómo unirse. Los textos se cambian en Ajustes → «Textos de la web pública».
- `/aesir`: la coalición, sus regimientos con enlace a cada Discord y un resumen del programa ÆJF. La lista se cambia en Ajustes → «Textos de la web pública»; los emblemas se cargan del propio Discord de cada regimiento (tabla `REG` de `inicio.js`) y, si falla uno, salen las siglas.
- `/actividades` (`actividades.html` y `app.js`): el tablón. Quien no ha entrado ve solo la agenda pública.
- `/propaganda`: el blog.

`menu.css` y `bh.js` son comunes a todas (menú, vuelta de Discord, agenda, cuadro de honor); `sitio.css` e `inicio.js`, de la portada y El batallón. Si se añade una página, hay que ponerla también en `wrangler.toml`.

**Agenda pública** (`GET /api/publico`): los próximos catorce días, sin lugar, mapa, nombres, notas, voz ni material. Qué se ve de cada tipo se elige en Ajustes → «Qué ve un visitante de las actividades»; de partida, de operaciones y partisanos solo sale el tipo y el día. Si un título nombra una región o un pueblo del mapa, se cambia por el tipo.

## Pedidos

Pestaña **Pedidos** de `/actividades`: el material que hace falta, con su barra. Los hay de cada día (vuelven a cero a medianoche, hora de España), puntuales y de rares. Los ponen y cierran los oficiales (Ajustes → «Qué puede hacer cada nivel»). Aportar a un pedido es una entrada de Recolección con el pedido apuntado: si se borra, la barra baja.

Solo los ve quien tenga uno de los roles de Ajustes → «Quién ve los pedidos» (de partida, «Warden Temporal») y el mando. A los demás tampoco les sale en Recolección lo que se aporta a un pedido.

## Google

La web está dada de alta en Google Search Console (propiedad `https://1erbh.com/`). La comprueba la etiqueta `google-site-verification` de `index.html`: no la quites. Si se añade una página pública, ponla en `sitemap.xml`.

## Propaganda

`https://1erbh.com/propaganda` (`propaganda.html` y `propaganda.js`) es un blog con etiquetas que lee cualquiera sin entrar. Publican los oficiales y el mando con su cuenta de Discord; el nivel se cambia en Ajustes → «Qué puede hacer cada nivel». Cada uno edita y borra lo suyo, y el mando todo.

Los comentarios los lee cualquiera y los escribe cualquier miembro que entre con Discord (1000 caracteres, 50 al día). Cada uno borra los suyos y el mando, todos. Al borrar una publicación se borran sus comentarios.

Los vídeos no se guardan aquí: se pega el enlace de YouTube, Twitch (clip o vídeo), Streamable o TikTok. Solo se incrustan esos sitios (`leerVideo` en `worker/src/index.js` y `SITIO` en `propaganda.js`).

## Quién lleva la web

Quien tiene `admin = 1` en la tabla `users` ve en la cabecera el selector «Ver como». De normal usa la web con su rango de Discord y nada más; con «Administrador (todo)» tiene todos los permisos y puede quitar el modo pruebas, y con los demás ve la web como la vería cada nivel o un visitante. Se pone a mano, con el ID de Discord de la persona:
`npx wrangler d1 execute tablon --remote --command "UPDATE users SET admin=1 WHERE id='ID'"`
