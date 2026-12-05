// This file runs the parts that every page has:
// the menu button, the dark mode button and the footer dates.

export function setupFrame() {
    // ----- menu button -----
    const menuButton = document.querySelector('#menu-button');
    const nav = document.querySelector('#primary-nav');

    menuButton.addEventListener('click', () => {
        nav.classList.toggle('open');

        if (nav.classList.contains('open')) {
            menuButton.textContent = '✕';
            menuButton.setAttribute('aria-expanded', 'true');
        } else {
            menuButton.textContent = '☰';
            menuButton.setAttribute('aria-expanded', 'false');
        }
    });

    // ----- dark mode button (saved in local storage) -----
    const themeButton = document.querySelector('#theme-button');

    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark');
    }

    themeButton.addEventListener('click', () => {
        document.body.classList.toggle('dark');

        if (document.body.classList.contains('dark')) {
            localStorage.setItem('theme', 'dark');
        } else {
            localStorage.setItem('theme', 'light');
        }
    });

    // ----- footer dates -----
    document.querySelector('#year').textContent = new Date().getFullYear();
    document.querySelector('#lastModified').textContent = document.lastModified;
}