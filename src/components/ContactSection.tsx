import { useState, type FormEvent } from 'react';
import { CheckCircle2, Clock, Loader2, Mail, MapPin, Send } from 'lucide-react';
import type {
  ContactFormInput,
  ContactTopicKey,
  ContactValidationErrors,
  Language,
  SiteProfile,
} from '../types/portfolio';
import type { SiteTextsDoc } from '../data/siteTexts';
import {
  buildMessagingLinks,
  pickLocalized,
  validateContactForm,
} from '../utils/portfolioLogic';
import { CATEGORY_LABELS, getUiCopy } from '../i18n/copy';

const CONTACT_TOPICS: ContactTopicKey[] = ['general', 'student', 'collaboration', 'other'];
import { MessagingIcon } from './MessagingIcon';

interface ContactSectionProps {
  profile: SiteProfile;
  lang: Language;
  siteTexts?: SiteTextsDoc;
  onSendMessage: (input: ContactFormInput) => Promise<void>;
  onUnconfiguredMessagingClick: (label: string) => void;
}

export function ContactSection({
  profile,
  lang,
  siteTexts,
  onSendMessage,
  onUnconfiguredMessagingClick,
}: ContactSectionProps) {
  const copy = getUiCopy(lang, siteTexts).contact;
  const messagingLinks = buildMessagingLinks(profile);
  const messagingLabel = (platform: 'messenger' | 'whatsapp' | 'telegram') => {
    if (lang === 'en') {
      return platform === 'messenger'
        ? 'Messenger'
        : platform === 'whatsapp'
        ? 'WhatsApp'
        : 'Telegram';
    }
    return platform === 'messenger'
      ? 'মেসেঞ্জার'
      : platform === 'whatsapp'
      ? 'হোয়াটসঅ্যাপ'
      : 'টেলিগ্রাম';
  };

  const [form, setForm] = useState<ContactFormInput>({
    name: '',
    email: '',
    topic: 'general',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<ContactValidationErrors>({});
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const result = validateContactForm(form, lang);
    if (!result.isValid) {
      setErrors(result.errors);
      setSubmitted(false);
      return;
    }

    setSending(true);
    setSubmitError('');
    try {
      await onSendMessage(form);
      setForm({ name: '', email: '', topic: 'general', subject: '', message: '' });
      setErrors({});
      setSubmitted(true);
    } catch {
      setSubmitError(copy.errorDesc);
      setSubmitted(false);
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      id="contact"
      className="bg-[#EFECE3] py-16 sm:py-20 dark:bg-[#0A0D12]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl space-y-2 text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
            {copy.title}
          </h2>
          <p className="text-sm leading-[1.78] text-slate-600 sm:text-base dark:text-slate-400">
            {copy.subtitle}
          </p>
        </div>

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="flex flex-col justify-between gap-8 lg:col-span-5">
            <div className="space-y-4">
              <div className="space-y-4 border-t border-[#E2DDD2] pt-6 lg:border-t-0 lg:pt-0 dark:border-slate-800">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{copy.email}</p>
                    <a
                      href={`mailto:${profile.email}`}
                      className="text-sm font-medium text-slate-900 hover:text-blue-600 dark:text-slate-100 dark:hover:text-blue-400"
                    >
                      {profile.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{copy.location}</p>
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {pickLocalized(profile.locationBn, profile.locationEn, lang)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{copy.responseTime}</p>
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {copy.responseValue}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <div className="flex items-center justify-center gap-3">
                <span
                  aria-hidden="true"
                  className="h-px flex-1 bg-gradient-to-r from-transparent via-[#D2CBBF] to-[#D2CBBF] dark:via-slate-700 dark:to-slate-700"
                />
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {messagingLinks.map((item) => {
                    const colorMap = {
                      messenger: 'hover:border-[#0084FF]/60 hover:text-[#0084FF] dark:hover:border-[#0084FF]/60 dark:hover:text-[#40A4FF]',
                      whatsapp: 'hover:border-[#25D366]/60 hover:text-[#128C7E] dark:hover:border-[#25D366]/60 dark:hover:text-[#25D366]',
                      telegram: 'hover:border-[#229ED9]/60 hover:text-[#0E7FB5] dark:hover:border-[#229ED9]/60 dark:hover:text-[#38B6F0]',
                    } as const;
                    const displayLabel = messagingLabel(item.platform);
                    const cls = `btn-glass inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium ${colorMap[item.platform]}`;
                    if (item.url) {
                      return (
                        <a
                          key={item.id}
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={displayLabel}
                          className={cls}
                        >
                          <MessagingIcon platform={item.platform} className="h-4 w-4 shrink-0" />
                          <span>{displayLabel}</span>
                        </a>
                      );
                    }
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onUnconfiguredMessagingClick(displayLabel)}
                        aria-label={displayLabel}
                        className={cls}
                      >
                        <MessagingIcon platform={item.platform} className="h-4 w-4 shrink-0" />
                        <span>{displayLabel}</span>
                      </button>
                    );
                  })}
                </div>
                <span
                  aria-hidden="true"
                  className="h-px flex-1 bg-gradient-to-l from-transparent via-[#D2CBBF] to-[#D2CBBF] dark:via-slate-700 dark:to-slate-700"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="space-y-5 rounded-2xl border border-[#E2DDD2] bg-[#FAF8F3] p-6 sm:p-8 dark:border-slate-800 dark:bg-[#11161F]"
            >
              {submitted && (
                <div
                  role="status"
                  className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">{copy.successTitle}</p>
                    <p className="mt-0.5 text-xs opacity-90">{copy.successDesc}</p>
                  </div>
                </div>
              )}

              {submitError && (
                <div
                  role="alert"
                  className="space-y-3 rounded-lg border border-red-200 bg-red-50 p-4 text-xs text-red-800 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-200"
                >
                  <p className="leading-relaxed">{submitError}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    {messagingLinks.map((item) => {
                      const label = messagingLabel(item.platform);
                      if (!item.url) return null;
                      return (
                        <a
                          key={item.id}
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-glass inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-medium"
                        >
                          <MessagingIcon platform={item.platform} className="h-3.5 w-3.5" />
                          <span>{label}</span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-name"
                    className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                  >
                    {copy.nameLabel}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, name: e.target.value }));
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder={copy.namePlaceholder}
                    aria-invalid={Boolean(errors.name)}
                    className={`h-11 w-full rounded-lg border bg-slate-50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 dark:bg-[#0A0D12] dark:text-slate-100 ${
                      errors.name
                        ? 'border-red-500 focus:ring-red-500/20'
                        : 'border-slate-200 focus:border-blue-600 focus:ring-blue-600/20 dark:border-slate-700 dark:focus:border-blue-500'
                    }`}
                  />
                  {errors.name && (
                    <p className="text-xs text-red-600 dark:text-red-400">{errors.name}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                  >
                    {copy.emailLabel}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, email: e.target.value }));
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="name@example.com"
                    aria-invalid={Boolean(errors.email)}
                    className={`h-11 w-full rounded-lg border bg-slate-50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 dark:bg-[#0A0D12] dark:text-slate-100 ${
                      errors.email
                        ? 'border-red-500 focus:ring-red-500/20'
                        : 'border-slate-200 focus:border-blue-600 focus:ring-blue-600/20 dark:border-slate-700 dark:focus:border-blue-500'
                    }`}
                  />
                  {errors.email && (
                    <p className="text-xs text-red-600 dark:text-red-400">{errors.email}</p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-topic"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  {copy.topicLabel}
                </label>
                <select
                  id="contact-topic"
                  value={form.topic ?? 'general'}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      topic: e.target.value as ContactTopicKey,
                    }))
                  }
                  className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-[#0A0D12] dark:text-slate-100 dark:focus:border-blue-500"
                >
                  {CONTACT_TOPICS.map((topic) => (
                    <option key={topic} value={topic}>
                      {CATEGORY_LABELS.contactTopic[topic][lang]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-subject"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  {copy.subjectLabel}
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={form.subject}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, subject: e.target.value }));
                    if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }));
                  }}
                  placeholder={copy.subjectPlaceholder}
                  aria-invalid={Boolean(errors.subject)}
                  className={`h-11 w-full rounded-lg border bg-slate-50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 dark:bg-[#0A0D12] dark:text-slate-100 ${
                    errors.subject
                      ? 'border-red-500 focus:ring-red-500/20'
                      : 'border-slate-200 focus:border-blue-600 focus:ring-blue-600/20 dark:border-slate-700 dark:focus:border-blue-500'
                  }`}
                />
                {errors.subject && (
                  <p className="text-xs text-red-600 dark:text-red-400">{errors.subject}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  {copy.messageLabel}
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={form.message}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, message: e.target.value }));
                    if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                  }}
                  placeholder={copy.messagePlaceholder}
                  aria-invalid={Boolean(errors.message)}
                  className={`w-full resize-y rounded-lg border bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 dark:bg-[#0A0D12] dark:text-slate-100 ${
                    errors.message
                      ? 'border-red-500 focus:ring-red-500/20'
                      : 'border-slate-200 focus:border-blue-600 focus:ring-blue-600/20 dark:border-slate-700 dark:focus:border-blue-500'
                  }`}
                />
                {errors.message && (
                  <p className="text-xs text-red-600 dark:text-red-400">{errors.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={sending}
                className="btn-glass-primary inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-sm font-medium disabled:opacity-60 sm:w-auto"
              >
                {sending ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="h-4 w-4" aria-hidden="true" />
                )}
                {sending ? copy.sending : copy.submit}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
