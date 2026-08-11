# spec-guard: recuerda usar /spec al crear specs nuevas a mano.
# Advierte, nunca bloquea: un falso positivo aqui no corrompe nada.
$ErrorActionPreference = 'Stop'

$root = "C:\Users\AlejandroMorales\mvps\websiteBoda"
$stateDir = Join-Path $root ".claude\spec-locks"
if (-not (Test-Path $stateDir)) { New-Item -ItemType Directory -Path $stateDir -Force | Out-Null }

$raw = [Console]::In.ReadToEnd()
try { $payload = $raw | ConvertFrom-Json } catch { Write-Output '{}'; exit 0 }

$sessionId = $payload.session_id
if ([string]::IsNullOrEmpty($sessionId)) { $sessionId = 'unknown-session' }
$toolName = $payload.tool_name
$toolInput = $payload.tool_input
$markerFile = Join-Path $stateDir "$sessionId.json"

# La skill corrio en esta sesion: se marca y no se vuelve a molestar.
if ($toolName -eq 'Skill') {
    $skill = "$($toolInput.skill)"
    if ($skill -match '(^|:)spec$') {
        @{ skill = $skill; markedAt = (Get-Date -Format 'o'); sessionId = $sessionId } |
            ConvertTo-Json | Set-Content -Path $markerFile -Encoding utf8
    }
    Write-Output '{}'
    exit 0
}

if ($toolName -ne 'Write' -and $toolName -ne 'Edit') { Write-Output '{}'; exit 0 }

$path = $toolInput.file_path
if ([string]::IsNullOrWhiteSpace($path)) { Write-Output '{}'; exit 0 }

$full = $path
try { $full = [System.IO.Path]::GetFullPath($path) } catch { Write-Output '{}'; exit 0 }

$specsDir = Join-Path $root 'specs'
if ($full -notlike "$specsDir\*") { Write-Output '{}'; exit 0 }
if ([System.IO.Path]::GetExtension($full) -ne '.md') { Write-Output '{}'; exit 0 }

# Solo interesa la creacion de specs nuevas.
if (Test-Path $full) { Write-Output '{}'; exit 0 }
if (Test-Path $markerFile) { Write-Output '{}'; exit 0 }

$rel = $full.Substring($root.Length).TrimStart('\')
$msg = "spec-guard: '$rel' es una spec nueva y /spec no corrio en esta sesion. La skill pregunta el tipo, exige el campo Worktree, aplica la plantilla cerrada y registra la spec en el plan general de la version. Si la escribes a mano, hazte cargo de todo eso. No se bloquea la escritura."

$out = @{
    systemMessage      = $msg
    hookSpecificOutput = @{
        hookEventName     = 'PreToolUse'
        additionalContext = $msg
    }
} | ConvertTo-Json -Depth 5

Write-Output $out
exit 0
