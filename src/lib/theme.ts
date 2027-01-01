/** Where the visitor's choices are kept in their browser. A new name drops choices saved for an older look. */
export const STORAGE_KEY = "mxjoi:settings:4";

/** The frame around the page in each theme, which phones also use for the bar around the page. */
export const themeColors = { dark: "#121110", light: "#e6e5e3" } as const;

/** Runs before the page is first painted, so a saved theme never flashes the other one. */
export const themeScript = `try{var s=JSON.parse(localStorage.getItem("${STORAGE_KEY}")||"{}"),r=document.documentElement;if(s.theme==="dark")r.dataset.theme="dark";if(s.accent==="blue")r.dataset.accent="blue"}catch(e){}`;
