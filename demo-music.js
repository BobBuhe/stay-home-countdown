(() => {
    const music = document.getElementById('demo-music');
    const toggle = document.getElementById('music-toggle');
    let enabled = true;
    try { enabled = sessionStorage.getItem('nutr.site.music') !== 'off'; } catch {}
    music.volume = 0.32;
    function update() {
        toggle.setAttribute('aria-pressed', String(!music.paused));
    }
    function play() {
        if (enabled && !document.hidden && music.paused) music.play().catch(update);
    }
    toggle.addEventListener('click', () => {
        enabled = music.paused;
        try { sessionStorage.setItem('nutr.site.music', enabled ? 'on' : 'off'); } catch {}
        if (enabled) play();
        else music.pause();
    });
    for (const event of ['click', 'keydown']) {
        document.addEventListener(event, e => {
            if (!toggle.contains(e.target)) play();
        });
    }
    music.addEventListener('playing', update);
    music.addEventListener('pause', update);
    document.addEventListener('visibilitychange', () => document.hidden ? music.pause() : play());
    window.addEventListener('pagehide', () => music.pause());
    window.addEventListener('pageshow', play);
    play();
})();
