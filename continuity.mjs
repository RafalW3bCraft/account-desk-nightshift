export function continuity(rows) {
  if (rows.length === 0) throw new Error('No events provided');
  let prevTimestamp;
  let maxGap=0;
  let duration=0;
  for (const [i,row] of rows.entries()) {
    if(row.seq!==i+1) throw new Error('Noncontiguous sequence');
    const currentTimestamp=Date.parse(row.at);
    if(!Number.isFinite(currentTimestamp) || new Date(currentTimestamp).toISOString()!==row.at) {
      throw new Error('Invalid event time');
    }
    const timeDifference=currentTimestamp-(prevTimestamp??currentTimestamp);
    if(timeDifference<0) throw new Error('Times move backwards');
    maxGap=Math.max(maxGap,timeDifference);
    duration+=timeDifference;
    prevTimestamp=currentTimestamp;
  }
  return {maxGap,duration,resumed:rows.some(row=>row.name==='resume')};
}
