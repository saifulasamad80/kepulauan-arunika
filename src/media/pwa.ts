export function registerPwaServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;

  void navigator.serviceWorker.register('/sw.js').catch((error: unknown) => {
    console.warn('Pendaftaran Service Worker PWA gagal.', error);
  });
}