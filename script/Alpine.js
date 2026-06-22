document.addEventListener('alpine:init', () => {
    Alpine.data('gestionTableau', () => ({
        morceau: [],
        trackSelectionne: null,

        init() {
            fetch('data/tracks.json')
                .then(res => res.json())
                .then(data => {
                    this.morceau = data;
                    this.$nextTick(() => this.creerGraphiques());
                })
                .catch(err => console.error(err));
        },

        ouvrirDetails(track) {
            this.trackSelectionne = track;
            new bootstrap.Modal(document.getElementById('modalDetails')).show();
        },

        formatDuree(ms) {
            const minutes = Math.floor(ms / 60000);
            const secondes = Math.floor((ms % 60000) / 1000);
            return `${minutes}:${secondes.toString().padStart(2, '0')}`;
        },

        creerGraphiques() {
            const artistCount = {};
            this.morceau.forEach(track => {
                const nom = track.artists?.[0]?.name;
                if (nom) artistCount[nom] = (artistCount[nom] || 0) + 1;
            });
            const top10 = Object.entries(artistCount)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 10);

            new Chart(document.getElementById('chartArtistes'), {
                type: 'bar',
                data: {
                    labels: top10.map(([nom]) => nom),
                    datasets: [{
                        label: 'Nombre de morceaux',
                        data: top10.map(([, count]) => count),
                        backgroundColor: 'rgba(13, 202, 240, 0.6)'
                    }]
                },
                options: {
                    indexAxis: 'y',
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        title: { display: true, text: 'Top 10 des artistes (nombre de morceaux)' }
                    },
                    scales: {
                        x: { title: { display: true, text: 'Nombre de morceaux' } }
                    }
                }
            });

            const genreCount = {};
            this.morceau.forEach(track => {
                track.artists?.[0]?.genres?.forEach(genre => {
                    genreCount[genre] = (genreCount[genre] || 0) + 1;
                });
            });

            const genres = {};
            let autres = 0;
            Object.entries(genreCount).forEach(([genre, count]) => {
                if (count >= 3) genres[genre] = count;
                else autres += count;
            });
            if (autres > 0) genres['Autres'] = autres;

            new Chart(document.getElementById('chartGenres'), {
                type: 'pie',
                data: {
                    labels: Object.keys(genres),
                    datasets: [{
                        data: Object.values(genres),
                        backgroundColor: ['#FF6B9D','#4DBDE8','#F0C040','#4ECDC4','#9B59B6','#E67E22','#2ECC71','#95A5A6']
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        title: { display: true, text: 'Distribution des genres musicaux' },
                        legend: { position: 'right' }
                    }
                }
            });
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
