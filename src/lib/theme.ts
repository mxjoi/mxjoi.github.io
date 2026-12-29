/** Where the visitor's choices are kept in their browser. */
export const STORAGE_KEY = "mxjoi:settings";

/** The page background of each theme, which phones also use for the bar around the page. */
export const themeColors = { dark: "#000000", light: "#f7fbff" } as const;

/** Runs before the page is first painted, so a saved theme never flashes the other one. */
export const themeScript = `try{var s=JSON.parse(localStorage.getItem("${STORAGE_KEY}")||"{}"),r=document.documentElement;if(s.theme==="light")r.dataset.theme="light";if(s.accent==="amber")r.dataset.accent="amber"}catch(e){}`;
