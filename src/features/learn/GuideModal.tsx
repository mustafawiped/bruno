import type { Unit } from '../../content/types';
import { Button3D } from '../../components/Button3D';
import { ListenButton } from '../../components/ListenButton';
import { Modal } from '../../components/Modal';

/** Unit guide: key phrases, meanings and Turkish-speaker traps (spec §9.3 "Rehber"). */
export function GuideModal({ unit, open, onClose }: { unit: Unit | null; open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} labelledBy="guide-title">
      {unit && (
        <>
          <p className="font-display text-sm font-bold text-sis-500">Ünite {unit.index} rehberi</p>
          <h2 id="guide-title" className="text-2xl font-extrabold">
            {unit.titleTr}
          </h2>
          <ul className="no-scrollbar mt-4 grid max-h-[58dvh] gap-3 overflow-y-auto pb-1">
            {unit.guide.map((note) => (
              <li key={note.en} className="card-lip p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p lang="en" className="text-lg font-semibold leading-snug">
                      {note.en}
                    </p>
                    <p className="text-sis-700">{note.tr}</p>
                  </div>
                  <ListenButton text={note.en} />
                </div>
                {note.noteTr && <p className="mt-3 rounded-xl bg-bal-50 px-3 py-2 text-sm text-bal-900">{note.noteTr}</p>}
              </li>
            ))}
          </ul>
          <Button3D block className="mt-4" onClick={onClose}>
            Tamam
          </Button3D>
        </>
      )}
    </Modal>
  );
}
