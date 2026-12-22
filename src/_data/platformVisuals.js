// true (version A): the site shows how the platform looks (screens, phones, animated modules, scroll story).
// false (version B): none of it; each of those blocks falls back to its icon and text.
// Set PLATFORM_VISUALS=false when building to get version B (the Pages workflow builds B into /b/).
export default process.env.PLATFORM_VISUALS !== "false";
