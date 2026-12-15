$ErrorActionPreference = "Stop"

$AppDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ToolchainDir = "$env:USERPROFILE\.gemini\antigravity\scratch\android-toolchain"
$SdkDir = if ($env:ANDROID_HOME -and (Test-Path $env:ANDROID_HOME)) {
  $env:ANDROID_HOME
} elseif (Test-Path "$env:LOCALAPPDATA\Android\Sdk") {
  "$env:LOCALAPPDATA\Android\Sdk"
} else {
  "$ToolchainDir\sdk"
}
$BuildOut = "$AppDir\build"
$DistDir = Split-Path -Parent $AppDir
$OutApk = "$DistDir\campus-connect-adssu.apk"

# 1. Use system JDK 17 if available, otherwise extract portable JDK 17
$JavaCmd = Get-Command java -ErrorAction SilentlyContinue
if ($JavaCmd) {
  $JdkDir = Split-Path -Parent (Split-Path -Parent $JavaCmd.Source)
} else {
  $JdkDir = Get-ChildItem $ToolchainDir -Directory -Filter "jdk-*" -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName
  if (-not $JdkDir) {
    Write-Host "Extracting JDK 17..."
    Expand-Archive -Path "$ToolchainDir\jdk17.zip" -DestinationPath $ToolchainDir -Force
    $JdkDir = Get-ChildItem $ToolchainDir -Directory -Filter "jdk-*" | Select-Object -First 1 -ExpandProperty FullName
  }
}
$env:JAVA_HOME = $JdkDir
$env:PATH = "$JdkDir\bin;$env:PATH"

# 2. Extract Android cmdline-tools if needed
$SdkManager = "$SdkDir\cmdline-tools\latest\bin\sdkmanager.bat"
if (-not (Test-Path $SdkManager)) {
  Write-Host "Extracting Android Command-Line Tools..."
  $TmpCli = "$ToolchainDir\tmp-cli"
  if (Test-Path $TmpCli) { Remove-Item $TmpCli -Recurse -Force }
  Expand-Archive -Path "$ToolchainDir\cmdline-tools.zip" -DestinationPath $TmpCli -Force
  New-Item -ItemType Directory -Force -Path "$SdkDir\cmdline-tools" | Out-Null
  Move-Item "$TmpCli\cmdline-tools" "$SdkDir\cmdline-tools\latest" -Force
  Remove-Item $TmpCli -Recurse -Force
}

$env:ANDROID_HOME = $SdkDir
$env:ANDROID_SDK_ROOT = $SdkDir

# 3. Install platform & build-tools if missing
$AndroidJar = "$SdkDir\platforms\android-34\android.jar"
$BuildTools = "$SdkDir\build-tools\34.0.0"
if (-not (Test-Path $AndroidJar) -or -not (Test-Path "$BuildTools\aapt2.exe")) {
  Write-Host "Installing Android SDK platform-34 and build-tools 34.0.0..."
  $yes = ("y`n" * 20)
  $yes | & $SdkManager --sdk_root="$SdkDir" "platforms;android-34" "build-tools;34.0.0"
  if ($LASTEXITCODE -ne 0) { throw "sdkmanager failed with code $LASTEXITCODE" }
}

# 4. Prepare build directories
if (Test-Path $BuildOut) { Remove-Item $BuildOut -Recurse -Force }
New-Item -ItemType Directory -Force -Path "$BuildOut\res-flat", "$BuildOut\gen", "$BuildOut\classes", "$BuildOut\dex" | Out-Null

# 5. Compile resources
Write-Host "Compiling Android resources with aapt2..."
& "$BuildTools\aapt2.exe" compile --dir "$AppDir\res" -o "$BuildOut\res.zip"
if ($LASTEXITCODE -ne 0) { throw "aapt2 compile failed" }

# 6. Link resources + manifest (assets are added explicitly with forward slashes below)
& "$BuildTools\aapt2.exe" link `
  -o "$BuildOut\unaligned.apk" `
  -I $AndroidJar `
  --manifest "$AppDir\AndroidManifest.xml" `
  --java "$BuildOut\gen" `
  --auto-add-overlay `
  "$BuildOut\res.zip"
if ($LASTEXITCODE -ne 0) { throw "aapt2 link failed" }

# 7. Compile Java sources
Write-Host "Compiling Java sources..."
$JavaFiles = @(
  Get-ChildItem "$BuildOut\gen" -Recurse -Filter "*.java" | ForEach-Object { $_.FullName }
  Get-ChildItem "$AppDir\src" -Recurse -Filter "*.java" | ForEach-Object { $_.FullName }
)
& "$JdkDir\bin\javac.exe" -encoding UTF-8 --release 8 -cp $AndroidJar -d "$BuildOut\classes" $JavaFiles
if ($LASTEXITCODE -ne 0) { throw "javac failed" }

# 8. Convert classes to DEX with d8
Write-Host "Converting classes to DEX with d8..."
$ClassFiles = Get-ChildItem "$BuildOut\classes" -Recurse -Filter "*.class" | ForEach-Object { $_.FullName }
& "$BuildTools\d8.bat" --lib $AndroidJar --min-api 21 --output "$BuildOut\dex" $ClassFiles
if ($LASTEXITCODE -ne 0) { throw "d8 failed" }

# 9. Add classes.dex and assets/* with forward slashes to unaligned APK
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::Open("$BuildOut\unaligned.apk", [System.IO.Compression.ZipArchiveMode]::Update)
try {
  [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, "$BuildOut\dex\classes.dex", "classes.dex") | Out-Null
  $AssetsDir = "$AppDir\assets"
  Get-ChildItem $AssetsDir -File -Recurse | ForEach-Object {
    $rel = $_.FullName.Substring($AssetsDir.Length + 1).Replace('\', '/')
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $_.FullName, "assets/$rel") | Out-Null
  }
} finally {
  $zip.Dispose()
}

# 10. Align APK
Write-Host "Aligning APK..."
& "$BuildTools\zipalign.exe" -p -f 4 "$BuildOut\unaligned.apk" "$BuildOut\aligned.apk"
if ($LASTEXITCODE -ne 0) { throw "zipalign failed" }

# 11. Generate debug keystore if needed and sign APK
$Keystore = "$AppDir\debug.keystore"
if (-not (Test-Path $Keystore)) {
  Write-Host "Generating debug keystore..."
  & "$JdkDir\bin\keytool.exe" -genkeypair -v -keystore $Keystore -storepass android -alias androiddebugkey -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=ADSSU Campus Connect,O=ADSSU,C=PH"
  if ($LASTEXITCODE -ne 0) { throw "keytool failed" }
}

Write-Host "Signing APK..."
& "$BuildTools\apksigner.bat" sign --ks $Keystore --ks-pass pass:android --ks-key-alias androiddebugkey --key-pass pass:android --out $OutApk "$BuildOut\aligned.apk"
if ($LASTEXITCODE -ne 0) { throw "apksigner sign failed" }

Write-Host "Verifying APK signature..."
& "$BuildTools\apksigner.bat" verify --verbose $OutApk
if ($LASTEXITCODE -ne 0) { throw "apksigner verify failed" }

Write-Host "APK READY: $OutApk"
Get-Item $OutApk | Select-Object FullName, Length
