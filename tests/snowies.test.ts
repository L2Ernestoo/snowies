import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createSnowies } from '../src/index';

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
    const controller = createSnowies({ preset: 'minimal', toggleButton: { persist: false } });
    expect(document.querySelector('[data-snowies-lights]')).toBeNull();

    controller.update({
      preset: 'festive',
      toggleButton: {
        variant: 'pill',
        textOn: 'Activo',
        style: { borderRadius: '8px' },
        persist: false,
      },
    });

    expect(document.querySelector('[data-snowies-lights]')).not.toBeNull();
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

  it('switches built-in UI labels between es and en locales', () => {
    const controller = createSnowies({
      preset: 'classic',
      locale: 'en',
      toggleButton: { variant: 'pill', persist: false },
    });

    const toggleEn = document.querySelector('[data-snowies-toggle]');
    expect(toggleEn?.shadowRoot?.textContent).toContain('Holiday');
    expect(controller.getState().config.locale).toBe('en');

    controller.update({ locale: 'es', toggleButton: { variant: 'pill', persist: false } });
    const toggleEs = document.querySelector('[data-snowies-toggle]');
    expect(toggleEs?.shadowRoot?.textContent).toContain('Navidad');
    expect(controller.getState().config.locale).toBe('es');

    controller.destroy();
  });
});
