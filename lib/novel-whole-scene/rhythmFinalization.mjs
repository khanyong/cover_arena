// Shared by the browser and server: displaying a candidate is not a decision.
export function rhythmDecisionProgress(session, work) {
 return Object.fromEntries(['en', 'ko'].map(language => {
  const changes = session.maps?.[language]?.changes;
  const missing = !Array.isArray(changes) ? 1 : changes.filter(change => {
   const choice = work.choices?.[language + ':' + change.id];
   return !choice || !['before', 'after', 'edit'].includes(choice.mode) ||
    (choice.mode === 'edit' && (typeof choice.text !== 'string' || !choice.reason?.trim()));
  }).length;
  return [language, {total: changes?.length ?? 0, missing}];
 }));
}

export function hasCompleteRhythmDecisions(session, work) {
 return Object.values(rhythmDecisionProgress(session, work)).every(progress => progress.missing === 0);
}
