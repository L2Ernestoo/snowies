import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createSnowies } from '../src/index';
import { de, es, fr, pt } from '../src/locales';

describe('createSnowies', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    document.head.innerHTML = '';
    window.localStorage.clear();
  });

  afterEach(() => {
    document.body.innerHTML = '';
    document.head.innerHTML = '';
  });

  it('mounts classic preset modules and cleans up completely on destroy()', () => {
    const controller = createSnowies({ preset: 'classic' });

    expect(controller.getState().active).toBe(true);
    expect(document.querySelector('[data-snowies-lights]')).not.toBeNull();
    expect(document.querySelector('[data-snowies-burst-layer]')).not.toBeNull();
    expect(document.querySelector('[data-snowies-toggle]')).not.toBeNull();

    controller.destroy();

    expect(document.querySelector('[data-snowies-snow]')).toBeNull();
    expect(document.querySelector('[data-snowies-lights]')).toBeNull();
    expect(document.querySelector('[data-snowies-burst-layer]')).toBeNull();
    expect(document.querySelector('[data-snowies-toggle]')).toBeNull();
  });

  it('toggles effects ON/OFF and persists user preference in localStorage', () => {
    const controller = createSnowies({
      preset: 'classic',
      toggleButton: { persist: true, storageKey: 'test:snowies' },
    });

    expect(controller.getState().active).toBe(true);

    const next = controller.toggle();
    expect(next).toBe(false);
    expect(window.localStorage.getItem('test:snowies')).toBe('false');
    expect(document.querySelector('[data-snowies-lights]')).toBeNull();
    expect(document.querySelector('[data-snowies-toggle]')).not.toBeNull();

    controller.destroy();

    const second = createSnowies({
      preset: 'classic',
      toggleButton: { persist: true, storageKey: 'test:snowies' },
    });
    expect(second.getState().active).toBe(false);
    expect(second.getState().userDisabled).toBe(true);
    second.destroy();
  });

  it('stays completely inactive outside the configured schedule', () => {
    const controller = createSnowies({
      preset: 'festive',
      schedule: {
        from: '12-01',
        to: '01-06',
        now: new Date(2026, 6, 15),
      },
    });

    const state = controller.getState();
    expect(state.inSchedule).toBe(false);
    expect(state.active).toBe(false);
    expect(document.querySelector('[data-snowies-lights]')).toBeNull();
    expect(document.querySelector('[data-snowies-toggle]')).toBeNull();

    controller.destroy();
  });

  it('supports runtime preset switching and custom toggle button styles', () => {
    const controller = createSnowies({ preset: 'snow-only', toggleButton: { persist: false } });
    expect(document.querySelector('[data-snowies-lights]')).toBeNull();

    controller.update({
      preset: 'minimal',
      toggleButton: {
        variant: 'pill',
        textOn: 'Activo',
        style: { borderRadius: '8px' },
        persist: false,
      },
    });

    const lightsStrip = document
      .querySelector('[data-snowies-lights]')
      ?.shadowRoot?.querySelector('.strip');
    expect(lightsStrip?.getAttribute('data-style')).toBe('minimal');
    expect(lightsStrip?.querySelectorAll('.dot').length).toBeGreaterThan(0);
    expect(lightsStrip?.querySelectorAll('.glint').length).toBeGreaterThan(0);

    const toggleHost = document.querySelector('[data-snowies-toggle]');
    expect(toggleHost?.shadowRoot?.textContent).toContain('Activo');

    controller.destroy();
  });

  it('triggers snow burst on button click via event delegation', () => {
    const btn = document.createElement('button');
    btn.textContent = 'Reserve';
    document.body.appendChild(btn);

    const controller = createSnowies({ preset: 'classic', toggleButton: { persist: false } });
    btn.click();

    const layer = document.querySelector('[data-snowies-burst-layer]');
    expect(layer?.shadowRoot?.querySelectorAll('.burst-group').length).toBe(1);

    const buttonSnowStyle = document.querySelector('style[data-snowies-button-snow]');
    expect(buttonSnowStyle?.textContent).toContain(':where([data-snowies-snow])::after');
    expect(buttonSnowStyle?.textContent).toContain(':where(.snowies-snow)::after');

    // Can disable buttonSnow independently while keeping buttonBurst active
    controller.update({ buttonSnow: false, toggleButton: { persist: false } });
    expect(document.querySelector('style[data-snowies-button-snow]')).toBeNull();
    expect(document.querySelector('[data-snowies-burst-layer]')).not.toBeNull();

    // Can switch to 'all' mode and 'fluffy' style
    controller.update({
      buttonSnow: { enabled: true, mode: 'all', style: 'fluffy' },
      toggleButton: { persist: false },
    });
    const allStyle = document.querySelector('style[data-snowies-button-snow]');
    expect(allStyle?.textContent).toContain('button:not([data-snowies-ignore])');
    expect(allStyle?.textContent).toContain('height: 16px');

    controller.destroy();
    expect(document.querySelector('style[data-snowies-button-snow]')).toBeNull();
  });

  it('supports lights animation modes, toggle position, and custom text labels', () => {
    const controller = createSnowies({
      preset: 'classic',
      lights: { animation: 'wave' },
      snow: { contrasting: 'auto', mouseWind: true },
      toggleButton: {
        position: 'bottom-left',
        variant: 'pill',
        textOn: 'Navidad',
        textOff: 'Pausado',
        persist: false,
      },
    });

    const lightsHost = document.querySelector<HTMLElement>('[data-snowies-lights]');
    expect(lightsHost?.style.pointerEvents).toBe('none');
    expect(lightsHost?.shadowRoot?.querySelector('.strip')?.getAttribute('data-animation')).toBe(
      'wave',
    );
    expect(lightsHost?.shadowRoot?.querySelector('.strip')?.getAttribute('data-interactive')).toBe(
      'true',
    );

    const toggleHost = document.querySelector<HTMLElement>('[data-snowies-toggle]');
    expect(toggleHost?.style.left).toBe('16px');
    expect(toggleHost?.shadowRoot?.textContent).toContain('Navidad');

    controller.update({
      lights: { animation: 'steady', interactive: false },
      toggleButton: { persist: false },
    });
    const steadyStrip = document
      .querySelector('[data-snowies-lights]')
      ?.shadowRoot?.querySelector('.strip');
    expect(steadyStrip?.getAttribute('data-animation')).toBe('steady');
    expect(steadyStrip?.getAttribute('data-interactive')).toBe('false');

    controller.destroy();
  });

  it('opens right-click settings menu, applies & persists user prefs, and resets cleanly', () => {
    const controller = createSnowies({
      preset: 'classic',
      toggleButton: { menu: true, persist: true, storageKey: 'test:menu' },
    });

    const toggleHost = document.querySelector('[data-snowies-toggle]');
    const shadow = toggleHost?.shadowRoot;
    const trigger = shadow?.querySelector<HTMLButtonElement>('.trigger');
    const menu = shadow?.querySelector<HTMLDivElement>('.menu');

    expect(menu).not.toBeNull();
    expect(menu?.classList.contains('is-open')).toBe(false);

    // Right-click opens menu
    trigger?.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    expect(menu?.classList.contains('is-open')).toBe(true);

    // Change lights palette to 'ice', button snow style to 'fluffy', snow style to 'crystals', and enable floor snow accumulation
    shadow?.querySelector<HTMLButtonElement>('[data-seg="lightsPalette"] button[data-val="ice"]')?.click();
    shadow?.querySelector<HTMLButtonElement>('[data-seg="buttonSnowStyle"] button[data-val="fluffy"]')?.click();
    shadow?.querySelector<HTMLButtonElement>('[data-seg="snowStyle"] button[data-val="crystals"]')?.click();
    const accInput = shadow?.querySelector<HTMLInputElement>('input[data-field="snowAccumulate"]');
    if (accInput) {
      accInput.checked = true;
      accInput.dispatchEvent(new Event('change', { bubbles: true }));
    }

    // Menu stays open while tweaking preferences
    expect(menu?.classList.contains('is-open')).toBe(true);
    expect(controller.getState().config.lights.palette).toBe('ice');
    expect(controller.getState().config.buttonSnow.style).toBe('fluffy');
    expect(controller.getState().config.snow.style).toBe('crystals');
    expect(controller.getState().config.snow.accumulate).toBe(true);
    expect(window.localStorage.getItem('test:menu:prefs')).toContain('"snowAccumulate":true');

    // Reset restores defaults and clears stored prefs
    shadow?.querySelector<HTMLButtonElement>('[data-action="reset"]')?.click();
    expect(controller.getState().config.lights.palette).toBe('classic');
    expect(controller.getState().config.buttonSnow.style).toBe('subtle');
    expect(controller.getState().config.snow.style).toBe('classic');
    expect(controller.getState().config.snow.accumulate).toBe(false);
    expect(window.localStorage.getItem('test:menu:prefs')).toBeNull();

    // Disabling menu removes popover element
    controller.update({ toggleButton: { menu: false, persist: false } });
    expect(document.querySelector('[data-snowies-toggle]')?.shadowRoot?.querySelector('.menu')).toBeNull();

    controller.destroy();
  });

  it('supports tree-shakeable locales (es, pt, fr, de) and runtime language switching', () => {
    const controller = createSnowies({
      preset: 'classic',
      labels: es,
      toggleButton: { menu: true, variant: 'pill', persist: false },
    });

    const getMenuText = () =>
      document.querySelector('[data-snowies-toggle]')?.shadowRoot?.textContent ?? '';

    expect(getMenuText()).toContain('Navidad');
    expect(getMenuText()).toContain('Restablecer');
    expect(getMenuText()).toContain('Luces');

    controller.update({ labels: pt, toggleButton: { menu: true, variant: 'pill', persist: false } });
    expect(getMenuText()).toContain('Natal');
    expect(getMenuText()).toContain('Redefinir');

    controller.update({ labels: fr, toggleButton: { menu: true, variant: 'pill', persist: false } });
    expect(getMenuText()).toContain('Noël');
    expect(getMenuText()).toContain('Réinitialiser');

    controller.update({ labels: de, toggleButton: { menu: true, variant: 'pill', persist: false } });
    expect(getMenuText()).toContain('Festlich');
    expect(getMenuText()).toContain('Zurücksetzen');

    // Passing undefined resets back to English defaults
    controller.update({
      labels: undefined,
      toggleButton: { menu: true, variant: 'pill', persist: false },
    });
    expect(getMenuText()).toContain('Holiday');
    expect(getMenuText()).toContain('Reset');

    controller.destroy();
  });

  it('keeps holiday scene off by default and mounts Santa & snowmen when enabled', () => {
    const controller = createSnowies({ preset: 'classic', toggleButton: { persist: false } });
    expect(document.querySelector('[data-snowies-scene]')).toBeNull();

    controller.update({
      scene: { santa: true, snowmen: true },
      toggleButton: { persist: false },
    });

    const sceneHost = document.querySelector<HTMLElement>('[data-snowies-scene]');
    expect(sceneHost).not.toBeNull();
    expect(sceneHost?.style.pointerEvents).toBe('none');
    expect(sceneHost?.shadowRoot?.querySelector('.santa')).not.toBeNull();
    expect(sceneHost?.shadowRoot?.querySelectorAll('.snowman').length).toBe(2);

    // Animated reindeer groups must not carry inline SVG transform attributes (CSS animation would overwrite them)
    const deer1 = sceneHost?.shadowRoot?.querySelector('.deer-1');
    const deer2 = sceneHost?.shadowRoot?.querySelector('.deer-2');
    expect(deer1?.getAttribute('transform')).toBeNull();
    expect(deer2?.getAttribute('transform')).toBeNull();
    expect(deer1?.parentElement?.getAttribute('transform')).toBe('translate(88, 12)');
    expect(deer2?.parentElement?.getAttribute('transform')).toBe('translate(124, 10)');

    controller.destroy();
    expect(document.querySelector('[data-snowies-scene]')).toBeNull();
  });
});
