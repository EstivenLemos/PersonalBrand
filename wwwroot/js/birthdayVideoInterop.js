// wwwroot/js/birthdayVideoInterop.js
// Encapsula la carga de la API de YouTube y controla un player embebido.
// API:
//   birthdayVideoInterop.init(elementId, videoId) -> Promise (inicializa / carga video, autoplay muted)
//   birthdayVideoInterop.unmuteAndPlay() -> unmute + play
//   birthdayVideoInterop.mute() -> mute
//   birthdayVideoInterop.stop() -> stop
(function () {
    let player = null;
    let ytReadyPromise = null;

    // Cargar la API de YouTube si no está cargada; retorna una Promise que se resuelve cuando está lista
    function loadYTApi() {
        if (window.YT && window.YT.Player) {
            return Promise.resolve();
        }
        if (ytReadyPromise) return ytReadyPromise;

        ytReadyPromise = new Promise((resolve) => {
            // Definimos el callback global que la API de YouTube invocará
            window.onYouTubeIframeAPIReady = function () {
                console.log("YouTube Iframe API ready");
                resolve();
            };
            // Insertar el script de la API
            const tag = document.createElement('script');
            tag.src = "https://www.youtube.com/iframe_api";
            tag.async = true;
            document.head.appendChild(tag);
        });

        return ytReadyPromise;
    }

    // Crear o cargar el player en el elemento proporcionado
    function createPlayer(elementId, videoId) {
        return loadYTApi().then(() => {
            console.log("Initializing YouTube player", elementId, videoId);
            // Si ya existe un player, carga el nuevo video o reemplaza
            if (player) {
                try {
                    // Si el player ya existe en el mismo contenedor, intenta cargar el videoId
                    player.loadVideoById(videoId);
                    return;
                } catch (e) {
                    // si falla, destruimos y recreamos
                    try { player.destroy(); } catch (_) { }
                    player = null;
                }
            }

            player = new YT.Player(elementId, {
                height: '360',
                width: '640',
                videoId: videoId,
                playerVars: {
                    'autoplay': 1,
                    'controls': 1,
                    'mute': 1,         // importante: autoplay suele requerir mute
                    'rel': 0,
                    'playsinline': 1,
                    'enablejsapi': 1
                },
                events: {
                    'onReady': function (event) {
                        try {
                            // reproducir en mute de inmediato; algunos browsers bloquean si no está muted
                            event.target.mute();
                            // intentar reproducir; si el browser lo impide se ignorará el error
                            event.target.playVideo();
                        } catch (err) {
                            console.warn("Play attempt blocked or failed:", err);
                        }
                    },
                    'onError': function (err) {
                        console.error("YouTube Player error:", err);
                    }
                }
            });
        });
    }

    function init(elementId, videoId) {
        elementId = elementId || "birthdayPlayer";
        videoId = videoId || "Zh6ofSFA06M"; // default video id si no se pasa
        return createPlayer(elementId, videoId)
            .then(() => {
                console.log("birthdayVideoInterop.init: done");
            })
            .catch(err => {
                console.error("birthdayVideoInterop.init error:", err);
            });
    }

    function unmuteAndPlay() {
        if (player && typeof player.unMute === "function") {
            try {
                player.unMute();
                player.playVideo();
                console.log("birthdayVideoInterop: unmuted and play");
            } catch (e) {
                console.warn("unmuteAndPlay failed:", e);
            }
        } else {
            console.warn("birthdayVideoInterop: player not initialized yet");
        }
    }

    function mute() {
        if (player && typeof player.mute === "function") {
            try { player.mute(); } catch (e) { console.warn(e); }
        }
    }

    function stop() {
        if (player && typeof player.stopVideo === "function") {
            try { player.stopVideo(); } catch (e) { console.warn(e); }
        }
    }

    // Exponer funciones
    window.birthdayVideoInterop = {
        init: init,
        unmuteAndPlay: unmuteAndPlay,
        mute: mute,
        stop: stop
    };
})();
