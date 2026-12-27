import { useTranslation } from 'react-i18next';

const MESSAGES: Record<string, string> = {
  PERMISSION_DENIED: 'errorDenied',
  NOT_FOUND: 'errorNotFound',
  NOT_A_DIRECTORY: 'errorNotFolder',
  BUSY: 'errorBusy',
};

interface Props {
  code: string;
  onBack: (() => void) | null;
  onUp: (() => void) | null;
  onHome: () => void;
  onRetry: () => void;
}

export default function ErrorPanel({ code, onBack, onUp, onHome, onRetry }: Props) {
  const { t } = useTranslation();
  const button = 'rounded-md border border-[#294455] px-3 py-2 hover:bg-[#294455]';
  return (
    <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
      <p role="alert" className="max-w-md text-[#ffb4a7]">{t(MESSAGES[code] ?? 'errorOther', { code })}</p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <button type="button" className={button} disabled={!onBack} onClick={onBack ?? undefined}>{t('back')}</button>
        <button type="button" className={button} disabled={!onUp} onClick={onUp ?? undefined}>{t('up')}</button>
        <button type="button" className={button} onClick={onHome}>{t('home')}</button>
        <button type="button" className={button} onClick={onRetry}>{t('retry')}</button>
      </div>
    </div>
  );
}
