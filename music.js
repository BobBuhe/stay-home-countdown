(() => {
    const firstMusic = document.getElementById('background-music');
    const secondMusic = document.getElementById('chapter-two-music');
    const lock = document.querySelector('.lock');
    const anchor = document.querySelector('.lock-anchor');
    const tracks = [firstMusic, secondMusic];
    const secondIntroVolume = 0.015;
    const fullVolume = 0.32;
    const secondFadeMs = 6500;
    const secondAct = () => lock.dataset.chapterMusic === 'fade-in' || anchor.classList.contains('chapter-unlocked');
    const ending = () => lock.open && lock.dataset.state === 'open' && !secondAct();
    const currentTrack = () => secondAct() ? secondMusic : firstMusic;
    const targetVolume = () => lock.open && !secondAct() ? 0.13 : fullVolume;
    let frame;
    let selectedTrack;

    function selectTrack() {
        const music = currentTrack();
        if (selectedTrack !== music) {
            cancelAnimationFrame(frame);
            tracks.filter(track => track !== music).forEach(track => track.pause());
            selectedTrack = music;
            if (music === secondMusic) {
                music.volume = secondIntroVolume;
                music.currentTime = 0;
            }
        }
        return music;
    }

    function pauseTracks() {
        cancelAnimationFrame(frame);
        tracks.forEach(track => track.pause());
    }

    function play() {
        const music = selectTrack();
        if (ending() || document.hidden || !music.getAttribute('src') || !music.paused) return;
        cancelAnimationFrame(frame);
        if (music !== secondMusic) music.volume = targetVolume();
        // Browsers can require a user gesture before the first audible playback.
        music.play().then(() => {
            if (selectedTrack === music) adjustVolume();
        }).catch(() => {});
    }

    function adjustVolume() {
        cancelAnimationFrame(frame);
        const music = selectTrack();
        if (ending() || document.hidden || !music.getAttribute('src')) {
            pauseTracks();
            return;
        }
        if (music.paused) {
            play();
            return;
        }
        const from = music.volume;
        const to = targetVolume();
        if (Math.abs(to - from) < .001) {
            music.volume = to;
            return;
        }
        const duration = music === secondMusic
            ? Math.max(100, secondFadeMs * Math.abs(to - from) / (fullVolume - secondIntroVolume))
            : 400;
        const start = performance.now();
        function fade(now) {
            if (music.paused || document.hidden || music !== selectedTrack) return;
            const progress = Math.min(1, Math.max(0, (now - start) / duration));
            music.volume = from + (to - from) * progress;
            if (progress < 1) frame = requestAnimationFrame(fade);
        }
        frame = requestAnimationFrame(fade);
    }

    tracks.forEach(track => { track.volume = targetVolume(); });
    new MutationObserver(adjustVolume).observe(lock, {attributeFilter: ['open', 'data-state', 'data-chapter-music']});
    new MutationObserver(adjustVolume).observe(anchor, {attributeFilter: ['class']});
    document.addEventListener('click', play);
    document.addEventListener('keydown', play);
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) pauseTracks();
        else adjustVolume();
    });
    window.addEventListener('pagehide', pauseTracks);
    window.addEventListener('pageshow', adjustVolume);
    adjustVolume();
})();
