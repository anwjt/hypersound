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

                # Replace imports
                if "import ReleaseCard from '@/components/ReleaseCard/ReleaseCard'" not in content:
                    content = content.replace("import styles from", "import ReleaseCard from '@/components/ReleaseCard/ReleaseCard'\nimport styles from")

                # Replace Release interface
                release_interface = """interface Release {
  id: string; title: string; type: string; category?: string
  description?: string | null; releaseDate?: Date | null
  coverArt?: string | null; videoId?: string | null
  playlistId?: string | null; browseId?: string | null
}"""
                content = re.sub(r"interface Release \{.*?\n\}", release_interface, content, flags=re.DOTALL)

                # Replace the releasesSection
                new_releases_section = """        {/* Releases */}
        <section className={styles.releasesSection}>
          {releases.filter(r => r.category === 'Song').length > 0 && (
            <>
              <p className={styles.sectionHeader}>Latest Tracks</p>
              <div className={styles.releasesGrid}>
                {releases.filter(r => r.category === 'Song').map((r) => (
                  <ReleaseCard key={r.id} release={r} />
                ))}
              </div>
            </>
          )}

          {releases.filter(r => r.category === 'Album' || r.category === 'Single').length > 0 && (
            <>
              <p className={styles.sectionHeader} style={{ marginTop: '3rem' }}>Albums & Singles</p>
              <div className={styles.releasesGrid}>
                {releases.filter(r => r.category === 'Album' || r.category === 'Single').map((r) => (
                  <ReleaseCard key={r.id} release={r} />
                ))}
              </div>
            </>
          )}
        </section>"""
                
                # Replace the old releases section
                content = re.sub(r"\{releases\.length > 0 && \(\s*<section className=\{styles\.releasesSection\}>.*?</section>\s*\)\}", new_releases_section, content, flags=re.DOTALL)
                
                with open(file_path, "w", encoding="utf-8") as f:
                    f.write(content)
                print(f"Updated {file_path}")
