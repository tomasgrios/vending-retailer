/*
Avisos al escanear: sonido (Web Audio, sin archivos) y vibración. iPhone no permite vibrar desde
la web, ahí queda el sonido.
*/

let context: AudioContext | null = null;

/** Los navegadores solo dejan sonar si el audio se habilitó con un toque: llamarlo en el botón. */
export function unlockAudio() {
    try {
        context ??= new AudioContext();
        void context.resume();
    } catch {
        // sin audio: queda la vibración
    }
}

function tone(frequency: number, start: number, seconds: number, type: OscillatorType) {
    if (!context) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.value = 0.2;
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(context.currentTime + start);
    oscillator.stop(context.currentTime + start + seconds);
}

/** Dos tonos agudos si se reconoció; uno grave y doble vibración si no. */
export function scanFeedback(recognized: boolean) {
    if (recognized) {
        tone(880, 0, 0.09, "sine");
        tone(1320, 0.1, 0.12, "sine");
        navigator.vibrate?.(120);
    } else {
        tone(220, 0, 0.18, "square");
        tone(180, 0.22, 0.25, "square");
        navigator.vibrate?.([100, 80, 100]);
    }
}
