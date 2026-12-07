$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$sdk='C:\Users\Administrator\AppData\Local\Android\Sdk'
$bt=Join-Path $sdk 'build-tools\36.1.0'
$jar=Join-Path $sdk 'platforms\android-36.1\android.jar'
New-Item -ItemType Directory -Force build/classes,build/dex,build/assets/www,signing,../dist | Out-Null
if(Test-Path -LiteralPath build/assets/www){Get-ChildItem -LiteralPath build/assets/www -Force | Remove-Item -Recurse -Force}
Copy-Item ../app/* build/assets/www -Recurse -Force
& javac -encoding UTF-8 -source 8 -target 8 -classpath $jar -d build/classes src/cn/wuying/learning/MainActivity.java
if($LASTEXITCODE){throw 'Java compilation failed'}
$classes=@(Get-ChildItem build/classes -Recurse -Filter '*.class' | ForEach-Object FullName)
& "$bt\d8.bat" --lib $jar --min-api 26 --output build/dex $classes
if($LASTEXITCODE){throw 'DEX failed'}
& "$bt\aapt.exe" package -f -M AndroidManifest.xml -S res -I $jar -A build/assets -F build/unsigned.apk
if($LASTEXITCODE){throw 'APK packaging failed'}
Push-Location build/dex
& "$bt\aapt.exe" add ../unsigned.apk classes.dex
Pop-Location
if($LASTEXITCODE){throw 'DEX packaging failed'}
& "$bt\zipalign.exe" -f -p 4 build/unsigned.apk build/aligned.apk
if($LASTEXITCODE){throw 'Alignment failed'}
if(!(Test-Path signing/wuying.jks)){
 & keytool -genkeypair -keystore signing/wuying.jks -alias wuying -keyalg RSA -keysize 2048 -validity 10000 -storepass wuying-local-build -keypass wuying-local-build -dname 'CN=Wuying Local, O=Wuying, C=CN'
 if($LASTEXITCODE){throw 'Signing key failed'}
}
& "$bt\apksigner.bat" sign --ks signing/wuying.jks --ks-key-alias wuying --ks-pass pass:wuying-local-build --key-pass pass:wuying-local-build --out ../dist/Wuying-1.0.2.apk build/aligned.apk
if($LASTEXITCODE){throw 'Signing failed'}
& "$bt\apksigner.bat" verify --verbose ../dist/Wuying-1.0.2.apk
if($LASTEXITCODE){throw 'Signature verification failed'}
