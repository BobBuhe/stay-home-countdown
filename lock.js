(() => {
    // The secret is encrypted with a key derived from the six-digit combination.
    const sealedMessage = {
        salt: 'IjvBvsJ2u6IiMjrsiMoXzQ==',
        iv: '56nCx2eoGOKqDjpU',
        data: 'Q2GdIz1SdNyZ54Ws2hj+rnnvA9/MGn3wAuOje5Kg7UEAiuD9IXpS6iFtFtP+0C7DKW9DPl0imbyVVk9d0G1eiHsbzBWzpUwHB3EnEhZM2pgrQQI52au/DidraoHAiMKrX4/usbzy7tz+/o1VqrHhbWnfoT+hZTFbgwTFD2GJCNfu80Fj4BL+5NstOPrjBQsShtyNSQzYt6RSLrRvVqTd7v+nsgO9YydqRWcLy8H3GpV8LUfFilLA6XAQcvPcXKcxIpU='
    };
    const codeLength = 6;
    const lockoutMs = 60_000;
    const storageKey = 'stayHome.lock.until';
    const trigger = document.querySelector('.lock-trigger');
    const dialog = document.querySelector('.lock');
    const keys = dialog.querySelector('.lock-keys');
    const secret = dialog.querySelector('.lock-secret');
    const digits = dialog.querySelector('.lock-digits');
    const status = dialog.querySelector('#lock-status');
    const readout = dialog.querySelector('#lock-readout');
    const sign = document.querySelector('.sealed-sign');
    const revealedSign = sign.querySelector('.revealed-sign');
    const revealSound = document.getElementById('seal-reveal-sound');
    revealSound.volume = 0.75;
    const clue = document.querySelector('.lock-clue');
    const typewriter = document.getElementById('clue-typewriter');
    typewriter.volume = 0.6;
    const characters = [];
    for (const node of [...clue.childNodes]) {
        if (node.nodeType !== Node.TEXT_NODE) continue;
        const letters = Array.from(node.textContent, letter => {
            const span = document.createElement('span');
            span.className = 'clue-character';
            span.textContent = letter;
            return span;
        });
        characters.push(...letters);
        node.replaceWith(...letters);
    }
    let typing = false;
    let nextCharacter = 0;
    let typingStarted = 0;
    // Measured strikes in the supplied typewriter recording, in seconds.
    const strikes = [
        0.65, 0.855, 1.045, 1.225, 1.36, 1.605, 1.77, 2.255, 2.37, 2.525, 2.685, 3.175,
        3.365, 3.525, 3.96, 4.24, 4.39, 4.76, 4.895, 5.025, 5.17, 5.325, 5.44, 5.715,
        6.04, 6.185, 6.325, 6.48, 6.655, 6.79, 6.945, 7.075, 7.2, 7.385, 7.555, 7.705,
        8.045, 8.175, 8.32, 8.475, 8.62, 8.91, 9.055, 9.18, 9.34, 9.47, 9.615, 9.775,
        9.96, 10.1, 10.33, 10.47, 10.62, 11.055, 11.19, 11.32, 11.74, 11.91, 12.045, 12.175,
        12.395, 12.55, 12.925, 13.115, 13.29, 13.62, 13.835, 14.055, 14.315, 14.505, 14.69, 14.83
    ];
    const audioOffset = 0.45;
    const lastStrikeEnd = 14.96;

    function elapsedTyping() {
        return audioOffset + (performance.now() - typingStarted) / 1000;
    }

    function playTypewriter() {
        if (!typing || document.hidden || !typewriter.paused) return;
        typewriter.currentTime = Math.min(elapsedTyping(), lastStrikeEnd);
        typewriter.play().catch(() => {});
    }

    function typeNextCharacter() {
        const time = typewriter.paused ? elapsedTyping() : typewriter.currentTime;
        while (nextCharacter < characters.length && time >= strikes[nextCharacter]) {
            characters[nextCharacter - 1]?.classList.remove('current-strike');
            characters[nextCharacter].classList.add('typed', 'current-strike');
            nextCharacter += 1;
        }
        if (time >= lastStrikeEnd) {
            typing = false;
            typewriter.pause();
            characters[nextCharacter - 1]?.classList.remove('current-strike');
            return;
        }
        requestAnimationFrame(typeNextCharacter);
    }

    window.setTimeout(() => {
        clue.classList.add('is-visible');
        typing = true;
        typingStarted = performance.now();
        playTypewriter();
        requestAnimationFrame(typeNextCharacter);
    }, 10_000);
    document.addEventListener('click', playTypewriter);
    document.addEventListener('keydown', playTypewriter);
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) typewriter.pause();
        else playTypewriter();
    });
    window.addEventListener('pagehide', () => typewriter.pause());
    let remainingSeals = 7;
    sign.addEventListener('click', () => {
        if (remainingSeals === 0) return;
        remainingSeals -= 1;
        sign.classList.remove('seal-broken');
        // Restart the short effect even when the visitor clicks rapidly.
        void sign.offsetWidth;
        sign.classList.add('seal-broken');
        if (remainingSeals === 0) {
            sign.classList.add('unsealed');
            sign.setAttribute('aria-label', 'Первая цифра кода — 2');
            revealedSign.hidden = false;
            const delay = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 700;
            window.setTimeout(() => {
                if (!document.hidden) revealSound.play().catch(() => {});
            }, delay);
        }
    });
    const sounds = new Map();
    const buttons = new Map();
    for (const button of keys.querySelectorAll('button:not(.lock-exit)')) {
        const key = button.matches('.lock-clear') ? 'Delete' : button.textContent;
        buttons.set(key, button);
        button.addEventListener('click', () => press(key));
    }
    let entry = '';
    let unlocked = false;
    let checking = false;
    let blockedUntil = 0;
    try {
        blockedUntil = Number(sessionStorage.getItem(storageKey)) || 0;
    } catch { /* Local files may lack session storage. */ }
    let resetTimer;
    let pressTimer;

    function releaseButton() {
        clearTimeout(pressTimer);
        keys.querySelector('.pressed')?.classList.remove('pressed');
    }

    function stopSounds() {
        for (const clip of sounds.values()) clip.pause();
    }

    function play(name) {
        if (document.hidden) return;
        stopSounds();
        const clip = sounds.get(name);
        clip.currentTime = 0;
        clip.play().catch(() => {});
    }

    function render() {
        const blocked = Date.now() < blockedUntil;
        dialog.dataset.state = unlocked ? 'open' : blocked ? 'error' : 'input';
        status.textContent = unlocked ? 'Открыто' : blocked ? 'ERROR' : checking ? '...' : 'Введите код';
        digits.replaceChildren(...Array.from(entry.padEnd(codeLength, '-'), createDigit));
        readout.textContent = unlocked ? secret.innerText : entry.split('').join(' ');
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
        }
        render();
    }

    async function decryptMessage(combination) {
        const decode = value => Uint8Array.from(atob(value), character => character.charCodeAt(0));
        const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(combination), 'PBKDF2', false, ['deriveKey']);
        const key = await crypto.subtle.deriveKey({name: 'PBKDF2', salt: decode(sealedMessage.salt), iterations: 900000, hash: 'SHA-256'}, material, {name: 'AES-GCM', length: 256}, false, ['decrypt']);
        const plaintext = await crypto.subtle.decrypt({name: 'AES-GCM', iv: decode(sealedMessage.iv)}, key, decode(sealedMessage.data));
        return JSON.parse(new TextDecoder().decode(plaintext));
    }

    async function press(key) {
        if (unlocked || checking || Date.now() < blockedUntil) return;
        releaseButton();
        buttons.get(key === 'Backspace' ? 'Delete' : key).classList.add('pressed');
        pressTimer = setTimeout(releaseButton, 115);
        if (key === 'Backspace' || key === 'Delete') {
            entry = key === 'Delete' ? '' : entry.slice(0, -1);
            play('cancel');
        } else {
            entry += key;
            if (entry.length === codeLength) {
                checking = true;
                render();
                try {
                    const message = await decryptMessage(entry);
                    secret.querySelectorAll('.secret-message p').forEach((line, index) => {
                        line.textContent = message[index];
                    });
                    unlocked = true;
                    if (dialog.open) play('confirm');
                } catch {
                    entry = '';
                    blockedUntil = Date.now() + lockoutMs;
                    try {
                        sessionStorage.setItem(storageKey, String(blockedUntil));
                    } catch { /* Keep the deadline in memory. */ }
                    if (dialog.open) play('error');
                } finally {
                    checking = false;
                }
            } else {
                play('cursor');
            }
        }
        render();
    }

    trigger.addEventListener('click', () => {
        if (!sounds.size) {
            for (const name of ['cursor', 'cancel', 'confirm', 'error']) {
                const clip = new Audio('assets/lock/' + name + '.wav');
                clip.volume = name === 'error' ? 1 : 0.46;
                sounds.set(name, clip);
            }
        }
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
    secret.querySelector('.secret-exit').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
        if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => {
        if (dialog.open) return;
        clearTimeout(resetTimer);
        releaseButton();
        play('cancel');
    });
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            stopSounds();
            revealSound.pause();
        }
    });
    window.addEventListener('pagehide', () => {
        stopSounds();
        revealSound.pause();
    });
    trigger.hidden = false;
})();
