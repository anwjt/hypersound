import os
import re

components_dir = "src/components/artists"

for folder in os.listdir(components_dir):
    folder_path = os.path.join(components_dir, folder)
    if os.path.isdir(folder_path):
        for file in os.listdir(folder_path):
            if file.endswith("Page.tsx"):
                file_path = os.path.join(folder_path, file)
                with open(file_path, "r", encoding="utf-8") as f:
                    content = f.read()

                # Add import getLabelSlug
                if "import { getLabelSlug } from '@/lib/artists'" not in content:
                    content = content.replace("import Link from 'next/link'", "import Link from 'next/link'\nimport { getLabelSlug } from '@/lib/artists'")
                
                # We need to find where the label badge is printed.
                # It's usually <span className={styles.labelTag}>{artist.label}</span> or <div className={styles.labelBadge}>{artist.label}</div>
                # or <span className={styles.navLabel}>{artist.label}</span>
                
                # Replace <span className={styles.labelTag}>{artist.label}</span>
                content = re.sub(
                    r'<span className=\{styles\.labelTag\}>\{artist\.label\}</span>',
                    r'<Link href={`/labels/${getLabelSlug(artist.label)}`} className={styles.labelTag}>{artist.label}</Link>',
                    content
                )

                # Replace <div className={styles.labelBadge}>{artist.label}</div>
                content = re.sub(
                    r'<div className=\{styles\.labelBadge\}>\{artist\.label\}</div>',
                    r'<Link href={`/labels/${getLabelSlug(artist.label)}`} className={styles.labelBadge} style={{textDecoration: "none"}}>{artist.label}</Link>',
                    content
                )

                with open(file_path, "w", encoding="utf-8") as f:
                    f.write(content)
                print(f"Updated label links in {file_path}")
