// After an update of the site, a tab that was already open asks for screen files that are gone.
// The page then has to be loaded afresh. These are the browsers' words for that failure.
const STALE = /dynamically imported module|importing a module script failed|not a valid javascript mime type|unable to preload css|loading (css )?chunk/i

// Reload once; if the screen still fails within a minute, show a message instead of reloading for ever.
export const shouldReload = (error, lastReload, now) =>
    STALE.test(String(error?.message || error || '')) && now - (Number(lastReload) || 0) > 60000
