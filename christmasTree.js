// 3D 圣诞树类
class ChristmasTree {
    constructor(container) {
        this.container = container;
        this.particles = [];
        this.imageSprites = [];
        this.imageData = [];
        this.scale = 1;
        this.targetScale = 1;
        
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
        this.camera.position.set(0, 50, 200);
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
        const colors = [0x00ff00, 0x228B22, 0xff0000, 0xffd700, 0xffffff, 0x00ffff];
        
        // 创建粒子材质
        const geometry = new THREE.BufferGeometry();
        const positions = [];
        const colorsArray = [];
        const sizes = [];
        
        for (let i = 0; i < particleCount; i++) {
            // 圣诞树形状：圆锥体
            const t = i / particleCount;
            const y = t * 150 - 75; // 高度 -75 到 75
            const radius = (1 - t) * 60 + 5; // 半径从60到5
            
            const angle = Math.random() * Math.PI * 2;
            const r = Math.random() * radius;
            
            const x = Math.cos(angle) * r;
            const z = Math.sin(angle) * r;
            
            positions.push(x, y, z);
            
            // 随机颜色，底部更多绿色，顶部更多彩色
            let colorIndex;
            if (t < 0.7) {
                colorIndex = Math.random() < 0.8 ? 0 : Math.floor(Math.random() * colors.length);
            } else {
                colorIndex = Math.floor(Math.random() * colors.length);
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
        
        this.scene.add(this.particleGroup);
    }
    
    createStar() {
        const starGeometry = new THREE.SphereGeometry(5, 16, 16);
        const starMaterial = new THREE.MeshBasicMaterial({ 
            color: 0xffff00,
            emissive: 0xffff00,
            emissiveIntensity: 1
        });
        this.star = new THREE.Mesh(starGeometry, starMaterial);
        this.star.position.y = 85;
        
        // 添加星星光晕
        const glowGeometry = new THREE.SphereGeometry(8, 16, 16);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0xffff00,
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
        trunk.position.y = -85;
        this.particleGroup.add(trunk);
    }
    
    async loadImages() {
        // 示例图片数据（使用占位图）
        this.imageData = [
            { url: 'https://picsum.photos/400/400? random=1', position: { x: 0, y: 30, z: 30 } },
            { url: 'https://picsum.photos/400/400?random=2', position: { x: 25, y: 0, z: 25 } },
            { url: 'https://picsum.photos/400/400?random=3', position:  { x: -25, y: -30, z: 20 } },
            { url: 'https://picsum.photos/400/400?random=4', position:  { x: 30, y: 15, z: -20 } }
        ];
        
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
    
    rotate(deltaX, deltaY) {
        this.particleGroup.rotation.y += deltaX * 0.01;
        this.particleGroup.rotation. x += deltaY * 0.01;
        
        // 限制 X 轴旋转角度
        this.particleGroup.rotation.x = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, this.particleGroup.rotation.x));
    }
    
    setScale(newScale) {
        this.targetScale = Math.max(0.3, Math.min(3, newScale));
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
            this.star.position.y = 85 + Math.sin(time * 0.5) * 2;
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
        
        this.renderer.render(this.scene, this.camera);
    }
    
    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera. updateProjectionMatrix();
        this.renderer.setSize(window. innerWidth, window.innerHeight);
    }
}
