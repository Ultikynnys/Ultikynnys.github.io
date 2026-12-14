import { fetchText } from './util';

export async function loadFooter(): Promise<void> {
    const container = document.getElementById('footer-container');
    if (!container) return;
    try {
        container.innerHTML = await fetchText('footer.html');
        const footer = container.querySelector('footer');
        const text = footer?.querySelector('.footer-text');

        const CATS_FOR_MS = 20000;  // keep spawning cats for 20s
        const EFFECT_DURATION_MS = 25120;
        const CAT_LIFE_MS = 3500;
        const SPAWN_EVERY_MS = 600;
        const TRIPLE_MS = 500;      // three clicks within this window arm the secret

        let active = false;
        let clicks = 0;
        let clickTimer = 0;
        let timers: number[] = [];
        const cats = new Set<HTMLImageElement>();

        const spawnCat = (): void => {
            const image = document.createElement('img');
            image.src = 'images/nyan.gif'; image.alt = ''; image.className = 'nyan-cat'; image.draggable = false;
            image.style.top = `${Math.random() * (window.innerHeight - 100)}px`;
            document.body.append(image);
            cats.add(image);
            timers.push(window.setTimeout(() => { image.remove(); cats.delete(image); }, CAT_LIFE_MS));
        };

        const stop = (): void => {
            active = false;
            clicks = 0;
            window.clearTimeout(clickTimer);
            for (const id of timers) { window.clearTimeout(id); window.clearInterval(id); }
            timers = [];
            for (const image of cats) image.remove();
            cats.clear();
            text?.classList.remove('rainbow-text');
        };

        const start = (): void => {
            active = true;
            text?.classList.add('rainbow-text');
            if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                spawnCat();
                const spawner = window.setInterval(spawnCat, SPAWN_EVERY_MS);
                timers.push(spawner, window.setTimeout(() => window.clearInterval(spawner), CATS_FOR_MS));
            }
            timers.push(window.setTimeout(stop, EFFECT_DURATION_MS));
        };

        // Three clicks within a short window arm the secret; a single click switches it off.
        const activate = (): void => {
            if (active) { stop(); return; }
            window.clearTimeout(clickTimer);
            clickTimer = window.setTimeout(() => { clicks = 0; }, TRIPLE_MS);
            if (++clicks === 3) { clicks = 0; start(); }
        };
        footer?.addEventListener('click', activate);
        footer?.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(); }
        });
    } catch (error) { console.warn('Footer unavailable', error); }
}
