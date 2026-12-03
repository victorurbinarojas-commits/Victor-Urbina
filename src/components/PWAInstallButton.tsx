import React, {useState} from 'react';
import {Download, Share, Smartphone, WifiOff, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';
import {useOnlineStatus} from '../hooks/useOnlineStatus';

export const PWAInstallButton: React.FC<{variant?: 'button' | 'card'}> = ({
  variant = 'button',
}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'card') {
      return (
        <p className="text-xs font-medium text-[#2A6558]">
          Aplicación instalada en este dispositivo (modo independiente activo).
        </p>
      );
    }
    return null;
  }

  return (
    <>
      {isInstallable ? (
        <button
          type="button"
          onClick={install}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#152C52] text-[#FAF7F0] text-xs font-semibold hover:bg-[#1E3D70] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Instalar app en dispositivo
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-[#152C52]/20 bg-[#FAF7F0] text-[#152C52] text-xs font-semibold hover:bg-[#F2ECE0] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <Smartphone className="w-4 h-4" />
          {isIOS ? 'Instalar en iPhone / iPad' : 'Cómo instalar en Apple y Android'}
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 bg-[#152C52]/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
        >
          <div className="w-full max-w-md bg-[#FFFDF8] border border-[#152C52]/15 rounded-t-3xl sm:rounded-2xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#647896]">Acceso directo en pantalla de inicio</p>
                <h3
                  id="pwa-install-guide-title"
                  className="font-serif-display text-xl font-semibold text-[#152C52] mt-0.5"
                >
                  Instalar Fondo Claro en tu teléfono
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#152C52]/15 flex items-center justify-center text-[#152C52] cursor-pointer"
                aria-label="Cerrar instrucciones"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-sm text-[#3C5275]">
              <div className="p-4 rounded-xl bg-[#FAF7F0] border border-[#152C52]/10 space-y-1.5">
                <p className="font-semibold text-[#152C52] flex items-center gap-2">
                  <Share className="w-4 h-4 text-[#214E8C]" />
                  Apple iPhone y iPad (Safari)
                </p>
                <ol className="list-decimal list-inside space-y-1 text-xs leading-relaxed">
                  <li>Abre Fondo Claro en Safari y toca el botón <strong>Compartir</strong>.</li>
                  <li>Desliza hacia abajo y elige <strong>Agregar a inicio</strong>.</li>
                  <li>Confirma el nombre <strong>Fondo Claro</strong> para abrirlo como app nativa.</li>
                </ol>
              </div>

              <div className="p-4 rounded-xl bg-[#FAF7F0] border border-[#152C52]/10 space-y-1.5">
                <p className="font-semibold text-[#152C52] flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-[#214E8C]" />
                  Android (Google Chrome)
                </p>
                <ol className="list-decimal list-inside space-y-1 text-xs leading-relaxed">
                  <li>Toca el menú de opciones <strong>⋮</strong> en la esquina superior derecha.</li>
                  <li>Selecciona <strong>Instalar aplicación</strong> o <strong>Agregar a pantalla principal</strong>.</li>
                  <li>Funciona sin conexión con tus presupuestos y borradores guardados.</li>
                </ol>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[44px] rounded-xl bg-[#152C52] text-[#FAF7F0] text-sm font-semibold hover:bg-[#1E3D70] transition-colors cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 md:bottom-5 left-4 z-50 flex items-center gap-2 rounded-xl bg-[#152C52] px-3.5 py-2 text-xs font-medium text-[#FAF7F0] shadow-md border border-[#FAF7F0]/15">
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>Sin conexión — Cuaderno guardado localmente</span>
    </div>
  );
};
