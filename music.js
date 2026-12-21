(() => {
    const music = document.getElementById('background-music');
    const lock = document.querySelector('.lock');
    const ending = () => lock.open && lock.dataset.state === 'open';
    const targetVolume = () => {
        if (!lock.open) return 0.32;
        return lock.dataset.state === 'open' ? 0 : 0.13;
    };
    music.volume = targetVolume();
    let frame;

    function adjustVolume() {
        cancelAnimationFrame(frame);
        if (ending()) {
            music.volume = 0;
            music.pause();
            return;
        }
        if (music.paused) {
            play();
            return;
        }
        const from = music.volume;
        const to = targetVolume();
        const start = performance.now();
        function fade(now) {
            const progress = Math.min(1, Math.max(0, (now - start) / 400));
            music.volume = from + (to - from) * progress;
            if (progress < 1) frame = requestAnimationFrame(fade);
        }
        frame = requestAnimationFrame(fade);
    }

    function play() {
        if (ending() || document.hidden || !music.paused) return;
        cancelAnimationFrame(frame);
        music.volume = targetVolume();
        // Browsers can require a user gesture before the first audible playback.
        music.play().catch(() => {});
    }

    new MutationObserver(adjustVolume).observe(lock, {attributeFilter: ['open', 'data-state']});
    document.addEventListener('click', play);
    document.addEventListener('keydown', play);
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) music.pause();
        else play();
    });
    window.addEventListener('pagehide', () => music.pause());
    window.addEventListener('pageshow', play);
    play();
})();
