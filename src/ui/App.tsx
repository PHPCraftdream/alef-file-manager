import { useCallback, useEffect, useState } from 'react';
import i18n, { type Language } from '../i18n';
import { loadPreferences, rootFolder, savePreference, type Preferences } from '../native/prefs';
import { nativeWindow, type Unlisten, type WindowState } from '../native/window';
import Browser from './Browser';
import TitleBar from './chrome/TitleBar';

interface Start {
  preferences: Preferences;
  root: string;
}

export default function App() {
  const [start, setStart] = useState<Start | null>(null);
  const [windowState, setWindowState] = useState<WindowState | null>(null);
  const [error, setError] = useState('');

  const report = useCallback((failure: unknown) => {
    setError(failure instanceof Error ? failure.message : String(failure));
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let unsubscribe: Unlisten | undefined;
    void nativeWindow.watch(setWindowState, controller.signal)
      .then(release => {
        if (controller.signal.aborted) release();
        else unsubscribe = release;
      })
      .catch(failure => {
        if (!controller.signal.aborted) report(failure);
      });
    return () => { controller.abort(); unsubscribe?.(); };
  }, [report]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const preferences = await loadPreferences().catch((failure: unknown): Preferences => {
        report(failure);
        return { language: 'en', showHidden: false };
      });
      await i18n.changeLanguage(preferences.language);
      const root = await rootFolder();
      if (!cancelled) setStart({ preferences, root });
    })().catch(report);
    return () => { cancelled = true; };
  }, [report]);

  const changeLanguage = useCallback((language: Language) => {
    void i18n.changeLanguage(language).then(() => savePreference('language', language)).catch(report);
  }, [report]);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#11202b] text-sm text-[#e8f2f7]">
      <TitleBar state={windowState} onError={report} />
      {error && <p role="alert" className="px-3 py-1 text-[#ffb4a7]">{error}</p>}
      {start && (
        <Browser root={start.root} initialShowHidden={start.preferences.showHidden}
          onLanguage={changeLanguage} onError={report} />
      )}
    </div>
  );
}
