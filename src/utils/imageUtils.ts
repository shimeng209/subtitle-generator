export interface TextStyle {
  fontFamily: string
  fontSize: number
  color: string
  shadow: boolean
  shadowColor: string
  shadowBlur: number
  shadowOffsetX: number
  shadowOffsetY: number
}

export interface SubtitleSettings {
  cropPercentage: number
  maskOpacity: number
}

function getSystemFonts() {
  const fonts = [
    { value: 'Microsoft YaHei', label: '微软雅黑' },
    { value: 'SimSun', label: '宋体' },
    { value: 'SimHei', label: '黑体' },
    { value: 'KaiTi', label: '楷体' },
    { value: 'Arial', label: 'Arial' },
    { value: 'Times New Roman', label: 'Times New Roman' },
    { value: 'Georgia', label: 'Georgia' },
    { value: 'Helvetica', label: 'Helvetica' }
  ]
  return fonts
}

export const SYSTEM_FONTS = getSystemFonts()

export async function processImageWithSubtitles(
  imageFile: File,
  textLines: string[],
  textStyle: TextStyle,
  settings: SubtitleSettings
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')

        if (!ctx) {
          reject(new Error('无法创建画布上下文'))
          return
        }

        const cropHeight = Math.floor(img.height * (settings.cropPercentage / 100))
        const cropStripHeight = cropHeight
        const lineCount = textLines.length
        const totalCropHeight = cropStripHeight * lineCount

        canvas.width = img.width
        canvas.height = img.height + totalCropHeight

        ctx.drawImage(img, 0, 0)

        for (let i = 0; i < lineCount; i++) {
          const y = img.height + i * cropStripHeight

          // Draw crop strip
          if (cropHeight > 0) {
            ctx.drawImage(
              img,
              0,
              img.height - cropHeight,
              img.width,
              cropHeight,
              0,
              y,
              img.width,
              cropStripHeight
            )
          } else {
            // If crop height is 0, use black background
            ctx.fillStyle = '#000000'
            ctx.fillRect(0, y, img.width, cropStripHeight)
          }

          // Draw black mask
          ctx.save()
          ctx.shadowColor = 'transparent'
          ctx.shadowBlur = 0
          ctx.shadowOffsetX = 0
          ctx.shadowOffsetY = 0
          ctx.fillStyle = `rgba(0, 0, 0, ${settings.maskOpacity / 100})`
          ctx.fillRect(0, y, img.width, cropStripHeight)
          ctx.restore()

          // Draw text
          ctx.font = `${textStyle.fontSize}px ${textStyle.fontFamily}`
          ctx.fillStyle = textStyle.color
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'

          if (textStyle.shadow) {
            ctx.shadowColor = textStyle.shadowColor
            ctx.shadowBlur = textStyle.shadowBlur
            ctx.shadowOffsetX = textStyle.shadowOffsetX
            ctx.shadowOffsetY = textStyle.shadowOffsetY
          } else {
            ctx.shadowColor = 'transparent'
            ctx.shadowBlur = 0
            ctx.shadowOffsetX = 0
            ctx.shadowOffsetY = 0
          }

          const textX = img.width / 2
          const textY = y + cropStripHeight / 2

          ctx.fillText(textLines[i], textX, textY)
        }

        const dataUrl = canvas.toDataURL('image/png')
        resolve(dataUrl)
      } catch (error) {
        reject(error)
      }
    }

    img.onerror = () => {
      reject(new Error('图片加载失败'))
    }

    img.src = URL.createObjectURL(imageFile)
  })
}

export function validateImageFile(file: File): boolean {
  const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif']
  return validTypes.includes(file.type)
}

export function downloadImage(dataUrl: string, fileName: string = 'subtitle-image.png') {
  const link = document.createElement('a')
  link.href = dataUrl
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export function preloadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = url
  })
}
