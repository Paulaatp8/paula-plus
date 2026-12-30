const addButton = document.getElementById("addMovieButton");
const overlay = document.getElementById("modalOverlay");
const closeButton = document.getElementById("closeModal");
const modalSearch = document.getElementById("modalSearch");
const results = document.getElementById("searchResults");
const grid = document.getElementById("movieGrid");
const counter = document.getElementById("movieCounter");
const searchInput = document.getElementById("searchInput");
const deleteBanner = document.getElementById("deleteBanner");
const deleteText = document.getElementById("deleteText");
const confirmDelete = document.getElementById("confirmDelete");
const cancelDelete = document.getElementById("cancelDelete");
const moviePreviewOverlay = document.getElementById("moviePreviewOverlay");
const moviePreviewContent = document.getElementById("moviePreviewContent");
const platformFilter = document.getElementById("platformFilter");
const movieCounter = document.getElementById("movieCounter");
const releasedFilterBtn = document.getElementById("releasedFilterBtn");
const scrollTopButton = document.getElementById("scrollTopButton");
const randomMovieButton = document.getElementById("randomMovieButton");
const randomMovieModal = document.getElementById("randomMovieModal");
const randomMoviePoster = document.getElementById("randomMoviePoster");
const randomMovieTitle = document.getElementById("randomMovieTitle");
const randomMovieOverview = document.getElementById("randomMovieOverview");
const randomMovieStreaming = document.getElementById("randomMovieStreaming");
const closeRandomMovie = document.getElementById("closeRandomMovie");
const rerollMovie = document.getElementById("rerollMovie");
const settingsBtn = document.getElementById("settingsBtn")
const settingsModal = document.getElementById("settingsModal")
const servicesList = document.getElementById("servicesList")
const saveServicesBtn = document.getElementById("saveServices");
const closeSettings = document.getElementById("closeSettings");
let selectedServices = getStreamingServices();
const ALL_SERVICES = [
    "Netflix",
    "Amazon Prime Video",
    "Disney Plus",
    "Max",
    "SkyShowtime",
    "Movistar Plus+",
    "Filmin",
    "Apple TV Plus",
    "MUBI",
    "Rakuten TV"
];
let currentRandomMovie = null;
searchInput.placeholder = t("search");
modalSearch.placeholder = t("addMovie");
if(
    getStreamingServices()
        .length === 0
){
    saveStreamingServices([
        "Netflix",
        "Amazon Prime Video",
        "Disney Plus",
        "Max",
        "SkyShowtime",
        "Movistar Plus+",
        "Filmin",
        "MUBI",
        "Apple TV Plus"
    ]);
selectedServices =
    getStreamingServices();}
// "" = the order you added them
let sortMode = "";
let releasedOnly = false;
let selectedPlatform = "all";
const shownGenres = new Set();
const hiddenGenres = new Set();
let visibleMovies = [];
const sortBtn = document.getElementById("sortBtn");
const sortMenu = document.getElementById("sortMenu");
const genreBtn = document.getElementById("genreBtn");
const genreMenu = document.getElementById("genreMenu");
// null = main page. Remembered so changing language keeps you in the list.
let currentListId = sessionStorage.getItem("paulaCurrentList");
let pendingAction = null;
const pageTitle = document.getElementById("pageTitle");
const listActions = document.getElementById("listActions");
const listsBtn = document.getElementById("listsBtn");
const listsMenu = document.getElementById("listsMenu");
const newListBtn = document.getElementById("newListBtn");
const newListForm = document.getElementById("newListForm");
const newListName = document.getElementById("newListName");
const listButtons = document.getElementById("listButtons");
const backToAllBtn = document.getElementById("backToAllBtn");
const addToListBtn = document.getElementById("addToListBtn");
const deleteListBtn = document.getElementById("deleteListBtn");
const listPickerOverlay = document.getElementById("listPickerOverlay");
const listPickerSearch = document.getElementById("listPickerSearch");
const listPickerResults = document.getElementById("listPickerResults");
function getCurrentList(){
    return getLists().find(list => list.id === currentListId) || null;
}
// Movies of the page you are on (main page or a list)
function getPageMovies(){
    const list = getCurrentList();
    const movies = getMovies();
    return list
        ? movies.filter(movie => list.movieIds.includes(movie.id))
        : movies;
}
function movieTitleOf(movie){
    return (getCurrentLanguage() === "es"
        ? movie.title_es || movie.title_en
        : movie.title_en || movie.title_es) || movie.title || "";
}
function askConfirm(text, buttonText, action){
    pendingAction = action;
    deleteText.textContent = text;
    confirmDelete.textContent = buttonText;
    deleteBanner.classList.remove("hidden");
}
function openSettings(){
    servicesList.innerHTML = "";
    ALL_SERVICES.forEach(service => {
        servicesList.innerHTML += `
            <label class="serviceOption">
                <input
                    type="checkbox"
                    value="${service}"
                    ${
                        selectedServices.includes(
                            service
                        )
                        ? "checked"
                        : ""
                    }
                >
                ${service}
            </label>
        `;
    });
    settingsModal.classList.remove(
        "hidden"
    );
}
function closeSettingsModal(){
    settingsModal.classList.add(
    "hidden"
);
}
closeSettings.addEventListener(
    "click",
    closeSettingsModal
);
settingsModal.addEventListener(
    "click",
    (e) => {
        if(
            e.target === settingsModal
        ){
            closeSettingsModal();
        }
    }
);
    function populatePlatformFilter(){
    platformFilter.innerHTML = `
        <option value="all">
    ${t("allMovies")}
</option>
<option value="subscriptions">
    ${t("myPlatforms")}
</option>
    `;
    selectedServices.forEach(service => {
        platformFilter.innerHTML += `
            <option value="${service}">
                ${service}
            </option>
        `;
    });
}
// OPEN MODAL
addButton.onclick = () => {
    overlay.classList.remove("hidden");
    overlay.classList.add("show");
    modalSearch.focus();
};
// CLOSE MODAL
function closeModal(){
    overlay.classList.remove("show");
    overlay.classList.add("hidden");
    modalSearch.value="";
    results.innerHTML="";
}
closeButton.onclick = closeModal;
overlay.onclick = e => {
    if(e.target === overlay){
        closeModal();
    }
};
// SEARCH TMDB
let timer;
modalSearch.addEventListener("input",()=>{
    clearTimeout(timer);
    timer=setTimeout(search,350);
});
async function search(){
    const query=modalSearch.value.trim();
    if(query.length < 2){
        results.innerHTML="";
        return;
    }
    const movies = await searchMovies(query);
    renderResults(movies);
}
// SEARCH RESULTS
async function getMovieBothLanguages(movieId){
    const [es, en] = await Promise.all([
        fetch(
            `https://api.themoviedb.org/3/movie/${movieId}?language=es-ES`,
            {
                headers:{
                    Authorization:`Bearer ${CONFIG.TMDB_TOKEN}`,
                    "Content-Type":"application/json"
                }
            }
        ).then(r => r.json()),
        fetch(
            `https://api.themoviedb.org/3/movie/${movieId}?language=en-US`,
            {
                headers:{
                    Authorization:`Bearer ${CONFIG.TMDB_TOKEN}`,
                    "Content-Type":"application/json"
                }
            }
        ).then(r => r.json())
    ]);
    return { es, en };
}
function renderResults(movies){
    results.innerHTML="";
    movies.forEach(movie=>{
        const card=document.createElement("div");
        card.className="search-card";
        const poster = movie.poster_path
        ? `https://image.tmdb.org/t/p/w342${movie.poster_path}`
        : "https://placehold.co/90x135/222/888?text=No+Poster";
        card.innerHTML=`
        <img src="${poster}">
        <div class="search-info">
            <h3>${movie.title}</h3>
            <p>${movie.release_date?.slice(0,4) || t("Unknown year")}</p>
        </div>
        `;
        card.onclick = async () => {
   const providers =
    await getWatchProviders(
        movie.id
    );
    const allowedServices = [
    "Netflix",
    "Amazon Prime Video",
    "Disney Plus",
    "Max",
    "SkyShowtime",
    "Movistar Plus+",
    "Filmin",
    "Apple TV Plus",
    "MUBI"
];
const availableServices =
    providers?.flatrate?.filter(
        service =>
            allowedServices.includes(
                service.provider_name
            )
    ) || [];
const hasStreaming =
    availableServices.length > 0;
    const translations =
    await getMovieBothLanguages(
        movie.id
    );
    const added = addMovie({
    ...movie,
    title_es:
        translations.es.title,
    title_en:
        translations.en.title,
    overview_es:
        translations.es.overview,
    overview_en:
        translations.en.overview,
    hasStreaming,
    streamingServices:
        availableServices.map(
            service =>
                service.provider_name
        )
});
    if(!added){
        alert(t("duplicateMovie"));
        return;
    }
    closeModal();
    renderWatchlist();

};
        results.appendChild(card);
    });
}
// MAIN WATCHLIST
function renderWatchlist(){
    const list = getCurrentList();
    let movies = getPageMovies();
    const query = searchInput.value.trim().toLowerCase();
    if(query){
        movies = movies.filter(movie =>
            (movie.title_es || "").toLowerCase().includes(query) ||
            (movie.title_en || "").toLowerCase().includes(query)
        );
    }
    pageTitle.textContent = list ? list.name : "My private cinema.";
    listActions.classList.toggle("hidden", !list);
    addButton.classList.toggle("hidden", !!list);
    // Show: any of the chosen genres. Hide: none of the hidden ones.
    if(shownGenres.size){
        movies = movies.filter(movie =>
            movie.genre_ids?.some(id => shownGenres.has(id))
        );
    }
    movies = movies.filter(movie =>
        !movie.genre_ids?.some(id => hiddenGenres.has(id))
    );
    if(releasedOnly){
    const today = new Date();
    movies = movies.filter(movie =>
        movie.release_date &&
        new Date(movie.release_date) <= today
    );
}
    if(selectedPlatform === "subscriptions"){
    movies = movies.filter(
        movie =>
            movie.streamingServices?.some(
                service =>
                    selectedServices.includes(
                        service
                    )
            )
    );
}
else if(selectedPlatform !== "all"){

    movies = movies.filter(
        movie =>
            movie.streamingServices?.includes(
                selectedPlatform
            )
    );

}
    const byTitle = (a,b) => movieTitleOf(a).localeCompare(movieTitleOf(b));
    // Movies without a date go last either way
    const byDate = direction => (a,b) =>
        !a.release_date ? (b.release_date ? 1 : 0)
        : !b.release_date ? -1
        : direction * a.release_date.localeCompare(b.release_date);
    const sorters = {
        releaseOld: byDate(1),
        releaseNew: byDate(-1),
        titleAZ: byTitle,
        titleZA: (a,b) => byTitle(b,a)
    };
    if(sortMode) movies.sort(sorters[sortMode]);
    visibleMovies = movies;
    movieCounter.textContent =
movies.length === 1
    ? `1 ${t("movie")}`
    : `${movies.length} ${t("movies")}`;
    renderMovieGrid(movies);
} 
settingsBtn.addEventListener(
    "click",
    openSettings
);
saveServicesBtn.addEventListener(
    "click",
    () => {
        selectedServices = [
            ...document.querySelectorAll(
                "#servicesList input:checked"
            )
        ].map(
            checkbox =>
                checkbox.value
        );
        saveStreamingServices(
            selectedServices
        );
        selectedPlatform = "all";
platformFilter.value =
    "all";
        populatePlatformFilter();
        settingsModal.classList.add(
            "hidden"
        );
        renderWatchlist();
    }
);
releasedFilterBtn.addEventListener("click", () => {
    releasedOnly = !releasedOnly;
    if(releasedOnly){releasedFilterBtn.textContent = `✓ ${t("releasedOnly")}`;
        releasedFilterBtn.classList.add("active");
    }else{releasedFilterBtn.textContent = t("releasedOnly");
        releasedFilterBtn.classList.remove("active");}
    renderWatchlist();
});
function renderMovieGrid(movies){
    grid.innerHTML = "";
    if(movies.length === 0){
        const emptyKey = getPageMovies().length
            ? "noResults"
            : currentListId ? "emptyList" : "emptyState";
        grid.innerHTML = `
            <div class="empty-state">
                ${t(emptyKey)}
            </div>
        `;
        return;
    }
    movies.forEach(movie => {
        const poster = movie.poster_path
            ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
            : "https://placehold.co/500x750/222/888?text=No+Poster";
        const card = document.createElement("div");
        card.dataset.backdrop =
    movie.backdrop_path
    ? `https://image.tmdb.org/t/p/w1280${movie.backdrop_path}`
    : "";
        card.className = "movie-card";
        card.dataset.id = movie.id;
        card.innerHTML = `
            <img
                class="movie-poster"
                src="${poster}"
                loading="lazy"
            >
            <div class="movieNoise"></div>
            <div class="movieSynopsis">
    ${(
    getCurrentLanguage() === "es"
        ? (movie.overview_es || movie.overview || t("noSynopsis"))
        : (movie.overview_en || movie.overview || t("noSynopsis"))
).slice(0,240)}
${(
    (
        getCurrentLanguage() === "es"
            ? (movie.overview_es || movie.overview)
            : (movie.overview_en || movie.overview)
    )?.length > 240
        ? "..."
        : ""
)}
</div>
            <div class="movie-gradient">
                <h3>${
    getCurrentLanguage() === "es"
        ? (movie.title_es || movie.title)
        : (movie.title_en || movie.title)
}</h3>
                <p>
                    ${movie.release_date?.slice(0,4) || ""}
                </p>
                <div class="genres">
    ${(movie.genre_ids || []).slice(0,2).map(id => getGenreNames()[id]).filter(Boolean).join(" • ")}
</div>
            </div>
            <button type="button" class="cardListButton" title="${t("movieLists")}" aria-label="${t("movieLists")}">
                +
            </button>
            <button class="deleteButton">
                ✕
            </button>
        `;
        card.querySelector(".cardListButton").onclick = (e) => {
            e.stopPropagation();
            openMovieLists(movie);
        };
        card.querySelector(".deleteButton").onclick = (e) => {
            e.stopPropagation();
            const list = getCurrentList();
            if(list){
                askConfirm(
                    `${t("removeMovie")} "${movieTitleOf(movie)}" ${t("fromList")}`,
                    t("removeMovie"),
                    () => removeMovieFromList(list.id, movie.id)
                );
            }else{
                askConfirm(
                    `${t("removeMovie")} "${movieTitleOf(movie)}" from Paula+?`,
                    t("deleteWord"),
                    () => deleteMovie(movie.id)
                );
            }
        };
card.addEventListener("click", () => {
    openMoviePreview(movie);
});
card.addEventListener(
    "mouseenter",
    () => {
        if(!card.dataset.backdrop) return;
        document.body.style.setProperty(
            "--active-backdrop",
            `url(${card.dataset.backdrop})`
        );
        document.body.style.setProperty(
            "--backdrop-opacity",
            ".14"
        );
        document.body.classList.add(
            "movie-background-active"
        );
    }
);
card.addEventListener(
    "mouseleave",
    () => {
        document.body.classList.remove(
            "movie-background-active"
        );
    }
);
        grid.appendChild(card);
    });
}
// WATCHLIST SEARCH
searchInput.addEventListener("input", renderWatchlist);
confirmDelete.onclick = () => {
    if(!pendingAction) return;
    pendingAction();
    pendingAction = null;
    deleteBanner.classList.add("hidden");
    renderWatchlist();
};
async function openMoviePreview(movie){
    moviePreviewOverlay.classList.remove("hidden");
    const [trailer, details] = await Promise.all([
    getTrailer(movie.id),
    getMovieDetails(movie.id)
]);
const runtime =
    details.runtime
        ? `${details.runtime} min`
        : t("unknownRuntime");
const genres =
    details.genres
        ?.slice(0,3)
        .map(g => g.name)
        .join(" • ")
    || t("unknownGenre");
const year =
    details.release_date
        ? details.release_date.slice(0,4)
        : t("unknown");
const director =
    details.credits?.crew?.find(
        person => person.job === "Director"
    )?.name || t("unknown");
const cast =
    details.credits?.cast
        ?.slice(0,5)
        .map(actor => actor.name)
        .join(", ")
    || t("unknown");
    const streamingServices =
    movie.streamingServices?.join(" • ")
    || t("noStreaming");
    let trailerHTML = "";
    if(trailer){
        trailerHTML = `
            <iframe
                src="https://www.youtube.com/embed/${trailer.key}?autoplay=1&mute=1&controls=1&rel=0&cc_load_policy=1&cc_lang_pref=${getCurrentLanguage()}"
                allow="autoplay"
                allowfullscreen
            ></iframe>
        `;
    }
    moviePreviewContent.innerHTML = `
        <button id="closePreview">
            ✕
        </button>
        <div class="previewTrailer">
            ${trailerHTML}
        </div>
        <div class="previewInfo">
    <h1>${details.title}</h1>
    <div class="previewMeta">
        <span>${year}</span>
        <span>${runtime}</span>
        <span>${genres}</span>
    </div>
   <p class="director">
    <strong>${t("director")}:</strong>
    ${director}
</p>
<p class="cast">
    <strong>${t("cast")}:</strong>
    ${cast}
</p>
<p class="streaming">
    ${streamingServices}
</p>
<p class="overview">
    ${details.overview || t("noOverview")}
</p>
</div>
    `;
    document
        .getElementById("closePreview")
        .onclick = closeMoviePreview;
}
function closeMoviePreview(){
    moviePreviewOverlay.classList.add("hidden");
    moviePreviewContent.innerHTML = "";
}
moviePreviewOverlay.addEventListener("click", (e) => {
    if(e.target === moviePreviewOverlay){
        closeMoviePreview();
    }
});
cancelDelete.onclick = () => {
    pendingAction = null;
    deleteBanner.classList.add("hidden");
};
document.addEventListener("keydown", (e) => {
    if(e.key !== "Escape") return;
    closeFilterMenus();
    if(!listsMenu.classList.contains("hidden")){
        closeListsMenu();
        return;
    }
    if(!movieListsOverlay.classList.contains("hidden")){
        closeMovieLists();
        return;
    }
    if(!listPickerOverlay.classList.contains("hidden")
        && moviePreviewOverlay.classList.contains("hidden")){
        closeListPicker();
        return;
    }
    // Movie preview
    if(!moviePreviewOverlay.classList.contains("hidden")){
        closeMoviePreview();
        return;
    }
    // Add movie modal
    if(overlay.classList.contains("show")){
        closeModal();
        return;
    }
    // Random movie modal
    if(randomMovieModal.classList.contains("show")){
        randomMovieModal.classList.remove("show");
        return;
    }
    if(
    !settingsModal.classList.contains("hidden")){
    closeSettingsModal();
    return;
}
});
renderWatchlist();
window.addEventListener("scroll", () => {
    if(window.scrollY > 400){
        scrollTopButton.classList.add(
            "show"
        );
    }else{
        scrollTopButton.classList.remove(
            "show"
        );
    }
});
scrollTopButton.addEventListener(
    "click",
    () => {
        window.scrollTo({
            top:0,
            behavior:"smooth"
        });
    }
);
async function showRandomMovie(){
    const today = new Date();
const movies = visibleMovies.filter(
    movie =>
        movie.release_date &&
        new Date(movie.release_date) <= today
);
const movie =
    movies[
        Math.floor(
            Math.random() *
            movies.length
        )
    ];
currentRandomMovie = movie;
    if(movies.length === 0) return;
        const backdrop =
    movie.backdrop_path
        ? `https://image.tmdb.org/t/p/w780${movie.backdrop_path}`
        : `https://image.tmdb.org/t/p/w500${movie.poster_path}`;
const randomMovieBackdrop =
    document.getElementById(
        "randomMovieBackdrop"
    );
randomMovieBackdrop.style.opacity = "0";
const img = new Image();
img.onload = () => {
    randomMovieBackdrop.style.backgroundImage =
        `url(${backdrop})`;
    randomMovieTitle.textContent =
        getCurrentLanguage() === "es"
    ? movie.title_es
    : movie.title_en;
    randomMovieOverview.textContent =
        getCurrentLanguage() === "es"
    ? movie.overview_es
    : movie.overview_en ||
        t("noSynopsis");
    if(movie.streamingServices?.length){
        randomMovieStreaming.textContent =
            `${t("watchOn")} ${
                movie.streamingServices.join(
                    " • "
                )
            }`;
    }else{
        randomMovieStreaming.textContent =
            "";
    }
    requestAnimationFrame(() => {
        randomMovieBackdrop.style.opacity =
            "1";
    });
};
img.src = backdrop;
    randomMovieModal.classList.add(
        "show"
    );
}
async function refreshStreamingAvailability(){
    const UPDATE_INTERVAL = 24 * 60 * 60 * 1000;
    const LAST_UPDATE_KEY = "paulaPlusLastStreamingUpdate";
    const lastUpdate = Number(
        localStorage.getItem(LAST_UPDATE_KEY)
    ) || 0;
    // Actualizar como máximo una vez cada 24 horas
    if(Date.now() - lastUpdate < UPDATE_INTERVAL){
        console.log("Streaming services are up to date.");
        return;
    }
    const movies = getMovies();
    if(movies.length === 0) return;
    const allowedServices = [
        "Netflix",
        "Amazon Prime Video",
        "Disney Plus",
        "Max",
        "SkyShowtime",
        "Movistar Plus+",
        "Filmin",
        "Apple TV Plus",
        "MUBI",
        "Rakuten TV"
    ];
    let updated = 0;
    let errors = 0;
    console.log("Updating streaming availability...");
    for(const movie of movies){
        try{
            const providers = await getWatchProviders(movie.id);
            const availableServices =
                providers?.flatrate?.filter(service =>
                    allowedServices.includes(service.provider_name)
                ) || [];
            movie.streamingServices = availableServices.map(
                service => service.provider_name
            );
            movie.hasStreaming =
                movie.streamingServices.length > 0;
            updated++;
            // Guardar los cambios de cada película
            // Re-read first, so movies added or deleted meanwhile are kept
            saveMovies(getMovies().map(saved =>
                saved.id === movie.id
                    ? { ...saved,
                        streamingServices: movie.streamingServices,
                        hasStreaming: movie.hasStreaming }
                    : saved
            ));
            console.log(
                `${updated}/${movies.length}`,
                movie.title_es || movie.title,
                movie.streamingServices
            );
        }catch(error){
            errors++;
            console.error(
                "Could not update:",
                movie.title_es || movie.title,
                error
            );
        }
        // Pequeña pausa entre peticiones
        await new Promise(resolve =>
            setTimeout(resolve, 150)
        );
    }
    // Solo registrar la fecha si todas las consultas han funcionado
    if(errors === 0){
        localStorage.setItem(
            LAST_UPDATE_KEY,
            Date.now().toString()
        );
    }
    renderWatchlist();
    console.log(
        `Streaming update finished. ${updated} updated, ${errors} errors.`
    );
}
randomMovieButton.addEventListener(
    "click",
    showRandomMovie
);
rerollMovie.addEventListener(
    "click",
    showRandomMovie
);
// Clicking the banner goes to that movie's card (the title still opens the trailer)
document.getElementById("randomMovieBackdrop").addEventListener("click", e => {
    if(!currentRandomMovie) return;
    if(e.target.closest("#rerollMovie, #closeRandomMovie, #randomMovieTitle")) return;
    randomMovieModal.classList.remove("show");
    const card = grid.querySelector(`[data-id="${currentRandomMovie.id}"]`);
    if(!card) return;
    card.scrollIntoView({ behavior:"smooth", block:"center" });
    card.classList.add("highlight");
    setTimeout(() => card.classList.remove("highlight"), 2500);
});
randomMovieTitle.addEventListener(
    "click",
    () => {
        if(!currentRandomMovie) return;
        randomMovieModal.classList.remove(
            "show"
        );
        openMoviePreview(
            currentRandomMovie
        );
    }
);
closeRandomMovie.addEventListener(
    "click",
    () => {
        randomMovieModal.classList.remove(
            "show"
        );
    }
);
platformFilter.addEventListener(
    "change",
    () => {
        selectedPlatform =
            platformFilter.value;
        renderWatchlist();
    }
);
function t(key){
    return LANGUAGES[
        getCurrentLanguage()
    ][key];
}
function applyTranslations(){
    searchInput.placeholder =
        t("search");
    modalSearch.placeholder =
        t("addMovie");
    if(!releasedOnly){
        releasedFilterBtn.textContent =
            t("releasedOnly");
    }
    document.getElementById(
    "settingsTitle"
).textContent =
    t("myStreamingServices");
    saveServicesBtn.textContent =
    t("save");
}
// LISTS
function openList(id){
    currentListId = id;
    if(id) sessionStorage.setItem("paulaCurrentList", id);
    else sessionStorage.removeItem("paulaCurrentList");
    searchInput.value = "";
    pendingAction = null;
    deleteBanner.classList.add("hidden");
    closeListsMenu();
    renderWatchlist();
    window.scrollTo({ top:0 });
}
function renderListButtons(){
    listButtons.innerHTML = "";
    getLists().forEach(list => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = list.name;
        button.classList.toggle("active", list.id === currentListId);
        button.onclick = () => openList(list.id);
        listButtons.appendChild(button);
    });
}
function closeListsMenu(){
    listsMenu.classList.add("hidden");
    newListForm.classList.add("hidden");
    newListForm.reset();
    listsBtn.setAttribute("aria-expanded", "false");
}
listsBtn.onclick = () => {
    closeFilterMenus();
    if(!listsMenu.classList.contains("hidden")){
        closeListsMenu();
        return;
    }
    renderListButtons();
    listsMenu.classList.remove("hidden");
    listsBtn.setAttribute("aria-expanded", "true");
};
document.addEventListener("click", e => {
    if(!e.target.closest(".listsDropdown")) closeListsMenu();
});
newListBtn.onclick = () => {
    newListForm.classList.remove("hidden");
    newListName.focus();
};
newListForm.addEventListener("submit", e => {
    e.preventDefault();
    const name = newListName.value.trim();
    if(name) openList(createList(name).id);
});
backToAllBtn.onclick = () => openList(null);
deleteListBtn.onclick = () => {
    const list = getCurrentList();
    if(!list) return;
    askConfirm(
        `${t("deleteList")} "${list.name}"?`,
        t("deleteWord"),
        () => {
            deleteList(list.id);
            currentListId = null;
            sessionStorage.removeItem("paulaCurrentList");
        }
    );
};
// ADD TO LIST (only movies already on the main page)
function renderListPicker(){
    const list = getCurrentList();
    if(!list) return;
    const query = listPickerSearch.value.trim().toLowerCase();
    const movies = getMovies().filter(movie =>
        `${movie.title_es || ""}\n${movie.title_en || ""}`
            .toLowerCase()
            .includes(query)
    );
    listPickerResults.innerHTML = movies.length ? "" : `<p>${t("noResults")}</p>`;
    movies.forEach(movie => {
        const added = list.movieIds.includes(movie.id);
        const card = document.createElement("button");
        card.type = "button";
        card.className = "search-card";
        card.disabled = added;
        const poster = movie.poster_path
            ? `https://image.tmdb.org/t/p/w342${movie.poster_path}`
            : "https://placehold.co/90x135/222/888?text=No+Poster";
        card.innerHTML = `
            <img src="${poster}" alt="" loading="lazy">
            <div class="search-info">
                <h3></h3>
                <p>${movie.release_date?.slice(0,4) || ""}</p>
                <p>${added ? t("added") : ""}</p>
            </div>
        `;
        card.querySelector("h3").textContent = movieTitleOf(movie);
        card.onclick = () => {
            addMovieToList(list.id, movie.id);
            renderListPicker();
            renderWatchlist();
        };
        listPickerResults.appendChild(card);
    });
}
function closeListPicker(){
    listPickerOverlay.classList.add("hidden");
}
addToListBtn.onclick = () => {
    listPickerSearch.value = "";
    renderListPicker();
    listPickerOverlay.classList.remove("hidden");
    listPickerSearch.focus();
};
listPickerSearch.addEventListener("input", renderListPicker);
document.getElementById("closeListPicker").onclick = closeListPicker;
listPickerOverlay.onclick = e => {
    if(e.target === listPickerOverlay) closeListPicker();
};
// ADD TO LIST FROM A MOVIE CARD
const movieListsOverlay = document.getElementById("movieListsOverlay");
const movieListsOptions = document.getElementById("movieListsOptions");
const movieListsForm = document.getElementById("movieListsForm");
const movieListsNewName = document.getElementById("movieListsNewName");
let listsMovie = null;
function renderMovieLists(){
    const lists = getLists();
    movieListsOptions.innerHTML = lists.length ? "" : `<p>${t("noLists")}</p>`;
    lists.forEach(list => {
        const label = document.createElement("label");
        label.className = "serviceOption";
        const box = document.createElement("input");
        box.type = "checkbox";
        box.checked = list.movieIds.includes(listsMovie.id);
        box.onchange = () => {
            if(box.checked) addMovieToList(list.id, listsMovie.id);
            else removeMovieFromList(list.id, listsMovie.id);
            renderWatchlist();
        };
        label.append(box, list.name);
        movieListsOptions.appendChild(label);
    });
}
function openMovieLists(movie){
    listsMovie = movie;
    movieListsForm.reset();
    document.getElementById("movieListsName").textContent = movieTitleOf(movie);
    renderMovieLists();
    movieListsOverlay.classList.remove("hidden");
}
function closeMovieLists(){
    movieListsOverlay.classList.add("hidden");
}
movieListsForm.addEventListener("submit", e => {
    e.preventDefault();
    const name = movieListsNewName.value.trim();
    if(!name) return;
    addMovieToList(createList(name).id, listsMovie.id);
    movieListsForm.reset();
    renderMovieLists();
});
document.getElementById("closeMovieLists").onclick = closeMovieLists;
movieListsOverlay.onclick = e => {
    if(e.target === movieListsOverlay) closeMovieLists();
};
// RENAME LIST
const renameListBtn = document.getElementById("renameListBtn");
renameListBtn.onclick = () => {
    const list = getCurrentList();
    if(!list) return;
    const name = prompt(t("renameList"), list.name)?.trim();
    if(!name) return;
    renameList(list.id, name.slice(0,40));
    renderWatchlist();
};
function translateLists(){
    renameListBtn.textContent = t("renameList");
    document.getElementById("movieListsTitle").textContent = t("movieLists");
    movieListsNewName.placeholder = t("listName");
    document.getElementById("movieListsCreate").textContent = t("create");
    listsBtn.textContent = `${t("lists")} ▾`;
    newListBtn.textContent = t("newList");
    newListName.placeholder = t("listName");
    document.getElementById("createListBtn").textContent = t("create");
    backToAllBtn.textContent = t("backToAll");
    addToListBtn.textContent = t("addToList");
    deleteListBtn.textContent = t("deleteList");
    document.getElementById("listPickerTitle").textContent = t("addToList").replace("+ ", "");
    listPickerSearch.placeholder = t("searchMine");
}
// SORT AND GENRE DROPDOWNS
const SORT_MODES = ["", "releaseOld", "releaseNew", "titleAZ", "titleZA"];
function renderSortMenu(){
    sortMenu.innerHTML = "";
    SORT_MODES.forEach(mode => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "menuOption";
        button.textContent = t(mode || "addedOrder");
        button.classList.toggle("active", sortMode === mode);
        button.onclick = () => {
            // Clicking the active order again removes it
            sortMode = sortMode === mode ? "" : mode;
            updateDropdowns();
            renderWatchlist();
        };
        sortMenu.appendChild(button);
    });
}
function renderGenreMenu(){
    genreMenu.innerHTML = "";
    Object.entries(getGenreNames())
        .sort((a,b) => a[1].localeCompare(b[1]))
        .forEach(([key, name]) => {
            const id = Number(key);
            const row = document.createElement("div");
            row.className = "genreRow";
            const label = document.createElement("span");
            label.textContent = name;
            row.appendChild(label);
            [[shownGenres, hiddenGenres, "✓", "show"],
             [hiddenGenres, shownGenres, "✕", "hide"]].forEach(([own, other, icon, word]) => {
                const button = document.createElement("button");
                button.type = "button";
                button.textContent = icon;
                button.title = t(word);
                button.setAttribute("aria-label", `${t(word)}: ${name}`);
                button.setAttribute("aria-pressed", own.has(id));
                button.className = own.has(id) ? `toggle ${word}` : "toggle";
                button.onclick = () => {
                    if(!own.delete(id)){
                        own.add(id);
                        other.delete(id);
                    }
                    updateDropdowns();
                    renderWatchlist();
                };
                row.appendChild(button);
            });
            genreMenu.appendChild(row);
        });
    const clear = document.createElement("button");
    clear.type = "button";
    clear.className = "menuOption";
    clear.textContent = t("clear");
    clear.onclick = () => {
        shownGenres.clear();
        hiddenGenres.clear();
        updateDropdowns();
        renderWatchlist();
    };
    genreMenu.appendChild(clear);
}
function updateDropdowns(){
    // Keep the scroll position when the genre menu is redrawn
    const scroll = genreMenu.scrollTop;
    renderSortMenu();
    renderGenreMenu();
    genreMenu.scrollTop = scroll;
    sortBtn.textContent = `${sortMode ? t(sortMode) : t("sort")} ▾`;
    sortBtn.classList.toggle("active", !!sortMode);
    const count = shownGenres.size + hiddenGenres.size;
    genreBtn.textContent = `${t("genresLabel")}${count ? ` (${count})` : ""} ▾`;
    genreBtn.classList.toggle("active", count > 0);
}
const filterDropdowns = [[sortBtn, sortMenu], [genreBtn, genreMenu]];
function closeFilterMenus(){
    filterDropdowns.forEach(([button, menu]) => {
        menu.classList.add("hidden");
        button.setAttribute("aria-expanded", "false");
    });
}
filterDropdowns.forEach(([button, menu]) => {
    button.onclick = () => {
        const wasClosed = menu.classList.contains("hidden");
        closeFilterMenus();
        closeListsMenu();
        if(wasClosed){
            menu.classList.remove("hidden");
            button.setAttribute("aria-expanded", "true");
        }
    };
});
// composedPath still works after a menu has been redrawn
document.addEventListener("click", e => {
    if(!e.composedPath().some(el => el.classList?.contains("filterDropdown"))){
        closeFilterMenus();
    }
});
// Movies saved before this update have no genres: fetch them once
async function addMissingGenres(){
    for(const movie of getMovies().filter(m => !m.genre_ids)){
        try{
            const details = await getTranslatedMovie(movie.id);
            if(!details.genres) continue;
            // Re-read so nothing changed in the meantime is lost
            saveMovies(getMovies().map(saved =>
                saved.id === movie.id
                    ? { ...saved, genre_ids: details.genres.map(g => g.id) }
                    : saved
            ));
        }catch(error){
            console.error("Could not get genres:", movie.title_en, error);
        }
    }
    renderWatchlist();
}
translateLists();
updateDropdowns();
applyTranslations();
populatePlatformFilter();
renderWatchlist();
addMissingGenres();
refreshStreamingAvailability();