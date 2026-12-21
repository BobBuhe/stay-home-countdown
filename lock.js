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
        for (const sound of sounds.values()) {
            for (const clip of sound.clips) clip.pause();
        }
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

    function render() {
        const blocked = Date.now() < blockedUntil;
        dialog.dataset.state = unlocked ? 'open' : blocked ? 'error' : 'input';
        status.textContent = unlocked ? 'Открыто' : blocked ? 'ERROR' : checking ? '...' : 'Введите код';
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
        }
        render();
    }

    async function decryptMessage(combination) {
        // A phone visiting the private HTTP preview has no Web Crypto context.
        if (!window.isSecureContext && location.protocol === 'http:') {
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
                    await decryptMessage(entry);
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
            }
        }
        render();
    }

    trigger.addEventListener('click', () => {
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
        if (document.hidden) stopSounds();
    });
    window.addEventListener('pagehide', stopSounds);
    trigger.hidden = false;
})();
