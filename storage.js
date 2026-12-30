const STORAGE_KEY = "paulaPlusMovies";
function getMovies() {
    const movies = localStorage.getItem(STORAGE_KEY);
    if (!movies) {
        return [];
    }
    return JSON.parse(movies);
}
function saveMovies(movies) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(movies));
}
function addMovie(movie) {
    const movies = getMovies();
    // Prevent duplicates
    if (movies.some(m => m.id === movie.id)) {
        return false;
    }
   movies.push({
    id: movie.id,
    title_es: movie.title_es,
    title_en: movie.title_en,
    overview_es: movie.overview_es,
    overview_en: movie.overview_en,
    poster_path: movie.poster_path,
    backdrop_path: movie.backdrop_path,
    release_date: movie.release_date,
    vote_average: movie.vote_average,
    original_language: movie.original_language,
    genre_ids: movie.genre_ids || [],
    hasStreaming: movie.hasStreaming,
    streamingServices: movie.streamingServices || []
});
    saveMovies(movies);
    return true;
}
function deleteMovie(id){
    const movies = getMovies().filter(movie => movie.id !== id);
    saveMovies(movies);
    // Also take it out of every list
    saveLists(getLists().map(list => ({
        ...list,
        movieIds: list.movieIds.filter(movieId => movieId !== id)
    })));
}
// LISTS (stored separately; they only keep movie ids)
const LISTS_KEY = "paulaPlusLists";
function getLists(){
    return JSON.parse(localStorage.getItem(LISTS_KEY) || "[]");
}
function saveLists(lists){
    localStorage.setItem(LISTS_KEY, JSON.stringify(lists));
}
function createList(name){
    const list = { id: Date.now().toString(), name, movieIds: [] };
    saveLists([...getLists(), list]);
    return list;
}
function renameList(id, name){
    saveLists(getLists().map(list =>
        list.id === id ? { ...list, name } : list
    ));
}
function deleteList(id){
    saveLists(getLists().filter(list => list.id !== id));
}
function addMovieToList(listId, movieId){
    saveLists(getLists().map(list =>
        list.id === listId && !list.movieIds.includes(movieId)
            ? { ...list, movieIds: [...list.movieIds, movieId] }
            : list
    ));
}
function removeMovieFromList(listId, movieId){
    saveLists(getLists().map(list =>
        list.id === listId
            ? { ...list, movieIds: list.movieIds.filter(id => id !== movieId) }
            : list
    ));
}
const STREAMING_KEY =
    "paulaStreamingServices";
function getStreamingServices(){
    return JSON.parse(
        localStorage.getItem(
            STREAMING_KEY
        ) || "[]"
    );
}
function saveStreamingServices(
    services
){
    localStorage.setItem(
        STREAMING_KEY,
        JSON.stringify(services)
    );
}