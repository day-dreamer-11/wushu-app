// Internal Android test build: configuration is supplied only by the APK build.
(()=>{
  if(location.hostname!=='app.wuying.local')return;
  const originalFetch=window.fetch.bind(window);
  let config;
  window.fetch=async function(input,options){
    const url=new URL(typeof input==='string'?input:input.url,location.href);
    if(!['/api/chat','/api/analyze'].includes(url.pathname))return originalFetch(input,options);
    try{
      config=config||await originalFetch('/internal-ai.json').then(r=>{if(!r.ok)throw Error('测试版 AI 配置缺失');return r.json()});
      if(!config.apiKey)throw Error('测试版未配置 API Key');
      const data=JSON.parse(options?.body||'{}'),analysis=url.pathname==='/api/analyze';
      const system=analysis?'你是武术教练。只依据提供的姿态数据和课程标准给出建议，不编造观察结果。返回 JSON：problem、fix、safety。':'你是小武，友好的中文助手。自然简洁地回答，不要宣传式开场，不要默认写长篇计划，使用纯文本短段落。';
      const prompt=analysis?JSON.stringify({action:data.action,angles:data.angles,comparison:data.comparison,instructions:data.prompt}):String(data.message||'');
      const body={model:config.model,messages:[{role:'system',content:system},{role:'user',content:prompt}],max_tokens:700};
      if(analysis)body.response_format={type:'json_object'};
      const response=await originalFetch('https://api.deepseek.com/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+config.apiKey},body:JSON.stringify(body)});
      const result=await response.json();
      if(!response.ok)throw Error(result.error?.message||'AI 请求失败：'+response.status);
      const content=result.choices?.[0]?.message?.content;
      if(!content)throw Error('AI 返回为空');
      const output=analysis?{analysis:JSON.parse(content.replace(/^```json\s*|\s*```$/g,''))}:{answer:content};
      // Existing review renderer supports the legacy summary field as well.
      if(analysis)output.analysis.summary=output.analysis.summary||output.analysis.problem;
      return new Response(JSON.stringify(output),{status:200,headers:{'Content-Type':'application/json'}});
    }catch(error){return new Response(JSON.stringify({error:error.message}),{status:502,headers:{'Content-Type':'application/json'}})}
  };
})();
