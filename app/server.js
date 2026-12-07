const http=require('http'),https=require('https'),fs=require('fs'),path=require('path');
const root=__dirname;
// 允许直接编辑 app/.env；系统环境变量优先级更高，密钥不会发送到前端。
try{const envFile=fs.readFileSync(path.join(root,'.env'),'utf8');for(const line of envFile.split(/\r?\n/)){const m=line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);if(m&&process.env[m[1]]===undefined)process.env[m[1]]=m[2].replace(/^['"]|['"]$/g,'')}}catch{}
function json(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Access-Control-Allow-Origin':'*'});res.end(JSON.stringify(data))}
function analyze(req,res){
 if(req.method==='OPTIONS'){res.writeHead(204,{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type'});return res.end()}
 let body='';req.on('data',c=>{body+=c;if(body.length>120000)req.destroy()});req.on('end',()=>{
  const key=process.env.DEEPSEEK_API_KEY;if(!key)return json(res,503,{error:'AI代理未配置 DEEPSEEK_API_KEY'});
  let input;try{input=JSON.parse(body)}catch{return json(res,400,{error:'请求数据格式错误'})}
  const prompt='你是武术教练，基于人体姿态识别的结构化数据给出安全、具体、简洁的动作指导。不要声称已经看到了视频，也不要编造分数。动作：'+(input.action||'未选择')+'；关节角度：'+JSON.stringify(input.angles||{})+'；姿态状态：'+(input.poseStatus||'未知')+'。请用中文返回 JSON，字段为 summary、issues、suggestions、safety。';
  const payload=JSON.stringify({model:process.env.DEEPSEEK_MODEL||'deepseek-flash',thinking:{type:'disabled'},messages:[{role:'system',content:'你只分析用户提供的姿态数据，不进行医疗诊断。输出有效 JSON。'},{role:'user',content:prompt}],response_format:{type:'json_object'},temperature:.2,max_tokens:700});
  const r=https.request('https://api.deepseek.com/chat/completions',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+key,'Content-Length':Buffer.byteLength(payload)},timeout:30000},up=>{let out='';up.on('data',c=>out+=c);up.on('end',()=>{try{const d=JSON.parse(out);if(up.statusCode<200||up.statusCode>=300)return json(res,502,{error:'DeepSeek API 请求失败',detail:d.error?.message||'服务返回错误'});const content=d.choices?.[0]?.message?.content;if(!content)return json(res,502,{error:'DeepSeek 没有返回分析结果'});json(res,200,{analysis:JSON.parse(content),model:d.model})}catch(e){json(res,502,{error:'AI 返回内容无法解析'})}})});r.on('error',()=>json(res,502,{error:'AI 服务连接失败'}));r.on('timeout',()=>r.destroy());r.write(payload);r.end()
 })
}
function chat(req,res){
 if(req.method==='OPTIONS'){res.writeHead(204,{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type'});return res.end()}
 let body='';req.on('data',c=>{body+=c;if(body.length>30000)req.destroy()});req.on('end',()=>{
  const key=process.env.DEEPSEEK_API_KEY;if(!key)return json(res,503,{error:'AI代理未配置 DEEPSEEK_API_KEY'});
  let input;try{input=JSON.parse(body)}catch{return json(res,400,{error:'请求数据格式错误'})}
  const prompt='你是小武，一个自然、友好的中文 AI 助手，主要帮助用户学习武术。像正常聊天一样直接回答问题，先给结论，再补充必要说明；回答简洁清楚，不要写成说明书，不要主动输出很长的课程计划。只有在确实需要时才使用分点。不要使用 Markdown 加粗符号、标题符号或“欢迎来到武影”等宣传话术。涉及训练安全时，用一句自然的提醒即可；不做医疗诊断，不编造用户的姿态评分。用户问题：'+String(input.message||'')+'；用户学习背景：'+JSON.stringify(input.context||{});
  const payload=JSON.stringify({model:process.env.DEEPSEEK_MODEL||'deepseek-flash',thinking:{type:'disabled'},messages:[{role:'system',content:'你是安全、简洁、可执行的武术学习助手。'},{role:'user',content:prompt}],temperature:.3,max_tokens:500});
  const r=https.request('https://api.deepseek.com/chat/completions',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+key,'Content-Length':Buffer.byteLength(payload)},timeout:30000},up=>{let out='';up.on('data',c=>out+=c);up.on('end',()=>{try{const d=JSON.parse(out);if(up.statusCode<200||up.statusCode>=300)return json(res,502,{error:'DeepSeek API 请求失败',detail:d.error?.message||'服务返回错误'});const answer=d.choices?.[0]?.message?.content;if(!answer)return json(res,502,{error:'DeepSeek 没有返回回答'});json(res,200,{answer:String(answer).replace(/\*\*/g,''),model:d.model})}catch(e){json(res,502,{error:'AI 返回内容无法解析'})}})});r.on('error',()=>json(res,502,{error:'AI 服务连接失败'}));r.on('timeout',()=>r.destroy());r.write(payload);r.end()
 })
}
http.createServer((req,res)=>{
 if(req.url.split('?')[0]==='/api/health')return json(res,200,{ok:true,aiConfigured:Boolean(process.env.DEEPSEEK_API_KEY),model:process.env.DEEPSEEK_MODEL||'deepseek-flash'});
 if(req.url.split('?')[0]==='/api/analyze')return analyze(req,res);
 if(req.url.split('?')[0]==='/api/chat')return chat(req,res);
 let p;try{p=decodeURIComponent(req.url.split('?')[0])}catch{res.writeHead(400).end();return}
 const file=path.resolve(root,'.'+(p==='/'?'/index.html':p));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return}
 fs.readFile(file,(e,d)=>{if(e){res.writeHead(404).end('Not found');return}let mime=({'html':'text/html; charset=utf-8','js':'text/javascript; charset=utf-8','mjs':'text/javascript; charset=utf-8','wasm':'application/wasm','css':'text/css','json':'application/json','svg':'image/svg+xml'})[file.split('.').pop()]||'application/octet-stream';if(file.endsWith('index.html'))d=Buffer.from(d.toString().replace('</body>','<script src="ai.js"></script></body>'));res.setHeader('Content-Type',mime);res.end(d)})
}).listen(Number(process.env.PORT||4173),'0.0.0.0',()=>console.log('武影 AI proxy listening on '+(process.env.PORT||4173)));
