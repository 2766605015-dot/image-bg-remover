// 元素引用
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const processing = document.getElementById('processing');
const result = document.getElementById('result');
const error = document.getElementById('error');
const errorMessage = document.getElementById('errorMessage');
const originalImage = document.getElementById('originalImage');
const processedImage = document.getElementById('processedImage');
const downloadBtn = document.getElementById('downloadBtn');
const resetBtn = document.getElementById('resetBtn');
const retryBtn = document.getElementById('retryBtn');

// 状态
let currentFile = null;
let processedBlob = null;

// 初始化事件监听
function init() {
  // 点击上传
  uploadArea.addEventListener('click', () => fileInput.click());
  
  // 文件选择
  fileInput.addEventListener('change', handleFileSelect);
  
  // 拖拽上传
  uploadArea.addEventListener('dragover', handleDragOver);
  uploadArea.addEventListener('dragleave', handleDragLeave);
  uploadArea.addEventListener('drop', handleDrop);
  
  // 重置
  resetBtn.addEventListener('click', reset);
  
  // 重试
  retryBtn.addEventListener('click', reset);
  
  // 下载
  downloadBtn.addEventListener('click', downloadImage);
}

// 处理文件选择
function handleFileSelect(e) {
  const file = e.target.files[0];
  if (file) {
    processFile(file);
  }
}

// 处理拖拽
function handleDragOver(e) {
  e.preventDefault();
  uploadArea.classList.add('dragover');
}

function handleDragLeave(e) {
  e.preventDefault();
  uploadArea.classList.remove('dragover');
}

function handleDrop(e) {
  e.preventDefault();
  uploadArea.classList.remove('dragover');
  const file = e.dataTransfer.files[0];
  if (file) {
    processFile(file);
  }
}

// 处理文件
function processFile(file) {
  // 校验文件类型
  if (!file.type.match('image/jpeg') && !file.type.match('image/png')) {
    showError('请上传 JPG 或 PNG 格式的图片');
    return;
  }
  
  // 校验文件大小 (25MB)
  if (file.size > 25 * 1024 * 1024) {
    showError('图片大小不能超过 25MB');
    return;
  }
  
  currentFile = file;
  
  // 显示原图预览
  const reader = new FileReader();
  reader.onload = (e) => {
    originalImage.src = e.target.result;
  };
  reader.readAsDataURL(file);
  
  // 上传并处理
  uploadAndProcess(file);
}

// 上传并处理
async function uploadAndProcess(file) {
  // 切换 UI 状态
  uploadArea.style.display = 'none';
  processing.style.display = 'block';
  error.style.display = 'none';
  
  try {
    const formData = new FormData();
    formData.append('image', file);
    
    const response = await fetch('/api/remove', {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || '处理失败，请重试');
    }
    
    // 接收处理后的图片
    processedBlob = await response.blob();
    const url = URL.createObjectURL(processedBlob);
    processedImage.src = url;
    
    // 显示结果
    processing.style.display = 'none';
    result.style.display = 'block';
    
  } catch (err) {
    console.error('Error:', err);
    processing.style.display = 'none';
    showError(err.message || '网络错误，请检查连接后重试');
  }
}

// 显示错误
function showError(message) {
  uploadArea.style.display = 'none';
  processing.style.display = 'none';
  error.style.display = 'block';
  errorMessage.textContent = message;
}

// 重置
function reset() {
  currentFile = null;
  processedBlob = null;
  fileInput.value = '';
  originalImage.src = '';
  processedImage.src = '';
  
  uploadArea.style.display = 'block';
  processing.style.display = 'none';
  result.style.display = 'none';
  error.style.display = 'none';
}

// 下载图片
function downloadImage() {
  if (!processedBlob) return;
  
  const url = URL.createObjectURL(processedBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'removed-bg.png';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// 启动
init();
