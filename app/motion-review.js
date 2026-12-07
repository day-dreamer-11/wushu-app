/* Keep time order and compare the user's sequence with a local teaching template. */
(()=>{
  const stats=values=>{const a=values.filter(Number.isFinite).sort((x,y)=>x-y);return a.length?{samples:a.length,min:a[0],median:a[Math.floor(a.length/2)],max:a.at(-1)}:null};
  window.reviewMotion=(frames,target={})=>{
    const origin=frames[0]?.t||0,duration=(frames.at(-1)?.t||origin)-origin,width=Math.max(2000,Math.ceil(duration/60)),windows=[];
    for(const f of frames){const i=Math.floor((f.t-origin)/width);(windows[i]??=[]).push(f)}
    const timeline=windows.flatMap((group,i)=>{if(!group)return[];const names=[...new Set(group.flatMap(f=>Object.keys(f.angles||{})))],metrics={};for(const name of names){const s=stats(group.map(f=>f.angles?.[name]));if(s)metrics[name]={...s,coverage:s.samples/group.length}}return[{start:i*width/1000,end:(group.at(-1).t-origin)/1000,frames:group.length,metrics,shoulderTilt:stats(group.map(f=>f.shoulderTilt)),hipTilt:stats(group.map(f=>f.hipTilt)),visibility:group.reduce((sum,f)=>sum+(f.points||[]).filter(p=>p.visibility>.6).length,0)/group.length}]});
    const valid=frames.filter(f=>Object.values(f.angles||{}).filter(Number.isFinite).length>=2),reference=window.getReferenceTemplate?.(target)||null,comparison=window.compareSkeletonSequences?.(valid,reference)||null,ready=valid.length>=10&&duration>=2000;
    return{ready,course:target.course,section:target.section,frames:valid.length,durationSeconds:duration/1000,referenceStatus:reference?'已加载本节教学视频标准骨架':'未建立本节教学视频标准骨架',timeline,comparison,issues:[],summary:ready?(reference?'已按时间顺序完成用户骨架与教学骨架的阶段比对。':'已记录整段动作的分时段观测；尚不能确认招式达标。'):'可见动作时长不足，请继续录制至少几秒。',suggestions:[reference?'优先查看误差最大的动作阶段。':'请先导入本节教学视频，建立标准骨架后再比较。'],limitations:reference?['时间窗口是自动分段，不等同于人工标注的招式阶段','骨架不能确认呼吸、发力、疼痛或真实重心']:['时间窗口是自动分段，不等同于人工标注的招式阶段','骨架不能确认呼吸、发力、疼痛或真实重心','当前没有标准视频模板，暂不生成动作准确率'],safety:'保持舒适幅度，出现不适请停止。'};
  };
})();
