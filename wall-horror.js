(() => {
    'use strict';

    const section = document.querySelector('.chapter-two');
    if (!section) return;

    const controls = Array.from(section.querySelectorAll('.wall-horror [data-horror-action]'));
    if (!controls.length) return;

    const byAction = new Map(controls.map(button => [button.dataset.horrorAction, button]));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let breaker = false;
    let contact = false;
    let redLamp = false;
    let radioPosition = 0;
    let effectTimer;
    let idleTimer;
    let presenceTimer;
    let blackoutTimer;
    let idleEventPhase = 0;
    let idleResponse = false;
    let effectButton;
    let audioContext;
    let audioBus;
    let noiseBuffer;
    let soundGeneration = 0;
    let pageActive = true;
    const playing = new Set();
    const hardwareClips = {
        breaker: new Audio('assets/chapter2/breaker-switch.mp3'),
        knock: new Audio('assets/chapter2/contact-button.mp3')
    };
    for (const clip of Object.values(hardwareClips)) {
        clip.preload = 'auto';
        clip.volume = 0.8;
    }

    function phase() {
        return Number(section.dataset.phase) || 0;
    }

    function visible() {
        return pageActive && !document.hidden && !section.hidden && phase() >= 2;
    }

    function setPressed(action, pressed) {
        const button = byAction.get(action);
        if (!button) return;
        button.dataset.active = String(pressed);
        button.setAttribute('aria-pressed', String(pressed));
    }

    function renderLight() {
        section.dataset.horrorLight = phase() >= 3 ? (breaker ? 'dim' : redLamp ? 'red' : 'normal') : 'normal';
        setPressed('breaker', breaker);
        setPressed('lamp', redLamp);
        const breakerButton = byAction.get('breaker');
        const lampButton = byAction.get('lamp');
        if (breakerButton) breakerButton.dataset.position = breaker ? '1' : '0';
        if (lampButton) lampButton.dataset.position = redLamp ? '1' : '0';
    }

    function renderRadio() {
        const radio = byAction.get('radio');
        if (radio) radio.dataset.position = String(radioPosition);
        setPressed('radio', radioPosition !== 0);
    }

    function stopSounds() {
        soundGeneration += 1;
        for (const clip of Object.values(hardwareClips)) {
            clip.pause();
            clip.currentTime = 0;
        }
        for (const source of playing) {
            try { source.stop(); } catch { /* Already ended. */ }
        }
        playing.clear();
    }

    function playHardware(action) {
        if (!visible()) return;
        const clip = hardwareClips[action];
        clip.currentTime = 0;
        clip.play().catch(() => {});
    }

    function track(source, nodes) {
        playing.add(source);
        source.onended = () => {
            playing.delete(source);
            source.disconnect();
            nodes.forEach(node => node.disconnect());
        };
    }

    function tone(at, hz, duration, volume, endingHz = hz, type = 'sine') {
        const oscillator = audioContext.createOscillator();
        const envelope = audioContext.createGain();
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(hz, at);
        oscillator.frequency.exponentialRampToValueAtTime(endingHz, at + duration);
        envelope.gain.setValueAtTime(0.001, at);
        envelope.gain.linearRampToValueAtTime(volume, at + 0.012);
        envelope.gain.exponentialRampToValueAtTime(0.001, at + duration);
        oscillator.connect(envelope).connect(audioBus);
        track(oscillator, [envelope]);
        oscillator.start(at);
        oscillator.stop(at + duration + 0.015);
    }

    function noise(at, duration, volume, frequency) {
        if (!noiseBuffer) {
            noiseBuffer = audioContext.createBuffer(1, audioContext.sampleRate, audioContext.sampleRate);
            const samples = noiseBuffer.getChannelData(0);
            for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
        }
        const source = audioContext.createBufferSource();
        const filter = audioContext.createBiquadFilter();
        const envelope = audioContext.createGain();
        source.buffer = noiseBuffer;
        filter.type = 'bandpass';
        filter.frequency.value = frequency;
        filter.Q.value = 0.8;
        envelope.gain.setValueAtTime(0.001, at);
        envelope.gain.linearRampToValueAtTime(volume, at + 0.01);
        envelope.gain.exponentialRampToValueAtTime(0.001, at + duration);
        source.connect(filter).connect(envelope).connect(audioBus);
        track(source, [filter, envelope]);
        source.start(at);
        source.stop(at + duration);
    }

    function metalTap(at, long = false, volume = 0.22) {
        const duration = long ? 0.24 : 0.12;
        tone(at, 164, duration, volume, 92, 'triangle');
        tone(at + 0.008, 485, duration, volume * 0.28, 230);
        noise(at, 0.055, volume * 0.27, 1150);
    }

    // Cyrillic Morse: С Т Р А Х. Short and long knocks differ in spacing and decay.
    function pipeMessage(at) {
        for (const letter of ['...', '-', '.-.', '.-', '....']) {
            for (const mark of letter) {
                metalTap(at, mark === '-');
                at += mark === '-' ? 0.48 : 0.22;
            }
            at += 0.38;
        }
    }

    function telephone(at) {
        for (let ring = 0; ring < 3; ring++) {
            for (let tremor = 0; tremor < 6; tremor++) {
                const start = at + ring * 1.15 + tremor * 0.085;
                tone(start, 440, 0.08, 0.11, 421, 'triangle');
                tone(start, 570, 0.075, 0.065, 534);
            }
        }
        noise(at + 3.03, 0.45, 0.15, 1350);
    }

    function distantBreath(at, intensity) {
        tone(at, 73, 1.35, 0.052 * intensity, 54, 'triangle');
        noise(at + 0.19, 0.62, 0.13 * intensity, 280);
        noise(at + 0.86, 0.72, 0.085 * intensity, 510);
    }

    async function playSound(makeSound, gesture = true) {
        stopSounds();
        const generation = soundGeneration;
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context || !visible()) return;
        try {
            if (!audioContext) {
                if (!gesture) return;
                audioContext = new Context();
                audioBus = audioContext.createGain();
                audioBus.gain.value = 0.32;
                audioBus.connect(audioContext.destination);
            }
            if (audioContext.state !== 'running') {
                if (!gesture) return;
                await audioContext.resume();
            }
            if (!visible() || soundGeneration !== generation || audioContext.state !== 'running') return;
            makeSound(audioContext.currentTime + 0.025);
        } catch { /* The visual interaction remains usable if sound is unavailable. */ }
    }

    function clearEffect() {
        clearTimeout(effectTimer);
        effectTimer = undefined;
        delete section.dataset.horrorEffect;
        if (effectButton) setPressed(effectButton, false);
        effectButton = undefined;
    }

    function showEffect(effect, duration, button) {
        clearEffect();
        section.dataset.horrorEffect = effect;
        effectButton = button;
        if (button) setPressed(button, true);
        effectTimer = setTimeout(clearEffect, reducedMotion.matches ? Math.min(duration, 1500) : duration);
    }

    function clearPresence() {
        clearTimeout(presenceTimer);
        presenceTimer = undefined;
        delete section.dataset.horrorPresence;
    }

    function showPresence(duration) {
        clearPresence();
        section.dataset.horrorPresence = 'true';
        presenceTimer = setTimeout(clearPresence, reducedMotion.matches ? 1800 : duration);
    }

    function clearBlackout() {
        clearTimeout(blackoutTimer);
        blackoutTimer = undefined;
        delete section.dataset.horrorBlackout;
    }

    function showBlackout() {
        clearBlackout();
        section.dataset.horrorBlackout = 'true';
        blackoutTimer = setTimeout(clearBlackout, reducedMotion.matches ? 1100 : 780);
    }

    function scheduleIdle() {
        clearTimeout(idleTimer);
        if (!visible() || phase() < 3) return;
        const currentPhase = phase();
        const first = idleEventPhase !== currentPhase;
        const late = currentPhase >= 4;
        const delay = first
            ? (late ? 7000 + Math.random() * 7000 : 12000 + Math.random() * 8000)
            : (late ? 22000 + Math.random() * 18000 : 28000 + Math.random() * 22000);
        idleTimer = setTimeout(() => {
            if (visible() && phase() === currentPhase && !section.dataset.horrorEffect && !section.dataset.horrorPresence && !section.dataset.horrorBlackout && !playing.size) {
                idleEventPhase = currentPhase;
                const hasPresence = Math.random() < (late ? 0.74 : 0.45);
                const isRadio = hasPresence || Math.random() < 0.56;
                if (hasPresence) showPresence(1800 + Math.random() * 1700);
                showEffect(isRadio ? 'radio' : 'knock', hasPresence ? 1200 : 950);
                idleResponse = true;
                playSound(at => {
                    if (hasPresence) {
                        noise(at, 0.28, 0.055, 820);
                        distantBreath(at + 0.27, late ? 1 : 0.75);
                    } else if (isRadio) {
                        tone(at, 63, 0.85, 0.055, 43);
                        noise(at + 0.07, 0.43, 0.065, 820);
                    } else {
                        metalTap(at, true, 0.14);
                        tone(at + 0.09, 67, 0.72, 0.065, 42);
                    }
                }, false);
            }
            scheduleIdle();
        }, delay);
    }

    const actions = {
        breaker() {
            breaker = !breaker;
            renderLight();
            if (phase() >= 3) showBlackout();
            stopSounds();
            playHardware('breaker');
        },
        knock() {
            if (phase() < 3) {
                contact = !contact;
                setPressed('knock', contact);
                stopSounds();
                playHardware('knock');
                return;
            }
            section.dataset.horrorReveal = 'true';
            showEffect('knock', 5600, 'knock');
            const duration = hardwareClips.knock.duration;
            const delay = Number.isFinite(duration) ? duration : 0.5;
            playSound(at => pipeMessage(at + delay));
            playHardware('knock');
        },
        radio() {
            radioPosition = (radioPosition + 1) % 4;
            renderRadio();
            showEffect('radio', radioPosition === 3 ? 2500 : 850);
            playSound(at => {
                noise(at, 0.38, 0.12, 1250 + radioPosition * 180);
                if (radioPosition === 3) {
                    tone(at + 0.36, 242, 0.52, 0.065, 217, 'triangle');
                    metalTap(at + 1.15, true, 0.10);
                }
            });
        },
        lamp() {
            redLamp = !redLamp;
            renderLight();
            playSound(at => {
                metalTap(at, false, 0.12);
                tone(at + 0.12, 115, 0.19, 0.046, 61);
            });
        },
        call() {
            showEffect('call', 3650, 'call');
            showPresence(3200);
            playSound(telephone);
        },
        memory() {
            section.dataset.horrorMemory = 'true';
            showEffect('memory', 2500, 'memory');
            showPresence(2900);
            playSound(at => {
                tone(at, 392, 0.55, 0.052, 374);
                tone(at + 0.38, 311, 0.7, 0.065, 298);
                tone(at + 0.9, 196, 0.8, 0.045, 174);
                noise(at + 1.5, 0.42, 0.035, 750);
                distantBreath(at + 0.88, 0.7);
            });
        }
    };

    function pause() {
        clearTimeout(idleTimer);
        idleResponse = false;
        clearEffect();
        clearPresence();
        clearBlackout();
        stopSounds();
        if (audioContext?.state === 'running') audioContext.suspend().catch(() => {});
    }

    function sync() {
        for (const button of controls) button.hidden = section.hidden || phase() < Number(button.dataset.minPhase || 2);
        if (phase() >= 2 && !section.hidden) section.dataset.horrorTension = String(Math.min(3, phase() - 1));
        else delete section.dataset.horrorTension;
        if (!visible()) {
            pause();
            if (section.hidden) {
                breaker = false;
                contact = false;
                redLamp = false;
                radioPosition = 0;
                idleEventPhase = 0;
                delete section.dataset.horrorReveal;
                delete section.dataset.horrorMemory;
                renderLight();
                setPressed('knock', false);
                renderRadio();
            }
            return;
        }
        scheduleIdle();
    }

    for (const button of controls) {
        button.dataset.active = 'false';
        button.setAttribute('aria-pressed', 'false');
        button.addEventListener('click', () => {
            if (button.hidden || !visible()) return;
            idleResponse = false;
            clearEffect();
            clearPresence();
            clearBlackout();
            actions[button.dataset.horrorAction]?.();
            scheduleIdle();
        });
    }

    function noteInteraction() {
        if (!visible()) return;
        if (idleResponse) {
            idleResponse = false;
            clearEffect();
            clearPresence();
            stopSounds();
        }
        scheduleIdle();
        // Unlock the ambient audio path on a genuine gesture without interrupting sounds.
        if ((!audioContext || audioContext.state !== 'running') && !playing.size) playSound(() => {});
    }

    section.addEventListener('pointerdown', noteInteraction, {passive: true});
    section.addEventListener('keydown', noteInteraction);

    renderLight();
    renderRadio();
    new MutationObserver(sync).observe(section, {attributes: true, attributeFilter: ['hidden', 'data-phase']});
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('pagehide', () => {
        pageActive = false;
        pause();
    });
    window.addEventListener('pageshow', () => {
        pageActive = true;
        sync();
    });
    sync();
})();
