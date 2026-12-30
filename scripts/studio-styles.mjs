// (307) index.html loads one stylesheet. This list is the cascade: later files
// override earlier ones, so a new file goes where its <link> would have gone.
// authoring039.css is also loaded by the old redirect pages; the sources stay.
export const STUDIO_STYLES=['authoring039.css','authoring066.css','authoring067.css','authoring068.css','authoring071.css','authoring083.css',
  'authoring091.css','authoring170.css','authoring203.css','authoring276.css','authoring276-encounter.css','authoring276-compare.css','studio307.css'];

// A studio stylesheet outside the list would be missing from the page without a word,
// for example after a merge that adds the file and its <link> only.
export function unlistedStudioStyles(files){
  return files.filter(file=>/^(?:authoring|studio).*\.css$/.test(file)&&!STUDIO_STYLES.includes(file)).sort();
}
