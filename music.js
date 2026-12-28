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
    let secondContext;
    let secondBuffer;
    let secondVoice;
    let secondGain;
    let secondStartedAt = 0;
    let secondOffset = 0;
    let secondLevel = secondIntroVolume;
    let startingSecond = false;

    document.addEventListener('chapter-audio-context', event => {
        if (secondContext) return;
        secondContext = event.detail;
        secondBuffer = fetch(secondMusic.src).then(response => {
            if (!response.ok) throw new Error('Second-act music unavailable');
            return response.arrayBuffer();
        }).then(bytes => new Promise((resolve, reject) => secondContext.decodeAudioData(bytes, resolve, reject)))
            .catch(() => null);
    });

    function pauseSecondVoice() {
        if (!secondVoice) return;
        secondLevel = secondGain.gain.value;
        secondOffset = (secondOffset + Math.max(0, secondContext.currentTime - secondStartedAt)) % secondVoice.buffer.duration;
        secondVoice.stop();
        secondVoice.disconnect();
        secondGain.disconnect();
        secondVoice = null;
        secondGain = null;
    }

    async function playSecondVoice() {
        if (startingSecond || secondVoice) return;
        startingSecond = true;
        const buffer = await secondBuffer;
        startingSecond = false;
        if (!secondAct() || document.hidden || selectedTrack !== secondMusic) return;
        if (!buffer || secondContext.state !== 'running') {
            secondBuffer = null;
            play();
            return;
        }
        try {
            secondVoice = secondContext.createBufferSource();
            secondGain = secondContext.createGain();
            secondVoice.buffer = buffer;
            secondVoice.loop = true;
            secondVoice.connect(secondGain).connect(secondContext.destination);
            secondStartedAt = secondContext.currentTime;
            secondGain.gain.setValueAtTime(secondLevel, secondStartedAt);
            const remaining = secondFadeMs / 1000 * (fullVolume - secondLevel) / (fullVolume - secondIntroVolume);
            secondGain.gain.linearRampToValueAtTime(fullVolume, secondStartedAt + Math.max(0.01, remaining));
            secondVoice.start(secondStartedAt, secondOffset);
        } catch {
            secondVoice?.disconnect();
            secondGain?.disconnect();
            secondVoice = null;
            secondGain = null;
            secondBuffer = null;
            play();
        }
    }

    function selectTrack() {
        const music = currentTrack();
        if (selectedTrack !== music) {
            cancelAnimationFrame(frame);
            pauseSecondVoice();
            tracks.filter(track => track !== music).forEach(track => track.pause());
            selectedTrack = music;
            if (music === secondMusic) {
                music.volume = secondIntroVolume;
                music.currentTime = 0;
                secondLevel = secondIntroVolume;
                secondOffset = 0;
            }
        }
        return music;
    }

    function pauseTracks() {
        cancelAnimationFrame(frame);
        pauseSecondVoice();
        tracks.forEach(track => track.pause());
    }

    function play() {
        const music = selectTrack();
        if (ending() || document.hidden || !music.getAttribute('src')) return;
        if (music === secondMusic && secondBuffer && secondContext.state === 'running' && music.paused) {
            playSecondVoice();
            return;
        }
        if (!music.paused || secondVoice) return;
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
        if (secondVoice) return;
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
    for (const event of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) {
        document.addEventListener(event, play, {capture: true, passive: true});
    }
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) pauseTracks();
        else adjustVolume();
    });
    window.addEventListener('pagehide', () => {
        if (selectedTrack === firstMusic && firstMusic.currentTime > 0) {
            try {
                sessionStorage.setItem('nutr.site.resume', JSON.stringify({
                    at: Date.now(), time: firstMusic.currentTime
                }));
            } catch {}
        }
        pauseTracks();
    });
    window.addEventListener('pageshow', adjustVolume);
    adjustVolume();
})();
