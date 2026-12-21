(() => {
    const terminal = document.querySelector('.signal-device');
    const focusDialog = document.querySelector('.instrument-focus-dialog');
    const status = document.getElementById('hack-status');
    const history = terminal.querySelector('.hack-history');
    const sector = document.getElementById('hack-sector');
    let context;
    let bus;
    let lastHover = 0;
    let lastCharacter = null;
    let previousHistory = '';
    let previousSector = '';
    let previousNotice = '';
    let previousLocked = false;
    let booting = false;
    const voices = new Set();

    function arm() {
        if (document.hidden) return;
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        if (!context) {
            context = new AudioContext();
            bus = context.createGain();
            bus.gain.value = .38;
            bus.connect(context.destination);
        }
        if (context.state !== 'running') context.resume().catch(() => {});
    }

    function chime(offset, frequency, duration, volume, ending = frequency, type = 'triangle') {
        if (!context || context.state !== 'running' || document.hidden) return;
        const at = context.currentTime + offset;
        const oscillator = context.createOscillator();
        const envelope = context.createGain();
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, at);
        oscillator.frequency.exponentialRampToValueAtTime(ending, at + duration);
        envelope.gain.setValueAtTime(.001, at);
        envelope.gain.linearRampToValueAtTime(volume, at + .005);
        envelope.gain.exponentialRampToValueAtTime(.001, at + duration);
        oscillator.connect(envelope).connect(bus);
        voices.add(oscillator);
        oscillator.onended = () => { voices.delete(oscillator); oscillator.disconnect(); envelope.disconnect(); };
        oscillator.start(at);
        oscillator.stop(at + duration + .005);
    }

    function stop() {
        for (const voice of voices) { try { voice.stop(); } catch { /* Already ended. */ } }
        voices.clear();
    }

    async function boot() {
        if (!focusDialog.open || !context) return;
        if (context.state !== 'running') {
            try { await context.resume(); } catch { return; }
        }
        if (!focusDialog.open || terminal.dataset.boot !== 'true') return;
        chime(.16, 104, .28, .13, 135, 'sawtooth');
        chime(.53, 780, .07, .07, 660, 'square');
        for (let index = 0; index < 12; index++) {
            chime(1.03 + index * .1, 520 + (index % 4) * 55, .035, .045, 420, 'square');
        }
        chime(2.42, 920, .09, .065, 1100, 'triangle');
    }

    function success() {
        chime(0, 420, .09, .1, 560, 'square');
        chime(.13, 615, .09, .075, 690, 'square');
        chime(.26, 840, .13, .08, 1120, 'triangle');
    }

    function failure(locked = false) {
        chime(0, 230, .16, .10, 160, 'square');
        chime(.18, locked ? 125 : 170, locked ? .46 : .16, .075, 95, 'triangle');
    }

    terminal.addEventListener('pointerdown', arm, true);
    terminal.addEventListener('keydown', arm, true);
    terminal.addEventListener('pointerover', event => {
        const character = event.target.closest('.hack-char');
        if (!character || character.disabled || !focusDialog.open || character === lastCharacter) return;
        lastCharacter = character;
        const now = performance.now();
        if (now - lastHover < 38) return;
        lastHover = now;
        chime(0, 690, .025, .04, 560, 'square');
    });
    terminal.addEventListener('click', event => {
        if (!event.target.closest('.hack-char') || !focusDialog.open) return;
        chime(0, 510, .06, .09, 360, 'square');
    });

    new MutationObserver(() => {
        const isBooting = terminal.dataset.boot === 'true';
        if (isBooting && !booting) boot();
        booting = isBooting;
    }).observe(terminal, {attributeFilter:['data-boot']});

    function observeResult() {
        const nextHistory = history.textContent;
        const nextSector = sector.textContent;
        const notice = status.textContent;
        const locked = notice.includes('БЛОКИРОВКА') || notice.includes('ЗАБЛОКИРОВАН');
        if (focusDialog.open && !booting) {
            if (locked && !previousLocked) failure(true);
            else if ((previousSector && nextSector !== previousSector) || (notice.includes('ДОСТУП РАЗРЕШЁН') && notice !== previousNotice)) success();
            else if (nextHistory !== previousHistory && nextHistory && !locked) failure(false);
            else if (notice !== previousNotice && /УДАЛ|ВОССТАНОВ|СЛУЖЕБН|ОСВОБОЖД/.test(notice)) {
                chime(0, 440, .08, .08, 650, 'square');
                chime(.12, 740, .1, .06, 885);
            }
        }
        previousHistory = nextHistory;
        previousSector = nextSector;
        previousNotice = notice;
        previousLocked = locked;
    }
    const resultObserver = new MutationObserver(observeResult);
    for (const element of [status, history, sector]) resultObserver.observe(element, {childList:true, subtree:true, characterData:true});
    observeResult();
    focusDialog.addEventListener('close', stop);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
    window.addEventListener('pagehide', stop);
})();
