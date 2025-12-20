// 主程序
document.addEventListener('DOMContentLoaded', async () => {
    const container = document.getElementById('threejs-container');
    const video = document.getElementById('video');
    const canvas = document.getElementById('gestureCanvas');
    
    // 创建圣诞树
    console.log('初始化 3D 圣诞树.. .');
    const tree = new ChristmasTree(container);
    
    // 创建手势检测
    console.log('初始化手势检测...');
    const gesture = new GestureDetection(video, canvas);
    
    try {
        await gesture.init();
        console.log('手势检测初始化成功！');
    } catch (error) {
        console.error('手势检测初始化失败:', error);
    }
    
    // 当前缩放值
    let currentScale = 1.5;
    
    // 绑定手势事件 - 旋转
    gesture.on('onRotate', (deltaX, deltaY) => {
        tree.rotate(deltaX, deltaY);
    });
    
    // 绑定手势事件 - 缩放
    gesture.on('onScale', (scaleDelta) => {
        currentScale += scaleDelta;
        tree.setScale(currentScale);
    });
    
    // 绑定手势事件 - 点击
    let clickCooldown = false;
    gesture.on('onClick', (x, y) => {
        if (clickCooldown) return;
        
        const imageUrl = tree.checkImageClick(x, y);
        if (imageUrl) {
            showImageModal(imageUrl);
            clickCooldown = true;
            setTimeout(() => { clickCooldown = false; }, 1000);
        }
    });
    
    // 图片弹窗功能
    const modal = document.getElementById('imageModal');
    const modalImg = document.getElementById('modalImage');
    const closeBtn = document.querySelector('.close');
    
    function showImageModal(imageUrl) {
        modal.style.display = 'block';
        modalImg.src = imageUrl;
        console.log('显示图片:', imageUrl);
    }
    
    closeBtn.onclick = () => {
        modal. style.display = 'none';
    };
    
    modal.onclick = (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    };
    
    // 键盘控制（调试和备用操作）
    document.addEventListener('keydown', (e) => {
        switch(e.key) {
            case 'ArrowLeft':
                tree.rotate(-10, 0);
                break;
            case 'ArrowRight':
                tree.rotate(10, 0);
                break;
            case 'ArrowUp':
                tree.rotate(0, -10);
                break;
            case 'ArrowDown':
                tree.rotate(0, 10);
                break;
            case '+':
            case '=':
                currentScale += 0.1;
                tree.setScale(currentScale);
                console.log('缩放:', currentScale);
                break;
            case '-':
            case '_':
                currentScale -= 0.1;
                tree.setScale(currentScale);
                console.log('缩放:', currentScale);
                break;
            case 'r':
            case 'R':
                // 重置
                currentScale = 1;
                tree.setScale(1);
                tree.particleGroup.rotation.set(0, 0, 0);
                console.log('重置视图');
                break;
        }
    });
    
    // 添加性能监控
    let lastTime = performance.now();
    let frames = 0;
    
    setInterval(() => {
        const now = performance.now();
        const fps = Math.round(frames * 1000 / (now - lastTime));
        frames = 0;
        lastTime = now;
        console.log('FPS:', fps);
    }, 2000);
    
    function countFrame() {
        frames++;
        requestAnimationFrame(countFrame);
    }
    countFrame();
});
