// Research helper: fetch pen photo candidates from Wikimedia Commons.
const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '..', 'tmp', 'candidates');
fs.mkdirSync(outDir, { recursive: true });

const terms = [
  'fountain pen white background',
  'Lamy Safari fountain pen',
  'Parker Jotter ballpoint',
  'Parker Vector fountain pen',
  'Waterman fountain pen',
  'Montblanc ballpoint pen',
  'Jinhao fountain pen',
  'ballpoint pen isolated',
  'colored pens set',
  'promotional ballpoint pen',
  'fountain pen collection',
  'pen notebook desk',
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const manifest = [];
  for (const term of terms) {
    const url = new URL('https://commons.wikimedia.org/w/api.php');
    url.search = new URLSearchParams({
      action: 'query',
      generator: 'search',
      gsrsearch: `filetype:bitmap ${term}`,
      gsrnamespace: '6',
      gsrlimit: '8',
      prop: 'imageinfo',
      iiprop: 'url|extmetadata',
      iiurlwidth: '900',
      format: 'json',
      origin: '*',
    });
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'PenStoreUniversityProject/1.0 (educational)' } });
      const data = await res.json();
      const pages = Object.values(data.query?.pages || {});
      for (const p of pages) {
        const ii = p.imageinfo?.[0];
        if (!ii) continue;
        const meta = ii.extmetadata || {};
        const license = meta.LicenseShortName?.value || 'UNKNOWN';
        const artist = (meta.Artist?.value || '').replace(/<[^>]+>/g, '').trim();
        const item = {
          term,
          title: p.title.replace('File:', ''),
          page: ii.descriptionurl,
          thumb: ii.thumburl,
          license,
          artist,
        };
        manifest.push(item);
        const safe = p.title.replace('File:', '').replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 90);
        const dest = path.join(outDir, `${safe}`);
        if (!fs.existsSync(dest)) {
          const img = await fetch(ii.thumburl, { headers: { 'User-Agent': 'PenStoreUniversityProject/1.0 (educational)' } });
          if (img.ok) fs.writeFileSync(dest, Buffer.from(await img.arrayBuffer()));
        }
        await sleep(120);
      }
      console.log('done', term, pages.length);
    } catch (e) {
      console.error('failed', term, e.message);
    }
    await sleep(300);
  }
  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log('total', manifest.length);
}

main();
