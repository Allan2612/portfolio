// Runs in <head> before the page paints, so a saved theme never flashes the other one first.
// It also marks <html> with "js", which only hides the home header's wordmark until the big name scrolls
// away (the name is on the page either way). Content never waits for JavaScript (components/motion.tsx).
// Kept out of the "use client" toggle: a server component importing a plain value from a client module gets a reference, not the string.
export const themeScript = `document.documentElement.classList.add("js");try{var t=localStorage.getItem("theme");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch(e){}`;
