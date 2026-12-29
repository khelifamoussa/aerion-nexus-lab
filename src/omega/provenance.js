export async function fingerprint(value){
 const bytes=new TextEncoder().encode(JSON.stringify(value));
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('')
}
export async function provenance(record){
 const c=record.cycle||{};
 return {engine:c.engine??null,model:c.model??null,seedManifest:c.seedManifest??null,comparisonSeeds:record.comparison?.seeds??[],inputRevision:record.inputRevision??null,sha256:await fingerprint({parameters:c.parameters,problem:record.problem,journal:record.journal,manifest:c.seedManifest,history:c.history,comparison:record.comparison?.seeds})}
}