const LANGUAGES = {
    en: {
        search: "Search my watchlist...",
        addMovie: "Add movie...",
        noPoster: "No Poster",
        unknownYear: "Unknown year",
        duplicateMovie: "This movie is already in your watchlist.",
        sortAZ: "Sort A-Z",
        streamingOnly: "Streaming Only",
        releasedOnly: "Released Only",
        releaseDate: "Release Date",
        oldest: "↑ Oldest",
        newest: "↓ Newest",
        emptyState: "Click + to add your first film.",
        noSynopsis: "No synopsis available.",
        removeMovie: "Remove",
        director: "Director",
        cast: "Cast",
        unknownRuntime: "Unknown runtime",
        sort: "Sort",
        addedOrder: "Order added",
        titleAZ: "Title A-Z",
        titleZA: "Title Z-A",
        releaseOld: "Release: old to new",
        releaseNew: "Release: new to old",
        genresLabel: "Genres",
        show: "Show",
        hide: "Hide",
        clear: "Clear",
        unknownGenre: "Unknown genre",
        unknown: "Unknown",
        noOverview: "No overview available.",
        watchOn: "Watch on:",
        noStreaming: "Not available on your selected services",
        movie: "movie",
        movies: "movies",
        allMovies: "All Movies",
        myPlatforms: "My Platforms",
        myStreamingServices:
            "My Streaming",
        allGenres: "All Genres",
        lists: "Lists",
        newList: "+ New list",
        listName: "List name",
        create: "Create",
        backToAll: "← All movies",
        addToList: "+ Add to this list",
        searchMine: "Search my movies...",
        added: "✓ Added",
        deleteList: "Delete list",
        renameList: "Rename list",
        movieLists: "Add to list",
        noLists: "You have no lists yet.",
        deleteWord: "Delete",
        fromList: "from this list?",
        emptyList: "This list is empty. Use “+ Add to this list”.",
        noResults: "No movies match.",
        save: "Save"
    },
    es: {
        search: "Buscar en mi lista...",
        addMovie: "Añadir película...",
        noPoster: "Sin póster",
        unknownYear: "Año desconocido",
        duplicateMovie: "Esta película ya está en tu lista.",
        sortAZ: "Orden A-Z",
        releasedOnly: "Solo estrenadas",
        releaseDate: "Fecha",
        oldest: "↑ Más antiguas",
        newest: "↓ Más recientes",
        emptyState: "Pulsa + para añadir tu primera película.",
        noSynopsis: "Sinopsis no disponible.",
        removeMovie: "Eliminar",
        director: "Director",
        cast: "Reparto",
        unknownRuntime: "Duración desconocida",
        sort: "Ordenar",
        addedOrder: "Orden de añadido",
        titleAZ: "Título A-Z",
        titleZA: "Título Z-A",
        releaseOld: "Estreno: antiguas primero",
        releaseNew: "Estreno: nuevas primero",
        genresLabel: "Géneros",
        show: "Mostrar",
        hide: "Ocultar",
        clear: "Quitar filtros",
        unknownGenre: "Género desconocido",
        unknown: "Desconocido",
        noOverview: "Sin descripción disponible.",
        watchOn: "Dónde ver:",
        noStreaming: "No disponible en tus plataformas",
        movie: "película",
        movies: "películas",
        allMovies: "Todas las películas",
        myPlatforms: "Mis Platformas",
        myStreamingServices:
            "Mi Streaming",
        allGenres: "Todos los géneros",
        lists: "Listas",
        newList: "+ Nueva lista",
        listName: "Nombre de la lista",
        create: "Crear",
        backToAll: "← Todas las películas",
        addToList: "+ Añadir a esta lista",
        searchMine: "Buscar en mis películas...",
        added: "✓ Añadida",
        deleteList: "Eliminar lista",
        renameList: "Renombrar lista",
        movieLists: "Añadir a lista",
        noLists: "Todavía no tienes listas.",
        deleteWord: "Eliminar",
        fromList: "de esta lista?",
        emptyList: "Esta lista está vacía. Pulsa «+ Añadir a esta lista».",
        noResults: "Ninguna película coincide.",
        save: "Guardar"
    }
};
// Spanish genre names (English ones are in config.js)
const GENRES_ES = {
    28:"Acción", 12:"Aventura", 16:"Animación", 35:"Comedia", 80:"Crimen",
    99:"Documental", 18:"Drama", 10751:"Familia", 14:"Fantasía",
    36:"Historia", 27:"Terror", 10402:"Música", 9648:"Misterio",
    10749:"Romance", 878:"Ciencia ficción", 53:"Suspense",
    10752:"Bélica", 37:"Western", 10770:"Película de TV"
};
function getGenreNames(){
    return getCurrentLanguage() === "es"
        ? GENRES_ES
        : { ...GENRES, 10770:"TV Movie" };
}
function getCurrentLanguage(){
    return localStorage.getItem("paulaLanguage")
        || "en";
}
function setLanguage(lang){
    localStorage.setItem(
        "paulaLanguage",
        lang
    );
}
function getCurrentTMDbLanguage(){
    return getCurrentLanguage() === "es"
        ? "es-ES"
        : "en-US";
}
const englishBtn =
    document.getElementById(
        "englishBtn"
    );
const spanishBtn =
    document.getElementById(
        "spanishBtn"
    );
englishBtn.addEventListener(
    "click",
    () => {
        setLanguage("en");
        location.reload();
    }
);
spanishBtn.addEventListener(
    "click",
    () => {
        setLanguage("es");
        location.reload();
    }
);
function updateLanguageButtons(){
    const current =
        getCurrentLanguage();
    englishBtn.classList.remove(
        "active"
    );
    spanishBtn.classList.remove(
        "active"
    );
    if(current === "en"){
        englishBtn.classList.add(
            "active"
        );
    }else{
        spanishBtn.classList.add(
            "active"
        );
    }
}
updateLanguageButtons();