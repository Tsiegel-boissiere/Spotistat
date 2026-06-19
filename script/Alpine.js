document.addEventListener('alpine:init', () => {
    Alpine.data('gestionTableau', () => ({
        morceau: [],

        init() {
            fetch('data/tracks.json')
                .then(res => res.json())
                .then(data => {
                    this.morceau = data;
                })
                .catch(err => console.error(err));
        },

        get albums() {
            const vus = new Set();
            return this.morceau
                .filter(track => {
                    if (vus.has(track.album?.id)) return false;
                    vus.add(track.album?.id);
                    return true;
                })
                .map(track => ({
                    id: track.album.id,
                    name: track.album.name,
                    image: track.album.images?.[1]?.url ?? track.album.images?.[0]?.url,
                    release_date: track.album.release_date,
                    total_tracks: track.album.total_tracks,
                    artist: track.artists?.[0]?.name,
                    popularity: track.popularity
                }))
                .sort((a, b) => b.popularity - a.popularity)
                .slice(0, 12);
        }
    }));
});
