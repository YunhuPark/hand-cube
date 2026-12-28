// The shaders use per-step coefficients tuned for 60 Hz. Keep those units.
const STEP = 1 / 60;
const MAX_STEPS = 3;
const EPSILON = 1e-9;

export function createFixedStepClock() {
    let lastElapsed = 0;
    let accumulator = 0;
    let simulationTime = 0;
    return {
        reset() {
            lastElapsed = accumulator = simulationTime = 0;
        },
        advance(elapsed, step) {
            if (!Number.isFinite(elapsed) || elapsed < 0) return 0;
            if (elapsed < lastElapsed) {
                lastElapsed = elapsed;
                accumulator = 0;
                return 0;
            }
            // Drop excess catch-up time after a stall instead of flooding the GPU.
            accumulator += Math.min(elapsed - lastElapsed, STEP * MAX_STEPS);
            lastElapsed = elapsed;
            let count = 0;
            while (count < MAX_STEPS && accumulator + EPSILON >= STEP) {
                accumulator = Math.max(0, accumulator - STEP);
                simulationTime += STEP;
                step(simulationTime);
                count++;
            }
            return count;
        },
    };
}
