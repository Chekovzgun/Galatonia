// Public presentation only; canonical historical records remain immutable.
export const modernTitle = 'The Known World in 1762 A.Di.';
const originalTitle = 'The Beginning of the Storyline';
const comparison = "The known world possesses industrial and military technology broadly comparable to Earth's late 1920s through mid-1930s.";
const closing = 'The world enters the storyline with the legacy of the Amalgamation still visible in its political institutions, cultures, technologies and unresolved historical grievances.';
const publicClosing = 'The legacy of the Amalgamation remains visible in the political institutions, cultures, technologies and unresolved historical grievances of the Known World.';

export function presentHistoricalEvent(event) {
  if (event.id !== 'event-200') return event;
  if (event.title !== originalTitle || !event.description.includes(comparison + '\n\n') || !event.description.includes(closing)) {
    throw new Error('Unexpected change to original event-200 wording');
  }
  return {...event, title: modernTitle, description: event.description.replace(comparison + '\n\n', '').replace(closing, publicClosing)};
}

export const masterIntroduction = "The historical chronology of the Known World encompasses fifteen eras, from the separate ancestral realities to 1762 A.Di. It traces the political, cultural, religious and technological developments of the Elven, Human, Gnomish, Dwarven and Mermaid civilisations.\n\nB.A. means Before Aurora's Disappearance; A.Di. means Anno Discessionis. The year 1 B.A. is followed by 1 A.Di., without a year zero.\n\n";

export function presentMasterBody(originalBody, finalEvent) {
  const first = originalBody.indexOf('## I. The Age of Amalgamation');
  const last = originalBody.indexOf('\n\nEnd of the Consolidated Historical Timeline — 1762 A.Di.');
  if (first < 0 || last < first) throw new Error('Unrecognised master chronology framing');
  const originalBlock = '### ' + finalEvent.date.label + ' — ' + finalEvent.title + '\n\n' + finalEvent.description;
  const event = presentHistoricalEvent(finalEvent);
  const core = originalBody.slice(first,last);
  if (!core.includes(originalBlock)) throw new Error('Missing original final event in master chronology');
  return masterIntroduction + core.replace(originalBlock, '### ' + event.date.label + ' — ' + event.title + '\n\n' + event.description) + '\n';
}
