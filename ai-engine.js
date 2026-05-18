const natural = require("natural");

// TF-IDF para “embeddings” simples
const TfIdf = natural.TfIdf;
const tfidf = new TfIdf();

// Base de datos en memoria (canciones escuchadas)
let songsDB = [];

// ➕ convertir texto en vector implícito
function vectorize(text) {
    tfidf.addDocument(text);
}

// ➕ guardar canción escuchada
function addSong(song) {
    songsDB.push(song);
    vectorize(song.title);
}

// 📊 calcular similitud entre textos
function similarity(a, b) {
    return natural.JaroWinklerDistance(a, b);
}

// 🤖 recomendador tipo Spotify
function recommend(userHistory, candidates) {

    if (userHistory.length === 0) return candidates;

    const lastSong = userHistory[userHistory.length - 1].title;

    return candidates
        .map(song => {
            return {
                ...song,
                score: similarity(lastSong, song.title)
            };
        })
        .sort((a, b) => b.score - a.score);
}

module.exports = {
    addSong,
    recommend
};
