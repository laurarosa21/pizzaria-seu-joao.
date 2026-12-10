
/*
    Durante o desenvolvimento local, deixe a URL vazia.

    Depois da publicação, substitua pela URL pública
    do backend, sem a barra no final.
*/

window.API_BASE_URL = "";

const fetchOriginal = window.fetch.bind(window);

window.fetch = function (recurso, opcoes) {
    if (
        typeof recurso === "string" &&
        recurso.startsWith("/api/")
    ) {
        recurso = window.API_BASE_URL + recurso;
    }

    return fetchOriginal(recurso, opcoes);
};
