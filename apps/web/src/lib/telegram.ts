type TelegramBackButton = {
  show: () => void
  hide: () => void
  onClick: (callback: () => void) => void
  offClick: (callback: () => void) => void
}

type TelegramWebApp = {
  ready: () => void
  expand: () => void
  colorScheme?: 'light' | 'dark'
  BackButton?: TelegramBackButton
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebApp }
  }
}

export function getTelegramWebApp() {
  return window.Telegram?.WebApp
}

export function initTelegramPlatform() {
  const webApp = getTelegramWebApp()
  document.documentElement.dataset.platform = webApp ? 'telegram' : 'web'

  if (!webApp) return

  try {
    webApp.ready()
    webApp.expand()
  } catch {
    document.documentElement.dataset.platform = 'web'
  }
}

export function subscribeTelegramBackButton(visible: boolean, callback: () => void) {
  const backButton = getTelegramWebApp()?.BackButton
  if (!backButton) return () => undefined

  if (visible) {
    backButton.show()
    backButton.onClick(callback)
  } else {
    backButton.hide()
  }

  return () => backButton.offClick(callback)
}

