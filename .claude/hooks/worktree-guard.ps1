# worktree-guard: una sesion de Claude, un solo worktree.
# Adaptado del ecosistema-digital. Aqui el repo principal ES la raiz del proyecto
# y los worktrees enlazados viven en carpetas anidadas (p. ej. firstTree/).
$ErrorActionPreference = 'Stop'

$root = "C:\Users\AlejandroMorales\mvps\websiteBoda"
# Carpetas compartidas entre worktrees: no fijan la sesion.
$sharedDirs = @('specs', 'specsBoda', '.claude')
# Carpetas que no se escanean en texto de comandos (ruido, no codigo del usuario).
$ignoradasEnComandos = @('.git', '.next', 'node_modules')

$stateDir = Join-Path $root ".claude\worktree-locks"
if (-not (Test-Path $stateDir)) { New-Item -ItemType Directory -Path $stateDir -Force | Out-Null }

$raw = [Console]::In.ReadToEnd()
try { $payload = $raw | ConvertFrom-Json } catch { Write-Output '{}'; exit 0 }

$sessionId = $payload.session_id
if ([string]::IsNullOrEmpty($sessionId)) { $sessionId = 'unknown-session' }
$toolName = $payload.tool_name
$toolInput = $payload.tool_input

# Worktrees anidados = carpetas de primer nivel, no compartidas, que tienen .git.
function Get-Anidados {
    Get-ChildItem $root -Directory -Force |
        Where-Object { $sharedDirs -notcontains $_.Name } |
        Where-Object { Test-Path (Join-Path $_.FullName '.git') } |
        Select-Object -ExpandProperty Name
}
$anidados = @(Get-Anidados)

function Get-Group([string]$path) {
    if ([string]::IsNullOrWhiteSpace($path)) { return $null }
    $full = $path
    try { $full = [System.IO.Path]::GetFullPath($path) } catch { return $null }
    if ($full -notlike "$root\*") { return $null }
    $rel = $full.Substring($root.Length).TrimStart('\')
    $parts = $rel -split '\\'
    if ($parts.Count -lt 1 -or [string]::IsNullOrEmpty($parts[0])) { return $null }
    $top = $parts[0]
    if ($sharedDirs -contains $top) { return $null }
    if ($anidados -contains $top) { return $top }
    return 'main'
}

$candidatePaths = @()

switch -Regex ($toolName) {
    '^(Write|Edit)$' {
        if ($toolInput.file_path) { $candidatePaths += $toolInput.file_path }
    }
    '^NotebookEdit$' {
        if ($toolInput.notebook_path) { $candidatePaths += $toolInput.notebook_path }
    }
    '^PowerShell$' {
        $cmd = $toolInput.command
        if ($cmd) {
            $resto = $cmd
            # 1) Worktrees anidados: se detectan y se recortan del texto, para que
            #    'firstTree\app\x.jsx' no cuente ademas como 'app' (= main).
            foreach ($wt in $anidados) {
                $pat = "(?i)(^|[\s""';:=(.\\/])" + [regex]::Escape($wt) + "[\\/]"
                if ($resto -match $pat) { $candidatePaths += (Join-Path $root $wt) }
                $resto = [regex]::Replace($resto, "(?i)" + [regex]::Escape($wt) + "[\\/][^\s""';|]*", ' ')
            }
            # 2) Lo que quede: carpetas del worktree principal.
            $mainDirs = @(Get-ChildItem $root -Directory -Force |
                Where-Object { $sharedDirs -notcontains $_.Name } |
                Where-Object { $anidados -notcontains $_.Name } |
                Where-Object { $ignoradasEnComandos -notcontains $_.Name } |
                Select-Object -ExpandProperty Name)
            foreach ($d in $mainDirs) {
                $pat = "(?i)(^|[\s""';:=(.\\/])" + [regex]::Escape($d) + "[\\/]"
                if ($resto -match $pat) { $candidatePaths += (Join-Path $root $d) }
            }
        }
    }
}

$groups = @($candidatePaths | ForEach-Object { Get-Group $_ } | Where-Object { $_ } | Select-Object -Unique)

if ($groups.Count -eq 0) {
    Write-Output '{}'
    exit 0
}

if ($groups.Count -gt 1) {
    $msg = "Bloqueado por worktree-guard: esta operacion toca mas de un worktree a la vez (" + ($groups -join ', ') + "). Trabaja con un solo worktree por sesion."
    $out = @{
        hookSpecificOutput = @{
            hookEventName            = 'PreToolUse'
            permissionDecision       = 'deny'
            permissionDecisionReason = $msg
        }
    } | ConvertTo-Json -Depth 5
    Write-Output $out
    exit 0
}

$targetGroup = $groups[0]
$lockFile = Join-Path $stateDir "$sessionId.json"

if (Test-Path $lockFile) {
    $lock = Get-Content $lockFile -Raw | ConvertFrom-Json
    if ($lock.worktree -ne $targetGroup) {
        $msg = "Bloqueado por worktree-guard: esta sesion esta fijada al worktree '" + $lock.worktree + "' (desde " + $lock.lockedAt + "). No puede tocar '" + $targetGroup + "'. Abre otra sesion de Claude Code (con otra terminal) para trabajar en '" + $targetGroup + "'."
        $out = @{
            hookSpecificOutput = @{
                hookEventName            = 'PreToolUse'
                permissionDecision       = 'deny'
                permissionDecisionReason = $msg
            }
        } | ConvertTo-Json -Depth 5
        Write-Output $out
        exit 0
    }
}
else {
    $lock = @{
        worktree  = $targetGroup
        lockedAt  = (Get-Date -Format 'o')
        sessionId = $sessionId
    }
    $lock | ConvertTo-Json | Set-Content -Path $lockFile -Encoding utf8
}

Write-Output '{}'
exit 0
