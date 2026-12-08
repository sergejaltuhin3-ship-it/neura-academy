$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType = WindowsRuntime]
$null = [Windows.Storage.Streams.DataReader, Windows.Storage.Streams, ContentType = WindowsRuntime]
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | ? { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Await($op, [Type]$t) { $task = $asTask.MakeGenericMethod($t).Invoke($null, @($op)); $task.Wait(-1) | Out-Null; $task.Result }
$all = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices
$voice = $all | ? { $_.Language -eq 'ru-RU' -and $_.DisplayName -match 'Svetlana' } | select -First 1
if (-not $voice) { $voice = $all | ? { $_.Language -eq 'ru-RU' -and $_.DisplayName -match 'Irina' } | select -First 1 }
if (-not $voice) { $voice = $all | ? { $_.Language -eq 'ru-RU' } | select -First 1 }
"Using: $($voice.DisplayName)"
$s = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$s.Voice = $voice
$s.Options.SpeakingRate = 1.07
$base = $PSScriptRoot
$out = Join-Path $base 'audio'
$items = Get-Content (Join-Path $base 'tts_items.json') -Raw -Encoding UTF8 | ConvertFrom-Json
foreach ($it in $items) {
  $stream = Await ($s.SynthesizeTextToStreamAsync($it.text)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
  $size = [uint32]$stream.Size
  $reader = New-Object Windows.Storage.Streams.DataReader($stream.GetInputStreamAt(0))
  $null = Await ($reader.LoadAsync($size)) ([uint32])
  $bytes = New-Object byte[] $size
  $reader.ReadBytes($bytes)
  [IO.File]::WriteAllBytes((Join-Path $out $it.file), $bytes)
  $reader.Dispose(); $stream.Dispose()
}
"done $($items.Count)"
