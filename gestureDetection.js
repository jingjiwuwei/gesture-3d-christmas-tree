// 手势检测类
class GestureDetection {
    constructor(videoElement, canvasElement) {
        this.video = videoElement;
        this.canvas = canvasElement;
        this.ctx = this.canvas.getContext('2d');
        
        this.hands = null;
        this.camera = null;
        this.lastHandPosition = null;
        this.lastTwoHandsDistance = null;
        this.isInitialized = false;
        
        this.callbacks = {
            onRotate: null,
            onScale: null,
            onClick: null
        };
    }
    
    async init() {
        try {
            // 初始化 MediaPipe Hands
            this.hands = new Hands({
                locateFile: (file) => {
                    return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
                }
            });
            
            this.hands.setOptions({
                maxNumHands: 2,
                modelComplexity:  1,
                minDetectionConfidence: 0.5,
                minTrackingConfidence:  0.5
            });
            
            this.hands.onResults((results) => this.onResults(results));
            
            // 启动摄像头
            await this.startCamera();
            this.isInitialized = true;
            
        } catch (error) {
            console.error('手势检测初始化失败:', error);
            this.showError('手势识别初始化失败:  ' + error.message);
        }
    }
    
    async startCamera() {
        try {
            const stream = await navigator. mediaDevices.getUserMedia({
                video: { 
                    width: { ideal: 640 }, 
                    height: { ideal: 480 },
                    facingMode: 'user'
                }
            });
            
            this.video.srcObject = stream;
            
            return new Promise((resolve, reject) => {
                this.video.onloadedmetadata = () => {
                    this.video.play();
                    // 设置画布为全屏大小以覆盖整个圣诞树
                    this.canvas.width = window.innerWidth;
                    this.canvas.height = window.innerHeight;
                    
                    this.camera = new Camera(this.video, {
                        onFrame: async () => {
                            await this.hands.send({ image: this.video });
                        },
                        width: 640,
                        height: 480
                    });
                    
                    this.camera.start();
                    
                    // 隐藏加载提示
                    document.getElementById('loading').style.display = 'none';
                    resolve();
                };
                
                this.video.onerror = (error) => {
                    reject(error);
                };
            });
            
        } catch (error) {
            console.error('摄像头启动失败:', error);
            this.showError('无法访问摄像头，请检查权限设置。\n错误: ' + error.message);
            throw error;
        }
    }
    
    onResults(results) {
        // 清空画布
        this.ctx. save();
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        if (results.multiHandLandmarks && results.multiHandLandmarks. length > 0) {
            // MediaPipe返回归一化坐标(0-1)，需要转换为画布像素坐标
            const scaleX = this.canvas.width;
            const scaleY = this.canvas.height;
            
            // 绘制手部骨架 - 需要缩放坐标
            for (const landmarks of results.multiHandLandmarks) {
                // 将归一化坐标(0-1)缩放到全屏画布像素坐标
                const scaledLandmarks = landmarks.map(landmark => ({
                    x: landmark.x * scaleX,
                    y: landmark.y * scaleY,
                    z: landmark.z
                }));
                
                drawConnectors(this.ctx, scaledLandmarks, HAND_CONNECTIONS, {
                    color: '#00FF00',
                    lineWidth: 2
                });
                drawLandmarks(this.ctx, scaledLandmarks, {
                    color: '#FF0000',
                    lineWidth: 1,
                    radius: 3
                });
            }
            
            // 检测手势
            this.detectGestures(results. multiHandLandmarks);
        } else {
            this.lastHandPosition = null;
            this.lastTwoHandsDistance = null;
        }
        
        this.ctx.restore();
    }
    
    detectGestures(handsLandmarks) {
        if (handsLandmarks.length === 1) {
            // 单手手势 - 旋转
            this.handleRotation(handsLandmarks[0]);
            // 检测点击（食指拇指捏合）
            this.handleClick(handsLandmarks[0]);
        } else if (handsLandmarks.length === 2) {
            // 双手手势 - 缩放
            this.handleScale(handsLandmarks[0], handsLandmarks[1]);
            this.lastHandPosition = null; // 重置单手位置
        }
    }
    
    handleRotation(landmarks) {
        const wrist = landmarks[0];
        const currentPos = { x: wrist.x, y: wrist.y };
        
        if (this.lastHandPosition) {
            const deltaX = (currentPos.x - this.lastHandPosition.x) * 500;
            const deltaY = (currentPos.y - this.lastHandPosition.y) * 500;
            
            if (this.callbacks.onRotate && (Math.abs(deltaX) > 0.5 || Math.abs(deltaY) > 0.5)) {
                this.callbacks.onRotate(deltaX, deltaY);
            }
        }
        
        this.lastHandPosition = currentPos;
    }
    
    handleScale(hand1, hand2) {
        const wrist1 = hand1[0];
        const wrist2 = hand2[0];
        
        const distance = Math.sqrt(
            Math.pow(wrist1.x - wrist2.x, 2) + 
            Math.pow(wrist1.y - wrist2.y, 2)
        );
        
        if (this.lastTwoHandsDistance) {
            const scaleDelta = (distance - this.lastTwoHandsDistance) * 8;
            
            if (this.callbacks.onScale && Math.abs(scaleDelta) > 0.01) {
                this.callbacks. onScale(scaleDelta);
            }
        }
        
        this.lastTwoHandsDistance = distance;
    }
    
    handleClick(landmarks) {
        // 检测食指拇指是否捏合
        const indexTip = landmarks[8];  // 食指尖
        const thumbTip = landmarks[4];  // 拇指尖
        
        // 计算两指距离
        const distance = Math. sqrt(
            Math.pow(indexTip.x - thumbTip.x, 2) + 
            Math.pow(indexTip.y - thumbTip.y, 2) +
            Math.pow(indexTip.z - thumbTip.z, 2)
        );
        
        // 距离小于阈值视为点击
        if (distance < 0.05) {
            const screenX = indexTip.x * window.innerWidth;
            const screenY = indexTip.y * window.innerHeight;
            
            if (this.callbacks.onClick) {
                this.callbacks.onClick(screenX, screenY);
            }
        }
    }
    
    on(event, callback) {
        if (this.callbacks. hasOwnProperty(event)) {
            this.callbacks[event] = callback;
        }
    }
    
    showError(message) {
        const errorDiv = document.getElementById('error-message');
        const errorText = document.getElementById('error-text');
        const loading = document.getElementById('loading');
        
        if (loading) loading.style.display = 'none';
        if (errorDiv && errorText) {
            errorText.textContent = message;
            errorDiv.style.display = 'block';
        }
    }
}
