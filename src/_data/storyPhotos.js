// true: the scroll-story animations keep their photos (version A). false: the "*.nophotos.html" copies (version B).
// Set STORY_PHOTOS=false when building to get version B (the Pages workflow builds B into /b/).
export default process.env.STORY_PHOTOS !== "false";
