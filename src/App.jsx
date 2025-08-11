// ...existing code...
import { useEffect, useRef, useState, useLayoutEffect } from 'react';
// import fabric from 'fabric';
// Nếu import trên không hoạt động, dùng window.fabric (đã load qua CDN trong index.html)
import './App.css';

// Đường dẫn tới file krpano.js
const KRPANO_SCRIPT = '/krpano/js/krpano.js';

function SphereViewer() {
  // Hàm test vẽ một đường thẳng lên canvas
  const handleTestDraw = () => {
    if (fabricCanvasRef.current) {
      const line = new window.fabric.Line([50, 50, 300, 300], {
        stroke: 'red',
        strokeWidth: 5
      });
      fabricCanvasRef.current.add(line);
      fabricCanvasRef.current.renderAll();
      console.log('Đã vẽ test line lên canvas');
    } else {
      console.log('FabricJS chưa khởi tạo');
    }
  };
  const containerRef = useRef(null);
  const overlayRef = useRef(null);
  const fabricCanvasRef = useRef(null);
  const [drawMode, setDrawMode] = useState(false);
  const [drawType, setDrawType] = useState('free'); // 'free' hoặc 'polyline'
  const [errorMsg, setErrorMsg] = useState('');
  const initedRef = useRef(false);
  // Theo dõi giá trị hiện tại để handler luôn lấy được state mới nhất
  // const drawModeRef = useRef(drawMode);
  const drawTypeRef = useRef(drawType);
  // Không dùng renderer nữa
  // Khóa điều hướng krpano khi chuyển sang chế độ vẽ
  useEffect(() => {
    try {
      if (window.krpanoJS && typeof window.krpanoJS.call === 'function') {
        if (drawMode) {
          window.krpanoJS.call('set(control.mouse, false)');
          window.krpanoJS.call('set(control.mousespeed, 0)');
          window.krpanoJS.call('set(control.keyb, false)');
          window.krpanoJS.call('set(control.touch, false)');
          window.krpanoJS.call('set(control.zoom, false)');
          window.krpanoJS.call('set(control.dragging, false)');
          window.krpanoJS.call('set(control.usercontrol, false)');
        } else {
          window.krpanoJS.call('set(control.mouse, true)');
          window.krpanoJS.call('set(control.mousespeed, 1)');
          window.krpanoJS.call('set(control.keyb, true)');
          window.krpanoJS.call('set(control.touch, true)');
          window.krpanoJS.call('set(control.zoom, true)');
          window.krpanoJS.call('set(control.dragging, true)');
          window.krpanoJS.call('set(control.usercontrol, true)');
        }
      }
    } catch {
      // ignore
    }
  }, [drawMode, drawType]);


    // Khi chuyển chế độ vẽ, chỉ set lại isDrawingMode cho FabricJS
    useEffect(() => {
      if (fabricCanvasRef.current) {
        fabricCanvasRef.current.isDrawingMode = drawMode && drawType === 'free';
        console.log('isDrawingMode:', fabricCanvasRef.current.isDrawingMode);
      }
    }, [drawMode, drawType]);

  useEffect(() => {
    drawTypeRef.current = drawType;
    if (fabricCanvasRef.current) {
      fabricCanvasRef.current.isDrawingMode = drawMode && drawType === 'free';
    }
  }, [drawType, drawMode]);

  useEffect(() => {
    // Chỉ khởi tạo krpano một lần khi container đã sẵn sàng
    if (!containerRef.current) return;
    if (initedRef.current) return;
    initedRef.current = true;
    const localContainer = containerRef.current;
    setErrorMsg('');
    const script = document.createElement('script');
    script.src = KRPANO_SCRIPT;
    script.async = true;
    script.onload = () => {
      function onKrpanoReady(krpanoInstance) {
        window.krpanoJS = krpanoInstance;
        if (typeof krpanoInstance.call === 'function') {
          krpanoInstance.call('loadscene(default, null, BLEND(1))');
        }
        // Không khởi tạo FabricJS ở đây nữa
        // Khởi tạo FabricJS khi canvas đã render và drawMode bật
      }
      if (typeof window.embedpano === 'function') {
        window.embedpano({
          swf: '',
          xml: '/krpano/xml-assets/pano_view.xml',
          target: localContainer,
          html5: 'only',
          passQueryParameters: true,
          onready: onKrpanoReady
        });
      } else if (typeof window.krpanoJS?.embedpano === 'function') {
        window.krpanoJS.embedpano({
          swf: '',
          xml: '/krpano/xml-assets/pano_view.xml',
          target: localContainer,
          html5: 'only',
          passQueryParameters: true,
          onready: onKrpanoReady
        });
      } else {
        setErrorMsg('Không tìm thấy hàm embedpano. Kiểm tra krpano.js!');
        console.error('Không tìm thấy hàm embedpano. Kiểm tra krpano.js!');
      }
    };
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
      if (localContainer) {
        localContainer.innerHTML = '';
      }
    };
  }, []);

  // Khởi tạo FabricJS canvas sau khi DOM đã render
  useLayoutEffect(() => {
    // Hàm khởi tạo FabricJS canvas
    const initFabricCanvas = () => {
      if (overlayRef.current && window.fabric && window.fabric.Canvas) {
        // Nếu đã có canvas cũ, dispose nó
        if (fabricCanvasRef.current) {
          fabricCanvasRef.current.dispose && fabricCanvasRef.current.dispose();
          fabricCanvasRef.current = null;
        }
        if (drawMode) {
          overlayRef.current.width = window.innerWidth;
          overlayRef.current.height = window.innerHeight;
          const fabricCanvas = new window.fabric.Canvas(overlayRef.current, {
            isDrawingMode: drawType === 'free',
            backgroundColor: 'transparent',
            selection: false,
          });
          fabricCanvas.freeDrawingBrush.width = 3;
          fabricCanvas.freeDrawingBrush.color = '#1976d2';
          fabricCanvasRef.current = fabricCanvas;
          fabricCanvas.on('path:created', function(e) {
            console.log('Đã vẽ xong một path, path:', e.path);
            const path = e.path;
            const points = path.path;
            const panoCoords = [];
            if (window.krpanoJS && typeof window.krpanoJS.screentosphere === 'function') {
              points.forEach(cmd => {
                if (cmd.length >= 3) {
                  const x = cmd[1];
                  const y = cmd[2];
                  const result = window.krpanoJS.screentosphere(x, y);
                  if (result) {
                    panoCoords.push({ ath: result.ath, atv: result.atv });
                  }
                }
              });
              console.log('Pano coords:', panoCoords);
            }
          });
        } else {
          // Nếu tắt chế độ vẽ, clear canvas
          if (overlayRef.current) {
            const ctx = overlayRef.current.getContext('2d');
            ctx && ctx.clearRect(0, 0, overlayRef.current.width, overlayRef.current.height);
          }
          fabricCanvasRef.current = null;
        }
      }
    };

    if (drawMode) {
      if (window.fabric && window.fabric.Canvas) {
        initFabricCanvas();
      } else {
        // Nếu chưa có window.fabric, lắng nghe sự kiện load
        const fabricScript = document.querySelector('script[src*="fabric"]');
        if (fabricScript) {
          const onFabricLoad = () => {
            initFabricCanvas();
            fabricScript.removeEventListener('load', onFabricLoad);
          };
          fabricScript.addEventListener('load', onFabricLoad);
        } else {
          // Nếu không tìm thấy script, báo lỗi
          console.error('Không tìm thấy script fabric.min.js!');
        }
      }
    } else {
      // Nếu tắt chế độ vẽ, clear canvas
      initFabricCanvas();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawMode, drawType]);
  // ...existing code...

  return (
    <>
  <div style={{ position: 'absolute', zIndex: 10, top: 16, left: 16, display: 'flex', gap: 8 }}>
        <button onClick={() => setDrawMode((v) => !v)}>
          {drawMode ? 'Chuyển sang chế độ chỉ xem panorama' : 'Chuyển sang chế độ vẽ'}
        </button>
        {drawMode && (
          <>
            <button onClick={() => setDrawType('free')} style={{ background: drawType === 'free' ? '#1976d2' : '#eee', color: drawType === 'free' ? '#fff' : '#222' }}>Vẽ tự do</button>
            <button onClick={() => setDrawType('polyline')} style={{ background: drawType === 'polyline' ? '#1976d2' : '#eee', color: drawType === 'polyline' ? '#fff' : '#222' }}>Vẽ nối điểm</button>
            <button 
              onClick={handleTestDraw} 
              style={{ background: '#ff9800', color: '#fff', opacity: fabricCanvasRef.current ? 1 : 0.5, cursor: fabricCanvasRef.current ? 'pointer' : 'not-allowed' }}
              disabled={!fabricCanvasRef.current}
            >Test vẽ</button>
          </>
        )}
      </div>
      {errorMsg && (
        <div style={{position: 'absolute', top: 60, left: 16, zIndex: 20, color: 'red', background: '#fff', padding: '8px', borderRadius: '4px', maxWidth: 400}}>
          {errorMsg}
        </div>
      )}
      {/* Overlay trong suốt để bắt sự kiện vẽ, không che ảnh pano */}
      <div ref={containerRef} style={{ width: '100vw', height: '80vh', background: '#222', position: 'relative', zIndex: 1, overflow: 'hidden' }}>
        {/* Canvas FabricJS overlay */}
        <canvas
          ref={overlayRef}
          width={window.innerWidth}
          height={window.innerHeight}
          tabIndex={0}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            zIndex: 99999,
            pointerEvents: drawMode ? 'auto' : 'none',
            cursor: drawMode ? 'crosshair' : 'default',
            background: 'transparent',
            border: '2px solid #ff9800',
          }}
        />
      </div>
    </>
  );
}

function App() {
  return (
    <div>
  <h1>React + krpano + FabricJS Sphere</h1>
      <SphereViewer />
  <p>Đã tích hợp krpano và FabricJS. Vẽ lên sphere và chuyển đổi tọa độ sang panorama.</p>
    </div>
  );
}

export default App;
