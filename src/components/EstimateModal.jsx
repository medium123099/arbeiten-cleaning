import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, MessageCircle, Send, Upload, X } from 'lucide-react';
import { buildMessengerText, getTelegramUrl, getWhatsAppUrl } from '../utils/calculator';
import { submitLeadToCrm } from '../utils/crmApi';

export default function EstimateModal({ isOpen, onClose, estimate }) {
  const dialogRef = useRef(null);
  const phoneRef = useRef(null);
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [fileName, setFileName] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Sync native <dialog> showModal() with React open state + Safari light-dismiss fallback
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      setSubmitted(false);
      setPhoneError('');
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };

    dialog.addEventListener('close', handleClose);

    // Light-dismiss fallback where HTMLDialogElement.closedBy is unavailable (e.g. Safari)
    let pressedOutside = false;
    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    const onPointerDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    const needsFallback = !('closedBy' in HTMLDialogElement.prototype);
    if (needsFallback) {
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      if (needsFallback) {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      }
    };
  }, [onClose]);

  const messengerText = buildMessengerText(estimate, { phone });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setPhoneError('Укажите корректный номер телефона');
      phoneRef.current?.focus();
      return;
    }
    setSubmitting(true);
    const res = await submitLeadToCrm({
      segment: estimate.segment,
      city: estimate.cityName,
      objectType: estimate.objectLabel,
      area: estimate.areaLabel,
      detail: estimate.detailLabel,
      crew: estimate.crew,
      estimatedRange: estimate.priceRangeText,
      dealAmount: Math.round(estimate.minPrice || 0),
      phone,
      name,
      channel: 'звонок',
      source: 'Калькулятор на сайте',
      files: fileName ? [fileName] : [],
    });
    setSubmitting(false);
    if (!res.ok) {
      setPhoneError(res.error || 'Ошибка отправки. Попробуйте ещё раз.');
      return;
    }
    setSubmitted(true);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="estimate-modal-title"
      {...{ closedby: 'any' }}
      className="arbeiten-modal"
    >
      <div className="p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1
              id="estimate-modal-title"
              className="text-[22px] sm:text-[24px] font-extrabold tracking-[-0.02em] text-[#162334]"
            >
              Предварительный расчёт
            </h1>
            <p className="mt-1 text-[14px] text-[#526071] font-medium">
              {estimate.cityName} · {estimate.objectLabel} · {estimate.areaLabel}
            </p>
          </div>

          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Закрыть окно расчёта"
            className="w-10 h-10 rounded-[10px] bg-[#F4F6F9] hover:bg-[#E4E8F0] text-[#162334] inline-flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary estimate box */}
        <div className="mt-5 bg-[#F4F6F9] border border-[#E4E8F0] rounded-[16px] p-4 sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-[13px] font-semibold text-[#526071]">
              Ориентир стоимости
            </span>
            <span className="text-[22px] sm:text-[25px] font-extrabold text-[#162334]">
              {estimate.priceRangeText}
            </span>
          </div>
          <div className="mt-2.5 pt-2.5 border-t border-[#E4E8F0] flex flex-wrap justify-between gap-2 text-[13px] font-semibold text-[#526071]">
            <span>Состав бригады: <strong className="text-[#162334]">{estimate.crew}</strong></span>
            <span>Режим: <strong className="text-[#162334]">{estimate.detailLabel}</strong></span>
          </div>
        </div>

        {submitted ? (
          <div role="status" aria-live="polite" className="mt-6 text-center py-4">
            <div className="w-12 h-12 rounded-full bg-[#FFE01B] text-[#162334] inline-flex items-center justify-center mb-3">
              <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="text-[20px] font-extrabold text-[#162334]">
              Запрос на смету отправлен
            </h2>
            <p className="mt-2 text-[14px] text-[#526071] leading-[1.55]">
              Перезвоним на <strong>{phone}</strong> в течение 15 минут, уточним детали и зафиксируем твёрдую стоимость.
            </p>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="btn-press mt-5 min-h-[46px] px-6 rounded-[12px] bg-[#162334] text-white text-[14px] font-bold cursor-pointer"
            >
              Вернуться на сайт
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="modal-phone"
                className="block text-[13px] font-bold text-[#162334] mb-1.5"
              >
                Телефон для связи <span aria-hidden="true">*</span>
              </label>
              <input
                ref={phoneRef}
                id="modal-phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                autoFocus
                required
                value={phone}
                aria-invalid={phoneError ? 'true' : undefined}
                aria-describedby={phoneError ? 'modal-phone-error' : undefined}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (phoneError) setPhoneError('');
                }}
                placeholder="+7 (999) 000-00-00"
                className={`arbeiten-input w-full min-h-[48px] px-3.5 rounded-[12px] bg-[#F4F6F9] border text-[#162334] font-semibold ${
                  phoneError ? 'border-red-600' : 'border-[#E4E8F0]'
                }`}
              />
              {phoneError && (
                <p id="modal-phone-error" role="alert" className="mt-1 text-[12px] font-semibold text-red-600">
                  {phoneError}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="modal-name"
                className="block text-[13px] font-bold text-[#162334] mb-1.5"
              >
                Имя или компания
              </label>
              <input
                id="modal-name"
                name="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Как к вам обращаться"
                className="arbeiten-input w-full min-h-[48px] px-3.5 rounded-[12px] bg-[#F4F6F9] border border-[#E4E8F0] text-[#162334] font-semibold"
              />
            </div>

            <div>
              <label
                htmlFor="modal-file"
                className="min-h-[46px] px-3.5 rounded-[12px] border border-dashed border-[#CBD4E1] bg-[#F4F6F9] flex items-center justify-between gap-2 text-[13px] font-semibold text-[#162334] cursor-pointer hover:border-[#162334] transition-colors"
              >
                <span className="inline-flex items-center gap-2 truncate">
                  <Upload className="w-4 h-4 text-[#526071] shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {fileName || 'Прикрепить фото, видео или ТЗ (необязательно)'}
                  </span>
                </span>
                <input
                  id="modal-file"
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.mp4,.mov,.pdf"
                  onChange={(e) => setFileName(e.target.files?.[0]?.name || '')}
                  className="visually-hidden"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-press w-full min-h-[52px] rounded-[14px] bg-[#FFE01B] hover:bg-[#F2D200] text-[#162334] text-[15px] font-extrabold cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Сохраняем в CRM...' : 'Зафиксировать расчёт и получить смету'}
            </button>

            <div className="pt-2 grid grid-cols-2 gap-2.5">
              <a
                href={getWhatsAppUrl(messengerText)}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] rounded-[12px] bg-[#F4F6F9] hover:bg-[#E4E8F0] text-[#162334] text-[13px] font-bold inline-flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                В WhatsApp
              </a>
              <a
                href={getTelegramUrl(messengerText)}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] rounded-[12px] bg-[#F4F6F9] hover:bg-[#E4E8F0] text-[#162334] text-[13px] font-bold inline-flex items-center justify-center gap-1.5"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                В Telegram
              </a>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
