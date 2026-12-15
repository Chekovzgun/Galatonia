// Immutable historical Phase VIII snapshot. Later authorised lore changes are checked independently by AS07's exact expansion gate.
import {execFileSync} from 'node:child_process';
export const phaseVIIIProduction='69702f42ae22ac86af0f74a74a90f83a14efd98e';
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024});
export const historicalSource=path=>git('show',phaseVIIIProduction+':'+path);
export const historicalBlob=path=>git('rev-parse',phaseVIIIProduction+':'+path).trim();
