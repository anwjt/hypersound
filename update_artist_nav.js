const fs = require('fs');
const path = require('path');

const artistsDir = path.join(__dirname, 'src', 'components', 'artists');

const updateFile = (filePath) => {
  if (!filePath.endsWith('.tsx')) return;
  let content = fs.readFileSync(filePath, 'utf-8');
  let changed = false;

  // Add LanguageSwitcher import if missing
  if (!content.includes('LanguageSwitcher')) {
    content = content.replace(/(import .*?\n)+/, `$&import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher'\n`);
    changed = true;
  }

  // Replace nav structure
  // Old:
  // <nav className={styles.nav}>
  //   <Link href="/" className={styles.backBtn}><ArrowLeft size={16} /> {dict?.nav?.back || "Back"}</Link>
  //   <span className={styles.navLabel}>{artist.label}</span>
  // </nav>
  // Note: some pages might have {dict.nav.back} or {dict?.nav?.back || "Back"}
  
  const navRegex = /<nav className=\{styles\.nav\}>([\s\S]*?)<\/nav>/;
  const match = content.match(navRegex);
  if (match && !match[0].includes('LanguageSwitcher')) {
    const inner = match[1];
    
    // We want to wrap the left side (backBtn) and right side (navLabel)
    let newNav = `
      <nav className={styles.nav}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <img src="/hypersound-wh-logo.png" alt="Hypersound" style={{ height: '20px', filter: 'var(--logo-filter, invert(0))' }} className="artist-logo" />
          <Link href="/" className={styles.backBtn}><ArrowLeft size={16} /> {dict?.nav?.back || "Back"}</Link>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span className={styles.navLabel}>{artist.label}</span>
          <LanguageSwitcher />
        </div>
      </nav>
    `;
    // Replace the exact match
    content = content.replace(navRegex, newNav.trim());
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
