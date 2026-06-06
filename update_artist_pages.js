const fs = require('fs');
const path = require('path');

const artistsDir = path.join(__dirname, 'src', 'components', 'artists');

const updateFile = (filePath) => {
  if (!filePath.endsWith('.tsx')) return;
  let content = fs.readFileSync(filePath, 'utf-8');
  let changed = false;

  // Add dict to props
  const regex = /export default function (\w+)\({ artist, releases }: \{ artist: Artist; releases: Release\[\] \}\) \{/g;
  if (regex.test(content)) {
    content = content.replace(regex, 'export default function $1({ artist, releases, dict }: { artist: Artist; releases: Release[]; dict?: any }) {');
    changed = true;
  }

  // Replace "LATEST RELEASE"
  if (content.includes('>LATEST RELEASE<')) {
    content = content.replace(/>LATEST RELEASE</g, '>{dict?.artist?.latestRelease || "LATEST RELEASE"}<');
    changed = true;
  }
  
  // Replace "FULL DISCOGRAPHY ON YOUTUBE MUSIC"
  if (content.includes('>FULL DISCOGRAPHY ON YOUTUBE MUSIC<')) {
    content = content.replace(/>FULL DISCOGRAPHY ON YOUTUBE MUSIC</g, '>{dict?.artist?.fullDiscography || "FULL DISCOGRAPHY ON YOUTUBE MUSIC"}<');
    changed = true;
  }
  
  // Replace Back button
  if (content.match(/>Back</)) {
    content = content.replace(/>Back</g, '>{dict?.nav?.back || "Back"}<');
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(filePath, content);
    console.log('Updated', filePath);
  }
};

const traverse = (dir) => {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      traverse(fullPath);
    } else {
      updateFile(fullPath);
    }
  }
};

traverse(artistsDir);
