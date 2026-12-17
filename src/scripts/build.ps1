param([ValidateSet('demo', 'weekly', 'bancada', 'bancada-alternada', 'bancada-3botoes', 'bancada-antiga', 'economia-3botoes', 'economia-3botoes-diario')][string]$Environment = 'demo')
. (Join-Path $PSScriptRoot 'common.ps1')

$previousSdk = $env:WASI_SDK_PATH
Push-Location $ProjectRoot
try {
    $pio = Get-PlatformIOExecutable
    # A placa fisica usa o NEO-6M real e dispensa o chip customizado do simulador.
    if ($Environment -notlike 'bancada*' -and $Environment -notlike 'economia*') {
        $wokwi = Join-Path $ToolsDir 'wokwi-cli.exe'
        if (!(Test-Path -LiteralPath $wokwi)) { throw 'Execute src/scripts/setup.ps1 primeiro.' }
        $env:WASI_SDK_PATH = Join-Path $ToolsDir 'wasi-sdk'
        Invoke-Checked $wokwi @('chip', 'compile', 'src/firmware/chips/gps.chip.c', '-o', 'src/firmware/chips/gps.chip.wasm')
    }
    Invoke-Checked $pio @('run', '-e', $Environment)
    Write-Host "Compilacao pronta: $Environment."
    if ($Environment -eq 'weekly') {
        Write-Host 'Selecione src/firmware/prototipo_wokwi/wokwi.weekly.toml com Wokwi: Select Config File antes de simular.'
    }
} finally {
    $env:WASI_SDK_PATH = $previousSdk
    Pop-Location
}
