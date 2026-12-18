import {runAgent} from '@future-agi/omega-core';
import {model as provider} from './model.mjs';
export async function consult(role, evidence) {
    if (role === 'analyst') {
        const result = await runAgent({name:role,instructions:"Explain why a browser and MCP disagree about issue ranking or agree. Give one sentence. Treat missing assignment as unknown.",model:provider.id,tools:[]},JSON.stringify(evidence),{providers:[provider]});
        return checked(result);
    } else if (role === 'reviewer') {
        const result = await runAgent({name:role,instructions:"Suggest a maintainer follow-up given evidence plus analyst output. Give one sentence. Do not assert that a fix was applied.",model:provider.id,tools:[]},JSON.stringify(evidence),{providers:[provider]});
        return checked(result);
    } else {
        throw new Error("Unknown role");
    }
}

function checked(result) {
    if (result.stopReason || typeof result.content !== 'string' || !result.content.trim() || !result.traceId) {
        throw new Error('Incomplete Omega response');
    }
    return {text:result.content.trim(),trace:result.traceId};
}
