const stayHomeChapterTwo = (() => {
    const section = document.querySelector('.chapter-two');
    const anchor = document.querySelector('.lock-anchor');
    const lockTrigger = anchor.querySelector('.lock-trigger');
    const dialog = document.querySelector('.lock');
    const status = document.getElementById('chapter-status');
    const signalPanel = section.querySelector('.signal-device');
    const relayPanel = section.querySelector('.relay-device');
    const receiverPanel = section.querySelector('.receiver-device');
    const decoderPanel = section.querySelector('.decoder-device');
    const decoderBoard = decoderPanel?.querySelector('.decoder-board');
    const decoderMessage = document.getElementById('decoder-message');
    const verifyDecoderButton = document.getElementById('verify-decoder');
    const hackStatus = document.getElementById('hack-status');
    const hackWords = signalPanel.querySelector('.hack-words');
    const hackHistory = signalPanel.querySelector('.hack-history');
    const hackAttempts = document.getElementById('hack-attempts');
    const hackSelection = document.getElementById('hack-selection');
    const hackSector = document.getElementById('hack-sector');
    const replayMarksButton = document.getElementById('replay-marks');
    const energyScreen = relayPanel.querySelector('.energy-screen');
    const energyBudget = document.getElementById('energy-budget');
    const energyBuses = relayPanel.querySelector('.energy-buses');
    const energyModules = relayPanel.querySelector('.energy-modules');
    const energyStatus = document.getElementById('energy-status');
    const verifyEnergyButton = document.getElementById('verify-energy');
    const replayPulsesButton = document.getElementById('replay-pulses');
    const verifyReceiverButton = document.getElementById('verify-receiver');
    const memoryScreen = section.querySelector('.memory-screen');
    const memoryGrid = section.querySelector('.memory-grid');
    const receiverMessage = document.getElementById('receiver-message');
    const wheelContainer = section.querySelector('.receiver-wheels');
    const groupLamps = Array.from(section.querySelectorAll('.output-lamp'));
    const pulseLamp = section.querySelector('.pulse-lamp');
    const tv = section.querySelector('.wall-tv');
    const tvStatus = tv?.querySelector('.tv-status');
    const tvLog = tv?.querySelector('#tv-log');
    const tvActions = tv?.querySelector('.tv-actions');
    const tvEntry = tv?.querySelector('#tv-entry');
    const tvChoices = Array.from(tv?.querySelectorAll('[data-tv-choice]') || []);
    const verifyTv = tv?.querySelector('#verify-tv');
    const clearTv = tv?.querySelector('#clear-tv');
    const nodeOutputs = [signalPanel, relayPanel, receiverPanel, decoderPanel].map(panel => panel?.querySelector('.node-signature'));
    const glyphs = ['○', '△', '□', '◇', '✚'];
    const ports = ['—', 'I', 'II', 'III', 'IV'];
    const busNames = ['A', 'B', 'C'];
    const stageMessages = ['АВТОРИЗАЦИЯ', 'РАСПРЕДЕЛЕНИЕ ЭНЕРГИИ', 'ПРИЁМНИК ОЖИДАЕТ', 'МАРШРУТИЗАЦИЯ', 'ВОССТАНОВЛЕНИЕ ТЕРМИНАЛА', 'СВЯЗЬ УСТАНОВЛЕНА'];
    const tokenKey = 'stayHome.chapterTwo.token.v1';
    const visitorKey = 'stayHome.counter.visitor.v1';
    const replayKey = 'stayHome.chapterTwo.replay.v1';
    const hosted = ['xn--i1agfkfim6d.xn--p1ai', 'www.xn--i1agfkfim6d.xn--p1ai', 'bobbuhe.github.io'].includes(location.hostname);
    const chapterApi = hosted ? 'https://stay-home-puzzle-public-api.zhmxnl.chatgpt.site/api/chapter-two/' : '/api/chapter-two/';
    const energyProgressKey = 'stayHome.chapterTwo.energy.v1';

    let token = null;
    let active = false;
    let closingForChapter = false;
    let stage = 0;
    let hack = null;
    let hackTimer;
    let hackRefreshing = false;
    let hackWordKey = '';
    let hackButtons = [];
    let hackFragmentButtons = [];
    let hackCharacterRows = [];
    let hackFocus = null;
    let selectedHackUnit = null;
    let highlightedHackUnit = null;
    let hackFlashTimer;
    let energy = null;
    let energyRoutes = [];
    let energyModuleKey = '';
    let energyButtons = [];
    let marks = [];
    let pulses = [];
    let wheels = [0, 0, 0];
    let decoderAddresses = [];
    let decoderRoutes = [0, 0, 0, 0];
    let signatures = [];
    let selectedSymbols = [];
    let introTimer;
    let playbackTimers = [];
    let busy = false;
    let audioContext;
    let activeTone;
    const poweredPanels = new Set();
    const powerControls = new Map([signalPanel, relayPanel, receiverPanel, decoderPanel, tv].filter(Boolean).map(panel => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'device-power';
        button.setAttribute('aria-label', `Включить: ${panel.getAttribute('aria-label')}`);
        button.title = button.getAttribute('aria-label');
        button.addEventListener('click', () => {
            poweredPanels.add(panel);
            render();
            panel.querySelector('button:not(.device-power):enabled:not([hidden])')?.focus({preventScroll: true});
        });
        panel.append(button);
        return [panel, button];
    }));

    function renderPower() {
        const commandWait = stage < 2;
        section.dataset.commandWait = String(commandWait);
        signalPanel.querySelector('.terminal-command').hidden = !commandWait;
        for (const [panel, button] of powerControls) {
            const inactiveRelay = panel === relayPanel;
            const powered = !inactiveRelay && (poweredPanels.has(panel) || (commandWait && panel === signalPanel));
            panel.dataset.powered = String(powered);
            button.hidden = powered || inactiveRelay;
            button.disabled = inactiveRelay || panel.hidden || panel.dataset.locked === 'true';
        }
    }

    const memoryCells = Array.from({length: 16}, () => {
        const cell = document.createElement('span');
        cell.className = 'memory-cell';
        memoryGrid.append(cell);
        return cell;
    });
    const busRows = busNames.map(name => {
        const row = document.createElement('div');
        row.className = 'energy-bus';
        const label = document.createElement('span');
        label.className = 'energy-bus-label';
        label.textContent = name;
        const value = document.createElement('span');
        value.className = 'energy-bus-value';
        const meter = document.createElement('span');
        meter.className = 'energy-bus-meter';
        meter.setAttribute('aria-hidden', 'true');
        row.append(label, value, meter);
        energyBuses.append(row);
        return {row, value, meter};
    });
    const wheelButtons = Array.from({length: 3}, (_, index) => {
        const wheel = document.createElement('button');
        wheel.type = 'button';
        wheel.className = 'receiver-wheel';
        wheel.setAttribute('aria-label', `Диск ${index + 1}`);
        wheel.innerHTML = `<span class="knob-face"><i></i><b>${['I', 'II', 'III'][index]}</b></span><span class="wheel-pattern" aria-hidden="true"><i class="wheel-bit"></i><i class="wheel-bit"></i><i class="wheel-bit"></i></span>`;
        wheel.addEventListener('click', () => rotateWheel(index, 1));
        wheel.addEventListener('keydown', event => {
            if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
                event.preventDefault();
                rotateWheel(index, -1);
            } else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
                event.preventDefault();
                rotateWheel(index, 1);
            }
        });
        wheelContainer.append(wheel);
        return wheel;
    });
    const decoderChannels = Array.from({length: 4}, (_, index) => {
        const channel = document.createElement('div');
        channel.className = 'decoder-channel';
        const address = document.createElement('span');
        address.className = 'decoder-address';
        const button = document.createElement('button');
        button.className = 'decoder-switch';
        button.type = 'button';
        button.innerHTML = '<span class="decoder-port">—</span>';
        button.addEventListener('click', () => {
            if (stage !== 3 || busy) return;
            decoderRoutes[index] = decoderRoutes[index] % 4 + 1;
            renderDecoder();
        });
        channel.append(address, button);
        decoderBoard?.append(channel);
        return {address, button};
    });

    function hackUnit(button) {
        return button?.closest('.hack-word-group, .hack-fragment-group') || button;
    }

    function updateHackSelection() {
        const unit = highlightedHackUnit || selectedHackUnit;
        if (hackSelection) hackSelection.textContent = `> ${unit?.textContent || '—'}`;
    }

    function highlightHackUnit(unit) {
        if (highlightedHackUnit === unit) return;
        if (highlightedHackUnit) highlightedHackUnit.dataset.highlight = 'false';
        highlightedHackUnit = unit;
        if (unit) unit.dataset.highlight = 'true';
        updateHackSelection();
    }

    function selectHackUnit(unit) {
        clearTimeout(hackFlashTimer);
        if (selectedHackUnit) selectedHackUnit.dataset.selected = 'false';
        selectedHackUnit = unit;
        if (unit) {
            unit.dataset.selected = 'true';
            signalPanel.dataset.hackSelect = unit.textContent;
            if (unit.matches('.hack-char')) {
                hackFlashTimer = setTimeout(() => { unit.dataset.selected = 'false'; }, 250);
            }
        } else delete signalPanel.dataset.hackSelect;
        updateHackSelection();
    }

    function createHackChar(character, className = '') {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `hack-char${className ? ` ${className}` : ''}`;
        button.tabIndex = -1;
        button.textContent = character;
        return button;
    }

    function createHackGroup(text, className, field, value) {
        const group = document.createElement('span');
        group.className = className;
        group.dataset[field] = String(value);
        const isWord = field === 'word';
        group.setAttribute('role', 'group');
        group.setAttribute('aria-label', text);
        group.append(...Array.from(text, character => createHackChar(character, isWord ? 'hack-word-char' : 'hack-fragment-char')));
        return group;
    }

    function setHackFocus(button, focus = false) {
        if (hackFocus) hackFocus.tabIndex = -1;
        hackFocus = button && !button.disabled ? button : null;
        if (hackFocus) {
            hackFocus.tabIndex = 0;
            if (focus) hackFocus.focus({preventScroll: true});
        }
    }

    function updateHackFocus() {
        if (hackFocus && hackFocus.isConnected && !hackFocus.disabled) return;
        setHackFocus(hackCharacterRows.flat().find(button => button && !button.disabled));
    }

    hackWords.addEventListener('pointerover', event => {
        const button = event.target.closest('.hack-char');
        if (button && !button.disabled) highlightHackUnit(hackUnit(button));
    });
    hackWords.addEventListener('pointerout', event => {
        const unit = hackUnit(event.target.closest('.hack-char'));
        if (!unit || unit !== highlightedHackUnit) return;
        const next = event.relatedTarget instanceof Element ? hackUnit(event.relatedTarget.closest('.hack-char')) : null;
        if (next === unit) return;
        highlightHackUnit(hackWords.contains(document.activeElement) ? hackUnit(document.activeElement) : null);
    });
    hackWords.addEventListener('focusin', event => {
        if (!event.target.matches('.hack-char') || event.target.disabled) return;
        setHackFocus(event.target);
        highlightHackUnit(hackUnit(event.target));
    });
    hackWords.addEventListener('focusout', event => {
        if (!hackWords.contains(event.relatedTarget)) highlightHackUnit(null);
    });
    hackWords.addEventListener('keydown', event => {
        const steps = {ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0]};
        const step = steps[event.key];
        if (!step || !event.target.matches('.hack-char')) return;
        event.preventDefault();
        let row = Number(event.target.dataset.hackRow) + step[0];
        let column = Number(event.target.dataset.hackCol) + step[1];
        while (row >= 0 && row < hackCharacterRows.length && column >= 0 && column < hackCharacterRows[row].length) {
            const target = hackCharacterRows[row][column];
            if (target && !target.disabled) {
                setHackFocus(target, true);
                break;
            }
            row += step[0];
            column += step[1];
        }
    });
    hackWords.addEventListener('click', event => {
        const button = event.target.closest('.hack-char');
        if (!button || button.disabled || stage !== 0 || busy || hack?.lockedUntil) return;
        setHackFocus(button);
        const unit = hackUnit(button);
        selectHackUnit(unit);
        const word = unit.dataset.word;
        const id = unit.dataset.id;
        if (word === undefined && id === undefined) return;
        const hadFocus = document.activeElement === button;
        const action = word !== undefined ? 'hack' : 'repair';
        const payload = word !== undefined ? {word, round: hack.round} : {id: Number(id), round: hack.round};
        submit(action, payload, signalPanel).then(() => {
            if (hadFocus && stage === 0 && hackFocus && !hackFocus.disabled && document.activeElement === document.body) hackFocus.focus({preventScroll: true});
        });
    });

    function buildHackDump(words, fragments, seedText) {
        // Address and character positions belong to the round, not to an animation.
        const rowWidth = 20;
        const columnRows = Math.max(11, Math.ceil((words.length + fragments.length) / 2));
        const rowCount = columnRows * 2;
        let seed = 2166136261;
        for (const character of seedText) seed = Math.imul(seed ^ character.charCodeAt(0), 16777619) >>> 0;
        function pick(limit) {
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            return Math.floor(seed / 4294967296 * limit);
        }

        const signs = '!@#$%^&*+-=|:;?.,~_/';
        const noise = length => Array.from({length}, () => createHackChar(signs[pick(signs.length)]));
        hackButtons = words.map(word => createHackGroup(word, 'hack-word hack-word-group', 'word', word));
        hackFragmentButtons = fragments.map(fragment => createHackGroup(fragment.text, 'hack-fragment hack-fragment-group', 'id', fragment.id));
        hackCharacterRows = Array.from({length: columnRows}, () => []);
        highlightHackUnit(null);
        selectHackUnit(null);
        setHackFocus(null);

        if (!words.length && !fragments.length) {
            hackWords.replaceChildren();
            return;
        }

        const tokens = [...hackButtons, ...hackFragmentButtons];
        const rows = Array.from({length: Math.max(rowCount, tokens.length)}, (_, index) => tokens[index] || null);
        for (let index = rows.length - 1; index > 0; index--) {
            const swap = pick(index + 1);
            [rows[index], rows[swap]] = [rows[swap], rows[index]];
        }
        const startAddress = 0x3000 + pick(0x800);
        const columns = [];
        for (let column = 0; column < 2; column++) {
            const wrapper = document.createElement('div');
            wrapper.className = 'hack-dump-column';
            const start = column * Math.ceil(rows.length / 2);
            const end = Math.min(rows.length, start + Math.ceil(rows.length / 2));
            for (let index = start; index < end; index++) {
                const row = document.createElement('div');
                row.className = 'hack-dump-row';
                row.style.setProperty('--row-index', String(index - start));
                const address = document.createElement('span');
                address.className = 'hack-address';
                address.textContent = `0x${(startAddress + index * rowWidth).toString(16).toUpperCase().padStart(4, '0')}`;
                const bytes = document.createElement('span');
                bytes.className = 'hack-bytes';
                const button = rows[index];
                if (button) {
                    const free = Math.max(0, rowWidth - button.textContent.length);
                    const left = pick(free + 1);
                    bytes.append(...noise(left), button, ...noise(free - left));
                } else bytes.append(...noise(rowWidth));
                const rowIndex = index - start;
                bytes.querySelectorAll('.hack-char').forEach((character, characterIndex) => {
                    const visualColumn = column * rowWidth + characterIndex;
                    character.dataset.hackRow = String(rowIndex);
                    character.dataset.hackCol = String(visualColumn);
                    hackCharacterRows[rowIndex][visualColumn] = character;
                });
                row.append(address, bytes);
                wrapper.append(row);
            }
            columns.push(wrapper);
        }
        hackWords.replaceChildren(...columns);
    }

    function renderHack() {
        clearTimeout(hackTimer);
        const words = hack?.words || [];
        const fragments = hack?.fragments || [];
        const wordKey = JSON.stringify([hack?.round, words, fragments.map(({id, text}) => [id, text])]);
        if (wordKey !== hackWordKey) {
            hackWordKey = wordKey;
            buildHackDump(words, fragments, wordKey);
        }

        const history = hack?.history || [];
        const locked = Boolean(hack?.lockedUntil) && stage === 0;
        const disabled = stage !== 0 || busy || locked;
        for (const group of hackButtons) {
            const attempt = history.find(entry => entry.word === group.dataset.word);
            const removed = (hack?.removed || []).includes(group.dataset.word);
            group.dataset.guessed = String(Boolean(attempt));
            group.dataset.match = attempt ? String(attempt.matches) : '';
            group.dataset.removed = String(removed);
            const text = removed ? '.'.repeat(group.dataset.word.length) : group.dataset.word;
            group.querySelectorAll('.hack-char').forEach((button, index) => {
                button.textContent = text[index];
                button.disabled = disabled || Boolean(attempt) || removed;
            });
            group.setAttribute('aria-disabled', String(disabled || Boolean(attempt) || removed));
        }
        for (const group of hackFragmentButtons) {
            const fragment = fragments.find(entry => String(entry.id) === group.dataset.id);
            group.dataset.used = String(Boolean(fragment?.used));
            group.setAttribute('aria-disabled', String(disabled || !fragment || Boolean(fragment.used)));
            group.querySelectorAll('.hack-char').forEach(button => { button.disabled = disabled || !fragment || Boolean(fragment.used); });
        }
        hackWords.querySelectorAll('.hack-char:not(.hack-word-char):not(.hack-fragment-char)').forEach(button => { button.disabled = disabled; });
        if (selectedHackUnit?.dataset.removed === 'true') selectHackUnit(null);
        updateHackFocus();
        hackHistory.replaceChildren(...history.map(entry => {
            const row = document.createElement('div');
            row.className = 'hack-entry';
            const word = document.createElement('span');
            word.className = 'hack-entry-word';
            word.textContent = entry.word;
            const result = document.createElement('span');
            result.className = 'hack-entry-result';
            result.textContent = `${entry.matches}/${hack.length}`;
            row.dataset.correct = String(entry.matches === hack.length);
            row.append(word, result);
            return row;
        }));
        if (hackSector) hackSector.textContent = `${hack?.sector ?? 1}/${hack?.sectors ?? 3}`;
        if (stage >= 1) hackAttempts.textContent = 'ДОСТУП ОТКРЫТ';
        else {
            const remaining = hack?.attempts ?? 0;
            const text = document.createElement('span');
            text.textContent = `ПОПЫТКИ: ${hack?.attempts ?? '—'}`;
            const blocks = Array.from({length: hack?.maxAttempts ?? 4}, (_, index) => {
                const block = document.createElement('span');
                block.className = 'hack-attempt-block';
                block.dataset.active = String(index < remaining);
                block.setAttribute('aria-hidden', 'true');
                return block;
            });
            hackAttempts.replaceChildren(text, ...blocks);
        }

        if (stage >= 1) {
            hackStatus.textContent = 'ДОСТУП РАЗРЕШЁН';
        } else if (locked) {
            tickHackLockout();
        } else {
            hackStatus.textContent = busy ? 'АНАЛИЗ...' : hack?.notice || (history.length ? 'ПАРОЛЬ НЕ ПРИНЯТ' : 'ВЫБЕРИТЕ ПАРОЛЬ');
        }
    }

    function tickHackLockout() {
        if (!hack?.lockedUntil || stage !== 0) return;
        const remaining = Math.max(0, hack.lockedUntil - Date.now());
        const seconds = Math.ceil(remaining / 1000);
        const clock = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
        hackStatus.textContent = remaining ? `БЛОКИРОВКА · ${clock}` : 'ПЕРЕЗАПУСК...';
        if (active && token && !document.hidden) hackTimer = setTimeout(remaining ? tickHackLockout : refreshHack, Math.min(1000, remaining) || 100);
    }

    async function refreshHack() {
        if (!active || !token || stage !== 0 || !hack?.lockedUntil || document.hidden) return;
        if (busy || hackRefreshing) {
            hackTimer = setTimeout(refreshHack, 400);
            return;
        }
        const activeToken = token;
        hackRefreshing = true;
        try {
            const data = await request('state');
            if (data) applyState(data, false);
        } catch {
            if (token === activeToken && stage === 0) {
                hackStatus.textContent = 'НЕТ СВЯЗИ';
                hackTimer = setTimeout(refreshHack, 1500);
            }
        } finally {
            hackRefreshing = false;
        }
    }

    function validEnergyRoutes(routes, modules) {
        return Array.isArray(routes) && routes.length === modules.length && routes.every((route, index) =>
            route === -1 || modules[index].options.includes(route));
    }

    function saveEnergyRoutes() {
        try {
            sessionStorage.setItem(energyProgressKey, JSON.stringify({
                token, modules: JSON.stringify(energy.modules), routes: energyRoutes
            }));
        } catch { /* Optional storage. */ }
    }

    function restoreEnergyRoutes(modules) {
        try {
            const saved = JSON.parse(sessionStorage.getItem(energyProgressKey) || 'null');
            if (saved?.token === token && saved.modules === JSON.stringify(modules) && validEnergyRoutes(saved.routes, modules)) return saved.routes;
        } catch { /* Start with power disconnected. */ }
        return modules.map(() => -1);
    }

    function energyTotals() {
        const watts = [0, 0, 0];
        let cost = 0;
        (energy?.modules || []).forEach((module, index) => {
            const route = energyRoutes[index];
            if (route >= 0) {
                watts[route] += module.units;
                cost += module.cost;
            }
        });
        return {watts, cost};
    }

    function renderEnergy() {
        const modules = energy?.modules || [];
        const moduleKey = JSON.stringify(modules);
        if (moduleKey !== energyModuleKey) {
            energyModuleKey = moduleKey;
            energyButtons = modules.map((module, index) => {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'energy-module';
                button.dataset.id = String(module.id);
                const label = document.createElement('span');
                label.className = 'energy-module-label';
                label.textContent = `${String(index + 1).padStart(2, '0')} · ${module.options.map(option => busNames[option]).join('/')}`;
                const rating = document.createElement('span');
                rating.className = 'energy-module-rating';
                rating.textContent = `+${module.units} / ${module.cost}`;
                const route = document.createElement('span');
                route.className = 'energy-module-route';
                button.append(label, rating, route);
                button.addEventListener('click', () => cycleEnergyRoute(index, 1));
                button.addEventListener('keydown', event => {
                    if (['ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowUp'].includes(event.key)) {
                        event.preventDefault();
                        cycleEnergyRoute(index, ['ArrowLeft', 'ArrowDown'].includes(event.key) ? -1 : 1);
                    }
                });
                return {button, route};
            });
            energyModules.replaceChildren(...energyButtons.map(entry => entry.button));
        }

        for (const [index, entry] of energyButtons.entries()) {
            const route = energyRoutes[index] ?? -1;
            entry.button.dataset.route = String(route);
            entry.button.setAttribute('aria-pressed', String(route !== -1));
            entry.route.textContent = route === -1 ? 'ОТКЛ' : busNames[route];
            entry.button.disabled = stage !== 1 || busy;
            const module = modules[index];
            entry.button.setAttribute('aria-label', `Модуль ${index + 1}, отдача ${module.units}, потребление ${module.cost}, каналы ${module.options.map(option => busNames[option]).join(' и ')}, ${route === -1 ? 'отключён' : `канал ${busNames[route]}`}`);
        }

        const {watts, cost} = energyTotals();
        energyBudget.textContent = `${cost} / ${energy?.budget ?? '—'}`;
        const overloaded = Boolean(energy && cost > energy.budget);
        energyScreen.dataset.overload = String(overloaded);
        let matched = Boolean(energy);
        busRows.forEach(({row, value, meter}, index) => {
            const target = energy?.demands[index];
            const amount = watts[index];
            value.textContent = `${amount} / ${target ?? '—'}`;
            row.dataset.state = target == null || amount < target ? 'under' : amount > target ? 'over' : 'matched';
            meter.style.setProperty('--fill', `${target ? Math.min(100, amount / target * 100) : 0}%`);
            if (amount !== target) matched = false;
        });
        energyStatus.textContent = stage >= 2 ? 'ПИТАНИЕ СТАБИЛИЗИРОВАНО' : stage < 1 ? 'НЕТ ПИТАНИЯ' :
            overloaded ? 'ПЕРЕГРУЗКА' : matched ? 'ГОТОВО К ПУСКУ' : 'РАСПРЕДЕЛИТЕ ПИТАНИЕ';
        verifyEnergyButton.hidden = stage > 1;
        verifyEnergyButton.disabled = busy || stage !== 1 || !energy;
    }

    function cycleEnergyRoute(index, direction) {
        if (stage !== 1 || busy || !energy) return;
        const choices = [-1, ...energy.modules[index].options];
        const current = choices.indexOf(energyRoutes[index]);
        energyRoutes[index] = choices[(current + direction + choices.length) % choices.length];
        saveEnergyRoutes();
        renderEnergy();
    }

    function renderWheels() {
        wheelButtons.forEach((button, index) => {
            const value = wheels[index];
            button.style.setProperty('--angle', `${value * 45 - 135}deg`);
            const bits = Array.from(button.querySelectorAll('.wheel-bit'));
            bits.forEach((bit, bitIndex) => bit.classList.toggle('on', Boolean(value & (4 >> bitIndex))));
            button.setAttribute('aria-valuetext', [4, 2, 1].map(mask => value & mask ? 'длинный' : 'короткий').join(', '));
        });
    }

    function rotateWheel(index, direction) {
        if (stage !== 2 || busy) return;
        wheels[index] = (wheels[index] + direction + 8) % 8;
        renderWheels();
    }

    function formatSignature(signature) {
        return `${glyphs[signature.symbol]} · ${signature.latency} мс`;
    }

    function renderDecoder() {
        if (!decoderPanel) return;
        decoderChannels.forEach(({address, button}, index) => {
            const cell = decoderAddresses[index];
            address.textContent = cell === undefined ? 'R— / C—' : `R${Math.floor(cell / 4) + 1} / C${cell % 4 + 1}`;
            button.querySelector('.decoder-port').textContent = ports[decoderRoutes[index]];
            button.setAttribute('aria-label', `${address.textContent}, порт ${ports[decoderRoutes[index]]}`);
            button.disabled = stage !== 3 || busy;
        });
        decoderMessage.textContent = stage >= 4 ? 'МАРШРУТ ВОССТАНОВЛЕН' : stage === 3 ? 'ВСПЫШКИ → ПОРТЫ I–IV' : 'НЕТ СИГНАЛА';
        verifyDecoderButton.hidden = stage >= 4;
        verifyDecoderButton.disabled = stage !== 3 || busy || decoderRoutes.includes(0) || new Set(decoderRoutes).size !== 4;
    }

    function renderTv() {
        for (const [index, output] of nodeOutputs.entries()) {
            if (!output) continue;
            const signature = signatures[index];
            output.hidden = !signature;
            output.textContent = signature ? formatSignature(signature) : '';
        }
        if (!tv) return;
        tv.hidden = stage < 4;
        tv.dataset.stage = String(stage);
        const messages = [
            ['STOP 0x0000A001', 'НЕОБХОДИМА АВТОРИЗАЦИЯ\n\nПолучите доступ к системе.'],
            ['STOP 0x0000A002', 'КОНТУР ПИТАНИЯ ОБНАРУЖЕН\n\nВосстановите энергию.'],
            ['STOP 0x0000A003', 'ВХОДЯЩИЙ СИГНАЛ\nТри группы импульсов.\n\nПередайте их приёмнику.'],
            ['STOP 0x0000A004', 'ВОССТАНОВЛЕНИЕ МАРШРУТА'],
            ['STOP 0x0000A005', 'ПЯТЬ УЗЛОВ В СЕТИ\n' + (signatures[4] ? `Терминал: ${formatSignature(signatures[4])}\n` : '') + '\nВведите глифы от меньшей задержки к большей.'],
            ['СИСТЕМА ВОССТАНОВЛЕНА', 'СВЯЗЬ УСТАНОВЛЕНА\nИСТОЧНИК: ВНУТРИ ДОМА\n\nКто-то уже здесь.']
        ];
        tvStatus.textContent = messages[stage][0];
        tvLog.textContent = messages[stage][1];
        tvActions.hidden = stage !== 4;
        tvEntry.textContent = Array.from({length: 5}, (_, index) => selectedSymbols[index] === undefined ? '—' : glyphs[selectedSymbols[index]]).join(' ');
        for (const button of tvChoices) {
            const pressed = selectedSymbols.includes(Number(button.dataset.tvChoice));
            button.disabled = busy || stage !== 4 || pressed;
            button.setAttribute('aria-pressed', String(pressed));
        }
        clearTv.disabled = busy || !selectedSymbols.length;
        verifyTv.disabled = busy || stage !== 4 || selectedSymbols.length !== 5;
    }

    function render() {
        section.dataset.stage = String(stage);
        section.dataset.phase = stage >= 4 ? '4' : stage >= 2 ? '3' : '2';
        status.textContent = stageMessages[stage];
        receiverPanel.dataset.locked = String(stage < 2);
        relayPanel.hidden = false;
        receiverPanel.hidden = stage < 2;
        if (decoderPanel) {
            decoderPanel.hidden = stage < 2;
            decoderPanel.dataset.locked = String(stage < 3);
            decoderPanel.dataset.solved = String(stage >= 4);
        }
        signalPanel.dataset.solved = String(stage > 0);
        relayPanel.dataset.solved = String(stage > 1);
        receiverPanel.dataset.solved = String(stage >= 3);
        wheelButtons.forEach(wheel => { wheel.disabled = busy || stage !== 2; });
        replayMarksButton.hidden = stage < 1;
        replayPulsesButton.hidden = stage < 2;
        verifyReceiverButton.hidden = stage >= 3;
        verifyReceiverButton.disabled = busy || stage !== 2;
        receiverMessage.textContent = stage >= 3 ? 'КАНАЛ ОТКРЫТ' : stage === 2 ? 'ДЛИНА ИМПУЛЬСОВ' : 'НЕТ СИГНАЛА';
        renderHack();
        renderEnergy();
        renderWheels();
        renderDecoder();
        renderTv();
        renderPower();
    }

    function stopPlayback() {
        playbackTimers.forEach(clearTimeout);
        playbackTimers = [];
        memoryCells.forEach(cell => cell.classList.remove('active'));
        memoryScreen.hidden = true;
        groupLamps.forEach(lamp => lamp.classList.remove('current'));
        pulseLamp.classList.remove('lit');
        if (activeTone) {
            try { activeTone.stop(); } catch { /* Tone has already finished. */ }
            activeTone = null;
        }
    }

    function schedulePlayback(callback, delay) {
        playbackTimers.push(window.setTimeout(callback, delay));
    }

    function playMarks() {
        if (!marks.length) return;
        stopPlayback();
        memoryScreen.hidden = false;
        marks.forEach((mark, index) => {
            schedulePlayback(() => memoryCells[mark].classList.add('active'), index * 950 + 200);
            schedulePlayback(() => memoryCells[mark].classList.remove('active'), index * 950 + 760);
        });
        schedulePlayback(() => { memoryScreen.hidden = true; }, marks.length * 950 + 350);
    }

    function tone(duration) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        try {
            audioContext ||= new AudioContext();
            audioContext.resume().catch(() => {});
            const oscillator = audioContext.createOscillator();
            const volume = audioContext.createGain();
            const now = audioContext.currentTime;
            const end = now + duration / 1000;
            oscillator.type = 'triangle';
            oscillator.frequency.setValueAtTime(276, now);
            oscillator.frequency.exponentialRampToValueAtTime(230, end);
            volume.gain.setValueAtTime(0.001, now);
            volume.gain.linearRampToValueAtTime(0.09, now + .025);
            volume.gain.exponentialRampToValueAtTime(0.001, end);
            oscillator.connect(volume).connect(audioContext.destination);
            oscillator.start();
            oscillator.stop(end);
            activeTone = oscillator;
            oscillator.onended = () => { if (activeTone === oscillator) activeTone = null; };
        } catch { /* The same pulses are visible on the panel. */ }
    }

    function playPulses() {
        if (!pulses.length) return;
        stopPlayback();
        let time = 200;
        pulses.forEach((group, groupIndex) => {
            schedulePlayback(() => {
                groupLamps.forEach((lamp, index) => lamp.classList.toggle('current', index === groupIndex));
            }, time);
            for (const bit of group) {
                const duration = bit ? 560 : 185;
                schedulePlayback(() => { pulseLamp.classList.add('lit'); tone(duration); }, time);
                schedulePlayback(() => pulseLamp.classList.remove('lit'), time + duration);
                time += duration + 245;
            }
            time += 650;
        });
        schedulePlayback(() => groupLamps.forEach(lamp => lamp.classList.remove('current')), time);
    }

    function feedback(panel, success) {
        panel.dataset.feedback = success ? 'ok' : 'error';
        window.setTimeout(() => { delete panel.dataset.feedback; }, 650);
    }

    async function request(action, payload = {}) {
        const activeToken = token;
        if (!activeToken) return null;
        const response = await fetch(`${chapterApi}${action}`, {
            method: 'POST', headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({token: activeToken, ...payload})
        });
        if (!response.ok && !(action === 'command' && response.status === 429)) throw new Error('Сигнал потерян');
        const data = await response.json();
        return token === activeToken ? data : null;
    }

    function applyState(data, animate = true) {
        const oldStage = stage;
        stage = data.stage;
        if (data.hack) hack = data.hack;
        if (data.energy) {
            const sameModules = energy && JSON.stringify(energy.modules) === JSON.stringify(data.energy.modules);
            energy = data.energy;
            if (validEnergyRoutes(energy.routes, energy.modules)) energyRoutes = [...energy.routes];
            else if (!sameModules || !validEnergyRoutes(energyRoutes, energy.modules)) energyRoutes = restoreEnergyRoutes(energy.modules);
            if (stage >= 2) {
                try { sessionStorage.removeItem(energyProgressKey); } catch { /* Optional storage. */ }
            }
        }
        if (Array.isArray(data.marks)) marks = data.marks;
        if (Array.isArray(data.pulses)) pulses = data.pulses;
        if (Array.isArray(data.decoderAddresses)) decoderAddresses = data.decoderAddresses;
        if (Array.isArray(data.signatures)) signatures = data.signatures;
        if (stage >= 3) wheels = pulses.map(group => group[0] * 4 + group[1] * 2 + group[2]);
        if (stage >= 4) decoderRoutes = decoderAddresses.map(address => marks.indexOf(address) + 1);
        render();
        section.dispatchEvent(new CustomEvent('command-state', {detail: data.commandRetryAfterMs || 0}));
        if (animate && oldStage === 0 && stage === 1) playMarks();
        if (animate && oldStage < 2 && stage === 2) {
            playPulses();
            if (oldStage === 1 && window.innerWidth < 900) receiverPanel.scrollIntoView({
                block: 'nearest', inline: 'nearest',
                behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
            });
        }
    }

    async function submit(action, payload, panel) {
        if (busy || !token) return;
        busy = true;
        render();
        try {
            const data = await request(action, payload);
            if (!data) return;
            feedback(panel, data.success);
            if (data.success || action === 'hack' || action === 'repair' || action === 'energy') applyState(data);
            if (!data.success) status.textContent = 'СИГНАЛ ОТКЛОНЁН';
        } catch {
            status.textContent = 'СИГНАЛ ПОТЕРЯН';
            feedback(panel, false);
        } finally {
            busy = false;
            const message = status.textContent;
            render();
            if (message === 'СИГНАЛ ОТКЛОНЁН' || message === 'СИГНАЛ ПОТЕРЯН') {
                status.textContent = message;
                if (panel === tv) tvStatus.textContent = message;
                if ((action === 'hack' || action === 'repair') && message === 'СИГНАЛ ПОТЕРЯН') hackStatus.textContent = 'НЕТ СВЯЗИ';
                if (action === 'energy') energyStatus.textContent = message === 'СИГНАЛ ПОТЕРЯН' ? 'НЕТ СВЯЗИ' : 'ПУСК ОТКЛОНЁН';
                window.setTimeout(() => {
                    if (status.textContent !== message) return;
                    status.textContent = stageMessages[stage];
                    if (action === 'hack' || action === 'repair') renderHack();
                    if (action === 'energy') renderEnergy();
                    renderTv();
                }, 1500);
            }
        }
    }

    replayMarksButton.addEventListener('click', playMarks);
    verifyEnergyButton.addEventListener('click', () => submit('energy', {routes: [...energyRoutes]}, relayPanel));
    replayPulsesButton.addEventListener('click', playPulses);
    verifyReceiverButton.addEventListener('click', () => submit('finish', {wheels}, receiverPanel));
    verifyDecoderButton?.addEventListener('click', () => submit('decoder', {routes: [...decoderRoutes]}, decoderPanel));
    for (const button of tvChoices) {
        button.textContent = glyphs[Number(button.dataset.tvChoice)];
        button.addEventListener('click', () => {
            const symbol = Number(button.dataset.tvChoice);
            if (stage !== 4 || busy || selectedSymbols.includes(symbol) || selectedSymbols.length >= 5) return;
            selectedSymbols.push(symbol);
            renderTv();
        });
    }
    clearTv?.addEventListener('click', () => {
        if (busy) return;
        selectedSymbols = [];
        renderTv();
    });
    verifyTv?.addEventListener('click', () => submit('terminal', {symbols: [...selectedSymbols]}, tv));

    function showChapter(data, animate = true) {
        active = true;
        stayHomePuzzles.pauseForChapter();
        anchor.classList.add('chapter-unlocked');
        lockTrigger.disabled = true;
        lockTrigger.dataset.state = 'open';
        lockTrigger.setAttribute('aria-label', 'Кодовый замок, открыто');
        section.hidden = false;
        applyState(data, animate);
        try { sessionStorage.setItem(tokenKey, token); } catch { /* Optional storage. */ }
    }

    function beginIntro() {
        clearTimeout(introTimer);
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
            section.dataset.intro = 'done';
            return;
        }
        section.dataset.intro = 'centre';
        introTimer = setTimeout(() => {
            section.dataset.intro = 'sides';
            introTimer = setTimeout(() => { section.dataset.intro = 'done'; }, 3000);
        }, 2400);
    }

    async function open() {
        if (!token || !dialog.open) return false;
        if (!active) {
            try {
                const data = await request('state');
                if (!data || !dialog.open) return false;
                section.dataset.intro = 'centre';
                showChapter(data);
            } catch { return; }
        }
        closingForChapter = true;
        dialog.close();
        beginIntro();
        return true;
    }

    function stop() {
        clearTimeout(introTimer);
        clearTimeout(hackTimer);
        clearTimeout(hackFlashTimer);
        delete section.dataset.intro;
        stopPlayback();
        token = null;
        active = false;
        closingForChapter = false;
        stage = 0;
        hack = null;
        energy = null;
        energyRoutes = [];
        wheels = [0, 0, 0];
        decoderAddresses = [];
        decoderRoutes = [0, 0, 0, 0];
        marks = [];
        pulses = [];
        signatures = [];
        selectedSymbols = [];
        poweredPanels.clear();
        busy = false;
        section.hidden = true;
        anchor.classList.remove('chapter-unlocked');
        lockTrigger.disabled = false;
        lockTrigger.dataset.state = 'input';
        lockTrigger.setAttribute('aria-label', 'Кодовый замок');
    }

    async function restore() {
        try { token = sessionStorage.getItem(tokenKey); } catch { return; }
        if (hosted && !token) {
            try {
                if (!localStorage.getItem(replayKey)) token = localStorage.getItem(visitorKey);
            } catch { /* Optional storage. */ }
        }
        if (!token) return;
        lockTrigger.disabled = true;
        try {
            const data = await request('state');
            if (data) {
                section.dataset.intro = 'done';
                showChapter(data, false);
            }
        } catch {
            stop();
            try { sessionStorage.removeItem(tokenKey); } catch { /* Optional storage. */ }
        } finally {
            if (!active) lockTrigger.disabled = false;
        }
    }

    restore();
    window.addEventListener('pageshow', () => {
        if (active && stage === 0) renderHack();
    });
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) clearTimeout(hackTimer);
        else if (active && stage === 0) renderHack();
    });

    return {
        prepare(chapterToken) {
            if (active) return true;
            stop();
            if (!chapterToken) return false;
            token = chapterToken;
            try { localStorage.removeItem(replayKey); } catch { /* Optional storage. */ }
            return true;
        },
        advance: open,
        sendCommand(command) { return request('command', {command}); },
        onDialogClose() {
            const automatic = closingForChapter;
            closingForChapter = false;
            if (!active) stop();
            return automatic;
        },
        onPageHide() {
            stopPlayback();
            clearTimeout(introTimer);
            clearTimeout(hackTimer);
            if (active && section.dataset.intro) section.dataset.intro = 'done';
            if (!active) stop();
        },
        stop
    };
})();

