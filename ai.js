(()=>{
  const esc=x=>String(x).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  function install(){
    const angles=document.getElementById('poseAngles'), retry=document.getElementById('poseRetry');
    if(!angles||!retry||document.getElementById('aiAnalyze'))return;
    const button=document.createElement('button');button.id='aiAnalyze';button.className='primary';button.textContent='✦ AI动作分析';button.onclick=window.requestAiAnalysis;retry.parentElement.appendChild(button);
    const box=document.createElement('div');box.id='aiResult';box.className='notice section';box.textContent='先开启摄像头或导入视频，识别到人体后再进行 AI 分析。';retry.parentElement.parentElement.appendChild(box);
  }
  window.requestAiAnalysis=async function(){
    install();const box=document.getElementById('aiResult'),angles=document.getElementById('poseAngles');if(!box||!angles)return;box.textContent='AI 正在分析当前姿态…';
    try{
      const base=(localStorage.wuyingAiProxy||window.WUYING_AI_PROXY||'').replace(/\/$/,'');
      const r=await fetch(base+'/api/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:document.getElementById('action')?.value,angles:angles.innerText,poseStatus:document.getElementById('poseStatus')?.innerText})});
      const raw=await r.text();let data;try{data=raw?JSON.parse(raw):null}catch(e){throw new Error('代理返回的不是 JSON（HTTP '+r.status+'）')}
      if(!r.ok)throw new Error((data&&data.error)||'代理请求失败（HTTP '+r.status+'）');if(!data)throw new Error('代理返回为空，请检查 HTTPS 代理地址');
      const a=data.analysis||{};box.innerHTML='<b>AI动作建议</b><p>'+esc(a.summary||'已完成本次姿态分析')+'</p><strong>需要注意</strong><ul>'+((a.issues||[]).map(x=>'<li>'+esc(x)+'</li>').join('')||'<li>暂未发现明显问题</li>')+'</ul><strong>练习建议</strong><ul>'+((a.suggestions||[]).map(x=>'<li>'+esc(x)+'</li>').join('')||'<li>保持慢速练习，逐步提高稳定性</li>')+'</ul><p class="muted">安全提醒：'+esc(a.safety||'如有疼痛请停止练习并咨询专业教练。')+'</p>';
    }catch(e){box.innerHTML='<b>AI 分析失败</b><p>'+esc(e.message)+'</p><p class="muted">请在服务器配置 DEEPSEEK_API_KEY，并在 App 中使用可访问的 HTTPS 代理地址。</p>';const b=document.createElement('button');b.textContent='配置 AI 代理地址';b.onclick=window.configureAiProxy;box.appendChild(b)}
  };
  window.configureAiProxy=function(){const current=localStorage.wuyingAiProxy||'';const value=prompt('请输入 AI 代理服务器地址（例如 https://your-domain.com）',current);if(value!==null){localStorage.wuyingAiProxy=value.trim().replace(/\/$/,'');location.reload()}};
  new MutationObserver(install).observe(document.body,{childList:true,subtree:true});install();
})();
