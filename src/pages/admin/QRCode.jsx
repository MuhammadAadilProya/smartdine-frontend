import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import API from '../../api/axios';
import Button from '../../components/ui/Button';

export default function QRCodePage() {
  const [qr, setQr] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const fetchQR = async () => {
      try {
        const { data } = await API.get('/qr');
        if (!cancelled) setQr(data);
      } catch {
        if (!cancelled) setError('Could not generate the QR code.');
      }
    };

    fetchQR();
    return () => {
      cancelled = true;
    };
  }, []);

  const downloadQR = () => {
    const link = document.createElement('a');
    link.href = qr.qrImage;
    link.download = 'smartdine-menu-qr.png';
    link.click();
  };

  return (
    <>
      <div className="mb-7">
        <h1 className="font-display text-4xl font-extrabold sm:text-5xl">QR Code</h1>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl bg-raised-2 px-4 py-3 text-sm font-semibold text-berry">
          {error}
        </div>
      )}

      {qr ? (
        <div className="pop-flat inline-block rounded-3xl bg-raised p-7">
          <div className="inline-block rounded-2xl bg-white p-5">
            <img src={qr.qrImage} alt="Menu QR code" className="size-56" />
          </div>
          <p className="mt-5 max-w-56 break-all text-sm text-ink-dim">{qr.menuUrl}</p>
          <Button size="lg" full className="mt-5" onClick={downloadQR}>
            <Download size={18} strokeWidth={2.4} />
            Download PNG
          </Button>
        </div>
      ) : (
        !error && <div className="skeleton size-80 rounded-3xl" />
      )}
    </>
  );
}