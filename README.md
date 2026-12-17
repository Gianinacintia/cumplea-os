# Cumple Deysi 🎂

Experiencia web interactiva de cumpleaños diseñada para compartir por WhatsApp y funcionar de manera rápida y fluida en celulares, tablets y computadoras.

## Cómo agregar la canción personalizada

El reproductor está listo para funcionar sin depender de servidores externos. Puedes configurar la canción de dos maneras:

1. **Archivo MP3 propio (recomendado para GitHub Pages):**
   - Coloca tu archivo dentro de `public/audio/cancion.mp3`.
   - Abre `src/config/musicConfig.ts` y cambia `sourceType` a `'mp3'`, con `mp3Url: './audio/cancion.mp3'`.

2. **Enlace de YouTube:**
   - Abre `src/config/musicConfig.ts`, cambia `sourceType` a `'youtube'` y pega la URL en `youtubeUrl`.

También puedes probar un archivo MP3 local o enlace de YouTube directamente desde el botón **"Configurar canción"** dentro de la escena de música.

## Publicar gratis en GitHub Pages

1. Crea un repositorio en GitHub llamado `cumple-deysi` y sube este proyecto a la rama `main`.
2. En GitHub, entra a **Settings → Pages**.
3. En **Build and deployment → Source**, selecciona **GitHub Actions**.
4. El flujo `.github/workflows/deploy.yml` compilará automáticamente la web estática y la publicará en `https://<tu-usuario>.github.io/cumple-deysi/`.
