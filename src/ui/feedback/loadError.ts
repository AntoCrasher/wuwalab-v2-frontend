/**
 * What a page throws when what it draws from did not load (`LoadGate`): the route's error page takes the whole page
 * for it (`LoadFailed`), where a message under the page's own heading read as half a page.
 */
export class LoadError extends Error {}
