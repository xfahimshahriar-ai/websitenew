import { useState, type FormEvent } from 'react';
import { CheckCircle2, Clock, Loader2, Mail, MapPin, Send } from 'lucide-react';
import type {
  ContactFormInput,
  ContactValidationErrors,
  Language,
  SiteProfile,
} from '../types/portfolio';
import {
  buildMessagingLinks,
  buildSocialLinks,
  pickLocalized,
  validateContactForm,
} from '../utils/portfolioLogic';
import { getUiCopy } from '../i18n/copy';
import { SocialIcon } from './SocialIcon';
import { MessagingIcon } from './MessagingIcon';

interface ContactSectionProps {
  profile: SiteProfile;
  lang: Language;
  onSendMessage: (input: ContactFormInput) => Promise<void>;
  onUnconfiguredMessagingClick: (label: string) => void;
}

export function ContactSection({
  profile,
  lang,
  onSendMessage,
  onUnconfiguredMessagingClick,
}: ContactSectionProps) {
  const copy = getUiCopy(lang).contact;
  const messagingCopy = getUiCopy(lang).messaging;
  const socials = buildSocialLinks(profile);
  const messagingLinks = buildMessagingLinks(profile);

  const [form, setForm] = useState<ContactFormInput>({
    name: '',
    email: '',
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
      setForm({ name: '', email: '', subject: '', message: '' });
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
      className="bg-slate-50 py-16 sm:py-20 dark:bg-[#0A0D12]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="flex flex-col justify-between gap-8 lg:col-span-5">
            <div className="space-y-4">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
                {copy.title}
              </h2>
              <p className="text-sm leading-[1.75] text-slate-600 sm:text-base dark:text-slate-400">
                {copy.subtitle}
              </p>

              <div className="space-y-4 border-t border-slate-200 pt-6 dark:border-slate-800">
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

            <div className="space-y-5">
              <div className="space-y-2.5 border-t border-slate-200 pt-5 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {messagingCopy.title}
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  {messagingLinks.map((item) => {
                    const colorMap = {
                      messenger: 'hover:border-[#0084FF] hover:text-[#0084FF]',
                      whatsapp: 'hover:border-[#25D366] hover:text-[#25D366]',
                      telegram: 'hover:border-[#229ED9] hover:text-[#229ED9]',
                    } as const;
                    const cls = `inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-800 dark:bg-[#11161F] dark:text-slate-300 ${colorMap[item.platform]}`;
                    if (item.url) {
                      return (
                        <a
                          key={item.id}
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={item.label}
                          className={cls}
                        >
                          <MessagingIcon platform={item.platform} className="h-4 w-4 shrink-0" />
                          <span>{item.label}</span>
                        </a>
                      );
                    }
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onUnconfiguredMessagingClick(item.label)}
                        aria-label={item.label}
                        className={cls}
                      >
                        <MessagingIcon platform={item.platform} className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-nowrap items-center gap-2.5 overflow-x-auto">
                {socials.map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    title={social.label}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-blue-600 hover:text-blue-600 dark:border-slate-800 dark:bg-[#11161F] dark:text-slate-400 dark:hover:border-blue-400 dark:hover:text-blue-400"
                  >
                    <SocialIcon platform={social.platform} className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#11161F]"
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
                <p
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
                >
                  {submitError}
                </p>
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
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:opacity-60 sm:w-auto dark:bg-blue-500 dark:text-slate-950 dark:hover:bg-blue-400 dark:focus-visible:ring-offset-[#11161F]"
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
