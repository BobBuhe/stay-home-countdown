(() => {
    // No valid combination until the next update.
    const code = null;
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
    const buttons = new Map();
    for (const button of keys.querySelectorAll('button:not(.lock-exit)')) {
        const key = button.matches('.lock-clear') ? 'Delete' : button.textContent;
        buttons.set(key, button);
        button.addEventListener('click', () => press(key));
    }
    let entry = '';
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
        const unlocked = entry === code;
        dialog.dataset.state = unlocked ? 'open' : blocked ? 'error' : 'input';
        status.textContent = unlocked ? 'Открыто' : blocked ? 'ERROR' : 'Введите код';
        digits.replaceChildren(...Array.from(entry.padEnd(codeLength, '-'), createDigit));
        readout.textContent = unlocked ? secret.innerText : entry.split('').join(' ');
        for (const button of buttons.values()) button.disabled = blocked || unlocked;
        secret.hidden = !unlocked;
        if (dialog.open && (unlocked || blocked)) dialog.focus({preventScroll: true});
        clearTimeout(resetTimer);
        if (blocked) resetTimer = setTimeout(render, Math.max(0, blockedUntil - Date.now()));
    }

    function reset() {
        releaseButton();
        entry = '';
        render();
    }

    function press(key) {
        if (entry === code || Date.now() < blockedUntil) return;
        releaseButton();
        buttons.get(key === 'Backspace' ? 'Delete' : key).classList.add('pressed');
        pressTimer = setTimeout(releaseButton, 115);
        if (key === 'Backspace' || key === 'Delete') {
            entry = key === 'Delete' ? '' : entry.slice(0, -1);
            play('cancel');
        } else {
            entry += key;
            if (entry === code) {
                play('confirm');
            } else if (entry.length === codeLength) {
                entry = '';
                blockedUntil = Date.now() + lockoutMs;
                try {
                    sessionStorage.setItem(storageKey, String(blockedUntil));
                } catch { /* Keep the deadline in memory. */ }
                play('error');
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
