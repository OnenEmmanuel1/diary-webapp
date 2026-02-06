if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js')
        .then((reg) => {
            console.log('service worker registered');

        })
        .catch((err) => {
            console.log('service worker not supported');

        })
}

// PWA Install Logic
let deferredPrompt;
const installBtn = document.getElementById('install-btn');
const installContainer = document.getElementById('install-btn-container');

// Banner Elements
const installBanner = document.getElementById('install-banner');
const bannerInstallBtn = document.getElementById('install-banner-btn');
const dismissBannerBtn = document.getElementById('dismiss-banner');

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    console.log(`'beforeinstallprompt' event was fired.`);

    // Show sidebar button
    if (installContainer) {
        installContainer.style.display = 'block';
    }

    // Show banner if not dismissed previously
    if (installBanner && !localStorage.getItem('installBannerDismissed')) {
        installBanner.style.display = 'flex';
    }
});

// Sidebar Install Action
if (installBtn) {
    installBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        triggerInstall();
    });
}

// Banner Install Action
if (bannerInstallBtn) {
    bannerInstallBtn.addEventListener('click', async () => {
        triggerInstall();
    });
}

// Dismiss Banner Action
if (dismissBannerBtn) {
    dismissBannerBtn.addEventListener('click', () => {
        if (installBanner) {
            installBanner.style.display = 'none';
        }
        localStorage.setItem('installBannerDismissed', 'true');
    });
}

async function triggerInstall() {
    if (!deferredPrompt) {
        return;
    }
    // Hide UI
    if (installContainer) installContainer.style.display = 'none';
    if (installBanner) installBanner.style.display = 'none';

    // Show prompt
    deferredPrompt.prompt();

    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response to the install prompt: ${outcome}`);
    deferredPrompt = null;
}

window.addEventListener('appinstalled', () => {
    if (installContainer) installContainer.style.display = 'none';
    if (installBanner) installBanner.style.display = 'none';
    deferredPrompt = null;
    console.log('PWA was installed');
});