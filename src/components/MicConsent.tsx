import { MicrophoneIcon } from '@phosphor-icons/react';
import { useSession } from '../stores/session';
import { Button3D } from './Button3D';
import { Modal } from './Modal';

/** One-time microphone consent (spec §9.4 "Mikrofon ve gizlilik"). */
export function MicConsent({
  open,
  onDone,
}: {
  open: boolean;
  onDone: (granted: boolean) => void;
}) {
  const setSettings = useSession((s) => s.setSettings);
  const decide = async (granted: boolean) => {
    await setSettings({ micConsent: granted ? 'granted' : 'denied' });
    onDone(granted);
  };
  return (
    <Modal open={open} onClose={() => onDone(false)} labelledBy="mic-title">
      <div className="flex flex-col items-center text-center">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-turkuaz-50 text-turkuaz-700">
          <MicrophoneIcon size={34} weight="fill" />
        </span>
        <h2 id="mic-title" className="mt-3 text-2xl font-extrabold">
          Mikrofonu açalım mı?
        </h2>
        <p className="mt-2 text-sis-700">
          Konuşman, metne çevrilmek için tarayıcının ses hizmetine gönderilir (Chrome'da Google). Kararını ayarlardan değiştirebilirsin.
        </p>
        <div className="mt-6 grid w-full gap-3">
          <Button3D onClick={() => decide(true)} data-autofocus>
            Mikrofonu aç
          </Button3D>
          <Button3D variant="ghost" onClick={() => decide(false)}>
            Şimdilik yazarak devam et
          </Button3D>
        </div>
      </div>
    </Modal>
  );
}
