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

    const snowCapStyle = document.querySelector('style[data-snowies-snowcap]');
    expect(snowCapStyle?.textContent).toContain('[data-snowies-btn]::after');
    expect(snowCapStyle?.textContent).toContain('.snowies-btn::after');

    controller.destroy();
  });
});
