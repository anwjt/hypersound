import os
import re

components_dir = "src/components/artists"
files_to_fix = ["MeanPage/MeanPage.tsx", "UnseenPage/UnseenPage.tsx", "KagiPage/KagiPage.tsx", "YeqinghePage/YeqinghePage.tsx"]

new_releases_section = """        <section className={styles.releasesSection}>
          {releases.filter(r => r.category === 'Song').length > 0 && (
            <>
              <p className={styles.sectionTitle}>Latest Tracks</p>
              <div className={styles.releasesGrid}>
                {releases.filter(r => r.category === 'Song').map((r) => (
                  <ReleaseCard key={r.id} release={r} />
                ))}
              </div>
            </>
          )}

          {releases.filter(r => r.category === 'Album' || r.category === 'Single').length > 0 && (
            <>
              <p className={styles.sectionTitle} style={{ marginTop: '3rem' }}>Albums & Singles</p>
              <div className={styles.releasesGrid}>
                {releases.filter(r => r.category === 'Album' || r.category === 'Single').map((r) => (
                  <ReleaseCard key={r.id} release={r} />
                ))}
              </div>
            </>
          )}

          {releases.length === 0 && (
            <div className={styles.emptyState}>Coming soon...</div>
          )}
        </section>"""

for file_rel in files_to_fix:
    file_path = os.path.join(components_dir, file_rel)
    with open(file_path, "r", encoding="utf-8") as f:
        content = f.read()

    # The old section might look like:
    # <section className={styles.releasesSection}>
    #   <p className={styles.sectionTitle}>Discography</p>
    #   {releases.length > 0 ? (
    # ...
    #       </div>
    #   ) : (
    #     <div className={styles.emptyState}>Coming soon...</div>
    #   )}
    # </section>
    
    # We will use regex to replace everything from <section className={styles.releasesSection}> to </section>
    
    content = re.sub(r"<section className=\{styles\.releasesSection\}>.*?</section>", new_releases_section, content, flags=re.DOTALL)
    
    with open(file_path, "w", encoding="utf-8") as f:
        f.write(content)
    print(f"Updated {file_path}")
