(() => {
    const chapter = document.querySelector('.chapter-two');
    const dialog = chapter.querySelector('.instrument-focus-dialog');
    const terminal = chapter.querySelector('.signal-device');
    const commandForm = terminal.querySelector('.terminal-command');
    const commandInput = commandForm.querySelector('input');
    const commandLog = commandForm.querySelector('.terminal-command-log');
    const commandLabel = commandForm.querySelector('.terminal-command-label');
    const bootSequence = terminal.querySelector('.terminal-boot-sequence');
    const bootKey = 'stayHome.chapterTwo.bootedToken.v1';
    const commandErrorSound = new Audio('assets/chapter2/terminal-command-error.mp3');
    commandErrorSound.preload = 'auto';
    commandErrorSound.volume = 0.8;
    const keySounds = Array.from({length: 4}, () => {
        const sound = new Audio('assets/lock/reminder-key.wav');
        sound.volume = .35;
        sound.preload = 'auto';
        return sound;
    });
    let keySoundIndex = 0;
    let commandDeadline = 0;
    let countdownTimer;
    let typingTimer;
    let commandPending = false;
    let commandBooting = false;
    let bootedToken = null;
    try { bootedToken = sessionStorage.getItem(bootKey); } catch { /* Optional storage. */ }

    function renderCommandCooldown() {
        const seconds = Math.max(0, Math.ceil((commandDeadline - Date.now()) / 1000));
        commandForm.dataset.locked = String(seconds > 0);
        const wasDisabled = commandInput.disabled;
        commandInput.disabled = commandPending || commandBooting || seconds > 0;
        commandLabel.textContent = seconds > 0
            ? `БЛОКИРОВКА · ${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
            : commandPending ? 'ПРОВЕРКА КОМАНДЫ' : 'ОЖИДАНИЕ КОМАНДЫ';
        if (!seconds) clearInterval(countdownTimer);
        if (wasDisabled && !commandInput.disabled && commandViewOpen()) commandInput.focus({preventScroll:true});
    }

    function setCooldown(duration) {
        clearInterval(countdownTimer);
        commandDeadline = Date.now() + Math.max(0, Number(duration) || 0);
        renderCommandCooldown();
        if (commandDeadline > Date.now()) countdownTimer = setInterval(renderCommandCooldown, 250);
    }

    chapter.addEventListener('command-state', event => setCooldown(event.detail));
    commandInput.addEventListener('input', () => {
        if (commandInput.disabled) return;
        const sound = keySounds[keySoundIndex++ % keySounds.length];
        sound.currentTime = 0;
        sound.play().catch(() => {});
        commandForm.dataset.typing = 'true';
        clearTimeout(typingTimer);
        typingTimer = setTimeout(() => { delete commandForm.dataset.typing; }, 90);
    });

    function appendCommandResult(command, message) {
        const entry = document.createElement('div');
        entry.className = 'terminal-command-entry';
        const line = document.createElement('div');
        line.textContent = `> ${command}`;
        const error = document.createElement('div');
        error.className = 'terminal-command-error';
        error.textContent = message;
        entry.append(line, error);
        commandLog.append(entry);
        while (commandLog.children.length > 4) commandLog.firstElementChild.remove();
    }

    commandForm.addEventListener('submit', async event => {
        event.preventDefault();
        const command = commandInput.value.trim();
        if (!command || commandPending || commandBooting || commandDeadline > Date.now() || chapter.dataset.commandWait !== 'true') return;
        commandPending = true;
        renderCommandCooldown();
        try {
            const result = await stayHomeChapterTwo.sendCommand(command);
            if (!result) return;
            commandInput.value = '';
            appendCommandResult(command, result.success === false ? 'ОШИБКА · КОМАНДА НЕ РАСПОЗНАНА' : 'ВВОД ЗАБЛОКИРОВАН');
            setCooldown(result.retryAfterMs);
            commandErrorSound.currentTime = 0;
            commandErrorSound.play().catch(() => {});
        } catch {
            appendCommandResult(command, 'ОШИБКА · НЕТ СВЯЗИ');
        } finally {
            commandPending = false;
            renderCommandCooldown();
        }
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) commandErrorSound.pause(); });
    function resizeForKeyboard() {
        if (window.visualViewport) dialog.style.setProperty('--terminal-viewport-height', `${Math.floor(window.visualViewport.height)}px`);
    }
    window.visualViewport?.addEventListener('resize', resizeForKeyboard);
    resizeForKeyboard();
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let focused = null;
    let bootTimer;

    function commandViewOpen() {
        return dialog.open && focused?.panel === terminal && chapter.dataset.commandWait === 'true';
    }

    function startCommandBoot() {
        let token = '';
        try { token = sessionStorage.getItem('stayHome.chapterTwo.token.v1') || ''; } catch { /* Optional storage. */ }
        if (reducedMotion.matches || bootedToken === token) return;
        commandBooting = true;
        terminal.dataset.boot = 'true';
        bootSequence.hidden = false;
        renderCommandCooldown();
        bootTimer = setTimeout(() => {
            delete terminal.dataset.boot;
            bootSequence.hidden = true;
            commandBooting = false;
            bootedToken = token;
            try { sessionStorage.setItem(bootKey, token); } catch { /* Optional storage. */ }
            renderCommandCooldown();
        }, 2850);
    }

    function close() {
        if (dialog.open) dialog.close();
    }

    function open(panel) {
        if (dialog.open || !panel || panel.dataset.powered !== 'true' || panel.dataset.locked === 'true') return;
        const button = panel.querySelector('.instrument-zoom');
        focused = {panel, button, parent: panel.parentElement, next: panel.nextSibling, label: button.getAttribute('aria-label')};
        panel.classList.add('instrument-focused');
        button.textContent = panel === terminal ? '← ВЫХОД' : '×';
        button.setAttribute('aria-label', 'Закрыть приближение');
        button.title = 'Закрыть';
        dialog.append(panel);
        dialog.setAttribute('aria-label', panel.getAttribute('aria-label'));
        dialog.showModal();
        if (commandViewOpen()) {
            startCommandBoot();
            if (!commandInput.disabled) commandInput.focus({preventScroll:true});
        }
        if (!reducedMotion.matches) {
            dialog.classList.add('focus-enter');
            if (panel === terminal && chapter.dataset.commandWait !== 'true') {
                panel.dataset.boot = 'true';
                bootTimer = setTimeout(() => { delete panel.dataset.boot; }, 2850);
            }
        }
    }

    for (const button of chapter.querySelectorAll('.instrument-zoom')) {
        button.addEventListener('click', () => {
            if (dialog.open) close();
            else open(button.closest('.chapter-device'));
        });
    }

    // Clicking an unpowered terminal normally starts it. Open the close-up
    // after its existing power handler has marked it available.
    terminal.addEventListener('click', event => {
        if (!dialog.open && event.target.closest('.device-power')) open(terminal);
    });
    terminal.addEventListener('click', event => {
        if (dialog.open || terminal.dataset.powered !== 'true' || event.target.closest('.device-power,.instrument-zoom')) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        open(terminal);
    }, true);

    dialog.addEventListener('click', event => {
        if (commandViewOpen()) {
            if (!event.target.closest('.instrument-zoom') && !commandInput.disabled && document.activeElement !== commandInput) {
                commandInput.focus({preventScroll:true});
            }
            return;
        }
        if (event.target === dialog) close();
    });
    dialog.addEventListener('close', () => {
        if (!focused) return;
        const {panel, button, parent, next, label} = focused;
        clearTimeout(bootTimer);
        delete panel.dataset.boot;
        if (commandBooting) {
            bootSequence.hidden = true;
            commandBooting = false;
            renderCommandCooldown();
        }
        dialog.classList.remove('focus-enter');
        panel.classList.remove('instrument-focused');
        button.textContent = '⤢';
        button.setAttribute('aria-label', label);
        button.title = 'Приблизить';
        parent.insertBefore(panel, next);
        focused = null;
        button.focus({preventScroll:true});
    });
    new MutationObserver(() => { if (chapter.hidden) close(); }).observe(chapter, {attributeFilter:['hidden']});
})();
