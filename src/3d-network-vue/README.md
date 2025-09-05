# 3D网络图可视化 Vue3版

这是对原始analytics项目的Vue3重构版本，使用现代化的技术栈实现3D网络图可视化。

## 项目特性

### 核心功能
- ✅ **3D力导向布局** - GPU加速的Fruchterman-Reingold算法
- ✅ **实时交互** - 节点点击、拖拽、缩放等交互功能
- ✅ **多种布局模式** - 力导向、圆形、螺旋、立方体布局
- ✅ **时间线过滤** - 基于时间戳的数据过滤和动画
- ✅ **高性能渲染** - 支持百万级节点的实时渲染
- ✅ **现代UI界面** - 基于Vue3的响应式控制面板

### 技术栈升级
- **前端框架**: Vue 2 → Vue 3 (Composition API)
- **构建工具**: 无 → Vite (极快的开发服务器)
- **3D渲染**: Three.js (更新到最新版本)
- **代码组织**: 模块化ES6+代码结构
- **开发体验**: HMR热重载、ESLint代码检查

## 项目结构

```
3d-network-vue/
├── src/
│   ├── components/          # Vue组件
│   │   └── NetworkRenderer.js  # 主要的3D渲染器
│   ├── core/               # 核心算法和工具
│   │   ├── Graph.js        # 图数据结构
│   │   ├── Simulator.js    # 物理模拟器
│   │   ├── GeometryGenerator.js # 几何体生成器
│   │   ├── ShaderLoader.js # 着色器管理
│   │   └── GPUPicking.js   # GPU拾取系统
│   ├── data/               # 数据文件
│   │   └── sampleData.js   # 示例数据集
│   ├── App.vue             # 主应用组件
│   ├── main.js             # 应用入口
│   └── style.css           # 全局样式
├── index.html              # HTML模板
├── package.json            # 依赖配置
├── vite.config.js          # Vite配置
└── README.md               # 项目说明
```

## 快速开始

### 安装依赖
```bash
npm install
```

### 启动开发服务器
```bash
npm run dev
```

### 构建生产版本
```bash
npm run build
```

### 预览生产版本
```bash
npm run preview
```

## 使用说明

### 基本操作
- **鼠标拖拽**: 旋转视角
- **滚轮**: 缩放视图
- **点击节点**: 高亮节点及其邻居
- **双击**: 清除选择

### 控制面板功能
- **启动模拟**: 开启/关闭物理模拟
- **K值调节**: 调整力导向算法的弹簧常数
- **布局模式**: 切换不同的节点布局方式
- **时间滑块**: 过滤特定时间段的数据

### 数据格式
项目支持以下数据格式：
```javascript
{
  "nodes": {
    "node_id": {
      "id": 0,
      "name": "node_name", 
      "data": []
    }
  },
  "edges": {
    "source<>target": {
      "source": "source_id",
      "target": "target_id", 
      "id": 0,
      "data": [
        {
          "Event Time": "2014-08-11 08:15:17",
          "source": "source_id",
          "target": "target_id"
        }
      ]
    }
  }
}
```

## 性能优化

### GPU加速
- 使用WebGL着色器进行并行计算
- GPU纹理存储大规模数据
- 高效的实例化渲染

### 算法优化
- 优化的力导向算法实现
- 自适应温度控制
- 空间分割优化邻居搜索

### 渲染优化
- 视锥体剔除
- 层次细节（LOD）
- 实例化绘制

## 与原项目对比

| 特性 | 原analytics项目 | Vue3重构版 |
|------|----------------|------------|
| 前端框架 | 原生HTML/JS | Vue 3 |
| 构建工具 | 无 | Vite |
| 代码组织 | 全局变量 | ES6模块 |
| 开发体验 | 手动刷新 | HMR热重载 |
| 依赖管理 | CDN链接 | NPM包管理 |
| 类型检查 | 无 | ESLint |
| 移动端支持 | 有限 | 响应式设计 |
| 可维护性 | 较低 | 高 |

## 贡献指南

1. Fork本仓库
2. 创建特性分支 (`git checkout -b feature/新功能`)
3. 提交更改 (`git commit -am '添加新功能'`)
4. 推送到分支 (`git push origin feature/新功能`)
5. 创建Pull Request

## 许可证

本项目基于原analytics项目重构，继承其开源许可证。

## 致谢

感谢原analytics项目的开发者们为3D网络可视化领域做出的贡献。本项目在其基础上进行了现代化改造，旨在提供更好的开发体验和用户体验。
