import { Fragment } from 'react';
import { useLanguage } from '../../i18n';

/** Text in the visitor's language. Burmese wraps only at its spaces, which the copy puts between phrases (as in Phrase.jsx). */
export default function Say({ text }) {
    const { lang } = useLanguage();
    if (lang !== 'my' || !text?.includes(' ')) return text ?? null;

    return (
        <bdi>
            {text.split(' ').map((phrase, i) => (
                <Fragment key={i}>
                    {i > 0 && ' '}
                    <bdi className="ph">{phrase}</bdi>
                </Fragment>
            ))}
        </bdi>
    );
}
