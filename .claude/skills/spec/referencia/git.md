# Rama, commits y drop

Este repo es **un solo repositorio**: la raíz (`websiteBoda/`) es el worktree
principal (`main`, con `.git` como carpeta) y cualquier carpeta anidada como
`firstTree/` es un worktree enlazado (con `.git` como archivo). Todos los
comandos van con `git -C <ruta-del-worktree>`, nunca con `cd`.

**Regla de aislamiento:** un solo worktree por sesión. No menciones la carpeta de
un worktree anidado y la raíz en el mismo comando — `worktree-guard` lo bloquea,
y con razón.

## Ramas del repo

- `main` — producción. Es lo que Hostinger clona y sirve.
- `develop` — desarrollo; se fusiona a `main` para publicar.
- `production` — obsoleta (flujo estático anterior). No se usa.

Las ramas de spec salen de **`develop`** salvo que la spec diga otra cosa
(un `fix` urgente de producción sale de `main`). Confírmalo con el usuario si la
spec no lo declara.

## Crear la rama (`/spec aprobar`)

Dentro del worktree declarado en la spec:

```powershell
git -C <ruta-del-worktree> status --porcelain
git -C <ruta-del-worktree> checkout -b <tipo>/<slug> develop
git -C <ruta-del-worktree> rev-parse --short HEAD
```

Si `develop` no existe en local, se crea desde el remoto antes de ramificar
(`git -C <ruta> checkout -b develop origin/develop`).

Anota el resultado en el encabezado de la spec:

```
**Rama:** feat/rsvp-por-grupo @ a1b2c3d
```

Antes de ramificar, verifica que el árbol esté limpio. Si hay cambios sueltos,
detente y pregunta: no los arrastres a la rama nueva.

## Commits (`/spec codear`)

Un commit por cambio con sentido propio, no uno por sesión ni uno por archivo.
Mensajes en español, imperativo, con prefijo (`feat:`, `fix:`, `ci:`, `build:`),
según la convención de `CLAUDE.md`:

```powershell
git -C <ruta-del-worktree> add <rutas concretas>
git -C <ruta-del-worktree> commit -m @'
<tipo>(<slug>): <qué cambió en imperativo>

Spec: specs/Version<N>/<archivo>.md — entregable <n>
'@
```

- Nunca `git add .` — enumera las rutas.
- Nunca `--no-verify`: si un hook falla, se arregla la causa.
- Nunca commitees `.env`, `node_modules/` ni `.next/`.
- El sha corto de cada commit que arregla un error va a la columna `Commit` de
  la bitácora.

## Drop (`/spec drop`)

Operación destructiva: borra trabajo sin posibilidad práctica de recuperarlo.

1. **Confirma:** pide al usuario que escriba el slug de la spec. Cualquier otra
   respuesta cancela.
2. **Enseña qué se va a perder** antes de tocar nada:

```powershell
git -C <ruta-del-worktree> log --oneline <sha-de-arranque>..HEAD
git -C <ruta-del-worktree> status --porcelain
```

3. **Retrocede** solo hasta el sha anotado en `**Rama:**`:

```powershell
git -C <ruta-del-worktree> reset --hard <sha-de-arranque>
```

4. **Archivos sin rastrear:** `reset --hard` no los borra. Lístalos y pregunta
   uno por uno antes de cualquier `git clean`; nunca uses `-x` (borraría `.env`,
   `node_modules/` y las imágenes colocadas a mano en `public/images/`).
5. **Deja constancia** en la spec: `**Estado:** lista para codear`, la bitácora
   se conserva, y una línea al final de `## Bitácora`:
   `Drop total el YYYY-MM-DD — se descartó <n> commits desde <sha>.`

Nunca se hace drop sobre `main` ni `develop`, ni sobre una rama que no sea la de
la spec, ni por debajo del sha de arranque. Si el sha no está anotado en el
encabezado, no hay drop: pídeselo al usuario o reconstrúyelo con
`git -C <ruta> merge-base HEAD develop` y confírmalo antes.

## Lo que nunca hace la skill

- Abrir, actualizar o mergear PRs (`gh pr ...`). Eso lo hace el usuario.
- `git push --force` de cualquier tipo.
- Mergear la rama de la spec a `develop` o `main`.
- Tocar la configuración de despliegue de Hostinger.
