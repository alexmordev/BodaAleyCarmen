<#
.SYNOPSIS
    Crea un worktree enlazado anidado de este repo, o audita los que ya existen.

.DESCRIPTION
    Adaptado del ecosistema-digital. Aqui el repo es uno solo: la raiz
    (websiteBoda) es el worktree principal 'main' y los worktrees enlazados
    viven en carpetas anidadas (p. ej. firstTree\).

    Vive en una carpeta compartida (.claude\) a proposito: worktree-guard bloquea
    cualquier comando que nombre dos worktrees a la vez, y crear un worktree es
    justamente eso. El script recibe los nombres como parametros para que la
    excepcion quede acotada a esta operacion estructural.

    Los worktrees enlazados se crean con sparse-checkout para que NO materialicen
    las carpetas compartidas (specs\, specsBoda\). Esas carpetas estan versionadas
    en git, asi que un checkout normal las duplicaria en cada arbol y la copia del
    worktree quedaria congelada en su commit. La fuente unica de specs es la raiz.

.EXAMPLE
    .\nuevo-worktree.ps1 -Nombre firstTree -Rama feat/rsvp-por-grupo -DryRun
.EXAMPLE
    .\nuevo-worktree.ps1 -Auditar
.EXAMPLE
    .\nuevo-worktree.ps1 -Auditar -Sanear
#>
[CmdletBinding(DefaultParameterSetName = 'Crear')]
param(
    [Parameter(ParameterSetName = 'Crear', Mandatory = $true)]
    [string]$Nombre,

    [Parameter(ParameterSetName = 'Crear', Mandatory = $true)]
    [string]$Rama,

    [Parameter(ParameterSetName = 'Crear')]
    [string]$Base = 'develop',

    [Parameter(ParameterSetName = 'Crear')]
    [switch]$DryRun,

    [Parameter(ParameterSetName = 'Auditar', Mandatory = $true)]
    [switch]$Auditar,

    # Con -Auditar: aplica el sparse-checkout a los worktrees enlazados que aun
    # materializan las carpetas compartidas.
    [Parameter(ParameterSetName = 'Auditar')]
    [switch]$Sanear
)

$ErrorActionPreference = 'Stop'

$root = 'C:\Users\AlejandroMorales\mvps\websiteBoda'
# Carpetas que nunca pueden ser un worktree anidado.
$reservadas = @('specs', 'specsBoda', '.claude', '.git', '.github', '.vscode',
                '.next', 'node_modules', 'app', 'lib', 'db', 'public', 'scripts')
# Carpetas compartidas que solo deben existir en la raiz: estan versionadas, asi
# que hay que excluirlas del checkout de cada worktree enlazado.
# (.claude NO se excluye: cada arbol necesita sus hooks y skills en disco.)
$compartidasSoloRaiz = @('specs', 'specsBoda')

function Get-RamaActual([string]$ruta) {
    $r = & git -C $ruta rev-parse --abbrev-ref HEAD
    if ($LASTEXITCODE -ne 0) { return '?' }
    return $r.Trim()
}

function Test-Sucio([string]$ruta) {
    $s = & git -C $ruta status --porcelain
    if ($LASTEXITCODE -ne 0) { return $true }
    return -not [string]::IsNullOrWhiteSpace(($s -join ''))
}

# Carpetas compartidas que el worktree enlazado tiene materializadas en disco
# (deberian ser cero: viven solo en la raiz).
function Get-CompartidasMaterializadas([string]$ruta) {
    return @($compartidasSoloRaiz | Where-Object { Test-Path (Join-Path $ruta $_) })
}

# Excluye las carpetas compartidas del checkout de un worktree enlazado.
# El sparse-checkout es por worktree (.git\worktrees\<n>\info\sparse-checkout),
# asi que esto no toca a la raiz ni a los demas arboles.
function Set-SparseCompartidas([string]$ruta) {
    $patrones = @('/*') + ($compartidasSoloRaiz | ForEach-Object { "!/$_/" })
    & git -C $ruta sparse-checkout set --no-cone @patrones
    if ($LASTEXITCODE -ne 0) { throw "git sparse-checkout fallo en $ruta (codigo $LASTEXITCODE)" }
}

function Get-WorktreesRegistrados {
    $salida = & git -C $root worktree list --porcelain
    if ($LASTEXITCODE -ne 0) { throw "git worktree list fallo en $root" }
    $rutas = @()
    foreach ($linea in $salida) {
        if ($linea -like 'worktree *') {
            $rutas += ($linea.Substring(9).Trim() -replace '/', '\')
        }
    }
    return $rutas
}

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    throw "git no esta disponible en el PATH."
}
if (-not (Test-Path (Join-Path $root '.git'))) {
    throw "$root no es el repo principal."
}

# ---------------------------------------------------------------- Auditar ----
if ($Auditar) {
    $claudeMd = ''
    $claudePath = Join-Path $root 'CLAUDE.md'
    if (Test-Path $claudePath) { $claudeMd = Get-Content $claudePath -Raw }

    $gitignore = ''
    $giPath = Join-Path $root '.gitignore'
    if (Test-Path $giPath) { $gitignore = Get-Content $giPath -Raw }

    $filas = @()
    foreach ($ruta in Get-WorktreesRegistrados) {
        $esPrincipal = ($ruta.TrimEnd('\') -eq $root.TrimEnd('\'))
        $nombre = if ($esPrincipal) { 'main' } else { Split-Path $ruta -Leaf }
        $existe = Test-Path $ruta

        # En la raiz las carpetas compartidas DEBEN estar; en un enlazado, no.
        $duplicadas = if ($esPrincipal -or -not $existe) { @() } else { Get-CompartidasMaterializadas $ruta }

        $filas += [pscustomobject]@{
            Worktree   = $nombre
            Ruta       = $ruta
            Tipo       = if ($esPrincipal) { 'principal' } else { 'enlazado' }
            Rama       = if ($existe) { Get-RamaActual $ruta } else { '-' }
            Sucio      = if ($existe) { Test-Sucio $ruta } else { $false }
            Env        = if ($existe) { Test-Path (Join-Path $ruta '.env') } else { $false }
            Deps       = if ($existe) { Test-Path (Join-Path $ruta 'node_modules') } else { $false }
            EnCLAUDE   = if ($esPrincipal) { $true } else { [bool]($claudeMd -match ("(?i)" + [regex]::Escape($nombre))) }
            EnGitignore= if ($esPrincipal) { $true } else { [bool]($gitignore -match ("(?im)^\s*/?" + [regex]::Escape($nombre) + "/?\s*$")) }
            Compartidas= ($duplicadas.Count -eq 0)
            Duplicadas = $duplicadas
        }
    }

    $filas | Format-Table Worktree, Tipo, Rama, Sucio, Env, Deps, EnCLAUDE, EnGitignore, Compartidas -AutoSize

    # -Sanear: excluir las carpetas compartidas de los enlazados que aun las tienen.
    if ($Sanear) {
        $aSanear = @($filas | Where-Object { $_.Tipo -eq 'enlazado' -and -not $_.Compartidas })
        if ($aSanear.Count -eq 0) {
            Write-Output "-Sanear: nada que hacer, ningun worktree enlazado duplica carpetas compartidas."
        }
        foreach ($f in $aSanear) {
            if ($f.Sucio) {
                Write-Output ("-Sanear: {0} tiene cambios sin commitear; no lo toco. Resuelvelos y repite." -f $f.Worktree)
                continue
            }
            Write-Output ("-Sanear: excluyendo {0} de {1}..." -f ($f.Duplicadas -join ', '), $f.Worktree)
            Set-SparseCompartidas $f.Ruta
            $f.Compartidas = ((Get-CompartidasMaterializadas $f.Ruta).Count -eq 0)
        }
        Write-Output ""
    }

    $problemas = @($filas | Where-Object { -not $_.Env -or -not $_.Deps -or -not $_.EnCLAUDE -or -not $_.EnGitignore -or -not $_.Compartidas })
    if ($problemas.Count -gt 0) {
        Write-Output ""
        Write-Output "Pendientes de inscripcion:"
        foreach ($p in $problemas) {
            $falta = @()
            if (-not $p.Env)         { $falta += ".env propio" }
            if (-not $p.Deps)        { $falta += "npm install" }
            if (-not $p.EnCLAUDE)    { $falta += "listado en CLAUDE.md" }
            if (-not $p.EnGitignore) { $falta += "entrada /$($p.Worktree)/ en .gitignore" }
            if (-not $p.Compartidas) { $falta += "excluir carpetas compartidas ($($p.Duplicadas -join ', ')) - corrige con -Auditar -Sanear" }
            Write-Output ("  {0} -> falta {1}" -f $p.Worktree, ($falta -join ', '))
        }
    }
    else {
        Write-Output ""
        Write-Output "Todo inscrito."
    }

    # Carpetas de primer nivel que worktree-guard trataria como worktree sin serlo.
    $sospechosas = @(Get-ChildItem $root -Directory -Force |
        Where-Object { $reservadas -notcontains $_.Name } |
        Where-Object { -not (Test-Path (Join-Path $_.FullName '.git')) } |
        Select-Object -ExpandProperty Name)
    if ($sospechosas.Count -gt 0) {
        Write-Output ""
        Write-Output "Carpetas de primer nivel sin .git (worktree-guard las cuenta como 'main',"
        Write-Output "asi que tocarlas fija la sesion a main):"
        foreach ($c in $sospechosas) { Write-Output "  $c" }
    }
    exit 0
}

# ------------------------------------------------------------------ Crear ----
if ($reservadas -contains $Nombre) { throw "'$Nombre' es una carpeta reservada del proyecto, no puede ser un worktree." }

$rutaDestino = Join-Path $root $Nombre
if (Test-Path $rutaDestino) { throw "El destino ya existe: $rutaDestino" }

if (Test-Sucio $root) {
    throw "El repo tiene cambios sin commitear. Resuelvelos antes de ramificar: $root"
}

& git -C $root show-ref --verify --quiet ("refs/heads/" + $Rama)
$ramaExiste = ($LASTEXITCODE -eq 0)

& git -C $root rev-parse --verify --quiet ($Base + '^{commit}') | Out-Null
if ($LASTEXITCODE -ne 0) {
    # Puede existir solo en el remoto.
    & git -C $root rev-parse --verify --quiet ("origin/" + $Base + '^{commit}') | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "No se pudo resolver el punto de partida '$Base' (ni local ni origin/$Base)." }
    $Base = "origin/$Base"
}
$baseSha = (& git -C $root rev-parse --short $Base).Trim()

if ($ramaExiste) {
    $argsGit = @('-C', $root, 'worktree', 'add', $rutaDestino, $Rama)
    $resumen = "usar la rama existente '$Rama'"
}
else {
    $argsGit = @('-C', $root, 'worktree', 'add', $rutaDestino, '-b', $Rama, $Base)
    $resumen = "crear la rama '$Rama' desde $Base ($baseSha)"
}

Write-Output "Plan:"
Write-Output "  Repo     : $root"
Write-Output "  Destino  : $rutaDestino"
Write-Output "  Accion   : $resumen"
Write-Output "  Comando  : git $($argsGit -join ' ')"
Write-Output "  Sparse   : excluir del checkout $($compartidasSoloRaiz -join ', ') (viven solo en la raiz)"

$giPath = Join-Path $root '.gitignore'
$gitignore = ''
if (Test-Path $giPath) { $gitignore = Get-Content $giPath -Raw }
$enGitignore = $gitignore -match ("(?im)^\s*/?" + [regex]::Escape($Nombre) + "/?\s*$")
if (-not $enGitignore) {
    Write-Output "  Aviso    : '/$Nombre/' no esta en .gitignore - hay que agregarlo para que el worktree anidado no se commitee."
}

if ($DryRun) {
    Write-Output ""
    Write-Output "DryRun: no se ejecuto nada."
    exit 0
}

& git @argsGit
if ($LASTEXITCODE -ne 0) { throw "git worktree add fallo con codigo $LASTEXITCODE" }

# Las carpetas compartidas viven solo en la raiz: fuera del checkout de este arbol.
Set-SparseCompartidas $rutaDestino
$sobran = Get-CompartidasMaterializadas $rutaDestino
if ($sobran.Count -gt 0) {
    Write-Output ("Aviso: el sparse-checkout no elimino " + ($sobran -join ', ') + " en $rutaDestino; revisalo a mano.")
}

Write-Output ""
Write-Output "Worktree creado. Estado:"
& git -C $rutaDestino status -sb

Write-Output ""
Write-Output "Pendiente a mano:"
Write-Output "  - Crear $rutaDestino\.env (NO se copia: contiene credenciales de la BD)"
Write-Output "  - Ejecutar npm install dentro de $rutaDestino"
Write-Output "  - Agregar '$Nombre' a la lista de worktrees en CLAUDE.md"
if (-not $enGitignore) { Write-Output "  - Agregar '/$Nombre/' a .gitignore" }
Write-Output "  - Usar un puerto distinto para npm run dev si vas a levantar los dos a la vez"
exit 0
