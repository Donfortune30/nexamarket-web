'use client';

import { useEffect, useState } from 'react';

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};

export default function AppInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<InstallPromptEvent | null>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches
      || Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
    setIsInstalled(standalone);
    const userAgent = navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(userAgent)
      || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowInstructions(false);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  async function install() {
    if (!deferredPrompt) {
      setShowInstructions(true);
      return;
    }
    const prompt = deferredPrompt;
    await prompt.prompt();
    const choice = await prompt.userChoice;
    setDeferredPrompt(null);
    if (choice.outcome === 'accepted') setIsInstalled(true);
  }

  if (isInstalled || dismissed || (!deferredPrompt && !isIOS)) return null;

  return (
    <aside className="app-install-prompt" aria-label="Install NexaMarket">
      <div className="app-install-prompt-content">
        <strong>Take NexaMarket with you</strong>
        <p>
          {showInstructions
            ? 'In Safari, tap Share, then choose Add to Home Screen.'
            : 'Add the marketplace to your phone for quicker access.'}
        </p>
      </div>
      <button className="app-install-action" type="button" onClick={install}>
        {isIOS ? 'How to install' : 'Install app'}
      </button>
      <button className="app-install-dismiss" type="button" aria-label="Dismiss install prompt" onClick={() => setDismissed(true)}>×</button>
    </aside>
  );
}
