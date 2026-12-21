const stayHomePuzzles = (() => {
    const sign = document.querySelector('.sealed-sign');
    const revealedSign = sign.querySelector('.revealed-sign');
    const revealedDigit = sign.querySelector('.revealed-digit');
    const revealedPosition = sign.querySelector('.revealed-position');
    const revealSound = document.getElementById('seal-reveal-sound');
    const clue = document.querySelector('.lock-clue');
    const typewriter = document.getElementById('clue-typewriter');
    const reminderSound = new Audio('assets/lock/reminder-key.wav');
    reminderSound.preload = 'auto';
    reminderSound.volume = 0.6;
    const lockDialog = document.querySelector('.lock');
    const progressKey = 'stayHome.puzzles.progress.v1';
    const clueTexts = [
        'Написанное внутри и отвне хранили печати.\nСними их со знака над отсчётом.',
        'Четыре всадника следят за концом.\nМежду вторым и третьим — земля, которой время не властно.',
        'Имя его написано светом.\nИстина скрыта во мраке, а путь к ней обратен порядку букв.',
        'Страж охраняет вход.\nСвидетель погребён под его ногами, где железо уступает тьме.',
        'Когда младший из четырёх вернётся в небытие,\nкоснись места, где покоится его тень.',
        'Рука помнит молитву, которую забыли уста.\nЧело. Чрево. Десница. Шуйца.'
    ];
    const positions = ['Первая', 'Вторая', 'Третья', 'Четвёртая', 'Пятая', 'Шестая'];
    const foundDigits = ['2', '7', '4', '9', '0', '3'];
    const gap = document.querySelector('.puzzle-gap');
    const traverse = document.querySelector('.puzzle-traverse');
    const lockShadow = document.querySelector('.puzzle-lock-shadow');
    const timeShadow = document.querySelector('.puzzle-time-shadow');
    const seconds = document.querySelector('#seconds');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    for (const area of [document.querySelector('.timer'), document.querySelector('.title'), document.querySelector('.lock-anchor')]) {
        area.addEventListener('contextmenu', event => event.preventDefault());
        area.addEventListener('selectstart', event => event.preventDefault());
    }
    revealSound.volume = 0.75;
    typewriter.volume = 0.6;
    let progress = 0;
    let chapterActive = false;
    try {
        progress = Math.max(0, Math.min(6, Math.floor(Number(localStorage.getItem(progressKey)) || 0)));
    } catch { /* The puzzle also works without storage. */ }

    for (const restart of document.querySelectorAll('.puzzle-restart')) {
        restart.addEventListener('click', () => {
            try {
                localStorage.removeItem(progressKey);
                localStorage.setItem('stayHome.chapterTwo.replay.v1', '1');
            } catch { /* In-memory progress resets on reload. */ }
            try { sessionStorage.removeItem('stayHome.chapterTwo.token.v1'); } catch { /* Optional storage. */ }
            location.reload();
        });
    }

    function updateZones() {
        gap.hidden = chapterActive || progress < 1;
        traverse.hidden = chapterActive || progress < 2;
        lockShadow.hidden = chapterActive || progress < 3;
        timeShadow.hidden = chapterActive || progress < 4;
    }

    // Measured strikes in the typewriter recording, in seconds.
    const strikes = [
        0.65, 0.855, 1.045, 1.225, 1.36, 1.605, 1.77, 2.255, 2.37, 2.525, 2.685, 3.175,
        3.365, 3.525, 3.96, 4.24, 4.39, 4.76, 4.895, 5.025, 5.17, 5.325, 5.44, 5.715,
        6.04, 6.185, 6.325, 6.48, 6.655, 6.79, 6.945, 7.075, 7.2, 7.385, 7.555, 7.705,
        8.045, 8.175, 8.32, 8.475, 8.62, 8.91, 9.055, 9.18, 9.34, 9.47, 9.615, 9.775,
        9.96, 10.1, 10.33, 10.47, 10.62, 11.055, 11.19, 11.32, 11.74, 11.91, 12.045, 12.175,
        12.395, 12.55, 12.925, 13.115, 13.29, 13.62, 13.835, 14.055, 14.315, 14.505, 14.69, 14.83,
        15.24, 15.665, 15.965, 16.145, 16.285, 16.44, 16.605, 16.835, 17.035, 17.24, 17.445,
        17.655, 17.805, 17.91, 18.04, 18.175, 18.52, 18.655, 18.8, 19.135, 19.28, 19.405,
        19.59, 19.735, 19.925, 20.125, 20.535, 20.75, 20.955, 21.13, 21.28, 21.47, 21.615
    ];
    const audioOffset = 0.45;
    let characters = [];
    let typing = false;
    let nextCharacter = 0;
    let typingStarted = 0;
    let typingPausedAt = null;
    let lastStrikeEnd = 0;
    let typingFrame;
    let clueTimer;
    let showingDigit = false;
    let remainingSeals = 7;
    let reminderActive = false;
    let reminderTimer = null;
    let reminderIndex = 0;

    function pauseReminder() {
        clearTimeout(reminderTimer);
        reminderTimer = null;
        reminderSound.pause();
    }

    function showReminderDigit() {
        const digit = document.createElement('span');
        digit.className = 'reminder-digit';
        digit.textContent = foundDigits[reminderIndex];
        digit.setAttribute('aria-label', `${positions[reminderIndex]} цифра кода — ${digit.textContent}`);
        clue.replaceChildren(digit);
        reminderSound.currentTime = 0;
        reminderSound.play().catch(() => {});
        reminderIndex = (reminderIndex + 1) % foundDigits.length;
        reminderTimer = window.setTimeout(showReminderDigit, 3000);
    }

    function resumeReminder() {
        if (chapterActive || !reminderActive || reminderTimer !== null || document.hidden || lockDialog.open || showingDigit) return;
        reminderIndex = 0;
        showReminderDigit();
    }

    function elapsedTyping() {
        return audioOffset + (performance.now() - typingStarted) / 1000;
    }

    function playTypewriter() {
        if (!typing || typingPausedAt !== null || document.hidden || lockDialog.open || !typewriter.paused) return;
        typewriter.currentTime = Math.min(elapsedTyping(), lastStrikeEnd);
        typewriter.play().catch(() => {});
    }

    function stopTyping() {
        typing = false;
        typingPausedAt = null;
        cancelAnimationFrame(typingFrame);
        typewriter.pause();
        characters[nextCharacter - 1]?.classList.remove('current-strike');
    }

    function pauseTyping() {
        if (!typing || typingPausedAt !== null) return;
        typingPausedAt = performance.now();
        cancelAnimationFrame(typingFrame);
        typewriter.pause();
    }

    function resumeTyping() {
        if (!typing || typingPausedAt === null || document.hidden || lockDialog.open) return;
        typingStarted += performance.now() - typingPausedAt;
        typingPausedAt = null;
        playTypewriter();
        typingFrame = requestAnimationFrame(typeNextCharacter);
    }

    function typeNextCharacter() {
        const time = typewriter.paused ? elapsedTyping() : typewriter.currentTime;
        while (nextCharacter < characters.length && time >= strikes[nextCharacter]) {
            characters[nextCharacter - 1]?.classList.remove('current-strike');
            characters[nextCharacter].classList.add('typed', 'current-strike');
            nextCharacter += 1;
        }
        if (time >= lastStrikeEnd) {
            stopTyping();
            return;
        }
        typingFrame = requestAnimationFrame(typeNextCharacter);
    }

    function showClue() {
        if (chapterActive) return;
        stopTyping();
        clue.replaceChildren();
        if (progress === foundDigits.length) {
            clue.classList.add('is-visible', 'code-reminder');
            reminderActive = true;
            resumeReminder();
            return;
        }
        characters = [];
        nextCharacter = 0;
        clueTexts[progress].split('\n').forEach((line, index) => {
            if (index) clue.append(document.createElement('br'));
            const letters = Array.from(line, letter => {
                const span = document.createElement('span');
                span.className = 'clue-character';
                span.textContent = letter;
                return span;
            });
            characters.push(...letters);
            clue.append(...letters);
        });
        lastStrikeEnd = strikes[characters.length - 1] + 0.13;
        clue.classList.add('is-visible');
        typing = true;
        typingStarted = performance.now();
        if (document.hidden || lockDialog.open) pauseTyping();
        else {
            playTypewriter();
            typingFrame = requestAnimationFrame(typeNextCharacter);
        }
    }

    function queueClue(delay) {
        clearTimeout(clueTimer);
        clueTimer = window.setTimeout(showClue, delay);
    }

    function reveal(position) {
        if (chapterActive || showingDigit || position > progress + 1) return false;
        const digit = foundDigits[position - 1];
        const advancing = position === progress + 1;
        showingDigit = true;
        pauseReminder();
        if (advancing) {
            progress = position;
            try { localStorage.setItem(progressKey, String(progress)); } catch { /* Optional storage. */ }
            clearTimeout(clueTimer);
            stopTyping();
            clue.classList.remove('is-visible');
            updateZones();
        } else if (typing) {
            stopTyping();
            characters.forEach(character => character.classList.add('typed'));
        }
        revealedDigit.textContent = digit;
        revealedPosition.textContent = `${positions[position - 1]} цифра`;
        sign.classList.add('unsealed');
        sign.setAttribute('aria-label', `${positions[position - 1]} цифра кода — ${digit}`);
        revealedSign.hidden = false;
        const delay = reducedMotion.matches ? 0 : 700;
        window.setTimeout(() => {
            if (!document.hidden) {
                revealSound.currentTime = 0;
                revealSound.play().catch(() => {});
            }
        }, delay);
        window.setTimeout(() => {
            sign.classList.add('returning');
            const fade = reducedMotion.matches ? 0 : 550;
            window.setTimeout(() => {
                revealedSign.hidden = true;
                sign.classList.remove('unsealed', 'returning', 'seal-broken');
                sign.setAttribute('aria-label', 'Стэй Хоум');
                remainingSeals = 7;
                showingDigit = false;
                revealSound.pause();
                if (advancing) queueClue(1800);
                else resumeReminder();
            }, fade);
        }, delay === 0 ? 2500 : 3800);
        return true;
    }

    sign.addEventListener('click', () => {
        if (chapterActive || showingDigit) return;
        remainingSeals -= 1;
        sign.classList.remove('seal-broken');
        void sign.offsetWidth;
        sign.classList.add('seal-broken');
        if (remainingSeals === 0) reveal(1);
    });

    // The gap is empty until a visitor holds a finger or mouse button there.
    let holdTimer;
    let holdStart;
    function cancelHold() {
        clearTimeout(holdTimer);
        holdStart = null;
        gap.classList.remove('puzzle-contact');
    }
    function startHold(x, y) {
        cancelHold();
        holdStart = {x, y};
        gap.classList.add('puzzle-contact');
        holdTimer = window.setTimeout(() => {
            cancelHold();
            reveal(2);
        }, 2800);
    }
    gap.addEventListener('pointerdown', event => {
        if (!event.isPrimary || event.button !== 0) return;
        gap.setPointerCapture(event.pointerId);
        startHold(event.clientX, event.clientY);
    });
    gap.addEventListener('pointermove', event => {
        if (holdStart && Math.hypot(event.clientX - holdStart.x, event.clientY - holdStart.y) > 15) cancelHold();
    });
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) gap.addEventListener(event, cancelHold);
    gap.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            if (!event.repeat) startHold(0, 0);
        }
    });
    gap.addEventListener('keyup', cancelHold);
    gap.addEventListener('contextmenu', event => event.preventDefault());

    let swipeStart;
    let hoverStart;
    function crossesDarkness(start, event) {
        const distance = start.x - event.clientX;
        const vertical = Math.abs(start.y - event.clientY);
        return distance >= Math.min(115, traverse.clientWidth * 0.28) && vertical <= Math.max(70, distance * 0.7);
    }
    traverse.addEventListener('pointerdown', event => {
        if (!event.isPrimary || event.button !== 0) return;
        hoverStart = null;
        swipeStart = {x: event.clientX, y: event.clientY};
        traverse.setPointerCapture(event.pointerId);
    });
    traverse.addEventListener('pointerup', event => {
        if (!swipeStart) return;
        const solved = crossesDarkness(swipeStart, event);
        swipeStart = null;
        if (solved) reveal(3);
    });
    traverse.addEventListener('pointercancel', () => { swipeStart = null; });
    traverse.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse' || event.buttons !== 0 || swipeStart) return;
        const now = performance.now();
        if (!hoverStart || event.clientX > hoverStart.x || now - hoverStart.time > 1600) {
            hoverStart = {x: event.clientX, y: event.clientY, time: now};
            return;
        }
        if (crossesDarkness(hoverStart, event)) {
            hoverStart = null;
            reveal(3);
        }
    });
    traverse.addEventListener('pointerleave', () => { hoverStart = null; });
    traverse.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            reveal(3);
        }
    });

    function revealLockShadow() { reveal(4); }
    function revealTimeShadow() {
        if (['00', '59'].includes(seconds.textContent.trim())) reveal(5);
    }
    lockShadow.addEventListener('pointerup', revealLockShadow);
    timeShadow.addEventListener('pointerup', revealTimeShadow);
    lockShadow.addEventListener('click', event => { if (event.detail === 0) revealLockShadow(); });
    timeShadow.addEventListener('click', event => { if (event.detail === 0) revealTimeShadow(); });

    document.addEventListener('click', playTypewriter);
    document.addEventListener('keydown', playTypewriter);
    new MutationObserver(() => {
        if (lockDialog.open) {
            pauseTyping();
            pauseReminder();
        } else {
            resumeTyping();
            resumeReminder();
        }
    }).observe(lockDialog, {attributeFilter: ['open']});
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            cancelHold();
            pauseTyping();
            pauseReminder();
            revealSound.pause();
        } else {
            resumeTyping();
            resumeReminder();
        }
    });
    window.addEventListener('pagehide', () => {
        typewriter.pause();
        revealSound.pause();
        pauseReminder();
    });
    window.addEventListener('pageshow', resumeReminder);
    updateZones();
    queueClue(10_000);

    return {
        pauseForChapter() {
            chapterActive = true;
            clearTimeout(clueTimer);
            stopTyping();
            pauseReminder();
            clue.classList.remove('is-visible');
            updateZones();
        },
        tryCross(entry) {
            return entry === '2864' && reveal(6);
        }
    };
})();
