const menuButton = document.querySelector('.menu-toggle');
const mobileNav = document.getElementById('mobile-nav');

const setMenuState = (isOpen) => {
 if (!menuButton || !mobileNav) return;

 menuButton.setAttribute('aria-expanded', String(isOpen));
 menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
 mobileNav.classList.toggle('open', isOpen);
 mobileNav.setAttribute('aria-hidden', String(!isOpen));
};

if (menuButton && mobileNav) {
 menuButton.addEventListener('click', () => {
 setMenuState(menuButton.getAttribute('aria-expanded') !== 'true');
 });

 mobileNav.querySelectorAll('a').forEach((link) => {
 link.addEventListener('click', () => setMenuState(false));
 });

 document.addEventListener('keydown', (event) => {
 if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
 setMenuState(false);
 menuButton.focus();
 }
 });

 window.addEventListener('resize', () => {
 if (window.innerWidth > 900) setMenuState(false);
 });
}

const robotVideo = document.querySelector('.robot-video');
const robotStage = document.querySelector('.robot-stage');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (robotVideo && robotStage) {
 const showVideo = () => {
 if (reducedMotion.matches) return;
 robotVideo.classList.add('is-ready');
 robotStage.classList.add('has-video');
 };

 const showFallback = () => {
 robotVideo.classList.remove('is-ready');
 robotStage.classList.remove('has-video');
 };

 const syncMotionPreference = () => {
 if (reducedMotion.matches) {
 robotVideo.pause();
 showFallback();
 return;
 }

 if (robotVideo.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
 showVideo();
 robotVideo.play().catch(() => {
 // A loaded first frame remains useful when a browser blocks autoplay.
 });
 }
 };

 robotVideo.addEventListener('loadeddata', showVideo);
 robotVideo.addEventListener('canplay', showVideo);
 robotVideo.addEventListener('error', showFallback);
 robotVideo.querySelectorAll('source').forEach((source) => {
 source.addEventListener('error', () => {
 if (!robotVideo.currentSrc || robotVideo.error) showFallback();
 });
 });

 reducedMotion.addEventListener('change', syncMotionPreference);
 syncMotionPreference();
}
