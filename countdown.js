const createDigit = (() => {
    const segments = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];

    return function createDigit(number) {
        const digit = document.createElement('span');
        digit.className = 'digit';
        digit.setAttribute('aria-hidden', 'true');

        for (const name of 'abcdefg') {
            const segment = document.createElement('span');
            segment.className = `segment segment-${name}`;
            segment.classList.toggle('is-on', (segments[number] ?? 'g').includes(name));
            digit.append(segment);
        }

        return digit;
    };
})();

(() => {
    const deadline = Date.parse(document.getElementById('release-date').dateTime);
    const title = document.getElementById('timer-title');
    const elements = {
        days: document.getElementById('days'),
        hours: document.getElementById('hours'),
        minutes: document.getElementById('minutes'),
        seconds: document.getElementById('seconds')
    };

    function showValue(element, formatted) {
        const readable = document.createElement('span');
        readable.className = 'visually-hidden';
        readable.textContent = formatted;
        element.replaceChildren(readable, ...Array.from(formatted, createDigit));
    }

    function render() {
        const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
        const values = {
            days: Math.floor(remaining / 86400),
            hours: Math.floor(remaining / 3600) % 24,
            minutes: Math.floor(remaining / 60) % 60,
            seconds: remaining % 60
        };

        for (const [unit, value] of Object.entries(values)) {
            const formatted = String(value).padStart(2, '0');
            if (elements[unit].textContent !== formatted) {
                showValue(elements[unit], formatted);
            }
        }

        const status = remaining === 0 ? 'Отсчёт завершён' : 'До релиза';
        if (title.textContent !== status) {
            title.textContent = status;
        }
    }

    render();
    window.setInterval(render, 250);
    document.addEventListener('visibilitychange', render);
})();
