import https from 'https';

const platforms = [
  { name: 'Tencent', slug: 'tencentqq' },
  { name: 'Nuuday', slug: 'nuuday' },
  { name: '7digital', slug: '7digital' },
  { name: 'Lickd', slug: 'lickd' },
  { name: 'Anghami', slug: 'anghami' },
  { name: 'KKBOX', slug: 'kkbox' },
  { name: 'TouchTunes', slug: 'touchtunes' },
  { name: 'Beatsource', slug: 'beatsource' },
  { name: 'BMAT', slug: 'bmat' },
  { name: 'Pretzel', slug: 'pretzel' },
  { name: 'NetEase', slug: 'neteasecloudmusic' },
  { name: 'Peloton', slug: 'peloton' },
  { name: 'iHeartRadio', slug: 'iheartradio' },
  { name: 'Douyin', slug: 'douyin' },
  { name: 'Facebook', slug: 'facebook' },
  { name: 'Mixcloud', slug: 'mixcloud' },
  { name: 'Adaptr', slug: 'adaptr' },
  { name: 'iMusica', slug: 'imusica' },
  { name: 'ACRCloud', slug: 'acrcloud' }
];

async function checkUrl(url) {
  return new Promise((resolve) => {
    https.get(url, (res) => {
      resolve(res.statusCode);
    }).on('error', () => {
      resolve(500);
    });
  });
}

async function main() {
  const valid = [];
  for (const p of platforms) {
    const url = `https://cdn.simpleicons.org/${p.slug}/white`;
    const status = await checkUrl(url);
    if (status === 200) {
      valid.push(p);
      console.log(`Valid: ${p.name} (${p.slug})`);
    } else {
      console.log(`Missing: ${p.name} (${p.slug}) - ${status}`);
    }
  }
  console.log('\nValid array:');
  console.log(valid);
}

main();
