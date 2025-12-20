// 3D 圣诞树类
class ChristmasTree {
    constructor(container) {
        this.container = container;
        this.particles = [];
        this.imageSprites = [];
        this.imageData = [];
        this.scale = 1.5;
        this.targetScale = 1.5;
        
        this.init();
        this.createTree();
        this.loadImages();
        this.animate();
    }
    
    init() {
        // 创建场景
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.Fog(0x0a0e27, 1, 2000);
        
        // 创建相机
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            2000
        );
        this.camera.position.set(0, 50, 150);
        this.camera.lookAt(0, 0, 0);
        
        // 创建渲染器
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true, 
            alpha: true 
        });
        this.renderer. setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.container.appendChild(this.renderer.domElement);
        
        // 添加环境光和点光源
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);
        
        const pointLight = new THREE.PointLight(0xffffff, 1, 1000);
        pointLight.position. set(0, 200, 0);
        this.scene.add(pointLight);
        
        // 添加彩色点光源
        this.createColorLights();
        
        // 响应窗口大小变化
        window.addEventListener('resize', () => this.onWindowResize());
    }
    
    createColorLights() {
        const colors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00];
        const radius = 150;
        
        colors.forEach((color, i) => {
            const light = new THREE. PointLight(color, 0.5, 300);
            const angle = (i / colors.length) * Math.PI * 2;
            light. position.set(
                Math. cos(angle) * radius,
                0,
                Math.sin(angle) * radius
            );
            this.scene.add(light);
        });
    }
    
    createTree() {
        // 创建粒子组
        this.particleGroup = new THREE.Group();
        
        // 圣诞树参数
        const particleCount = 5000;
        const colors = [
            0x228B22,  // 深绿色（减少使用）
            0x1B5E20,  // 森林绿
            0xFF0000,  // 大红色
            0xDC143C,  // 深红色
            0xFFD700,  // 金色
            0xFFA500,  // 橙金色
            0xFF8C00,  // 深橙金
            0xFFFFFF,  // 白色
            0xC0C0C0   // 银色
        ];
        const whiteColorIndex = colors.indexOf(0xFFFFFF);
        
        // 创建粒子材质
        const geometry = new THREE.BufferGeometry();
        const positions = [];
        const colorsArray = [];
        const sizes = [];
        
        for (let i = 0; i < particleCount; i++) {
            // 圣诞树形状：圆锥体
            const t = i / particleCount;
            const y = t * 200 - 100; // 高度 -100 到 100
            const radius = (1 - t) * 80 + 5; // 半径从80到5
            
            const angle = Math.random() * Math.PI * 2;
            const r = Math.random() * radius;
            
            const x = Math.cos(angle) * r;
            const z = Math.sin(angle) * r;
            
            positions.push(x, y, z);
            
            // 随机颜色，底部更多深色，中部更多红金色，顶部更多金色
            let colorIndex;
            if (t < 0.3) {
                // 底部：30% 绿色，70% 其他颜色
                colorIndex = Math.random() < 0.3 ? (Math.random() < 0.5 ? 0 : 1) : Math.floor(Math.random() * colors.length);
            } else if (t < 0.7) {
                // 中部：减少绿色，增加红色和金色
                const rand = Math.random();
                if (rand < 0.4) {
                    colorIndex = Math.floor(Math.random() * 2) + 2; // 红色系
                } else if (rand < 0.8) {
                    colorIndex = Math.floor(Math.random() * 3) + 4; // 金色系
                } else {
                    colorIndex = Math.floor(Math.random() * colors.length);
                }
            } else {
                // 顶部：更多金色和白色
                const rand = Math.random();
                if (rand < 0.6) {
                    colorIndex = Math.floor(Math.random() * 3) + 4; // 金色系
                } else {
                    colorIndex = whiteColorIndex; // 白色
                }
            }
            
            const color = new THREE.Color(colors[colorIndex]);
            colorsArray.push(color. r, color.g, color. b);
            
            // 随机大小
            sizes.push(Math.random() * 3 + 1);
        }
        
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(colorsArray, 3));
        geometry.setAttribute('size', new THREE.Float32BufferAttribute(sizes, 1));
        
        const material = new THREE. PointsMaterial({
            size: 2,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            sizeAttenuation: true,
            blending: THREE.AdditiveBlending
        });
        
        this.particleSystem = new THREE.Points(geometry, material);
        this.particleGroup.add(this.particleSystem);
        
        // 添加星星在顶部
        this.createStar();
        
        // 添加树干
        this.createTrunk();
        
        // 添加装饰球
        this.createBaubles();
        
        this.scene.add(this.particleGroup);
    }
    
    createStar() {
        const starGeometry = new THREE.SphereGeometry(5, 16, 16);
        const starMaterial = new THREE.MeshBasicMaterial({ 
            color: 0xFFD700,  // 改为金色
            emissive: 0xFFD700,  // 改为金色
            emissiveIntensity: 1
        });
        this.star = new THREE.Mesh(starGeometry, starMaterial);
        this.star.position.y = 110;
        
        // 添加星星光晕
        const glowGeometry = new THREE.SphereGeometry(8, 16, 16);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0xFFA500,  // 橙金色光晕
            transparent: true,
            opacity: 0.3
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        this.star.add(glow);
        
        this.particleGroup.add(this.star);
    }
    
    createTrunk() {
        const trunkGeometry = new THREE.CylinderGeometry(8, 10, 20, 8);
        const trunkMaterial = new THREE.MeshPhongMaterial({ 
            color: 0x8B4513,
            shininess:  10
        });
        const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
        trunk.position.y = -110;
        this.particleGroup.add(trunk);
    }
    
    createBaubles() {
        const baubleCount = 20;
        const baubleColors = [0xFF0000, 0xFFD700, 0xDC143C, 0xFFA500, 0xC0C0C0];
        
        for (let i = 0; i < baubleCount; i++) {
            const t = 0.2 + Math.random() * 0.6; // 分布在树的中间部分
            const y = t * 200 - 100;
            const radius = (1 - t) * 80 * 0.7; // 稍微靠近树的边缘
            
            const angle = Math.random() * Math.PI * 2;
            const r = radius * (0.6 + Math.random() * 0.4);
            
            const x = Math.cos(angle) * r;
            const z = Math.sin(angle) * r;
            
            const baubleGeometry = new THREE.SphereGeometry(2 + Math.random() * 2, 16, 16);
            const baubleColor = baubleColors[Math.floor(Math.random() * baubleColors.length)];
            const baubleMaterial = new THREE.MeshPhongMaterial({
                color: baubleColor,
                emissive: baubleColor,
                emissiveIntensity: 0.3,
                shininess: 100,
                reflectivity: 0.8
            });
            
            const bauble = new THREE.Mesh(baubleGeometry, baubleMaterial);
            bauble.position.set(x, y, z);
            this.particleGroup.add(bauble);
            
            if (!this.baubles) this.baubles = [];
            this.baubles.push(bauble);
        }
    }
    
    async loadImages() {
        // 尝试加载本地图片，如果不存在则使用占位图
        // 本地图片应该放在 images/ 目录下，命名为 photo1.jpg, photo2.jpg, photo3.jpg, photo4.jpg
        const localImages = [
            { url: 'images/photo1.jpg', position: { x: 0, y: 30, z: 30 } },
            { url: 'images/photo2.jpg', position: { x: 25, y: 0, z: 25 } },
            { url: 'images/photo3.jpg', position: { x: -25, y: -30, z: 20 } },
            { url: 'images/photo4.jpg', position: { x: 30, y: 15, z: -20 } }
        ];
        
        // 占位图作为备用
        const placeholderImages = [
            { url: 'https://picsum.photos/400/400?random=1', position: { x: 0, y: 30, z: 30 } },
            { url: 'https://picsum.photos/400/400?random=2', position: { x: 25, y: 0, z: 25 } },
            { url: 'https://picsum.photos/400/400?random=3', position: { x: -25, y: -30, z: 20 } },
            { url: 'https://picsum.photos/400/400?random=4', position: { x: 30, y: 15, z: -20 } }
        ];
        
        // 检查本地图片是否可用
        this.imageData = [];
        for (let i = 0; i < localImages.length; i++) {
            const localImg = localImages[i];
            const placeholderImg = placeholderImages[i];
            
            try {
                // 尝试加载本地图片
                await this.checkImageExists(localImg.url);
                this.imageData.push(localImg);
                console.log('使用本地图片:', localImg.url);
            } catch (error) {
                // 如果本地图片不存在，使用占位图
                this.imageData.push(placeholderImg);
                console.log('本地图片不存在，使用占位图:', placeholderImg.url);
            }
        }
        
        // 创建图片精灵
        this.imageData.forEach((img, index) => {
            const texture = new THREE.TextureLoader().load(img.url);
            const spriteMaterial = new THREE.SpriteMaterial({ 
                map: texture,
                transparent: true,
                opacity: 0.9
            });
            const sprite = new THREE.Sprite(spriteMaterial);
            sprite.position.set(img.position.x, img.position.y, img.position.z);
            sprite.scale.set(15, 15, 1);
            sprite.userData = { imageUrl: img.url, index };
            
            this.particleGroup.add(sprite);
            this.imageSprites.push(sprite);
        });
    }
    
    // 检查图片是否存在
    checkImageExists(url) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(true);
            img.onerror = () => reject(false);
            img.src = url;
        });
    }
    
    rotate(deltaX, deltaY) {
        this.particleGroup.rotation.y += deltaX * 0.01;
        this.particleGroup.rotation. x += deltaY * 0.01;
        
        // 限制 X 轴旋转角度
        this.particleGroup.rotation.x = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, this.particleGroup.rotation.x));
    }
    
    setScale(newScale) {
        this.targetScale = Math.max(0.5, Math.min(4, newScale));
    }
    
    checkImageClick(x, y) {
        // 将屏幕坐标转换为归一化设备坐标
        const mouse = new THREE.Vector2(
            (x / window.innerWidth) * 2 - 1,
            -(y / window.innerHeight) * 2 + 1
        );
        
        // 创建射线
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(mouse, this.camera);
        
        // 检测交集
        const intersects = raycaster.intersectObjects(this.imageSprites);
        
        if (intersects.length > 0) {
            return intersects[0].object. userData.imageUrl;
        }
        return null;
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        // 平滑缩放
        this.scale += (this.targetScale - this.scale) * 0.1;
        this.particleGroup.scale.set(this.scale, this.scale, this.scale);
        
        // 自动旋转（轻微）
        this.particleGroup.rotation.y += 0.002;
        
        // 星星闪烁和旋转
        if (this.star) {
            const time = Date.now() * 0.005;
            this.star.material.emissiveIntensity = 0.8 + Math.sin(time) * 0.5;
            this.star.rotation.y += 0.02;
            this.star.position.y = 110 + Math.sin(time * 0.5) * 2;
        }
        
        // 粒子闪烁效果
        if (this.particleSystem) {
            this.particleSystem. material.opacity = 0.7 + Math.sin(Date. now() * 0.003) * 0.2;
        }
        
        // 图片精灵轻微浮动
        this.imageSprites.forEach((sprite, index) => {
            const time = Date.now() * 0.001;
            sprite.position.y += Math.sin(time + index) * 0.02;
        });
        
        // 装饰球闪烁效果
        if (this.baubles) {
            const time = Date.now() * 0.001;
            this.baubles.forEach((bauble, index) => {
                bauble.material.emissiveIntensity = 0.2 + Math.abs(Math.sin(time * 2 + index)) * 0.3;
                bauble.rotation.y += 0.01;
            });
        }
        
        this.renderer.render(this.scene, this.camera);
    }
    
    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera. updateProjectionMatrix();
        this.renderer.setSize(window. innerWidth, window.innerHeight);
    }
}
