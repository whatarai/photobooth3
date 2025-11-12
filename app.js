const { useState, useRef, useEffect } = React;

function PhotoBooth() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [filter, setFilter] = useState('none');
  const [backgroundImg, setBackgroundImg] = useState(null);
  const [frameImg, setFrameImg] = useState(null);
  const [capturedPhotos, setCapturedPhotos] = useState([]);
  const width = 720, height = 540;

  // 取得相機
  const requestCamera = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert('瀏覽器不支援相機');
      return;
    }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 } });
      if (stream) stream.getTracks().forEach(t => t.stop());
      setStream(s);
      videoRef.current.srcObject = s;
      await videoRef.current.play();
    } catch (e) {
      alert('無法存取相機: ' + e.message);
    }
  };

  // 上傳背景
  const handleBackgroundUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => setBackgroundImg(img);
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = null;
  };

  // 上傳邊框
  const handleFrameUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => setFrameImg(img);
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = null;
  };

  // 畫面更新
  const drawToCanvas = () => {
    const ctx = canvasRef.current.getContext('2d');
    ctx.save();
    ctx.clearRect(0, 0, width, height);
    ctx.filter = filter;
    // 畫影片或背景
    if (stream && videoRef.current.readyState >= 2) {
      ctx.translate(width,0); ctx.scale(-1,1);
      ctx.drawImage(videoRef.current, 0,0,width,height);
      ctx.setTransform(1,0,0,1,0,0);
    } else if (backgroundImg) {
      ctx.drawImage(backgroundImg, 0,0,width,height);
    } else {
      ctx.fillStyle = '#ccc';
      ctx.fillRect(0,0,width,height);
      ctx.fillStyle = '#666';
      ctx.textAlign='center';
      ctx.fillText('相機不可用', width/2, height/2);
    }
    // 畫邊框
    if (frameImg) ctx.drawImage(frameImg, 0,0,width,height);
    ctx.restore();
  };

  useEffect(() => {
    const loop = () => { drawToCanvas(); requestAnimationFrame(loop); };
    loop();
  }, [stream, backgroundImg, frameImg, filter]);

  // 拍照暫存
  const takePhoto = () => {
    const url = canvasRef.current.toDataURL('image/png');
    setCapturedPhotos(prev => [...prev, url]);
  };

  const downloadAllPhotos = () => {
    capturedPhotos.forEach((url,i) => {
      const a = document.createElement('a');
      a.href = url;
      a.download = `photo_${i+1}.png`;
      a.click();
    });
  };

  return React.createElement('div', null,
    React.createElement('h2', null, '線上拍貼機'),
    React.createElement('div', null,
      React.createElement('button', { onClick: requestCamera }, '開啟相機'),
      React.createElement('label', null, '上傳背景', React.createElement('input', { type:'file', accept:'image/*', onChange:handleBackgroundUpload })),
      React.createElement('label', null, '上傳邊框', React.createElement('input', { type:'file', accept:'image/png', onChange:handleFrameUpload })),
      React.createElement('select', { value:filter, onChange:e=>setFilter(e.target.value) },
        React.createElement('option', { value:'none' }, '無濾鏡'),
        React.createElement('option', { value:'grayscale(100%)' }, '黑白'),
        React.createElement('option', { value:'sepia(80%)' }, '古銅'),
        React.createElement('option', { value:'invert(100%)' }, '反轉'),
        React.createElement('option', { value:'blur(3px)' }, '模糊'),
      )
    ),
    React.createElement('canvas', { ref:canvasRef, width, height, style:{border:'1px solid #333', display:'block', marginTop:10} }),
    React.createElement('div', null,
      React.createElement('button', { onClick:takePhoto }, '拍照暫存'),
      React.createElement('button', { onClick:downloadAllPhotos }, '下載所有暫存照片')
    )
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(PhotoBooth));
