export const sections = [
  { slug: 'history', title: 'History and Chronology', icon: '◷', description: 'Historical eras, events and chronology.' },
  { slug: 'peoples', title: 'Races and Peoples', icon: '♧', description: 'Races, ethnic groups and communities.' },
  { slug: 'nations', title: 'Nations and Civilisations', icon: '♜', description: 'States, societies and political histories.' },
  { slug: 'geography', title: 'Geography and Atlas', icon: '◎', description: 'Places, landscapes and the interactive atlas.' },
  { slug: 'military', title: 'Military and Warfare', icon: '⚔', description: 'Formations, conflicts, weapons and equipment.' },
  { slug: 'magic-technology', title: 'Magic and Technology', icon: '✧', description: 'Magical disciplines, technologies and their applications.' },
  { slug: 'religion', title: 'Religion and Mythology', icon: '☼', description: 'Beliefs, deities, traditions and religious institutions.' },
  { slug: 'calendar', title: 'Calendar and Timekeeping', icon: '▦', description: 'Months, weekdays and the conventions of fictional time.' },
  { slug: 'organisations', title: 'Organisations and Institutions', icon: '◇', description: 'Associations, institutions and their histories.' },
  { slug: 'archives', title: 'Artwork and Visual Archives', icon: '▧', description: 'Illustrations, reference images and visual records.' },
];

export function sitePath(path = '') {
  return import.meta.env.BASE_URL.replace(/\/$/, '') + '/' + path.replace(/^\/+/, '');
}

export function articlePath(id) {
  return sitePath('articles/' + id + '/');
}
