$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$sdk='C:\Users\Administrator\AppData\Local\Android\Sdk'
$bt=Join-Path $sdk 'build-tools\36.1.0'
$jar=Join-Path $sdk 'platforms\android-36.1\android.jar'
New-Item -ItemType Directory -Force build/classes,build/dex,build/assets/www,signing,../dist | Out-Null
if(Test-Path -LiteralPath build/assets/www){Get-ChildItem -LiteralPath build/assets/www -Force | Remove-Item -Recurse -Force}
Copy-Item ../app/* build/assets/www -Recurse -Force
# Keep the source artwork in the project, but omit the unused 47k-pixel archive image from the APK.
$unusedArtwork=Join-Path build/assets/www 'assets/images/source/mountain-ink.png'
if(Test-Path -LiteralPath $unusedArtwork){Remove-Item -LiteralPath $unusedArtwork -Force}
# Action diagrams are rendered at phone width; optimize only the staged APK copies.
& python -c "from PIL import Image; from pathlib import Path; [(lambda im,p:(im.thumbnail((1100,1100)),im.quantize(colors=96,method=Image.Quantize.FASTOCTREE).save(p,optimize=True)))(Image.open(p).convert('RGB'),p) for p in Path(r'build/assets/www/assets/diagrams').rglob('*.png')]"
if($LASTEXITCODE){throw 'Diagram optimization failed'}
# Explicit internal-test build configuration; never put this generated file in Git.
$testConfig=@{}
Get-Content ../app/.env | ForEach-Object {if($_ -match '^\s*(DEEPSEEK_API_KEY|DEEPSEEK_MODEL)\s*=\s*(.*?)\s*$'){$testConfig[$matches[1]]=$matches[2].Trim('"',"'")}}
if(!$testConfig['DEEPSEEK_API_KEY']){throw 'Missing internal test API key'}
@{apiKey=$testConfig['DEEPSEEK_API_KEY'];model=$testConfig['DEEPSEEK_MODEL']} | ConvertTo-Json | Set-Content build/assets/www/internal-ai.json -Encoding UTF8
$testHtml=Get-Content build/assets/www/index.html -Raw
$testHtml.Replace('<script src="app.js','<script src="android-ai.js"></script><script src="app.js') | Set-Content build/assets/www/index.html -Encoding UTF8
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
