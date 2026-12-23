const loads = new Map();
export function readerLoadMark(slug,stage) {
 if (typeof window==='undefined'||process.env.NODE_ENV!=='development') return;
 if(stage==='root:start') loads.set(slug,{startedAt:new Date().toISOString(),start:performance.now(),steps:[]});
 const record=loads.get(slug);if(record)record.steps.push({stage,ms:Math.round(performance.now()-record.start)});
}
export function readerLoadEvidence(){return Array.from(loads,([slug,{startedAt,steps}])=>({slug,startedAt,steps}));}
