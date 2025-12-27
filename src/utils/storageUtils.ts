import { TextStyle, SubtitleSettings } from './imageUtils'

export interface SavedSettings {
  textStyle: TextStyle
  subtitleSettings: SubtitleSettings
  textLines: string[]
  timestamp: number
}

const STORAGE_KEY = 'subtitleGeneratorSettings'

export function saveSettings(
  textStyle: TextStyle,
  subtitleSettings: SubtitleSettings,
  textLines: string[]
): void {
  const savedSettings: SavedSettings = {
    textStyle,
    subtitleSettings,
    textLines,
    timestamp: Date.now()
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedSettings))
  } catch (error) {
    console.warn('无法保存设置:', error)
  }
}

export function loadSettings(): SavedSettings | null {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY)
    if (savedData) {
      return JSON.parse(savedData) as SavedSettings
    }
  } catch (error) {
    console.warn('无法加载设置:', error)
  }
  return null
}

export function clearSettings(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (error) {
    console.warn('无法清除设置:', error)
  }
}
