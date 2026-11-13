import ArtistCard from '@/components/ArtistCard/ArtistCard';
import { getMergedOrderedRoster } from '@/lib/artist-helpers';

export default async function ArtistGrid({ lang = 'en' }: { lang?: string }) {
  const finalArtists = await getMergedOrderedRoster();

  return (
    <>
      {finalArtists.map((artist) => (
        <ArtistCard
          key={artist.slug}
          slug={artist.slug}
          name={artist.name}
          label={artist.label}
          style={artist.style}
          image={artist.image}
          refParam="home_grid"
          lang={lang}
        />
      ))}
    </>
  );
}
