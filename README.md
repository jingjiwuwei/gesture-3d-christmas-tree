# 🎄 手势交互 3D 圣诞树

一个支持手势识别和交互的炫酷 3D 圣诞树网页应用。使用 Three.js 渲染粒子效果，MediaPipe Hands 实现手势控制。

![Christmas Tree Demo](https://img.shields.io/badge/Demo-Live-success? style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-blue? style=for-the-badge)
![Three.js](https://img.shields.io/badge/Three.js-v0.150-black?style=for-the-badge&logo=three.js)

## ✨ 功能特性

- ✋ **手势识别** - 基于 MediaPipe Hands 的实时手势检测
- 🎄 **3D 粒子圣诞树** - 5000+ 个彩色光点组成的动态圣诞树
- 🔄 **手势控制**
  - 🤲 双手张开/合拢：缩放圣诞树
  - 👋 单手移动：360° 旋转圣诞树
  - 👆 食指拇指捏合：点击图片
- 🖼️ **图片展示** - 圣诞树上嵌入可交互的 3D 图片
- 📷 **摄像头支持** - 本地摄像头实时捕捉手势
- ⌨️ **键盘备用控制** - 方向键、+/-键操作
- 📱 **响应式设计** - 支持桌面和移动设备

## 🎬 在线演示

👉 [GitHub Pages 演示](https://jingjiwuwei.github.io/gesture-3d-christmas-tree/)

## 🚀 快速开始

### 在线访问
直接访问 GitHub Pages 链接即可使用，浏览器会请求摄像头权限。

### 本地运行

```bash
# 1. 克隆仓库
git clone https://github.com/jingjiwuwei/gesture-3d-christmas-tree.git
cd gesture-3d-christmas-tree

# 2. 启动本地服务器（必须使用 HTTP/HTTPS）
# 方法一：Python 3
python -m http.server 8000

# 方法二：Node. js
npx serve

# 方法三：PHP
php -S localhost:8000

# 3. 访问
# 打开浏览器访问 http://localhost:8000
```

⚠️ **重要**:  必须使用本地服务器运行，不能直接打开 `index.html` 文件，否则无法访问摄像头。

## 🎮 操作指南

### 手势控制

| 手势 | 功能 |
|------|------|
| 🤲 双手张开/合拢 | 缩放圣诞树（放大显示细节，缩小查看轮廓）|
| 👋 单手平移 | 360° 旋转圣诞树 |
| 👆 食指拇指捏合 | 点击查看图片 |

### 键盘控制（调试/备用）

| 按键 | 功能 |
|------|------|
| ⬅️ ➡️ ⬆️ ⬇️ | 旋转圣诞树 |
| `+` / `-` | 缩放圣诞树 |
| `R` | 重置视图 |

## 🛠️ 技术栈

- **[Three.js](https://threejs.org/)** v0.150 - 3D 渲染引擎
- **[MediaPipe Hands](https://google.github.io/mediapipe/solutions/hands. html)** - Google 手势识别库
- **WebRTC** - 摄像头访问
- **Vanilla JavaScript** - 无框架依赖
- **HTML5 Canvas** - 手势可视化

## 📁 项目结构

```
gesture-3d-christmas-tree/
├── index.html              # 主页面
├── style.css               # 样式文件
├── christmasTree.js        # 3D 圣诞树类
├── gestureDetection. js     # 手势检测类
├── main.js                 # 主程序入口
├── images/                 # 图片资源文件夹
├── README.md               # 项目说明
└── . gitignore             # Git 忽略文件
```

## 🖼️ 自定义图片

将你的图片放在 `images/` 文件夹中，然后修改 `christmasTree.js` 中的 `loadImages()` 方法：

```javascript
async loadImages() {
    this.imageData = [
        { url: 'images/photo1.jpg', position: { x: 0, y: 30, z: 30 } },
        { url: 'images/photo2.jpg', position: { x: 25, y:  0, z: 25 } },
        { url: 'images/photo3.jpg', position: { x: -25, y: -30, z: 20 } },
        // 添加更多图片...
    ];
    // ... 
}
```

## 🔧 浏览器兼容性

- ✅ Chrome/Edge 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ⚠️ 需要支持 WebRTC 和 WebGL

## 📝 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📞 联系方式

- GitHub: [@jingjiwuwei](https://github.com/jingjiwuwei)
- 项目地址: [gesture-3d-christmas-tree](https://github.com/jingjiwuwei/gesture-3d-christmas-tree)

## 🎁 致谢

- Three.js 团队
- Google MediaPipe 团队
- 所有贡献者

---

⭐ 如果这个项目对你有帮助，请给个 Star！

🎄 祝你圣诞快乐！Merry Christmas!  🎅
