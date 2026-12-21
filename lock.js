(() => {
    // The secret is encrypted with a key derived from the six-digit combination.
    const sealedMessage = {
        salt: 'IjvBvsJ2u6IiMjrsiMoXzQ==',
        iv: '56nCx2eoGOKqDjpU',
        data: 'Q2GdIz1SdNyZ54Ws2hj+rnnvA9/MGn3wAuOje5Kg7UEAiuD9IXpS6iFtFtP+0C7DKW9DPl0imbyVVk9d0G1eiHsbzBWzpUwHB3EnEhZM2pgrQQI52au/DidraoHAiMKrX4/usbzy7tz+/o1VqrHhbWnfoT+hZTFbgwTFD2GJCNfu80Fj4BL+5NstOPrjBQsShtyNSQzYt6RSLrRvVqTd7v+nsgO9YydqRWcLy8H3GpV8LUfFilLA6XAQcvPcXKcxIpU='
    };
    const codeLength = 6;
    const lockoutMs = 15_000;
    const storageKey = 'stayHome.lock.until';
    const visitorKey = 'stayHome.counter.visitor.v1';
    const counterEndpoint = 'https://stay-home-puzzle-public-api.zhmxnl.chatgpt.site/api/attempt';
    const hosted = ['xn--i1agfkfim6d.xn--p1ai', 'www.xn--i1agfkfim6d.xn--p1ai', 'bobbuhe.github.io'].includes(location.hostname);
    const trigger = document.querySelector('.lock-trigger');
    const dialog = document.querySelector('.lock');
    const keys = dialog.querySelector('.lock-keys');
    const secret = dialog.querySelector('.lock-secret');
    const counter = secret.querySelector('.secret-counter');
    const digits = dialog.querySelector('.lock-digits');
    const status = dialog.querySelector('#lock-status');
    const readout = dialog.querySelector('#lock-readout');
    const endingSound = document.querySelector('#ending-sound');
    endingSound.volume = 0.8;
    const resetSound = new Audio('assets/lock/otto_unlock.mp3');
    resetSound.preload = 'auto';
    resetSound.volume = 0.8;
    const successSound = new Audio('assets/lock/success.mp3');
    successSound.preload = 'auto';
    successSound.volume = 0.85;
    const chapterCueSeconds = 10.2;
    let endingTimer;
    let chapterWaitTimer;
    let endingPhase = 'idle';
    let chapterPending = false;
    let chapterOpening = false;
    let cueContext;
    let cueBuffers;
    let cueMode = 'idle';
    let cueFinished = false;
    let finaleGeneration = 0;
    const cueVoices = new Set();
    const sounds = new Map();
    for (const name of ['cursor', 'cancel', 'confirm', 'error']) {
        const clips = Array.from({length: name === 'cursor' ? 3 : 1}, () => {
            const clip = new Audio('assets/lock/' + name + '.wav');
            clip.preload = 'auto';
            clip.volume = name === 'error' ? 1 : name === 'cursor' ? 0.8 : 0.65;
            return clip;
        });
        sounds.set(name, {clips, next: 0});
    }
    const buttons = new Map();
    for (const button of keys.querySelectorAll('button:not(.lock-exit)')) {
        const key = button.matches('.lock-clear') ? 'Delete' : button.textContent;
        buttons.set(key, button);
        button.addEventListener('click', () => press(key));
    }
    let entry = '';
    let unlocked = false;
    let checking = false;
    let connectionError = false;
    let blockedUntil = 0;
    try {
        const savedDeadline = Number(sessionStorage.getItem(storageKey)) || 0;
        blockedUntil = Math.min(savedDeadline, Date.now() + lockoutMs);
        if (blockedUntil !== savedDeadline) sessionStorage.setItem(storageKey, String(blockedUntil));
    } catch { /* Local files may lack session storage. */ }
    let previouslyBlocked = blockedUntil > Date.now();
    let recovering = false;
    let recoveryTimer;
    let resetTimer;
    let pressTimer;

    function releaseButton() {
        clearTimeout(pressTimer);
        keys.querySelector('.pressed')?.classList.remove('pressed');
    }

    function stopSounds() {
        for (const sound of sounds.values()) {
            for (const clip of sound.clips) clip.pause();
        }
    }

    function armEndingAudio() {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) return;
        try {
            if (!cueContext) {
                cueContext = new Context();
                document.dispatchEvent(new CustomEvent('chapter-audio-context', {detail: cueContext}));
            }
            if (cueContext.state !== 'running') cueContext.resume().catch(() => {});
            if (!cueBuffers) {
                const loadBuffer = async sound => {
                    const response = await fetch(sound.src);
                    if (!response.ok) throw new Error('Audio unavailable');
                    const bytes = await response.arrayBuffer();
                    return new Promise((resolve, reject) => cueContext.decodeAudioData(bytes, resolve, reject));
                };
                cueBuffers = Promise.all([loadBuffer(successSound), loadBuffer(endingSound)]).catch(() => null);
            }
        } catch { /* Older browsers use HTML audio. */ }
    }

    function stopCueVoices() {
        for (const voice of cueVoices) {
            voice.source.onended = null;
            try { voice.source.stop(); } catch { /* Source may already have ended. */ }
            voice.source.disconnect();
            voice.gain.disconnect();
        }
        cueVoices.clear();
    }

    function scheduleCue(buffer, volume, start, duration, onended) {
        const source = cueContext.createBufferSource();
        const gain = cueContext.createGain();
        source.buffer = buffer;
        gain.gain.value = volume;
        source.connect(gain).connect(cueContext.destination);
        const voice = {source, gain};
        cueVoices.add(voice);
        source.onended = () => {
            cueVoices.delete(voice);
            source.disconnect();
            gain.disconnect();
            onended();
        };
        source.start(start, 0, duration);
    }

    async function startFinaleCues(generation) {
        // Decode while the lock is open, but schedule only after a successful code.
        const buffers = cueBuffers ? await cueBuffers : null;
        if (generation !== finaleGeneration || cueMode !== 'loading' || !dialog.open || document.hidden) return;
        if (!buffers || cueContext.state !== 'running') {
            startMediaFinale();
            return;
        }
        try {
            const [success, ending] = buffers;
            const start = cueContext.currentTime + 0.02;
            const fadeTime = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.85;
            const nextCue = start + Math.max(fadeTime, success.duration);
            const endingDuration = chapterPending ? Math.min(chapterCueSeconds, ending.duration) : ending.duration;
            cueMode = 'web';
            scheduleCue(success, successSound.volume, start, success.duration, () => { endingPhase = 'ending'; });
            scheduleCue(ending, endingSound.volume, nextCue, endingDuration, () => {
                cueFinished = true;
                if (chapterPending) advanceChapter();
            });
        } catch {
            stopCueVoices();
            startMediaFinale();
        }
    }

    function stopEnding() {
        clearTimeout(endingTimer);
        clearTimeout(chapterWaitTimer);
        finaleGeneration += 1;
        stopCueVoices();
        cueMode = 'idle';
        cueFinished = false;
        endingPhase = 'idle';
        chapterPending = false;
        chapterOpening = false;
        secret.classList.remove('ending-fade-out');
        delete dialog.dataset.chapterMusic;
        successSound.pause();
        successSound.currentTime = 0;
        endingSound.pause();
        endingSound.currentTime = 0;
    }

    function advanceChapter() {
        if (!chapterPending || chapterOpening || endingPhase === 'fade' || document.hidden || !dialog.open || !unlocked) return;
        clearTimeout(chapterWaitTimer);
        endingPhase = 'fade';
        endingSound.pause();
        dialog.dataset.chapterMusic = 'fade-in';
        secret.classList.add('ending-fade-out');
        const delay = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1700;
        chapterWaitTimer = setTimeout(finishChapterOpening, delay);
    }

    async function finishChapterOpening() {
        if (!chapterPending || chapterOpening || document.hidden || !dialog.open || !unlocked) return;
        chapterOpening = true;
        const opened = await stayHomeChapterTwo.advance();
        chapterOpening = false;
        if (opened) chapterPending = false;
        else if (chapterPending && dialog.open) chapterWaitTimer = setTimeout(finishChapterOpening, 1000);
    }

    function startEndingAudio() {
        if (cueMode !== 'media' || endingPhase !== 'ending' || document.hidden || !dialog.open || !unlocked) return;
        if (chapterPending && endingSound.currentTime >= chapterCueSeconds) {
            advanceChapter();
            return;
        }
        endingSound.play().catch(() => {
            if (chapterPending && !document.hidden && dialog.open) {
                clearTimeout(chapterWaitTimer);
                chapterWaitTimer = setTimeout(advanceChapter, Math.max(0, chapterCueSeconds - endingSound.currentTime) * 1000);
            }
        });
    }

    endingSound.addEventListener('timeupdate', () => {
        if (cueMode === 'media' && chapterPending && endingSound.currentTime >= chapterCueSeconds) advanceChapter();
    });
    endingSound.addEventListener('ended', () => {
        if (cueMode === 'media' && chapterPending) advanceChapter();
    });

    function startMediaFinale() {
        cueMode = 'media';
        if (!document.hidden) successSound.play().catch(() => {});
        const fadeTime = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 850;
        const cueTime = Number.isFinite(successSound.duration) ? successSound.duration * 1000 : 850;
        const delay = Math.max(fadeTime, cueTime);
        endingTimer = window.setTimeout(() => {
            endingPhase = 'ending';
            startEndingAudio();
        }, delay);
    }

    function playEnding(chapterToken) {
        stopEnding();
        stopSounds();
        resetSound.pause();
        chapterPending = stayHomeChapterTwo.prepare(chapterToken);
        endingPhase = 'success';
        cueMode = 'loading';
        startFinaleCues(finaleGeneration);
    }

    function play(name) {
        if (document.hidden) return;
        const sound = sounds.get(name);
        const clip = sound.clips[sound.next];
        sound.next = (sound.next + 1) % sound.clips.length;
        clip.pause();
        clip.currentTime = 0;
        clip.play().catch(() => {});
    }

    function beginRecovery() {
        recovering = true;
        clearTimeout(recoveryTimer);
        if (!document.hidden) {
            resetSound.currentTime = 0;
            resetSound.play().catch(() => {});
        }
        recoveryTimer = window.setTimeout(() => {
            recovering = false;
            render();
        }, 850);
    }

    function render() {
        const blocked = Date.now() < blockedUntil;
        if (!blocked && blockedUntil) {
            blockedUntil = 0;
            try { sessionStorage.removeItem(storageKey); } catch { /* Optional storage. */ }
            if (previouslyBlocked) beginRecovery();
        }
        previouslyBlocked = blocked;
        trigger.dataset.state = trigger.disabled ? 'open' : blocked ? 'error' : recovering ? 'reset' : 'input';
        trigger.setAttribute('aria-label', trigger.disabled ? 'Кодовый замок, открыто' : blocked ? 'Кодовый замок, ошибка' : 'Кодовый замок');
        dialog.dataset.state = unlocked ? 'open' : blocked ? 'error' : recovering ? 'reset' : 'input';
        status.textContent = unlocked ? 'Открыто' : blocked ? 'ERROR' : checking ? '...' : connectionError ? 'Нет связи' : 'Введите код';
        digits.replaceChildren(...Array.from(entry.padEnd(codeLength, '-'), createDigit));
        readout.textContent = unlocked ? 'Код принят' : entry.split('').join(' ');
        for (const button of buttons.values()) button.disabled = blocked || unlocked || checking;
        secret.hidden = !unlocked;
        if (dialog.open && (unlocked || blocked)) dialog.focus({preventScroll: true});
        clearTimeout(resetTimer);
        if (blocked) resetTimer = setTimeout(render, Math.max(0, blockedUntil - Date.now()));
    }

    function reset() {
        releaseButton();
        if (!checking) {
            entry = '';
            unlocked = false;
            connectionError = false;
        }
        render();
    }

    async function decryptMessage(combination) {
        // A phone visiting the private HTTP preview has no Web Crypto context.
        if (!hosted && location.protocol === 'http:') {
            const response = await fetch('/api/unlock', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({combination})
            });
            if (!response.ok) throw new Error('Invalid combination');
            return response.json();
        }
        const decode = value => Uint8Array.from(atob(value), character => character.charCodeAt(0));
        const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(combination), 'PBKDF2', false, ['deriveKey']);
        const key = await crypto.subtle.deriveKey({name: 'PBKDF2', salt: decode(sealedMessage.salt), iterations: 900000, hash: 'SHA-256'}, material, {name: 'AES-GCM', length: 256}, false, ['decrypt']);
        const plaintext = await crypto.subtle.decrypt({name: 'AES-GCM', iv: decode(sealedMessage.iv)}, key, decode(sealedMessage.data));
        return JSON.parse(new TextDecoder().decode(plaintext));
    }

    let visitorId;
    function getVisitorId() {
        if (visitorId) return visitorId;
        try { visitorId = localStorage.getItem(visitorKey); } catch { /* Optional storage. */ }
        if (!visitorId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(visitorId)) {
            visitorId = crypto.randomUUID();
            try { localStorage.setItem(visitorKey, visitorId); } catch { /* Keep it for this visit. */ }
        }
        return visitorId;
    }

    async function submitAttempt(combination) {
        if (!hosted) {
            try {
                const localResult = await decryptMessage(combination);
                return {success: true, solvers: 0, chapterToken: localResult?.chapterToken};
            } catch { return {success: false}; }
        }
        const body = JSON.stringify({combination, visitorId: getVisitorId(), attemptId: crypto.randomUUID()});
        const options = {method: 'POST', headers: {'Content-Type': 'application/json'}, body};
        let response;
        try { response = await fetch(counterEndpoint, options); }
        catch { response = await fetch(counterEndpoint, options); }
        if (response.status === 429) return {success: false};
        if (!response.ok) throw new Error('Counter unavailable');
        const result = await response.json();
        if (typeof result.success !== 'boolean') throw new Error('Invalid response');
        return result;
    }

    function rejectEntry() {
        entry = '';
        blockedUntil = Date.now() + lockoutMs;
        try { sessionStorage.setItem(storageKey, String(blockedUntil)); } catch { /* Keep the deadline in memory. */ }
        if (dialog.open) play('error');
    }

    async function press(key) {
        if (unlocked || checking || Date.now() < blockedUntil) return;
        armEndingAudio();
        connectionError = false;
        releaseButton();
        buttons.get(key === 'Backspace' ? 'Delete' : key).classList.add('pressed');
        pressTimer = setTimeout(releaseButton, 115);
        if (key === 'Backspace' || key === 'Delete') {
            entry = key === 'Delete' ? '' : entry.slice(0, -1);
            play('cancel');
        } else {
            entry += key;
            play('cursor');
            if (stayHomePuzzles.tryCross(entry)) {
                entry = '';
                dialog.close();
                render();
                return;
            }
            if (entry.length === codeLength) {
                checking = true;
                render();
                try {
                    const result = await submitAttempt(entry);
                    if (result.success) {
                        counter.textContent = `Разгадали: ${result.solvers}`;
                        unlocked = true;
                        if (dialog.open) {
                            playEnding(result.chapterToken);
                        }
                    } else rejectEntry();
                } catch {
                    entry = '';
                    connectionError = true;
                } finally {
                    checking = false;
                }
            }
        }
        render();
    }

    trigger.addEventListener('click', () => {
        armEndingAudio();
        reset();
        dialog.showModal();
        play('confirm');
    });

    dialog.addEventListener('keydown', event => {
        if (event.ctrlKey || event.altKey || event.metaKey) return;
        if (!buttons.has(event.key) && event.key !== 'Backspace') return;
        event.preventDefault();
        if (!event.repeat) press(event.key);
    });
    keys.querySelector('.lock-exit').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
        if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => {
        if (dialog.open) return;
        releaseButton();
        stopEnding();
        if (!stayHomeChapterTwo.onDialogClose()) play('cancel');
    });
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            stopSounds();
            successSound.pause();
            endingSound.pause();
            if (cueMode === 'web' && cueContext.state === 'running') cueContext.suspend().catch(() => {});
            clearTimeout(chapterWaitTimer);
            resetSound.pause();
        } else {
            render();
            if (endingPhase === 'fade') finishChapterOpening();
            else if (cueMode === 'loading') {
                if (cueContext && cueContext.state !== 'running') cueContext.resume().catch(() => {});
                startFinaleCues(finaleGeneration);
            } else if (cueMode === 'web') {
                if (cueFinished && chapterPending) advanceChapter();
                else if (cueContext.state !== 'running') cueContext.resume().catch(() => {});
            } else if (endingPhase === 'ending') startEndingAudio();
        }
    });
    window.addEventListener('pagehide', () => {
        stopSounds();
        stopEnding();
        stayHomeChapterTwo.onPageHide();
        resetSound.pause();
    });
    window.addEventListener('pageshow', render);
    render();
    trigger.hidden = false;
})();
