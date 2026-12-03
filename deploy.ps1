$ErrorActionPreference='Stop'
if(-not $env:DEEPSEEK_API_KEY){throw '请先在服务器环境变量中设置 DEEPSEEK_API_KEY'}
if(-not $env:DEEPSEEK_MODEL){$env:DEEPSEEK_MODEL='deepseek-flash'}
if(-not $env:PORT){$env:PORT='4173'}
node server.js
