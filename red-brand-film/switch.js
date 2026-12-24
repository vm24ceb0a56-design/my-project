// One switch for the creative layer. true: heat runs through the film and it ends on two extra seconds.
// false (or opening the page with ?plain): only what the reference shows, 302 reference frames long.
export const EXTRAS = !new URLSearchParams(location.search).has('plain');
