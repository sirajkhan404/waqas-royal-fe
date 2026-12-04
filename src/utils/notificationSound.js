const MUTE_STORAGE_KEY = "wr_notif_muted";
const EVENT_CHANNEL_NAME = "waqas_royal_events";
const EVENT_STORAGE_KEY = "wr_live_event";

let sharedAudioCtx = null;
let listenersAttached = false;

const getAudioContext = () => {
    if (typeof window === "undefined") return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!sharedAudioCtx) {
        sharedAudioCtx = new Ctx();
    }
    return sharedAudioCtx;
};

export const isSoundMuted = () => {
    try {
        return localStorage.getItem(MUTE_STORAGE_KEY) === "true";
    } catch {
        return false;
    }
};

export const setSoundMuted = (muted) => {
    try {
        localStorage.setItem(MUTE_STORAGE_KEY, muted ? "true" : "false");
    } catch {
        // Ignore storage errors in restricted environments
    }
};

/**
 * Unlocks Web Audio on the first user gesture so background polling chimes
 * can play reliably without browser autoplay blocks.
 */
export const unlockAudio = () => {
    try {
        const ctx = getAudioContext();
        if (ctx && ctx.state === "suspended") {
            ctx.resume().catch(() => {});
        }
    } catch {
        // Ignore audio errors
    }
};

export const initAudioUnlockListeners = () => {
    if (typeof window === "undefined" || listenersAttached) return;
    listenersAttached = true;
    const handleGesture = () => {
        unlockAudio();
        if (sharedAudioCtx && sharedAudioCtx.state === "running") {
            window.removeEventListener("pointerdown", handleGesture);
            window.removeEventListener("keydown", handleGesture);
            listenersAttached = false;
        }
    };
    window.addEventListener("pointerdown", handleGesture, { passive: true });
    window.addEventListener("keydown", handleGesture, { passive: true });
};

const MELODIES = {
    order: [
        { freq: 523.25, delay: 0, duration: 0.14 },
        { freq: 659.25, delay: 0.09, duration: 0.14 },
        { freq: 783.99, delay: 0.18, duration: 0.16 },
        { freq: 1046.5, delay: 0.27, duration: 0.28 },
    ],
    login: [
        { freq: 587.33, delay: 0, duration: 0.13 },
        { freq: 880.0, delay: 0.11, duration: 0.24 },
    ],
    register: [
        { freq: 659.25, delay: 0, duration: 0.12 },
        { freq: 783.99, delay: 0.1, duration: 0.12 },
        { freq: 987.77, delay: 0.2, duration: 0.24 },
    ],
};

const scheduleMelody = (ctx, type) => {
    const notes = MELODIES[type] || MELODIES.order;
    const now = ctx.currentTime;

    notes.forEach(({ freq, delay, duration }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + delay);

        gain.gain.setValueAtTime(0.0001, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.18, now + delay + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + delay);
        osc.stop(now + delay + duration + 0.02);
    });
};

export const playNotificationSound = (type = "order", { ignoreMute = false } = {}) => {
    try {
        if (!ignoreMute && isSoundMuted()) return;
        const ctx = getAudioContext();
        if (!ctx) return;

        if (ctx.state === "suspended") {
            ctx.resume()
                .then(() => scheduleMelody(ctx, type))
                .catch(() => {});
        } else {
            scheduleMelody(ctx, type);
        }
    } catch {
        // Never throw on sound playback failures
    }
};

/**
 * Broadcasts an app event across open tabs in the same browser.
 */
export const broadcastAppEvent = (payload) => {
    const event = {
        ...payload,
        eventId: payload.eventId || `${payload.type || "evt"}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: payload.timestamp || Date.now(),
    };

    try {
        if (typeof BroadcastChannel !== "undefined") {
            const channel = new BroadcastChannel(EVENT_CHANNEL_NAME);
            channel.postMessage(event);
            channel.close();
        }
    } catch {
        // Ignore BroadcastChannel errors
    }

    try {
        localStorage.setItem(EVENT_STORAGE_KEY, JSON.stringify(event));
    } catch {
        // Ignore storage errors
    }

    return event;
};

export const subscribeAppEvents = (onEvent) => {
    let channel = null;

    if (typeof BroadcastChannel !== "undefined") {
        try {
            channel = new BroadcastChannel(EVENT_CHANNEL_NAME);
            channel.onmessage = (e) => {
                if (e?.data) onEvent(e.data);
            };
        } catch {
            channel = null;
        }
    }

    const handleStorage = (e) => {
        if (e.key !== EVENT_STORAGE_KEY || !e.newValue) return;
        try {
            const parsed = JSON.parse(e.newValue);
            if (parsed) onEvent(parsed);
        } catch {
            // Ignore malformed JSON
        }
    };

    window.addEventListener("storage", handleStorage);

    return () => {
        if (channel) {
            try {
                channel.close();
            } catch {
                // Ignore close error
            }
        }
        window.removeEventListener("storage", handleStorage);
    };
};
