import React, { useState, useRef, useEffect, useCallback } from 'react';
import './App.css';
import {
  processImageWithSubtitles,
  validateImageFile,
  downloadImage,
  preloadImage,
  SYSTEM_FONTS,
  TextStyle,
  SubtitleSettings
} from './utils/imageUtils';
import { saveSettings, loadSettings, clearSettings } from './utils/storageUtils';

function App() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const [textLines, setTextLines] = useState<string[]>(['']);
  const [textStyle, setTextStyle] = useState<TextStyle>({
    fontFamily: 'Microsoft YaHei',
    fontSize: 32,
    color: '#FFFFFF',
    shadow: true,
    shadowColor: '#000000',
    shadowBlur: 4,
    shadowOffsetX: 2,
    shadowOffsetY: 2
  });

  const [subtitleSettings, setSubtitleSettings] = useState<SubtitleSettings>({
    cropPercentage: 20,
    maskOpacity: 10
  });

  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const changeImageInputRef = useRef<HTMLInputElement>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);

  // Load saved settings on mount
  useEffect(() => {
    const savedSettings = loadSettings();
    if (savedSettings) {
      setTextStyle(savedSettings.textStyle);
      setSubtitleSettings(savedSettings.subtitleSettings);
      setTextLines(savedSettings.textLines.length > 0 ? savedSettings.textLines : ['']);
    }
  }, []);

  // Save settings when they change
  useEffect(() => {
    if (imageFile) {
      saveSettings(textStyle, subtitleSettings, textLines);
    }
  }, [textStyle, subtitleSettings, textLines, imageFile]);

  // Generate preview when dependencies change
  useEffect(() => {
    const generatePreview = async () => {
      if (!imageFile || isLoading) return;

      // Only generate preview if we have text
      const hasText = textLines.some(line => line.trim());
      if (!hasText) {
        setPreviewUrl('');
        return;
      }

      setIsLoading(true);
      setError('');

      try {
        const result = await processImageWithSubtitles(
          imageFile,
          textLines.filter(line => line.trim()),
          textStyle,
          subtitleSettings
        );
        setPreviewUrl(result);
        URL.revokeObjectURL(imageUrl);
      } catch (err) {
        setError('预览生成失败: ' + (err as Error).message);
      } finally {
        setIsLoading(false);
      }
    };

    const timeoutId = setTimeout(generatePreview, 300);
    return () => clearTimeout(timeoutId);
  }, [imageFile, textLines, textStyle, subtitleSettings]);

  const handleFileUpload = useCallback(async (file: File) => {
    if (!validateImageFile(file)) {
      setError('请上传 PNG、JPG 或 GIF 格式的图片');
      return;
    }

    setError('');
    setIsLoading(true);
    setImageFile(file);

    const url = URL.createObjectURL(file);
    setImageUrl(url);

    try {
      await preloadImage(url);
    } catch (err) {
      setError('图片加载失败');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  }, [handleFileUpload]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  }, [handleFileUpload]);

  const handleChangeImageSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
      e.target.value = '';
    }
  }, [handleFileUpload]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleDownload = useCallback(async () => {
    if (!imageFile) {
      setError('请先上传图片');
      return;
    }

    const hasText = textLines.some(line => line.trim());
    if (!hasText) {
      setError('请输入至少一行文字');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const result = await processImageWithSubtitles(
        imageFile,
        textLines.filter(line => line.trim()),
        textStyle,
        subtitleSettings
      );
      downloadImage(result, `字幕图片_${Date.now()}.png`);
    } catch (err) {
      setError('下载失败: ' + (err as Error).message);
    } finally {
      setIsLoading(false);
    }
  }, [imageFile, textLines, textStyle, subtitleSettings]);

  const handleTextChange = useCallback((index: number, value: string) => {
    setTextLines(prev => {
      const newLines = [...prev];
      newLines[index] = value;
      return newLines;
    });
  }, []);

  const addTextLine = useCallback(() => {
    setTextLines(prev => [...prev, '']);
  }, []);

  const removeTextLine = useCallback((index: number) => {
    if (textLines.length <= 1) return;
    setTextLines(prev => prev.filter((_, i) => i !== index));
  }, [textLines.length]);

  const handleZoomIn = useCallback(() => {
    setScale(prev => Math.min(prev + 0.1, 3));
  }, []);

  const handleZoomOut = useCallback(() => {
    setScale(prev => Math.max(prev - 0.1, 0.5));
  }, []);

  const handleResetZoom = useCallback(() => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!previewContainerRef.current) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  }, [position]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  }, [isDragging, dragStart]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1>图片字幕生成器</h1>
        <p className="app-subtitle">上传图片，添加字幕，实时预览，一键下载</p>
      </header>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="main-container">
        <div className="preview-area">
          {!imageFile ? (
            <div
              className="upload-area"
              onDrop={handleDrop}
              onDragOver={handleDragOver}
            >
              <div className="upload-content">
                <div className="upload-icon">📷</div>
                <h3>拖拽图片到此处</h3>
                <p>或点击选择图片</p>
                <button
                  className="upload-button"
                  onClick={() => fileInputRef.current?.click()}
                >
                  选择图片
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/gif"
                  onChange={handleFileSelect}
                  className="file-input"
                />
              </div>
            </div>
          ) : (
            <div className="preview-container">
              <div className="preview-controls">
                <button onClick={handleZoomOut} title="缩小">-</button>
                <span>{Math.round(scale * 100)}%</span>
                <button onClick={handleZoomIn} title="放大">+</button>
                <button onClick={handleResetZoom} title="重置">⟲</button>
              </div>

              <div
                ref={previewContainerRef}
                className="preview-image-container"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
              >
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="预览"
                    className="preview-image"
                    style={{
                      transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                      cursor: isDragging ? 'grabbing' : 'grab'
                    }}
                    draggable={false}
                  />
                ) : (
                  <img
                    src={imageUrl}
                    alt="原始图片"
                    className="preview-image"
                    style={{
                      transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                      cursor: isDragging ? 'grabbing' : 'grab'
                    }}
                    draggable={false}
                  />
                )}
              </div>

              {isLoading && (
                <div className="loading-overlay">
                  <div className="spinner"></div>
                  <p>处理中...</p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="control-panel">
          <div className="panel-section">
            <h3>图片设置</h3>
            {imageFile && (
              <button className="change-image-button" onClick={() => changeImageInputRef.current?.click()}>
                更换图片
              </button>
            )}
            <input
              ref={changeImageInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/gif"
              onChange={handleChangeImageSelect}
              className="file-input"
            />
          </div>

          {imageFile && (
            <>
              <div className="panel-section">
                <h3>裁剪设置</h3>
                <div className="control-group">
                  <label>
                    裁剪比例
                    <span className="value-display">{subtitleSettings.cropPercentage}%</span>
                  </label>
                  <input
                    type="range"
                    min="5"
                    max="50"
                    value={subtitleSettings.cropPercentage}
                    onChange={(e) => setSubtitleSettings(prev => ({
                      ...prev,
                      cropPercentage: parseInt(e.target.value)
                    }))}
                  />
                  <small>从图片底部向上裁剪的百分比</small>
                </div>

                <div className="control-group">
                  <label>
                    黑色蒙版透明度
                    <span className="value-display">{subtitleSettings.maskOpacity}%</span>
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={subtitleSettings.maskOpacity}
                    onChange={(e) => setSubtitleSettings(prev => ({
                      ...prev,
                      maskOpacity: parseInt(e.target.value)
                    }))}
                  />
                  <small>裁剪条上的黑色蒙版透明度</small>
                </div>
              </div>

              <div className="panel-section">
                <h3>文字输入</h3>
                {textLines.map((text, index) => (
                  <div key={index} className="text-line-group">
                    <input
                      type="text"
                      value={text}
                      onChange={(e) => handleTextChange(index, e.target.value)}
                      placeholder={`字幕 ${index + 1}`}
                      className="text-input"
                    />
                    {textLines.length > 1 && (
                      <button
                        className="remove-line-button"
                        onClick={() => removeTextLine(index)}
                        title="删除此行"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
                <button className="add-line-button" onClick={addTextLine}>
                  + 添加一行字幕
                </button>
              </div>

              <div className="panel-section">
                <h3>文字样式</h3>

                <div className="control-group">
                  <label>字体</label>
                  <select
                    value={textStyle.fontFamily}
                    onChange={(e) => setTextStyle(prev => ({ ...prev, fontFamily: e.target.value }))}
                  >
                    {SYSTEM_FONTS.map(font => (
                      <option key={font.value} value={font.value}>{font.label}</option>
                    ))}
                  </select>
                </div>

                <div className="control-group">
                  <label>
                    字体大小
                    <span className="value-display">{textStyle.fontSize}px</span>
                  </label>
                  <input
                    type="range"
                    min="16"
                    max="72"
                    value={textStyle.fontSize}
                    onChange={(e) => setTextStyle(prev => ({ ...prev, fontSize: parseInt(e.target.value) }))}
                  />
                </div>

                <div className="control-group">
                  <label>文字颜色</label>
                  <input
                    type="color"
                    value={textStyle.color}
                    onChange={(e) => setTextStyle(prev => ({ ...prev, color: e.target.value }))}
                  />
                </div>

                <div className="control-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={textStyle.shadow}
                      onChange={(e) => setTextStyle(prev => ({ ...prev, shadow: e.target.checked }))}
                    />
                    文字阴影
                  </label>
                </div>

                {textStyle.shadow && (
                  <div className="shadow-controls">
                    <div className="control-group">
                      <label>阴影颜色</label>
                      <input
                        type="color"
                        value={textStyle.shadowColor}
                        onChange={(e) => setTextStyle(prev => ({ ...prev, shadowColor: e.target.value }))}
                      />
                    </div>
                    <div className="control-group">
                      <label>
                        阴影模糊
                        <span className="value-display">{textStyle.shadowBlur}</span>
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="10"
                        value={textStyle.shadowBlur}
                        onChange={(e) => setTextStyle(prev => ({ ...prev, shadowBlur: parseInt(e.target.value) }))}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="panel-section">
                <button
                  className="download-button"
                  onClick={handleDownload}
                  disabled={isLoading}
                >
                  {isLoading ? '处理中...' : '下载图片'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
