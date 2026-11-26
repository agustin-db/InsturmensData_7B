# InsturmensData_7B

Aplicación web para administrar instrumentos aeronáuticos. Permite crear, listar, editar y eliminar registros con estos campos:

- Persona que carga el dato.
- Nombre del instrumento.
- Número de parte.
- Número de serie.
- Foto almacenada en Vercel Blob.

La app usa Next.js, Prisma, una base Postgres conectada desde Vercel Marketplace y Vercel Blob para las fotos.

## 1. Crear el repositorio y clonar el proyecto

1. En GitHub cree un repositorio vacío llamado exactamente `InsturmensData_7B`.
2. Abra una terminal y ejecute. Reemplace `TU_APELLIDO` y `TU_USUARIO`:

```bash
mkdir TU_APELLIDO_InsturmensData_7B
cd TU_APELLIDO_InsturmensData_7B
git clone https://github.com/TU_USUARIO/InsturmensData_7B.git .
code .
```

En VS Code use **File > Open Folder** si el proyecto no se abrió automáticamente y seleccione esa carpeta.

## 2. Configurar localmente

Requiere Node.js 20.19+ y npm.

```bash
cp .env.example .env.local
npm install
npx prisma migrate dev --name init
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

No suba `.env.local`: contiene claves y ya está incluido en `.gitignore`.

## 3. Publicar el código

```bash
git add .
git commit -m "primera version de Instruments Data"
git branch -M main
git push -u origin main
```

## 4. Importar y configurar en Vercel

1. En Vercel, elija **Add New → Project** e importe el repositorio `InsturmensData_7B`.
2. Antes del primer deploy, abra **Storage → Connect Database** y agregue una integración Postgres desde Marketplace (por ejemplo, Neon o Prisma Postgres). Vercel agrega `DATABASE_URL` al proyecto.
3. En **Storage**, cree también un **Blob Store** público para fotos. Vercel agrega `BLOB_READ_WRITE_TOKEN`.
4. En **Settings → Environment Variables**, compruebe que ambas variables existan en Production, Preview y Development.
5. Ejecute la migración contra la base de producción desde una terminal con las variables descargadas:

```bash
npm i -g vercel@latest
vercel link
vercel env pull .env.local
npx prisma migrate deploy
```

6. Haga redeploy desde Vercel o ejecute `vercel --prod`.

## Notas de la arquitectura

- Vercel Postgres dejó de estar disponible para proyectos nuevos; la alternativa actual es conectar Postgres desde Vercel Marketplace. Las credenciales se inyectan en variables de entorno.
- Las fotos se cargan directamente desde el navegador a Vercel Blob, con límite de 5 MB y formatos JPG, PNG o WebP.
- Al borrar un registro o reemplazar su foto, la aplicación intenta eliminar el Blob anterior.

Fuentes oficiales: [Postgres on Vercel](https://vercel.com/docs/postgres), [Vercel Storage](https://vercel.com/docs/storage) y [Vercel Blob client uploads](https://vercel.com/docs/vercel-blob/client-upload).
