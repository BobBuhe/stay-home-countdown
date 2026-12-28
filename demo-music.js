(() => {
    const music = document.getElementById('demo-music');
    const toggle = document.getElementById('music-toggle');
    let enabled = true;
    music.volume = 0.32;
    try {
        enabled = sessionStorage.getItem('nutr.site.music') !== 'off';
        const resume = JSON.parse(sessionStorage.getItem('nutr.site.resume'));
        sessionStorage.removeItem('nutr.site.resume');
        if (enabled && resume && Date.now() - resume.at < 15000 && resume.time > 0) {
            music.currentTime = resume.time;
        }
    } catch {}
    music.autoplay = enabled && !document.hidden;
    function update(blocked = false) {
        toggle.setAttribute('aria-pressed', String(!music.paused));
        toggle.title = blocked && music.paused
            ? 'Браузер ждёт нажатия клавиши или касания, чтобы включить звук'
            : music.paused ? 'Включить музыку' : 'Выключить музыку';
    }
    function play() {
        if (enabled && !document.hidden && music.paused) {
            music.play().catch(error => update(error.name === 'NotAllowedError'));
        }
    }
    function pause() {
        music.autoplay = false;
        music.pause();
    }
    toggle.addEventListener('click', () => {
        enabled = music.paused;
        try { sessionStorage.setItem('nutr.site.music', enabled ? 'on' : 'off'); } catch {}
        if (enabled) play();
        else pause();
    });
    for (const event of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) {
        document.addEventListener(event, e => {
            if (!toggle.contains(e.target)) play();
        }, {capture: true, passive: true});
    }
    music.addEventListener('playing', () => update());
    music.addEventListener('pause', () => update());
    document.addEventListener('visibilitychange', () => document.hidden ? pause() : play());
    window.addEventListener('pagehide', pause);
    window.addEventListener('pageshow', play);
    update();
    play();
})();
