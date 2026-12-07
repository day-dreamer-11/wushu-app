(()=>{
  const esc=x=>String(x).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  function install(){
    installRecording();
    const angles=document.getElementById('poseAngles');
    if(!angles||document.getElementById('aiResult'))return;
    const box=document.createElement('div');box.id='aiResult';box.className='notice section';box.hidden=true;box.textContent='完成本节拍摄后显示 AI 复盘。';
    (document.getElementById('poseReview')||angles.parentElement).parentElement.appendChild(box);
  }
  function installRecording(){
    const video=document.getElementById('video'),start=document.getElementById('recordSession'),finish=document.getElementById('finishSession')||[...document.querySelectorAll('button')].find(b=>b.textContent.includes('结束并记录'));
    if(!video||!start||!finish||start.dataset.bound)return;start.dataset.bound='1';start.textContent='开始本节拍摄';finish.textContent='结束拍摄并复盘';finish.disabled=false;finish.onclick=window.finishPoseRecording;
    const reviewBox=document.createElement('div');reviewBox.id='poseReview';reviewBox.className='notice section';reviewBox.textContent='请先开启前置摄像头，再点击“开始本节拍摄”。';finish.parentElement.parentElement.parentElement.appendChild(reviewBox);
    start.onclick=()=>{try{if(localStorage.wuyingCourseTarget)window.currentStandard=JSON.parse(localStorage.wuyingCourseTarget)}catch(e){}if(!video.srcObject&&!video.src){reviewBox.textContent='请先开启前置摄像头。';return}if(video.paused||video.readyState<2){reviewBox.textContent='请先开启摄像头或播放视频，等待画面出现。';return}window.poseReview=null;window.startPoseRecording?.();start.disabled=true;finish.disabled=false;start.textContent='正在拍摄…';reviewBox.textContent='正在记录本节动作，完成后点击“结束拍摄并复盘”。'};
    window.finishPoseRecording=()=>{if(!window.poseRecording){start.disabled=false;finish.disabled=false;start.textContent='开始本节拍摄';reviewBox.textContent='请先开启摄像头，再点击“开始本节拍摄”。完成动作后，再点击“结束拍摄并复盘”。';return}window.stopPoseRecording?.();const r=window.poseReview||{};start.disabled=false;finish.disabled=true;start.textContent='重新拍摄本节';reviewBox.innerHTML='<b>拍摄复核完成</b><p>'+esc(r.summary||'已完成本次动作记录')+'</p>';const ai=document.getElementById('aiResult');if(ai){ai.hidden=false;ai.textContent='AI 正在生成本次拍摄的复盘…';setTimeout(()=>window.requestAiAnalysis(),100)}};finish.onclick=window.finishPoseRecording;
  }
  let embeddedConfig=null;
  async function getConfig(){
    if(embeddedConfig)return embeddedConfig;
    try{const r=await fetch('./ai-config.json',{cache:'no-store'});if(r.ok)embeddedConfig=await r.json()}catch(e){}
    const configured=localStorage.getItem('wuyingAiEndpoint')||'';
    return {...(embeddedConfig||{}),endpoint:configured||embeddedConfig?.endpoint||location.origin};
  }
  window.requestAiAnalysis=async function(){
    install();const box=document.getElementById('aiResult'),angles=document.getElementById('poseAngles');if(!box||!angles)return;if(window.poseRecording){window.finishPoseRecording?.();return}
    if(!window.poseReview){box.textContent='尚未拍摄。请点击下方“开始本节拍摄”，完成动作后点击“结束拍摄并复盘”。';box.scrollIntoView({block:'center',behavior:'smooth'});return}
    if(!window.poseReview.ready){box.textContent=window.poseReview.summary;box.scrollIntoView({block:'center',behavior:'smooth'});return}
    if(window.poseReviewBusy)return;
    window.poseReviewBusy=true;box.textContent='AI 正在生成本次拍摄的复盘…';
    try{
      const cfg=await getConfig(), endpoint=(cfg.endpoint||'').replace(/\/$/,'');
      if(!endpoint)throw new Error('AI 服务未配置。请先部署 app/server.js，并在本机保存服务端地址。');
      const review=window.poseReview,standard=window.recordedTarget||{},comparison=review.comparison||null;const prompt='你是武影 App 的专业武术教练。只返回严格 JSON：{problem:string,fix:string,safety:string}。语气坚定、自然、像教练当面指导。只说本节动作的训练重点和改进方法，不谈系统、画面、识别、数据、模板或判断过程。即使比对信息不完整，也要根据本节动作目标给出一条明确、适合练习的指导，不要编造具体角度或不存在的错误。没有明显问题时，直接说动作整体稳定，并给出保持方法。问题一句话，改法一到两句，普通用户能够马上照做。不要推断疼痛和医学问题。教学参考：'+JSON.stringify(comparison)+'；本节动作：'+(standard.section||'')+'；本节标准：'+(standard.standard||'');
      const r=await fetch(endpoint+'/api/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:standard.section||'未选择',angles:window.latestPoseSnapshot?.angles||{},poseStatus:document.getElementById('poseStatus')?.textContent||'未知',comparison,prompt})});
      const raw=await r.text();let data;try{data=raw?JSON.parse(raw):null}catch(e){throw new Error('代理返回的不是 JSON（HTTP '+r.status+'）')}
      if(!r.ok)throw new Error((data&&data.error)||'代理请求失败（HTTP '+r.status+'）');if(!data)throw new Error('代理返回为空，请检查 HTTPS 代理地址');
      let a=data.analysis||{};if(!a.summary){const content=data.choices?.[0]?.message?.content||'';try{a=JSON.parse(content.replace(/^```json\s*|\s*```$/g,''))}catch(e){a={summary:content,issues:[],suggestions:[],safety:'如有疼痛请停止练习并咨询专业教练。'}}}
      const fallback='先站稳，双脚与肩同宽，脊柱保持竖直，肩、肘、腕放松，再把本节动作慢慢做完整。';const friendly=x=>{const s=String(x||'');return /骨架|关键点|匹配|覆盖率|时间窗口|模板|误差|无法判断|没有看清|画面|识别|数据/.test(s)?'本节动作的重点是保持整体稳定和动作连贯。':s};const problem=friendly(a.problem||((a.issues||[]).join('；'))||(review.ready?'动作整体稳定，当前没有需要优先纠正的问题。':'本节动作的整体协调还需要加强。'));const fix=friendly(a.fix||(a.suggestions||[]).join('；')||fallback);box.innerHTML='<b>AI动作建议</b><section class="coach-answer"><h3>1．动作有什么问题</h3><p>'+esc(problem)+'</p></section><section class="coach-answer"><h3>2．要怎么改</h3><p>'+esc(fix)+'</p></section><p class="muted">安全提醒：'+esc(a.safety||'如有不适请立即停止练习。')+'</p>';
      }catch(e){box.innerHTML='<b>AI 分析失败</b><p>'+esc(e.message)+'</p><p class="muted">客户端不保存 API Key；请配置 HTTPS 服务端代理地址。</p>';}finally{window.poseReviewBusy=false}
  };
  new MutationObserver(install).observe(document.body,{childList:true,subtree:true});install();
})();
