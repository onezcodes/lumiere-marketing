import { useEffect, useState } from 'react';
import { useLanguage } from '../i18n';
import { launchPageUrl } from '../launch';
import Icon from './Icon';

async function copyText(text) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.left = '-9999px';
        document.body.appendChild(area);
        area.select();
        const copied = document.execCommand('copy');
        area.remove();
        return copied;
    }
}

/**
 * Shares `text` with the page's address: the phone's share sheet, or a copy of it. When neither works,
 * `onFallback` gets the text to show (and '' once a later try works).
 */
export default function ShareButton({ text, label, onFallback }) {
    const { copy, lang } = useLanguage();
    const [shared, setShared] = useState(false);

    useEffect(() => {
        if (!shared) return undefined;
        const id = window.setTimeout(() => setShared(false), 2000);
        return () => window.clearTimeout(id);
    }, [shared]);

    async function share() {
        const page = launchPageUrl(lang);
        const full = `${text} ${page}`;
        try {
            if (navigator.share) {
                await navigator.share({ title: 'Lumière', text, url: page });
                return;
            }
        } catch (error) {
            if (error?.name === 'AbortError') return;
        }
        if (await copyText(full)) {
            onFallback?.('');
            setShared(true);
            return;
        }
        onFallback?.(full);
    }

    return (
        <button type="button" className="countdown-tool" onClick={share}>
            <Icon name="share" size={16} /> {shared ? copy.launch.shared : label}
        </button>
    );
}
