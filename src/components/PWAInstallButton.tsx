import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1C1E22] px-3.5 py-2 text-xs font-semibold text-[#C8FF2E] border border-[#C8FF2E]/30 hover:bg-[#25282E] active:scale-[0.97] transition-all whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        <span>Installer</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1C1E22] px-3.5 py-2 text-xs font-semibold text-[#F4F4F5] border border-white/10 hover:bg-[#25282E] active:scale-[0.97] transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Share className="h-4 w-4 text-[#C8FF2E]" aria-hidden="true" />
          <span>Installer</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-3xl bg-[#131417] border border-white/10 p-6 shadow-2xl">
              <div className="flex items-center justify-between">
                <h3
                  id="ios-install-title"
                  className="font-display text-2xl font-bold tracking-wide text-[#F4F4F5]"
                >
                  Installer Cadence
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Fermer"
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-[#A1A1AA] hover:bg-white/5 hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-3 text-sm text-[#D4D4D8]">
                <li>
                  1. Touchez le bouton <strong className="text-white">Partager</strong> dans la barre Safari.
                </li>
                <li>
                  2. Faites défiler et sélectionnez{' '}
                  <strong className="text-white">Sur l’écran d’accueil</strong>.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full min-h-[48px] rounded-xl bg-[#C8FF2E] text-sm font-bold text-[#09090B] hover:brightness-95 active:scale-[0.98] transition-all cursor-pointer"
              >
                Compris
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed top-16 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 rounded-xl bg-[#1C1E22] border border-amber-500/40 px-3.5 py-2 text-xs font-medium text-amber-300 shadow-lg"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className="whitespace-nowrap">Mode hors-ligne actif</span>
    </div>
  );
};
