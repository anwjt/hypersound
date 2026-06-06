const fetch = globalThis.fetch;
async function test() {
  const data = await fetch('https://music.youtube.com/youtubei/v1/browse?prettyPrint=false', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0'
    },
    body: JSON.stringify({
      browseId: 'UCfvYwI_kPeq3pUN6voPx8ZA', // RezzoMcWizzart
      context: { client: { clientName: 'WEB_REMIX', clientVersion: '1.20240101.01.00', hl: 'en', gl: 'US' } }
    })
  }).then(r => r.json());

  const tab = data?.contents?.singleColumnBrowseResultsRenderer?.tabs?.[0]?.tabRenderer?.content?.sectionListRenderer?.contents || [];
  tab.forEach(section => {
    const shelf = section?.musicCarouselShelfRenderer;
    if (!shelf) return;
    const title = shelf?.header?.musicCarouselShelfBasicHeaderRenderer?.title?.runs?.[0]?.text;
    console.log('Section:', title);
    shelf.contents.forEach(item => {
      const r = item?.musicTwoRowItemRenderer;
      if (!r) return;
      const t = r.title.runs[0].text;
      const subtitleRuns = r.subtitle?.runs?.map(run => run.text) || [];
      console.log('  -', t, '|||', subtitleRuns.join(''));
    });
  });
}
test().catch(console.error);
