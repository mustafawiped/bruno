import { useState } from 'react';
import { MicrophoneIcon, PaperPlaneRightIcon } from '@phosphor-icons/react';
import { MicConsent } from '../../components/MicConsent';
import { cx } from '../../lib/cx';
import { sttSupported } from '../../services/speech/stt';
import { useRecorder } from '../../services/speech/useRecorder';
import { useSession } from '../../stores/session';

/** Message box with send and optional microphone (consent-gated). */
export function ChatInput({
  value,
  onChange,
  onSend,
  busy,
  dark = false,
  placeholder,
  onListening,
}: {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  busy: boolean;
  dark?: boolean;
  placeholder: string;
  onListening?: (on: boolean) => void;
}) {
  const consent = useSession((s) => s.settings.micConsent);
  const [ask, setAsk] = useState(false);
  const [recording, setRecording] = useState(false);
  const [micError, setMicError] = useState('');
  const canMic = sttSupported() && consent !== 'denied';
  const recorder = useRecorder();

  const record = async () => {
    setMicError('');
    setRecording(true);
    onListening?.(true);
    const r = await recorder.record();
    setRecording(false);
    if (!r) return; // Cancelled: the page was left while the microphone was on.
    onListening?.(false);
    if ('transcript' in r && r.transcript) onChange(value ? `${value} ${r.transcript}` : r.transcript);
    else setMicError('Seni duyamadım. Tekrar dene ya da yazarak devam et.');
  };

  return (
    <div>
      {micError && (
        <p role="alert" className={cx('mb-2 text-sm font-semibold', dark ? 'text-mercan-300' : 'text-mercan-700')}>
          {micError}
        </p>
      )}
      <form
        className="flex items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          onSend();
        }}
      >
        <label htmlFor="chat-input" className="sr-only">
          Mesajın
        </label>
        <textarea
          id="chat-input"
          lang="en"
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              onSend();
            }
          }}
          placeholder={placeholder}
          className={cx(
            'max-h-36 min-h-[52px] w-full min-w-0 flex-1 resize-none rounded-2xl border-2 px-4 py-3 text-[17px] leading-snug outline-none transition-colors',
            dark
              ? 'border-white/15 bg-white/10 text-white placeholder:text-sis-300 focus:border-turkuaz-300'
              : 'border-sis-200 bg-white placeholder:text-sis-500 focus:border-turkuaz-500',
          )}
        />
        {canMic && (
          <button
            type="button"
            onClick={() => (consent === 'unknown' ? setAsk(true) : void record())}
            aria-label={recording ? 'Dinleniyor' : 'Sesle yaz'}
            className={cx('btn3d !h-[52px] !w-[52px] !p-0', recording && 'animate-pulse')}
            data-variant={dark ? 'onDark' : 'secondary'}
            disabled={busy || recording}
          >
            <MicrophoneIcon size={24} weight="fill" />
          </button>
        )}
        <button
          type="submit"
          aria-label="Gönder"
          className="btn3d !h-[52px] !w-[52px] !p-0"
          data-idle={!value.trim() ? '' : undefined}
          disabled={busy}
        >
          <PaperPlaneRightIcon size={24} weight="fill" />
        </button>
      </form>
      <MicConsent
        open={ask}
        onDone={(granted) => {
          setAsk(false);
          if (granted) void record();
        }}
      />
    </div>
  );
}
