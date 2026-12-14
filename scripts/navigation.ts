import { parseContactsToml } from './social-ribbon';
import { fetchText } from './util';
import { initNameAnimation } from './portfolio-common';

const sections = [
    ['index.html', 'Ubeid Hussein'],
    ['programming-portfolio.html', 'Programming'],
    ['3d-portfolio.html', '3D Design'],
    ['gamedev-portfolio.html', 'Game Dev'],
    ['cv_template.html', 'CV']
];

export function mountNavigation(): void {
    const nav = document.createElement('nav');
    nav.className = 'site-nav';
    nav.setAttribute('aria-label', 'Portfolio');
    const page = location.pathname.split('/').pop() || 'index.html';
    const cards = document.querySelector('.portfolio-choice-container');
    for (const [url, label] of sections) {
        if (cards?.querySelector(`a[href="${url}"]`)) continue;
        const link = document.createElement('a');
        link.href = url;
        link.textContent = label;
        if (url === 'index.html') {
            link.setAttribute('aria-label', 'Ubeid Hussein — Portfolio home');
            const name = document.createElement('span');
            const caption = document.createElement('small');
            name.textContent = label;
            caption.textContent = 'Full name';
            link.replaceChildren(name, caption);
            initNameAnimation(name, caption);
        }
        if (url === 'cv_template.html') link.className = 'cv-link';
        if (page === url) link.setAttribute('aria-current', 'page');
        nav.append(link);
    }
    document.body.prepend(nav);
    const contacts = document.createElement('nav');
    contacts.className = 'contacts';
    contacts.setAttribute('aria-label', 'Contact');
    document.querySelector('main')?.after(contacts);
    void fetchText('config/contacts.toml').then(parseContactsToml).then(config => {
        for (const key of config.ribbon.order) {
            const social = config.social[key];
            if (!social) continue;
            const link = document.createElement('a');
            link.href = String(social.url);
            const icon = document.createElement('i');
            icon.className = String(social.icon);
            icon.setAttribute('aria-hidden', 'true');
            link.append(icon, String(social.label));
            contacts.append(link);
        }
    }).catch(console.warn);
}
