import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalTrigger,
  useModal,
} from '@/components/ui/animated-modal';
import { cn } from '@/lib/utils';

function ModalContentRenderer({ renderContent }) {
  const { setOpen } = useModal();
  const close = () => setOpen(false);

  return (
    <ModalContent className="p-6 sm:p-8 flex-1 min-h-0 overflow-y-auto no-scrollbar">
      {typeof renderContent === 'function' ? renderContent(close) : renderContent}
    </ModalContent>
  );
}

function ModalFooterWithClose({ renderFooter }) {
  const { setOpen } = useModal();
  const close = () => setOpen(false);

  return (
    <ModalFooter className="bg-app dark:bg-sidebar border-t border-subtle px-6 py-4 flex flex-wrap items-center justify-end gap-2.5">
      {renderFooter ? (
        renderFooter(close)
      ) : (
        <button
          type="button"
          onClick={close}
          className="px-4 py-2 rounded-xl bg-surface hover:bg-surface-hover text-ink-primary border border-subtle text-xs font-sans font-medium transition-colors cursor-pointer"
        >
          Close
        </button>
      )}
    </ModalFooter>
  );
}

/**
 * Minimal name-only trigger card that opens an Aceternity Animated Modal
 * with the item's full details and action controls on click.
 */
export default function EntityModalCard({
  title,
  leading,
  indicatorClassName,
  cardClassName,
  modalClassName,
  disabled = false,
  renderContent,
  renderFooter,
}) {
  return (
    <Modal>
      <ModalTrigger
        className={cn(
          'group w-full p-4 rounded-2xl bg-app dark:bg-app border border-subtle hover:border-brand/60 text-left flex items-center justify-between gap-3 transition-all duration-200 cursor-pointer shadow-sm',
          disabled && 'opacity-55 pointer-events-none',
          cardClassName
        )}
      >
        <div className="flex items-center gap-3 min-w-0">
          {leading}
          {indicatorClassName && (
            <span className={cn('w-2 h-2 rounded-full shrink-0', indicatorClassName)} />
          )}
          <span className="text-sm sm:text-base font-bold font-display text-ink-primary group-hover:text-brand-deep transition-colors truncate">
            {title}
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 text-[11px] font-sans font-medium text-ink-secondary group-hover:text-brand-deep shrink-0 transition-colors">
          <span className="hidden xs:inline">Details</span>
          <FontAwesomeIcon
            icon={faArrowRight}
            className="w-3 h-3 group-hover:translate-x-0.5 transition-transform"
          />
        </span>
      </ModalTrigger>

      <ModalBody
        className={cn(
          'w-[92vw] sm:w-full md:max-w-lg min-h-0 max-h-[88vh] bg-surface dark:bg-surface border border-subtle dark:border-subtle text-ink-primary rounded-3xl shadow-2xl',
          modalClassName
        )}
      >
        <ModalContentRenderer renderContent={renderContent} />
        <ModalFooterWithClose renderFooter={renderFooter} />
      </ModalBody>
    </Modal>
  );
}
