import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Icon } from './Icons';
import { Modal } from './components';
import { accents, applyAppearance, dayPeriod, readAppearance, revealRadius, saveAppearance } from './appearance';

const accentLabels = { mint: 'Mint', ocean: 'Ocean', plum: 'Plum' };

export default function AppearanceControls() {
  const [appearance, setAppearance] = useState(readAppearance);
  const [open, setOpen] = useState(false);
  const activeTransition = useRef(null);
  const waveTimer = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    const updateContext = () => {
      root.dataset.period = dayPeriod(new Date().getHours());
      root.dataset.pageHidden = document.hidden ? 'true' : 'false';
    };
    updateContext();
    document.addEventListener('visibilitychange', updateContext);
    const timer = setInterval(updateContext, 15 * 60 * 1000);
    return () => {
      document.removeEventListener('visibilitychange', updateContext);
      clearInterval(timer);
      clearTimeout(waveTimer.current);
      activeTransition.current?.skipTransition();
    };
  }, []);

  function commit(next) {
    flushSync(() => setAppearance(next));
    applyAppearance(next);
    saveAppearance(next);
  }

  function stopPrevious() {
    activeTransition.current?.skipTransition();
    activeTransition.current = null;
    clearTimeout(waveTimer.current);
    delete document.documentElement.dataset.themeTransition;
  }

  function wave(next) {
    stopPrevious();
    const root = document.documentElement;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { commit(next); return; }
    root.dataset.themeTransition = 'wave';
    void root.offsetWidth;
    commit(next);
    waveTimer.current = setTimeout(() => { delete root.dataset.themeTransition; }, 420);
  }

  function toggleTheme(event) {
    const next = { ...appearance, theme: appearance.theme === 'light' ? 'dark' : 'light' };
    const root = document.documentElement;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.detail ? event.clientX : rect.left + rect.width / 2;
    const y = event.detail ? event.clientY : rect.top + rect.height / 2;
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      wave(next);
      return;
    }
    stopPrevious();
    root.dataset.themeTransition = 'reveal';
    const transition = document.startViewTransition(() => commit(next));
    activeTransition.current = transition;
    transition.ready.then(() => {
      const radius = revealRadius(x, y, innerWidth, innerHeight);
      root.animate(
        { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => {});
    transition.finished.catch(() => {}).then(() => {
      if (activeTransition.current === transition) {
        activeTransition.current = null;
        delete root.dataset.themeTransition;
      }
    });
  }

  return <>
    <button className="topbar-button" onClick={toggleTheme}
      aria-label={appearance.theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
      title={appearance.theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}>
      <Icon name={appearance.theme === 'light' ? 'moon' : 'sun'} size={19}/>
      <span className="topbar-button-label">{appearance.theme === 'light' ? 'Dark' : 'Light'}</span>
    </button>
    <button className="topbar-button" onClick={() => setOpen(true)} aria-label="Appearance settings" title="Appearance settings">
      <Icon name="palette" size={19}/>
    </button>
    {open && <Modal title="Appearance settings" onClose={() => setOpen(false)}>
      <div className="guide-content appearance-content">
        <div className="dialog-heading"><div><div className="eyebrow">SETTINGS</div><h2>Appearance</h2></div>
          <button className="icon-button" onClick={() => setOpen(false)} aria-label="Close appearance settings"><Icon name="close"/></button></div>
        <p className="appearance-description">Choose a color accent for your dashboard.</p>
        <div className="palette-options" style={{ '--selected-index': accents.indexOf(appearance.accent) }} aria-label="Color accent">
          <span className="palette-indicator" aria-hidden="true"/>
          {accents.map(accent => <button key={accent} className="palette-option" aria-pressed={appearance.accent === accent}
            onClick={() => wave({ ...appearance, accent })}>
            <span className={'palette-chip ' + accent} aria-hidden="true"/>{accentLabels[accent]}
          </button>)}
        </div>
        <label className="motion-setting"><span><strong>Background motion</strong><small>Animate the soft background colors.</small></span>
          <input type="checkbox" checked={appearance.backgroundMotion}
            onChange={event => commit({ ...appearance, backgroundMotion: event.target.checked })}/></label>
        <div className="dialog-actions"><button className="primary" onClick={() => setOpen(false)}>Done</button></div>
      </div>
    </Modal>}
  </>;
}
