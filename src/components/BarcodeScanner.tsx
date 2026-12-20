import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, ImageUp, RefreshCw, Search } from 'lucide-react';
import { Button, Input } from './ui/Primitives.tsx';

interface Props {
  onDetected: (barcode: string) => void;
  busy?: boolean;
}

export function BarcodeScanner({ onDetected, busy }: Props) {
  const containerId = 'platerank-barcode-reader';
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const mountedRef = useRef(true);
  const [scanning, setScanning] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [manualCode, setManualCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const stopCamera = async () => {
    const instance = scannerRef.current;
    scannerRef.current = null;
    try {
      if (instance && instance.isScanning) {
        await instance.stop();
      }
    } catch {
      // Ignore stop errors
    }
    try {
      instance?.clear();
    } catch {
      // Ignore clear errors
    }
    if (mountedRef.current) setScanning(false);
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      void stopCamera();
    };
  }, []);

  const startCamera = async (mode = facingMode) => {
    setError(null);
    await stopCamera();
    try {
      const qr = new Html5Qrcode(containerId);
      scannerRef.current = qr;
      await qr.start(
        { facingMode: mode },
        {
          fps: 10,
          qrbox: (viewfinderWidth, viewfinderHeight) => {
            const minEdge = Math.max(100, Math.min(viewfinderWidth, viewfinderHeight));
            return {
              width: Math.min(240, Math.floor(minEdge * 0.85)),
              height: Math.min(150, Math.floor(minEdge * 0.55)),
            };
          },
        },
        async (decodedText) => {
          await stopCamera();
          onDetected(decodedText.trim());
        },
        () => {},
      );
      if (mountedRef.current) setScanning(true);
    } catch (err) {
      const raw = err instanceof Error ? err.message : '';
      if (/NotAllowedError|PermissionDenied|permission/i.test(raw)) {
        setError(
          'Camera permission denied. Allow camera access in your browser or app settings, or use From image / manual entry below.',
        );
      } else if (/NotFoundError|DevicesNotFound/i.test(raw)) {
        setError('No camera found on this device. Use From image or manual barcode entry below.');
      } else {
        setError(
          raw
            ? `Camera unavailable: ${raw}. Use image upload or manual entry below.`
            : 'Unable to start camera scanner.',
        );
      }
      if (mountedRef.current) setScanning(false);
    }
  };

  const toggleCamera = () => {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    if (scanning) void startCamera(next);
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    await stopCamera();
    try {
      const qr = new Html5Qrcode(containerId);
      scannerRef.current = qr;
      const code = await qr.scanFile(file, false);
      onDetected(code.trim());
    } catch {
      setError('No barcode found in that image. Try cropping closer or entering the digits manually.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-card border border-border-subtle bg-bg overflow-hidden min-h-[210px] flex flex-col items-center justify-center relative">
        <div id={containerId} className="w-full" />
        {!scanning && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
            <Camera className="h-7 w-7 text-ink-muted mb-2" />
            <p className="text-xs text-ink-secondary mb-3">
              Scan EAN-13, UPC, or packaged food barcodes
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button size="sm" onClick={() => void startCamera()}>
                <Camera className="h-3.5 w-3.5" /> Start camera
              </Button>
              <Button size="sm" variant="secondary" onClick={() => fileInputRef.current?.click()}>
                <ImageUp className="h-3.5 w-3.5" /> From image
              </Button>
            </div>
          </div>
        )}
      </div>

      {scanning && (
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={toggleCamera}>
            <RefreshCw className="h-3.5 w-3.5" /> Switch camera
          </Button>
          <Button size="sm" variant="danger" onClick={() => void stopCamera()}>
            Stop
          </Button>
        </div>
      )}

      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      {error && <p className="text-xs text-accent-coral">{error}</p>}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (manualCode.trim().length >= 4) onDetected(manualCode.trim());
        }}
        className="flex items-end gap-2"
      >
        <div className="flex-1">
          <Input
            label="Manual barcode entry"
            placeholder="e.g. 8901058851298"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            inputMode="numeric"
          />
        </div>
        <Button type="submit" variant="secondary" loading={busy} disabled={manualCode.trim().length < 4}>
          <Search className="h-4 w-4" /> Lookup
        </Button>
      </form>
    </div>
  );
}
