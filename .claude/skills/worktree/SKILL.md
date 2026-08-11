---
name: worktree
description: Crea worktrees anidados de este repo y los inscribe (git worktree, CLAUDE.md, .gitignore, .env). Úsala al abrir un worktree nuevo para trabajar una rama en paralelo, o al verificar que los worktrees existentes están bien registrados.
---

# Skill `/worktree`

Este repo es **uno solo**. La raíz `websiteBoda/` es el worktree principal
(`main`, con `.git` como carpeta) y los worktrees enlazados viven **anidados**
dentro de ella, como `firstTree/` (con `.git` como archivo con `gitdir:`).

Cada carpeta de primer nivel **que tenga `.git`** es un worktree a ojos de
`worktree-guard`: no hay que registrarla en el hook, se detecta sola. Todo lo
demás dentro de la raíz (`app/`, `lib/`, `db/`, `public/`, `scripts/`) es el
worktree `main`. Las carpetas compartidas —`specs/`, `specsBoda/` y `.claude/`—
no fijan la sesión.

## Subcomandos

| Invocación | Qué hace |
|---|---|
| `/worktree` | Entrevista y crea un worktree anidado |
| `/worktree verificar` | Audita que lo existente esté bien inscrito |

## Crear — `/worktree`

1. **Pregunta** con `AskUserQuestion`: nombre de la carpeta, rama (nueva o
   existente) y punto de partida (por defecto `develop`).
2. **Ejecuta el script**, nunca los comandos de git sueltos:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File ".claude\skills\worktree\nuevo-worktree.ps1" -Nombre firstTree -Rama feat/rsvp-por-grupo -DryRun
```

   Corre siempre con `-DryRun` primero, enseña el plan, y repite sin la bandera
   cuando el usuario aprueba.

3. **Inscribe** el resultado:
   - Agrega el worktree a la lista de `CLAUDE.md`.
   - Verifica que `/<nombre>/` esté en `.gitignore` (para que el worktree
     anidado no se commitee dentro del repo padre).
   - Verifica que exista `<nombre>/.env`. Si falta, **dilo y detente ahí** — no
     inventes credenciales ni copies el `.env` de la raíz.
   - Recuerda que el worktree nuevo no trae `node_modules/`: hay que correr
     `npm install` dentro.
   - Confirma con `git -C <nombre> status -sb` que la rama es la esperada.
4. **Avisa del aislamiento:** editar código en el worktree nuevo fija la sesión a
   ese worktree. Si venías trabajando en la raíz, abre una sesión aparte.
5. **Avisa del puerto:** `npm run dev` usa el 3000 en ambos árboles. Para
   levantar los dos a la vez, uno va con `next dev -p 3001`.

### Por qué un script y no `git worktree add` directo

El comando tendría que nombrar la raíz y el destino anidado en la misma línea, y
`worktree-guard` bloquea eso — correctamente, porque es la firma de una edición
cruzada. El script vive en `.claude/` (carpeta compartida) y recibe los nombres
como parámetros, así que la excepción es explícita y acotada a esta operación
estructural, no una forma de saltarse el guard para editar código. Cualquier otra
operación entre worktrees sigue prohibida.

## Verificar — `/worktree verificar`

Reporta en una tabla, para cada worktree registrado en git:

- Cuál es el principal y cuáles enlazados, con su ruta.
- Rama actual y si tiene cambios sin commitear.
- Si tiene `.env` propio y `node_modules/` instalado.
- Si está listado en `CLAUDE.md` y en `.gitignore`.
- Carpetas de primer nivel sin `.git` que el guard cuenta como `main`.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File ".claude\skills\worktree\nuevo-worktree.ps1" -Auditar
```

No arregles nada por tu cuenta salvo la lista de `CLAUDE.md` y la entrada de
`.gitignore`: lo demás se reporta y el usuario decide.

## Lo que esta skill no hace

- Borrar worktrees (`git worktree remove`). Se hace a mano, con el usuario
  mirando.
- Copiar `.env` ni secretos entre worktrees.
- Tocar la rama que sirve Hostinger (`main`) ni su configuración de despliegue.
