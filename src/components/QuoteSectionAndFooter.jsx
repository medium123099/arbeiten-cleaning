import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Upload,
  X,
} from 'lucide-react';
import { CITIES, CONTACTS } from '../data/siteData';
import { buildMessengerText, getTelegramUrl, getWhatsAppUrl } from '../utils/calculator';
import { submitLeadToCrm } from '../utils/crmApi';
import { BrandLogo } from './Header';

const ACCEPTED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'video/quicktime',
  'application/pdf',
];

const MAX_FILE_SIZE_MB = 25;

export default function QuoteSectionAndFooter({ cityId, onCityChange, estimate }) {
  const [area, setArea] = useState(estimate.areaLabel);
  const [objectType, setObjectType] = useState(estimate.objectLabel);
  const [phone, setPhone] = useState('');
  const [channel, setChannel] = useState('whatsapp');
  const [files, setFiles] = useState([]);
  const [fileError, setFileError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedData, setSubmittedData] = useState(null);

  useEffect(() => {
    setArea(estimate.areaLabel);
    setObjectType(estimate.objectLabel);
  }, [estimate.areaLabel, estimate.objectLabel]);

  const fileInputRef = useRef(null);
  const phoneInputRef = useRef(null);

  const currentCity = CITIES.find((c) => c.id === cityId) || CITIES[0];

  const messengerText = buildMessengerText(estimate, {
    cityName: currentCity.name,
    objectType: objectType || estimate.objectLabel,
    area: area ? `${area} м²` : estimate.areaLabel,
    phone,
  });

  const handleFilesAdded = (fileList) => {
    setFileError('');
    const incoming = Array.from(fileList || []);
    const valid = [];

    for (const f of incoming) {
      if (f.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        setFileError(`Файл «${f.name}» превышает ${MAX_FILE_SIZE_MB} МБ.`);
        continue;
      }
      if (f.type && !ACCEPTED_TYPES.includes(f.type)) {
        setFileError(`Формат «${f.name}» не поддерживается. Прикрепите JPG, PNG, MP4 или PDF.`);
        continue;
      }
      valid.push(f);
    }

    if (valid.length > 0) {
      setFiles((prev) => [...prev, ...valid].slice(0, 6));
    }
  };

  const validatePhone = (val) => {
    const digits = val.replace(/\D/g, '');
    if (digits.length < 10) {
      return 'Укажите номер телефона в формате +7 (___) ___-__-__';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    const err = validatePhone(phone);
    if (err) {
      setPhoneError(err);
      phoneInputRef.current?.focus();
      return;
    }

    setSubmitting(true);
    const areaText = area ? (area.includes('м²') ? area : `${area} м²`) : estimate.areaLabel;
    const res = await submitLeadToCrm({
      segment: estimate.segment,
      city: currentCity.name,
      objectType: objectType || estimate.objectLabel,
      area: areaText,
      detail: estimate.detailLabel,
      crew: estimate.crew,
      estimatedRange: estimate.priceRangeText,
      dealAmount: Math.round(estimate.minPrice || 0),
      phone,
      channel,
      source: 'Форма расчёта по фото/видео',
      files: files.map((f) => f.name),
    });
    setSubmitting(false);

    if (!res.ok) {
      setSubmitError(res.error || 'Не удалось отправить заявку. Попробуйте позвонить нам.');
      return;
    }

    setSubmittedData({
      city: currentCity.name,
      area: areaText,
      objectType: objectType || estimate.objectLabel,
      phone,
      channel,
      filesCount: files.length,
      estimateRange: estimate.priceRangeText,
    });
  };

  return (
    <>
      {/* SCREEN 6: PHOTO/VIDEO QUOTE CONVERSION BLOCK */}
      <section id="quote" className="py-16 sm:py-20 lg:py-24 bg-[#F4F6F9]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white border border-[#E4E8F0] rounded-[26px] p-6 sm:p-8 lg:p-12 shadow-[0_18px_40px_-20px_rgba(22,35,52,0.12)]">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] gap-10 lg:gap-12 items-start">
              {/* Left info + direct messenger triggers */}
              <div>
                <h2 className="text-[28px] sm:text-[38px] font-extrabold tracking-[-0.03em] leading-[1.12] text-[#162334]">
                  Расчёт объекта по фото или видео за 15 минут
                </h2>
                <p className="mt-3.5 text-[15px] sm:text-[16px] leading-[1.6] text-[#526071] font-medium">
                  Прикрепите фотографии помещений, видеообзор или PDF-техзадание — технолог оценит
                  сложность загрязнений, подберёт технику и пришлёт точную смету.
                </p>

                <div className="mt-6 bg-[#F4F6F9] border border-[#E4E8F0] rounded-[18px] p-5">
                  <div className="text-[13px] font-bold text-[#526071]">
                    Текущие параметры из калькулятора
                  </div>
                  <div className="mt-2 text-[22px] font-extrabold text-[#162334]">
                    {estimate.priceRangeText}
                  </div>
                  <div className="mt-1.5 text-[14px] text-[#526071] font-medium">
                    {currentCity.name} · {estimate.objectLabel} · {estimate.areaLabel} · {estimate.crew}
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  <div className="text-[14px] font-bold text-[#162334]">
                    Или отправьте материалы напрямую в мессенджер:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <a
                      href={getWhatsAppUrl(messengerText)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-press min-h-[48px] px-4 rounded-[12px] bg-[#162334] hover:bg-[#22354D] text-white text-[14px] font-bold inline-flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4 text-[#FFE01B]" aria-hidden="true" />
                      Написать в WhatsApp
                    </a>
                    <a
                      href={getTelegramUrl(messengerText)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-press min-h-[48px] px-4 rounded-[12px] bg-[#F4F6F9] hover:bg-[#E4E8F0] border border-[#E4E8F0] text-[#162334] text-[14px] font-bold inline-flex items-center justify-center gap-2"
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                      Отправить в Telegram
                    </a>
                  </div>
                </div>
              </div>

              {/* Right Interactive Quote Form */}
              <div>
                {submittedData ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="bg-[#F4F6F9] border border-[#E4E8F0] rounded-[20px] p-6 sm:p-8"
                  >
                    <div className="w-12 h-12 rounded-full bg-[#FFE01B] text-[#162334] flex items-center justify-center mb-4">
                      <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <h3 className="text-[22px] font-extrabold text-[#162334]">
                      Заявка принята в работу
                    </h3>
                    <p className="mt-2 text-[15px] text-[#526071] leading-[1.55]">
                      Технолог свяжется с вами в течение 15 минут выбранным способом ({submittedData.channel === 'whatsapp' ? 'WhatsApp' : submittedData.channel === 'telegram' ? 'Telegram' : 'звонок'}) и направит смету.
                    </p>

                    <dl className="mt-5 pt-4 border-t border-[#E4E8F0] grid grid-cols-2 gap-3 text-[14px]">
                      <div>
                        <dt className="text-[#526071] font-medium">Город</dt>
                        <dd className="font-bold text-[#162334]">{submittedData.city}</dd>
                      </div>
                      <div>
                        <dt className="text-[#526071] font-medium">Площадь</dt>
                        <dd className="font-bold text-[#162334]">{submittedData.area}</dd>
                      </div>
                      <div>
                        <dt className="text-[#526071] font-medium">Объект</dt>
                        <dd className="font-bold text-[#162334]">{submittedData.objectType}</dd>
                      </div>
                      <div>
                        <dt className="text-[#526071] font-medium">Телефон</dt>
                        <dd className="font-bold text-[#162334]">{submittedData.phone}</dd>
                      </div>
                      {submittedData.filesCount > 0 && (
                        <div className="col-span-2">
                          <dt className="text-[#526071] font-medium">Прикреплено файлов</dt>
                          <dd className="font-bold text-[#162334]">{submittedData.filesCount} шт.</dd>
                        </div>
                      )}
                    </dl>

                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedData(null);
                        setPhone('');
                        setFiles([]);
                      }}
                      className="btn-press mt-6 min-h-[44px] px-5 rounded-[12px] bg-[#162334] text-white text-[14px] font-bold cursor-pointer"
                    >
                      Отправить ещё один объект
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmit}
                    noValidate
                    aria-labelledby="quote-form-heading"
                    className="space-y-4"
                  >
                    <span id="quote-form-heading" className="visually-hidden">
                      Форма расчёта стоимости клининга по фото или видео
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="quote-city"
                          className="block text-[13px] font-bold text-[#162334] mb-1.5"
                        >
                          Город
                        </label>
                        <select
                          id="quote-city"
                          name="city"
                          value={cityId}
                          onChange={(e) => onCityChange(e.target.value)}
                          className="arbeiten-input w-full min-h-[48px] px-3.5 rounded-[12px] bg-[#F4F6F9] border border-[#E4E8F0] text-[#162334] font-semibold"
                        >
                          {CITIES.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="quote-area"
                          className="block text-[13px] font-bold text-[#162334] mb-1.5"
                        >
                          Примерная площадь (м²)
                        </label>
                        <input
                          id="quote-area"
                          name="area"
                          type="text"
                          inputMode="numeric"
                          enterKeyHint="next"
                          value={area}
                          onChange={(e) => setArea(e.target.value)}
                          placeholder="Например, 1500"
                          className="arbeiten-input w-full min-h-[48px] px-3.5 rounded-[12px] bg-[#F4F6F9] border border-[#E4E8F0] text-[#162334] font-semibold"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="quote-object"
                          className="block text-[13px] font-bold text-[#162334] mb-1.5"
                        >
                          Тип объекта
                        </label>
                        <input
                          id="quote-object"
                          name="objectType"
                          type="text"
                          enterKeyHint="next"
                          value={objectType}
                          onChange={(e) => setObjectType(e.target.value)}
                          placeholder="Склад, ЖК, цех, квартира..."
                          className="arbeiten-input w-full min-h-[48px] px-3.5 rounded-[12px] bg-[#F4F6F9] border border-[#E4E8F0] text-[#162334] font-semibold"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="quote-phone"
                          className="block text-[13px] font-bold text-[#162334] mb-1.5"
                        >
                          Телефон <span aria-hidden="true">*</span>
                        </label>
                        <input
                          ref={phoneInputRef}
                          id="quote-phone"
                          name="phone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          enterKeyHint="done"
                          required
                          value={phone}
                          aria-invalid={phoneError ? 'true' : undefined}
                          aria-describedby={phoneError ? 'quote-phone-error' : undefined}
                          onChange={(e) => {
                            setPhone(e.target.value);
                            if (phoneError) setPhoneError('');
                          }}
                          onBlur={() => {
                            if (phone) setPhoneError(validatePhone(phone));
                          }}
                          placeholder="+7 (999) 000-00-00"
                          className={`arbeiten-input w-full min-h-[48px] px-3.5 rounded-[12px] bg-[#F4F6F9] border text-[#162334] font-semibold ${
                            phoneError ? 'border-red-600' : 'border-[#E4E8F0]'
                          }`}
                        />
                        {phoneError && (
                          <p
                            id="quote-phone-error"
                            role="alert"
                            className="mt-1 text-[12px] font-semibold text-red-600"
                          >
                            {phoneError}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Preferred Contact Channel Radio Group */}
                    <fieldset>
                      <legend className="text-[13px] font-bold text-[#162334] mb-2">
                        Куда отправить смету
                      </legend>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'whatsapp', label: 'WhatsApp' },
                          { id: 'telegram', label: 'Telegram' },
                          { id: 'call', label: 'Звонок' },
                        ].map((opt) => (
                          <label
                            key={opt.id}
                            className={`min-h-[44px] px-3 rounded-[12px] border text-[14px] font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                              channel === opt.id
                                ? 'bg-[#162334] text-white border-[#162334]'
                                : 'bg-[#F4F6F9] text-[#162334] border-[#E4E8F0] hover:bg-[#EBF0F6]'
                            }`}
                          >
                            <input
                              type="radio"
                              name="channel"
                              value={opt.id}
                              checked={channel === opt.id}
                              onChange={() => setChannel(opt.id)}
                              className="visually-hidden"
                            />
                            {opt.label}
                          </label>
                        ))}
                      </div>
                    </fieldset>

                    {/* Drag-and-drop Photo / Video / PDF Zone */}
                    <div>
                      <label
                        htmlFor="quote-files"
                        className="block text-[13px] font-bold text-[#162334] mb-1.5"
                      >
                        Фото, видео или ТЗ в PDF (до 6 файлов)
                      </label>
                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDragOver(true);
                        }}
                        onDragLeave={() => setIsDragOver(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDragOver(false);
                          handleFilesAdded(e.dataTransfer.files);
                        }}
                        className={`rounded-[14px] border-2 border-dashed p-4 transition-colors ${
                          isDragOver
                            ? 'border-[#162334] bg-[#FFE01B]/15'
                            : 'border-[#CBD4E1] bg-[#F4F6F9]'
                        }`}
                      >
                        <input
                          ref={fileInputRef}
                          id="quote-files"
                          name="attachments"
                          type="file"
                          multiple
                          accept=".jpg,.jpeg,.png,.webp,.mp4,.mov,.pdf"
                          onChange={(e) => handleFilesAdded(e.target.files)}
                          className="visually-hidden"
                        />

                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-[10px] bg-white border border-[#E4E8F0] flex items-center justify-center shrink-0">
                              <Upload className="w-4 h-4 text-[#162334]" aria-hidden="true" />
                            </div>
                            <div className="text-[13px] leading-snug text-[#526071]">
                              <span className="font-bold text-[#162334]">Прикрепить файлы</span>
                              <div>JPG, PNG, MP4, PDF до {MAX_FILE_SIZE_MB} МБ</div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="btn-press min-h-[40px] px-4 rounded-[10px] bg-white border border-[#CBD4E1] hover:border-[#162334] text-[13px] font-bold text-[#162334] cursor-pointer shrink-0"
                          >
                            Выбрать файлы
                          </button>
                        </div>

                        {fileError && (
                          <p role="alert" className="mt-2.5 text-[12px] font-semibold text-red-600">
                            {fileError}
                          </p>
                        )}

                        {files.length > 0 && (
                          <ul className="mt-3 pt-3 border-t border-[#E4E8F0] space-y-2">
                            {files.map((file, idx) => (
                              <li
                                key={`${file.name}-${idx}`}
                                className="flex items-center justify-between gap-2 bg-white border border-[#E4E8F0] rounded-[10px] px-3 py-2 text-[13px]"
                              >
                                <span className="inline-flex items-center gap-2 min-w-0">
                                  <FileText className="w-4 h-4 text-[#526071] shrink-0" aria-hidden="true" />
                                  <span className="truncate font-semibold text-[#162334]">
                                    {file.name}
                                  </span>
                                  <span className="text-[#526071] shrink-0">
                                    {(file.size / 1024 / 1024).toFixed(1)} МБ
                                  </span>
                                </span>
                                <button
                                  type="button"
                                  aria-label={`Удалить ${file.name}`}
                                  onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                                  className="w-7 h-7 rounded-full hover:bg-[#F4F6F9] inline-flex items-center justify-center text-[#526071] hover:text-[#162334] cursor-pointer shrink-0"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>

                    {submitError && (
                      <p role="alert" className="text-[13px] font-semibold text-red-600">
                        {submitError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-press w-full min-h-[54px] px-6 rounded-[14px] bg-[#FFE01B] hover:bg-[#F2D200] text-[#162334] text-[16px] font-extrabold cursor-pointer disabled:opacity-60"
                    >
                      {submitting ? 'Сохраняем заявку...' : 'Получить точный расчёт сметы'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DARK-NAVY FOOTER WITH YELLOW ACCENTS */}
      <footer className="bg-[#162334] text-white pt-14 pb-10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr] gap-8 pb-10 border-b border-white/12">
            {/* Brand + positioning */}
            <div>
              <a href="#top" className="inline-flex items-center">
                <BrandLogo dark />
              </a>
              <p className="mt-4 text-[14px] leading-[1.6] text-[#CBD4E1] max-w-[300px]">
                Промышленный, послестроительный и генеральный клининг с 2010 года. Работаем по договору {CONTACTS.legalEntity} с НДС, ЭДО и с частными заказчиками.
              </p>
            </div>

            {/* Geography */}
            <div>
              <h3 className="text-[14px] font-extrabold text-[#FFE01B] mb-3.5">
                География и офисы
              </h3>
              <ul className="space-y-2.5 text-[14px] text-[#E4E8F0]">
                <li className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#FFE01B] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{CONTACTS.kazanAddresses}</span>
                </li>
                <li className="text-[#CBD4E1]">
                  Выездные бригады: Москва, Екатеринбург, Краснодар
                </li>
                <li className="flex items-center gap-2 text-[#CBD4E1]">
                  <Clock className="w-4 h-4 text-[#FFE01B] shrink-0" aria-hidden="true" />
                  <span>{CONTACTS.schedule}</span>
                </li>
              </ul>
            </div>

            {/* Navigation */}
            <div>
              <h3 className="text-[14px] font-extrabold text-[#FFE01B] mb-3.5">
                Разделы
              </h3>
              <ul className="space-y-2 text-[14px] text-[#CBD4E1]">
                <li>
                  <a href="#directions" className="hover:text-white transition-colors">
                    Направления и тарифы
                  </a>
                </li>
                <li>
                  <a href="#equipment" className="hover:text-white transition-colors">
                    До / После и техника
                  </a>
                </li>
                <li>
                  <a href="#cases" className="hover:text-white transition-colors">
                    Выполненные объекты
                  </a>
                </li>
                <li>
                  <a href="#reviews" className="hover:text-white transition-colors">
                    Отзывы 4.8 ★
                  </a>
                </li>
                <li>
                  <a href="#quote" className="hover:text-white transition-colors">
                    Расчёт по фото и видео
                  </a>
                </li>
              </ul>
            </div>

            {/* Direct Contacts */}
            <div>
              <h3 className="text-[14px] font-extrabold text-[#FFE01B] mb-3.5">
                Связь 24/7
              </h3>
              <div className="space-y-2.5">
                <a
                  href={CONTACTS.phoneMainHref}
                  className="flex items-center gap-2 text-[16px] font-extrabold text-white hover:text-[#FFE01B] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#FFE01B]" aria-hidden="true" />
                  {CONTACTS.phoneMain}
                </a>
                <a
                  href={CONTACTS.phoneMobileHref}
                  className="flex items-center gap-2 text-[16px] font-extrabold text-white hover:text-[#FFE01B] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#FFE01B]" aria-hidden="true" />
                  {CONTACTS.phoneMobile}
                </a>
                <div className="pt-2 flex items-center gap-2.5">
                  <a
                    href={getWhatsAppUrl(messengerText)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-press min-h-[40px] px-3.5 rounded-[10px] bg-[#FFE01B] hover:bg-[#F2D200] text-[#162334] text-[13px] font-extrabold inline-flex items-center gap-1.5"
                  >
                    WhatsApp
                  </a>
                  <a
                    href={getTelegramUrl(messengerText)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-press min-h-[40px] px-3.5 rounded-[10px] bg-white/10 hover:bg-white/18 text-white text-[13px] font-bold inline-flex items-center gap-1.5"
                  >
                    Telegram
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[12px] text-[#94A3B8]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>
                © {new Date().getFullYear()} Арбайтен Клининг ({CONTACTS.legalEntity}). Работаем с юрлицами и физлицами.
              </span>
              <a
                href="/crm"
                className="text-[#CBD4E1] hover:text-[#FFE01B] underline underline-offset-2 transition-colors"
              >
                CRM для менеджеров
              </a>
            </div>
            <div>
              Фотографии объектов-примеров: Holland Storage Solutions (CC BY-SA 4.0), Shixart1985 (CC BY 2.0), Jarosław Ceborski (CC0) · Wikimedia Commons.
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
