import React, { useRef, useState, useEffect, useCallback } from 'react';
import './Graffiti.css';
import { Button, ButtonGroup, Form, InputGroup, Dropdown, ButtonToolbar } from 'react-bootstrap';

const TOOLS = {
  PEN: 'pen',
  ERASER: 'eraser',
  LINE: 'line',
  RECT: 'rect',
  ELLIPSE: 'ellipse',
  TEXT: 'text',
  FILL: 'fill',
};

const MAX_UNDO = 30;
const LS_KEY = 'graffiti_pro_autosave_v1';

export default function GraffitiPro() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const fileInputRef = useRef(null);

  const [tool, setTool] = useState(TOOLS.PEN);
  const [color, setColor] = useState('#000000');
  const [size, setSize] = useState(5);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPoint, setStartPoint] = useState(null);
  const [shapeSnapshot, setShapeSnapshot] = useState(null);
  const [textValue, setTextValue] = useState('');
  const [fontFamily, setFontFamily] = useState('Arial, sans-serif');
  const [gridEnabled, setGridEnabled] = useState(false);
  const [gridSize, setGridSize] = useState(20);
  const [saving, setSaving] = useState(false);

  const undoStack = useRef([]);
  const redoStack = useRef([]);
  const dprRef = useRef(window.devicePixelRatio || 1);

  // Источник для серии ресайзов, чтобы не накапливать размытие
  const resizeSourceRef = useRef(null);                // ImageBitmap
  const resizeSourceSizeRef = useRef({ w: 0, h: 0 });  // device-px размера источника
  const resizeTimerRef = useRef(null);
  const autosaveTimerRef = useRef(null);

  const getCtx = () => canvasRef.current.getContext('2d');

  // -------- РЕСАЙЗ С СОХРАНЕНИЕМ И КАЧЕСТВОМ --------
  const captureResizeSource = useCallback(async () => {
    if (!resizeSourceRef.current && canvasRef.current) {
      resizeSourceRef.current = await createImageBitmap(canvasRef.current);
      resizeSourceSizeRef.current = {
        w: canvasRef.current.width,
        h: canvasRef.current.height,
      };
    }
  }, []);

  const endResizeSessionSoon = useCallback(() => {
    clearTimeout(resizeTimerRef.current);
    resizeTimerRef.current = setTimeout(() => {
      if (resizeSourceRef.current) {
        resizeSourceRef.current.close?.();
        resizeSourceRef.current = null;
      }
    }, 250);
  }, []);

  const resizeCanvasHighQuality = useCallback(async () => {
    const canvas = canvasRef.current;
    const wrap = containerRef.current;
    if (!canvas || !wrap) return;

    await captureResizeSource();

    const dpr = window.devicePixelRatio || 1;
    dprRef.current = dpr;

    const cssW = Math.max(1, wrap.clientWidth);
    const cssH = Math.max(1, wrap.clientHeight);
    const pxW = Math.floor(cssW * dpr);
    const pxH = Math.floor(cssH * dpr);

    canvas.width = pxW;
    canvas.height = pxH;
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';

    const ctx = getCtx();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const srcBmp = resizeSourceRef.current;
    if (srcBmp) {
      const srcW = resizeSourceSizeRef.current.w;
      const srcH = resizeSourceSizeRef.current.h;

      // Управляем сглаживанием
      if (pxW >= srcW || pxH >= srcH) {
        // Апскейл — оставим линии чёткими
        ctx.imageSmoothingEnabled = false;
        ctx.imageSmoothingQuality = 'low';
      } else {
        // Даунскейл — высокое качество
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
      }

      // Важно: рисуем в CSS-пикселях (т.к. setTransform применён)
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.drawImage(
        srcBmp,
        0, 0, srcW, srcH,     // источник — device px
        0, 0, cssW, cssH      // назначение — CSS px
      );
    }

    endResizeSessionSoon();
  }, [captureResizeSource, endResizeSessionSoon]);

  useEffect(() => {
    const handle = () => {
      cancelAnimationFrame(handle._raf);
      handle._raf = requestAnimationFrame(() => {
        resizeCanvasHighQuality();
      });
    };

    // Первая инициализация
    (async () => {
      await resizeCanvasHighQuality();
      if (resizeSourceRef.current) {
        resizeSourceRef.current.close?.();
        resizeSourceRef.current = null;
      }
    })();

    const ro = new ResizeObserver(handle);
    ro.observe(containerRef.current);

    return () => {
      cancelAnimationFrame(handle._raf);
      ro.disconnect();
      clearTimeout(resizeTimerRef.current);
      if (resizeSourceRef.current) resizeSourceRef.current.close?.();
    };
  }, [resizeCanvasHighQuality]);

  // -------- ИСТОРИЯ --------
  const pushHistory = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = getCtx();
    const snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
    undoStack.current.push(snapshot);
    if (undoStack.current.length > MAX_UNDO) undoStack.current.shift();
    redoStack.current = [];
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas || undoStack.current.length === 0) return;
    const ctx = getCtx();
    const current = ctx.getImageData(0, 0, canvas.width, canvas.height);
    redoStack.current.push(current);
    const prev = undoStack.current.pop();
    ctx.putImageData(prev, 0, 0);
    autosaveSoon();
  };

  const handleRedo = () => {
    const canvas = canvasRef.current;
    if (!canvas || redoStack.current.length === 0) return;
    const ctx = getCtx();
    const current = ctx.getImageData(0, 0, canvas.width, canvas.height);
    undoStack.current.push(current);
    const next = redoStack.current.pop();
    ctx.putImageData(next, 0, 0);
    autosaveSoon();
  };

  // -------- КИСТЬ / КООРДИНАТЫ --------
  const setBrush = (ctx, eraser = false) => {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = size;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.globalCompositeOperation = eraser ? 'destination-out' : 'source-over';
  };

  const getPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const clientX = e.touches?.[0]?.clientX ?? e.clientX;
    const clientY = e.touches?.[0]?.clientY ?? e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  // -------- РИСОВАНИЕ --------
  const startDrawing = (e) => {
    e.preventDefault();
    const ctx = getCtx();
    const pos = getPos(e);
    pushHistory();

    if (tool === TOOLS.PEN || tool === TOOLS.ERASER) {
      setBrush(ctx, tool === TOOLS.ERASER);
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
      setIsDrawing(true);
      return;
    }

    if (tool === TOOLS.LINE || tool === TOOLS.RECT || tool === TOOLS.ELLIPSE) {
      const snap = ctx.getImageData(0, 0, canvasRef.current.width, canvasRef.current.height);
      setShapeSnapshot(snap);
      setStartPoint(pos);
      setIsDrawing(true);
      return;
    }

    if (tool === TOOLS.TEXT) {
      setBrush(ctx, false);
      const fontPx = Math.max(8, size * 4);
      ctx.font = `${fontPx}px ${fontFamily}`;
      ctx.textBaseline = 'top';
      ctx.fillText(textValue || 'Текст', pos.x, pos.y);
      autosaveSoon();
      return;
    }

    if (tool === TOOLS.FILL) {
      floodFillAt(pos);
      autosaveSoon();
      return;
    }
  };

  const draw = (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    const ctx = getCtx();
    const pos = getPos(e);

    if (tool === TOOLS.PEN || tool === TOOLS.ERASER) {
      setBrush(ctx, tool === TOOLS.ERASER);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
      return;
    }

    if (shapeSnapshot && startPoint) {
      ctx.putImageData(shapeSnapshot, 0, 0);
      setBrush(ctx, false);

      if (tool === TOOLS.LINE) {
        ctx.beginPath();
        ctx.moveTo(startPoint.x, startPoint.y);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
        return;
      }

      if (tool === TOOLS.RECT) {
        const w = pos.x - startPoint.x;
        const h = pos.y - startPoint.y;
        ctx.strokeRect(startPoint.x, startPoint.y, w, h);
        return;
      }

      if (tool === TOOLS.ELLIPSE) {
        const cx = (startPoint.x + pos.x) / 2;
        const cy = (startPoint.y + pos.y) / 2;
        const rx = Math.abs(pos.x - startPoint.x) / 2;
        const ry = Math.abs(pos.y - startPoint.y) / 2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        return;
      }
    }
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    setStartPoint(null);
    setShapeSnapshot(null);
    autosaveSoon();
  };

  // -------- ЗАЛИВКА --------
  const floodFillAt = (pos) => {
    const canvas = canvasRef.current;
    const ctx = getCtx();
    const dpr = dprRef.current;

    const x = Math.floor(pos.x * dpr);
    const y = Math.floor(pos.y * dpr);

    const { width, height } = canvas;
    const img = ctx.getImageData(0, 0, width, height);
    const data = img.data;

    const idx = (x, y) => (y * width + x) * 4;

    const target = data.slice(idx(x, y), idx(x, y) + 4);
    const fillColor = hexToRgba(color);

    if (colorsEqual(target, fillColor)) return;

    const stack = [[x, y]];
    while (stack.length) {
      const [cx, cy] = stack.pop();
      let nx = cx;

      while (nx >= 0 && matchColorAt(nx, cy, target, data, width)) nx--;
      nx++;

      let spanUp = false;
      let spanDown = false;

      while (nx < width && matchColorAt(nx, cy, target, data, width)) {
        setColorAt(nx, cy, fillColor, data, width);

        if (!spanUp && cy > 0 && matchColorAt(nx, cy - 1, target, data, width)) {
          stack.push([nx, cy - 1]);
          spanUp = true;
        } else if (spanUp && cy > 0 && !matchColorAt(nx, cy - 1, target, data, width)) {
          spanUp = false;
        }

        if (!spanDown && cy < height - 1 && matchColorAt(nx, cy + 1, target, data, width)) {
          stack.push([nx, cy + 1]);
          spanDown = true;
        } else if (spanDown && cy < height - 1 && !matchColorAt(nx, cy + 1, target, data, width)) {
          spanDown = false;
        }

        nx++;
      }
    }

    ctx.putImageData(img, 0, 0);
  };

  const hexToRgba = (hex) => {
    let c = hex.replace('#', '');
    if (c.length === 3) c = c.split('').map((ch) => ch + ch).join('');
    const r = parseInt(c.slice(0, 2), 16);
    const g = parseInt(c.slice(2, 4), 16);
    const b = parseInt(c.slice(4, 6), 16);
    return [r, g, b, 255];
  };

  const colorsEqual = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3];

  const matchColorAt = (x, y, target, data, width) => {
    const i = (y * width + x) * 4;
    return data[i] === target[0] && data[i + 1] === target[1] && data[i + 2] === target[2] && data[i + 3] === target[3];
    };

  const setColorAt = (x, y, rgba, data, width) => {
    const i = (y * width + x) * 4;
    data[i] = rgba[0];
    data[i + 1] = rgba[1];
    data[i + 2] = rgba[2];
    data[i + 3] = rgba[3];
  };

  // -------- ОПЕРАЦИИ С ФАЙЛАМИ --------
  const clearCanvas = () => {
    pushHistory();
    const ctx = getCtx();
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    autosaveSoon();
  };

  const saveImage = (format = 'png') => {
    const mime = format === 'jpeg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';
    const link = document.createElement('a');
    link.href = canvasRef.current.toDataURL(mime, 0.92);
    link.download = `graffiti.${format}`;
    link.click();
  };

  const uploadImage = async () => {
    const dataUrl = canvasRef.current.toDataURL('image/png');
    const blob = await (await fetch(dataUrl)).blob();
    const formData = new FormData();
    formData.append('file', blob, 'graffiti.png');

    try {
      const res = await fetch('/upload', { method: 'POST', body: formData });
      if (res.ok) {
        alert('✅ Изображение успешно загружено на сервер!');
      } else {
        alert('❌ Ошибка при загрузке');
      }
    } catch (err) {
      console.error(err);
      alert('⚠️ Не удалось отправить запрос');
    }
  };

  const importImage = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        pushHistory();
        const ctx = getCtx();
        // Рисуем по размеру холста, учитывая transform (CSS-пиксели)
        const cssW = canvasRef.current.width / dprRef.current;
        const cssH = canvasRef.current.height / dprRef.current;

        // Для качества даунскейла
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        ctx.drawImage(img, 0, 0, img.width, img.height, 0, 0, cssW, cssH);
        autosaveSoon();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  // -------- АВТОСОХРАНЕНИЕ --------
  const autosaveSoon = useCallback(() => {
    setSaving(true);
    clearTimeout(autosaveTimerRef.current);
    autosaveTimerRef.current = setTimeout(() => {
      try {
        const data = canvasRef.current.toDataURL('image/png');
        localStorage.setItem(LS_KEY, data);
      } catch {}
      setSaving(false);
    }, 300);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem(LS_KEY);
    if (saved) {
      const img = new Image();
      img.onload = () => {
        const ctx = getCtx();
        const cssW = canvasRef.current.width / dprRef.current;
        const cssH = canvasRef.current.height / dprRef.current;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, img.width, img.height, 0, 0, cssW, cssH);
      };
      img.src = saved;
    }
    const beforeUnload = () => {
      try {
        const data = canvasRef.current.toDataURL('image/png');
        localStorage.setItem(LS_KEY, data);
      } catch {}
    };
    window.addEventListener('beforeunload', beforeUnload);
    return () => window.removeEventListener('beforeunload', beforeUnload);
  }, []);

  // -------- ГОРЯЧИЕ КЛАВИШИ --------
  useEffect(() => {
    const handler = (e) => {
      const k = e.key.toLowerCase();
      if (e.ctrlKey && k === 'z') {
        e.preventDefault();
        handleUndo();
      } else if (e.ctrlKey && (k === 'y' || (e.shiftKey && e.key === 'Z'))) {
        e.preventDefault();
        handleRedo();
      } else if (e.key === 'Delete') {
        clearCanvas();
      } else if (e.ctrlKey && k === 's') {
        e.preventDefault();
        saveImage('png');
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // -------- UI --------
  const gridBackground = gridEnabled
    ? {
        backgroundImage: `
          linear-gradient(to right, rgba(0,0,0,0.06) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(0,0,0,0.06) 1px, transparent 1px)
        `,
        backgroundSize: `${gridSize}px ${gridSize}px, ${gridSize}px ${gridSize}px`,
      }
    : {};

  return (
    <div className="container-fluid py-3 graffiti-root">
      <div className="position-relative mb-3 p-3 bg-light rounded shadow-sm">
        {/* Панель инструментов */}
        <div className="d-flex flex-wrap align-items-center gap-2">
          <ButtonGroup>
            <Button variant={tool === TOOLS.PEN ? 'primary' : 'outline-primary'} onClick={() => setTool(TOOLS.PEN)}>✏️ Кисть</Button>
            <Button variant={tool === TOOLS.ERASER ? 'primary' : 'outline-primary'} onClick={() => setTool(TOOLS.ERASER)}>🩹 Ластик</Button>
            <Button variant={tool === TOOLS.LINE ? 'primary' : 'outline-primary'} onClick={() => setTool(TOOLS.LINE)}>📏 Линия</Button>
            <Button variant={tool === TOOLS.RECT ? 'primary' : 'outline-primary'} onClick={() => setTool(TOOLS.RECT)}>▭ Прямоугольник</Button>
            <Button variant={tool === TOOLS.ELLIPSE ? 'primary' : 'outline-primary'} onClick={() => setTool(TOOLS.ELLIPSE)}>⚪ Эллипс</Button>
            <Button variant={tool === TOOLS.TEXT ? 'primary' : 'outline-primary'} onClick={() => setTool(TOOLS.TEXT)}>🔤 Текст</Button>
            <Button variant={tool === TOOLS.FILL ? 'primary' : 'outline-primary'} onClick={() => setTool(TOOLS.FILL)}>🪣 Заливка</Button>
          </ButtonGroup>

          {/* Цвет */}
          <div className="color-picker-wrapper">
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="form-control form-control-color"
              title="Выберите цвет"
            />
          </div>

          {/* Толщина */}
          <InputGroup style={{ width: '220px' }}>
            <InputGroup.Text>Толщина</InputGroup.Text>
            <Form.Range min="1" max="60" value={size} onChange={(e) => setSize(+e.target.value)} />
          </InputGroup>

          {/* Параметры текста */}
          {tool === TOOLS.TEXT && (
            <>
              <Form.Control
                size="sm"
                style={{ width: 220 }}
                placeholder="Введите текст"
                value={textValue}
                onChange={(e) => setTextValue(e.target.value)}
              />
              <Form.Select
                size="sm"
                style={{ width: 180 }}
                value={fontFamily}
                onChange={(e) => setFontFamily(e.target.value)}
              >
                <option value="Arial, sans-serif">Arial</option>
                <option value="Verdana, sans-serif">Verdana</option>
                <option value="Georgia, serif">Georgia</option>
                <option value="'Courier New', monospace">Courier New</option>
                <option value="'Times New Roman', serif">Times New Roman</option>
              </Form.Select>
            </>
          )}

          {/* Сетка */}
          <Form.Check
            type="switch"
            id="gridSwitch"
            label="Сетка"
            checked={gridEnabled}
            onChange={(e) => setGridEnabled(e.target.checked)}
          />
          {gridEnabled && (
            <InputGroup style={{ width: 160 }}>
              <InputGroup.Text>Шаг</InputGroup.Text>
              <Form.Control
                type="number"
                min={5}
                max={200}
                value={gridSize}
                onChange={(e) => setGridSize(Math.max(5, Math.min(200, +e.target.value)))}
              />
            </InputGroup>
          )}

          {/* Файлы/Экспорт */}
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            style={{ display: 'none' }}
            onChange={(e) => importImage(e.target.files[0])}
          />
          <ButtonToolbar className="ms-auto d-flex flex-wrap gap-2">
            <Button variant="outline-dark" onClick={() => fileInputRef.current?.click()}>📂 Импорт</Button>
            <Button variant="outline-secondary" onClick={handleUndo}>↶ Undo</Button>
            <Button variant="outline-secondary" onClick={handleRedo}>↷ Redo</Button>
            <Button variant="outline-warning" onClick={clearCanvas}>🧹 Очистить</Button>

            <Dropdown>
              <Dropdown.Toggle variant="success">💾 Сохранить</Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item onClick={() => saveImage('png')}>PNG (прозрачный фон)</Dropdown.Item>
                <Dropdown.Item onClick={() => saveImage('jpeg')}>JPEG</Dropdown.Item>
                <Dropdown.Item onClick={() => saveImage('webp')}>WebP</Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>

            <Button variant="info" onClick={uploadImage}>☁️ Загрузить</Button>
          </ButtonToolbar>
        </div>

        {/* Индикатор автосохранения — не влияет на раскладку */}
        <div className={`autosave-indicator ${saving ? 'show' : ''}`}>
          Автосохранение…
        </div>
      </div>

      {/* Холст */}
      <div
        className="graffiti-canvas-wrap border rounded shadow-sm"
        ref={containerRef}
        style={{ height: '70vh', ...gridBackground, touchAction: 'none' }}
      >
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          style={{ display: 'block', width: '100%', height: '100%' }}
        />
      </div>
    </div>
  );
}
