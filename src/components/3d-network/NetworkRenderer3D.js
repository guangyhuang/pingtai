import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
// 移除CSS2DRenderer，使用Canvas纹理方案
import { Graph } from './core/Graph.js'
import { Simulator } from './core/Simulator.js'
import { ShaderLoader } from './core/ShaderLoader.js'
import { GeometryGenerator } from './core/GeometryGenerator.js'
import { GPUPicking } from './core/GPUPicking.js'
import { sailisiGraphData, nodeTypeColors, edgeTypeStyles } from './data/sailisiSampleData.js'

/**
 * 3D网络渲染器 - 专为赛力斯知识图谱设计
 */
export default class NetworkRenderer3D {
  constructor(canvas) {
    this.canvas = canvas
    this.scene = null
    this.camera = null
    this.renderer = null
    // 移除labelRenderer，使用Sprite方案
    this.controls = null
    
    // 图数据
    this.graph = new Graph()
    this.simulator = null
    this.gpuPicking = null
    this.shaderLoader = null
    
    // 几何体和材质
    this.nodeGeometry = null
    this.edgeGeometry = null
    this.nodeMesh = null
    this.edgeMesh = null
    
    // 状态
    this.isSimulating = false
    this.temperature = 100
    this.kValue = 100
    this.layoutMode = 'force'
    this.showLabels = true
    
    // 标签相关
    this.nodeLabels = []
    this.labelObjects = []
    
    // 动画相关
    this.isAnimatingLayout = false
    this.animationStartTime = 0
    this.animationDuration = 2000
    this.currentEasingType = 'easeInOutCubic'
    this.currentPositions = null
    this.targetPositions = null
    this.startPositions = null
    
    // 交互
    this.mouse = new THREE.Vector2()
    this.raycaster = new THREE.Raycaster()
    this.selectedNode = null
    this.highlightedNodes = []
    
    // 回调函数
    this.onDataUpdate = null
    this.onNodeClick = null
    this.onNodeHover = null
    
    // 动画相关
    this.animationId = null
    this.lastTime = performance.now()
    
    // 数据加载状态
    this.isDataLoaded = false
    
    this.bindEvents()
  }

  /**
   * 初始化渲染器
   */
  init() {
    this.initRenderer()
    this.initScene()
    this.initCamera()
    this.initControls()
    this.initShaders()
    
    // 开始动画循环
    this.animate()
  }

  /**
   * 初始化WebGL渲染器
   */
  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true
    })
    
    const rect = this.canvas.getBoundingClientRect()
    this.renderer.setSize(rect.width, rect.height)
    
    // 移除CSS2D渲染器，使用Sprite纹理方案
    this.renderer.setPixelRatio(window.devicePixelRatio)
    this.renderer.setClearColor(0x0a0a0a, 1)
    
    // 启用深度测试
    this.renderer.depthTest = true
    this.renderer.depthWrite = true
  }

  /**
   * 初始化场景
   */
  initScene() {
    this.scene = new THREE.Scene()
    
    // 添加环境光
    const ambientLight = new THREE.AmbientLight(0x404040, 0.4)
    this.scene.add(ambientLight)
    
    // 添加方向光
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
    directionalLight.position.set(1, 1, 1)
    this.scene.add(directionalLight)
    
    // 添加点光源
    const pointLight = new THREE.PointLight(0x4ecdc4, 0.5, 2000)
    pointLight.position.set(0, 500, 0)
    this.scene.add(pointLight)
  }

  /**
   * 初始化相机
   */
  initCamera() {
    const rect = this.canvas.getBoundingClientRect()
    this.camera = new THREE.PerspectiveCamera(
      75,
      rect.width / rect.height,
      1,
      10000
    )
    
    this.camera.position.set(800, 600, 800)
    this.camera.lookAt(0, 0, 0)
  }

  /**
   * 初始化控制器
   */
  initControls() {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.08
    this.controls.enableZoom = true
    this.controls.enableRotate = true
    this.controls.enablePan = true
    
    this.controls.minDistance = 50
    this.controls.maxDistance = 3000
    this.controls.zoomSpeed = 1.2
    this.controls.rotateSpeed = 1.0
    this.controls.panSpeed = 0.8
    
    this.controls.maxPolarAngle = Math.PI
    this.controls.minPolarAngle = 0
    this.controls.target.set(0, 0, 0)
    
    this.controls.autoRotate = false
    this.controls.autoRotateSpeed = 1.0
  }

  /**
   * 初始化着色器
   */
  initShaders() {
    this.shaderLoader = new ShaderLoader()
    this.shaderLoader.onShadersLoaded = () => {
      this.onShadersReady()
    }
    this.shaderLoader.loadShaders()
  }

  /**
   * 着色器加载完成回调
   */
  onShadersReady() {
    console.log(`[${new Date().toLocaleTimeString()}] 着色器加载完成`)
  }

  /**
   * 加载赛力斯数据
   */
  loadSailisiData(customData = null) {
    // 防止重复加载
    if (this.isDataLoaded) {
      console.log('数据已加载，跳过重复加载')
      return
    }
    
    try {
      const data = customData || sailisiGraphData
      
      // 设置图的配置
      this.graph.settings = data.settings || {
        epoch: 'time',
        source: 'source',
        target: 'target'
      }
      
      // 处理边数据，自动创建节点
      Object.values(data.edges).forEach(edgeGroup => {
        edgeGroup.data.forEach(dataPoint => {
          this.graph.addEdge(dataPoint.source, dataPoint.target, dataPoint)
        })
      })
      
      // 如果有独立的节点数据，也添加它们
      if (data.nodes) {
        Object.entries(data.nodes).forEach(([nodeId, nodeData]) => {
          this.graph.addNode(nodeId, nodeData)
        })
      }
      
      this.processGraphData()
      this.createGeometry()
      this.initSimulator()
      
      // 启用物理模拟以显示正确的初始连接
      this.setSimulation(true)
      
      // 标记数据已加载
      this.isDataLoaded = true
      
      console.log(`[${new Date().toLocaleTimeString()}] 赛力斯数据加载完成，节点数:`, this.graph.nodesCount, '边数:', this.graph.edgesCount)
    } catch (error) {
      console.error('加载赛力斯数据失败:', error)
    }
  }

  /**
   * 处理图数据
   */
  processGraphData() {
    // 计算统计信息
    const stats = this.graph.getStats()
    
    if (this.onDataUpdate) {
      this.onDataUpdate({
        nodeCount: stats.nodeCount,
        edgeCount: stats.edgeCount,
        totalDataPoints: stats.totalDataPoints
      })
    }
  }

  /**
   * 创建几何体
   */
  createGeometry() {
    const generator = new GeometryGenerator(this.graph)
    const { nodeGeometry, edgeGeometry } = generator.generate()
    
    this.nodeGeometry = nodeGeometry
    this.edgeGeometry = edgeGeometry
    
    // 应用节点类型颜色
    this.applyNodeTypeColors()
    
    // 创建材质和网格
    this.createMaterials()
    this.createMeshes()
  }

  /**
   * 应用节点类型颜色
   */
  applyNodeTypeColors() {
    if (!this.nodeGeometry) return

    const colorAttribute = this.nodeGeometry.attributes.color
    const nodes = Object.values(this.graph.nodes).sort((a, b) => a.id - b.id)
    
    nodes.forEach((node, index) => {
      const nodeData = sailisiGraphData.nodes[node.name]
      const nodeType = nodeData?.type || 'default'
      const color = nodeTypeColors[nodeType] || '#ffffff'
      
      // 将十六进制颜色转换为RGB
      const hex = color.replace('#', '')
      const r = parseInt(hex.substr(0, 2), 16) / 255
      const g = parseInt(hex.substr(2, 2), 16) / 255
      const b = parseInt(hex.substr(4, 2), 16) / 255
      
      colorAttribute.array[index * 3] = r
      colorAttribute.array[index * 3 + 1] = g
      colorAttribute.array[index * 3 + 2] = b
    })

    colorAttribute.needsUpdate = true
  }

  /**
   * 创建材质
   */
  createMaterials() {
    // 节点材质
    this.nodeMaterial = new THREE.ShaderMaterial({
      vertexShader: `
        attribute vec3 color;
        attribute float size;
        varying vec3 vColor;
        void main() {
          vColor = color;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = size * (300.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        void main() {
          float dist = distance(gl_PointCoord, vec2(0.5));
          if (dist > 0.5) discard;
          float alpha = 1.0 - smoothstep(0.3, 0.5, dist);
          gl_FragColor = vec4(vColor, alpha);
        }
      `,
      transparent: true
    })
    
    // 边材质 - 启用顶点颜色支持渐变
    this.edgeMaterial = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.2
    })
  }

  /**
   * 创建网格
   */
  createMeshes() {
    // 创建节点网格
    this.nodeMesh = new THREE.Points(this.nodeGeometry, this.nodeMaterial)
    this.scene.add(this.nodeMesh)
    
    // 创建节点标签
    this.createNodeLabels()
    
    // 创建边网格
    this.edgeMesh = new THREE.LineSegments(this.edgeGeometry, this.edgeMaterial)
    this.scene.add(this.edgeMesh)
  }

  /**
   * 创建节点标签 - 使用Canvas纹理方案
   */
  createNodeLabels() {
    // 清理现有标签
    this.clearNodeLabels()
    
    if (!this.showLabels) return
    
    const nodes = Object.values(this.graph.nodes).sort((a, b) => a.id - b.id)
    const positionAttribute = this.nodeGeometry.attributes.position
    
    nodes.forEach((node, index) => {
      // 获取节点颜色
      const nodeColor = this.getNodeColor(node)
      
      // 创建文字纹理
      const textData = this.createTextTexture(node.name, nodeColor, 224)
      
      // 创建材质
      const material = new THREE.SpriteMaterial({ 
        map: textData.texture,
        transparent: true
      })
      
      // 创建精灵
      const sprite = new THREE.Sprite(material)
      
      // 设置标签位置（稍微偏移以避免与节点重叠）
      const x = positionAttribute.array[index * 3]
      const y = positionAttribute.array[index * 3 + 1] + 30 // 向上偏移30单位
      const z = positionAttribute.array[index * 3 + 2]
      
      sprite.position.set(x, y, z)
      
      // 设置精灵大小（固定大小，不会随距离缩放）
      const scale = 20 // 固定缩放比例
      sprite.scale.set(textData.width / 4 * scale / 100, textData.height / 4 * scale / 100, 1)
      
      // 添加到场景
      this.scene.add(sprite)
      
      // 保存引用
      this.labelObjects.push(sprite)
    })
  }

  /**
   * 清理节点标签
   */
  clearNodeLabels() {
    this.labelObjects.forEach(labelObject => {
      // 清理纹理资源
      if (labelObject.material && labelObject.material.map) {
        labelObject.material.map.dispose()
      }
      if (labelObject.material) {
        labelObject.material.dispose()
      }
      this.scene.remove(labelObject)
    })
    this.labelObjects = []
    this.nodeLabels = []
  }

  /**
   * 更新节点标签位置
   */
  updateNodeLabelsPosition() {
    if (!this.showLabels || !this.nodeGeometry || this.labelObjects.length === 0) return
    
    const positionAttribute = this.nodeGeometry.attributes.position
    
    this.labelObjects.forEach((labelObject, index) => {
      const x = positionAttribute.array[index * 3]
      const y = positionAttribute.array[index * 3 + 1] + 30 // 向上偏移30单位
      const z = positionAttribute.array[index * 3 + 2]
      
      labelObject.position.set(x, y, z)
    })
  }

  /**
   * 获取节点颜色
   */
  getNodeColor(node) {
    const nodeData = sailisiGraphData.nodes[node.name]
    const nodeType = nodeData?.type || 'default'
    return nodeTypeColors[nodeType] || '#ffffff'
  }

  /**
   * 创建文字纹理
   */
  createTextTexture(text, color = '#ffffff', fontSize = 32) {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')
    
    // 设置字体
    context.font = `${fontSize}px Arial, sans-serif`
    
    // 计算文字尺寸
    const metrics = context.measureText(text)
    const textWidth = metrics.width
    const textHeight = fontSize
    
    // 设置画布尺寸（添加padding）
    const padding = 8
    canvas.width = textWidth + padding * 2
    canvas.height = textHeight + padding * 2
    
    // 重新设置字体（因为改变canvas大小会重置context）
    context.font = `${fontSize}px Arial, sans-serif`
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    
    // 清除背景（保持透明）
    context.clearRect(0, 0, canvas.width, canvas.height)
    
    // 绘制文字
    context.fillStyle = color
    context.fillText(text, canvas.width / 2, canvas.height / 2)
    
    // 创建纹理
    const texture = new THREE.CanvasTexture(canvas)
    texture.needsUpdate = true
    
    return {
      texture,
      width: canvas.width,
      height: canvas.height
    }
  }

  /**
   * 将十六进制颜色转换为rgba格式
   */
  hexToRgba(hex, alpha = 1) {
    // 移除#号
    hex = hex.replace('#', '')
    
    // 解析RGB值
    const r = parseInt(hex.substring(0, 2), 16)
    const g = parseInt(hex.substring(2, 4), 16)
    const b = parseInt(hex.substring(4, 6), 16)
    
    return `rgba(${r}, ${g}, ${b}, ${alpha})`
  }

  /**
   * 切换标签显示
   */
  toggleLabels(show) {
    this.showLabels = show
    
    if (show && this.nodeGeometry) {
      this.createNodeLabels()
    } else {
      this.clearNodeLabels()
    }
  }

  /**
   * 初始化模拟器
   */
  initSimulator() {
    // 防止重复初始化
    if (this.simulator) {
      console.log('模拟器已存在，跳过重复初始化')
      return
    }
    
    this.simulator = new Simulator(this.renderer, this.graph)
    this.simulator.init()
    
    // 立即更新几何体位置以匹配模拟器的初始位置
    this.syncGeometryWithSimulator()
  }

  /**
   * 同步几何体与模拟器位置
   */
  syncGeometryWithSimulator() {
    if (this.simulator && this.nodeGeometry && this.edgeGeometry) {
      const positions = this.simulator.getPositions()
      if (positions) {
        const geometryGenerator = new GeometryGenerator(this.graph)
        geometryGenerator.updateNodePositions(this.nodeGeometry, positions)
        geometryGenerator.updateEdgePositions(this.edgeGeometry, positions)
        
        // 同步标签位置
        this.updateNodeLabelsPosition()
        
        console.log('几何体位置已与模拟器同步')
      }
    }
  }

  /**
   * 动画循环
   */
  animate() {
    this.animationId = requestAnimationFrame(() => this.animate())
    
    const currentTime = performance.now()
    const deltaTime = (currentTime - this.lastTime) / 1000
    this.lastTime = currentTime
    
    this.update(deltaTime)
    this.render()
  }

  /**
   * 更新逻辑
   */
  update(deltaTime) {
    if (this.controls) {
      this.controls.update()
    }
    
    if (this.isAnimatingLayout) {
      this.updateLayoutAnimation()
    }
    
    if (this.isSimulating && this.simulator && !this.isAnimatingLayout) {
      this.temperature *= 0.99
      this.simulator.update(deltaTime, this.temperature)
      
      const positions = this.simulator.getPositions()
      if (positions && this.nodeGeometry && this.edgeGeometry) {
        const geometryGenerator = new GeometryGenerator(this.graph)
        geometryGenerator.updateNodePositions(this.nodeGeometry, positions)
        geometryGenerator.updateEdgePositions(this.edgeGeometry, positions)
        
        // 同步标签位置
        this.updateNodeLabelsPosition()
      }
      
      if (this.onDataUpdate) {
        this.onDataUpdate({ temperature: this.temperature })
      }
    }
  }

  /**
   * 更新布局动画
   */
  updateLayoutAnimation() {
    if (!this.isAnimatingLayout || !this.startPositions || !this.targetPositions) return
    
    const currentTime = performance.now()
    const elapsed = currentTime - this.animationStartTime
    const progress = Math.min(elapsed / this.animationDuration, 1)
    
    const easedProgress = this[this.currentEasingType](progress)
    
    const positionAttribute = this.nodeGeometry.attributes.position
    
    for (let i = 0; i < positionAttribute.count * 3; i++) {
      const startPos = this.startPositions[i]
      const targetPos = this.targetPositions[i]
      const currentPos = startPos + (targetPos - startPos) * easedProgress
      
      positionAttribute.array[i] = currentPos
    }
    
    positionAttribute.needsUpdate = true
    
    // 同步标签位置
    this.updateNodeLabelsPosition()
    
    if (this.edgeGeometry) {
      const geometryGenerator = new GeometryGenerator(this.graph)
      geometryGenerator.updateEdgePositions(this.edgeGeometry, positionAttribute.array)
    }
    
    if (progress >= 1) {
      this.isAnimatingLayout = false
      console.log('布局动画完成')
      
      if (this.layoutMode === 'force') {
        this.temperature = 100
        if (this.simulator) {
          // 从当前几何体位置同步模拟器位置，而不是重置
          const positionAttribute = this.nodeGeometry.attributes.position
          this.simulator.syncPositionsFromGeometry(positionAttribute.array)
          this.simulator.setLayoutMode('force')
          console.log('已同步几何体位置到模拟器')
        }
        // 启动力导向模拟
        this.setSimulation(true)
      } else {
        // 非力导向布局完成后，保持静态状态
        if (this.simulator) {
          this.simulator.setLayoutMode('static')
          console.log(`${this.layoutMode} 布局完成，保持静态状态`)
        }
        // 停止力导向模拟
        this.setSimulation(false)
      }
    }
  }

  /**
   * 渲染
   */
  render() {
    this.renderer.render(this.scene, this.camera)
    // 标签现在使用Sprite，会在主渲染中自动渲染
  }

  /**
   * 缓动函数
   */
  easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
  }

  easeOutElastic(t) {
    const c4 = (2 * Math.PI) / 3
    return t === 0
      ? 0
      : t === 1
      ? 1
      : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1
  }

  easeInOutQuart(t) {
    return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2
  }

  /**
   * 设置布局模式
   */
  setLayoutMode(mode) {
    this.layoutMode = mode
    this.animateToLayout(mode)
  }

  /**
   * 动画到新布局
   */
  animateToLayout(layoutType) {
    if (!this.nodeGeometry) return
    
    const positionAttribute = this.nodeGeometry.attributes.position
    const nodeCount = positionAttribute.count
    
    this.startPositions = new Float32Array(positionAttribute.array)
    this.targetPositions = new Float32Array(positionAttribute.count * 3)
    
    this.calculateTargetPositions(layoutType, this.targetPositions, nodeCount)
    
    this.isAnimatingLayout = true
    this.animationStartTime = performance.now()
    
    // 在动画期间暂停力导向模拟，避免位置冲突
    if (this.simulator) {
      this.simulator.setLayoutMode('paused')
    }
    
    console.log(`开始布局动画: ${layoutType}`)
  }

  /**
   * 计算目标位置
   */
  calculateTargetPositions(layoutType, targetPositions, nodeCount) {
    switch (layoutType) {
      case 'circle':
        this.calculateCirclePositions(targetPositions, nodeCount)
        break
      case 'sphere':
        this.calculateSpherePositions(targetPositions, nodeCount)
        break
      case 'spiral':
        this.calculateSpiralPositions(targetPositions, nodeCount)
        break
      case 'grid':
        this.calculateGridPositions(targetPositions, nodeCount)
        break
      case 'force':
        this.calculateRandomPositions(targetPositions, nodeCount)
        break
      default:
        this.calculateRandomPositions(targetPositions, nodeCount)
        break
    }
  }

  /**
   * 圆形布局
   */
  calculateCirclePositions(positions, nodeCount) {
    const radius = 600
    for (let i = 0; i < nodeCount; i++) {
      const angle = (i / nodeCount) * Math.PI * 2
      positions[i * 3] = Math.cos(angle) * radius
      positions[i * 3 + 1] = Math.sin(angle) * radius
      positions[i * 3 + 2] = 0
    }
  }

  /**
   * 球形布局
   */
  calculateSpherePositions(positions, nodeCount) {
    const radius = 500
    for (let i = 0; i < nodeCount; i++) {
      const y = 1 - (i / (nodeCount - 1)) * 2
      const radiusAtY = Math.sqrt(1 - y * y)
      const theta = (Math.PI * (3 - Math.sqrt(5))) * i
      
      const x = Math.cos(theta) * radiusAtY
      const z = Math.sin(theta) * radiusAtY
      
      positions[i * 3] = x * radius
      positions[i * 3 + 1] = y * radius
      positions[i * 3 + 2] = z * radius
    }
  }

  /**
   * 螺旋线布局
   */
  calculateSpiralPositions(positions, nodeCount) {
    const maxRadius = 800
    
    for (let i = 0; i < nodeCount; i++) {
      const t = i / nodeCount
      const angle = t * Math.PI * 10 // 10圈螺旋
      const radius = t * maxRadius
      
      positions[i * 3] = Math.cos(angle) * radius
      positions[i * 3 + 1] = Math.sin(angle) * radius
      positions[i * 3 + 2] = (t - 0.5) * 200 // Z轴变化
    }
  }

  /**
   * 网格布局
   */
  calculateGridPositions(positions, nodeCount) {
    const gridSize = Math.ceil(Math.cbrt(nodeCount))
    const spacing = 120
    
    for (let i = 0; i < nodeCount; i++) {
      const x = i % gridSize
      const y = Math.floor(i / gridSize) % gridSize
      const z = Math.floor(i / (gridSize * gridSize))
      
      positions[i * 3] = (x - gridSize / 2) * spacing
      positions[i * 3 + 1] = (y - gridSize / 2) * spacing
      positions[i * 3 + 2] = (z - gridSize / 2) * spacing
    }
  }

  /**
   * 随机布局
   */
  calculateRandomPositions(positions, nodeCount) {
    const range = 800
    for (let i = 0; i < nodeCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * range
      positions[i * 3 + 1] = (Math.random() - 0.5) * range
      positions[i * 3 + 2] = (Math.random() - 0.5) * range
    }
  }

  /**
   * 设置模拟状态
   */
  setSimulation(enabled) {
    this.isSimulating = enabled
  }

  /**
   * 重置布局
   */
  resetLayout() {
    this.temperature = 100
    if (this.simulator) {
      this.simulator.reset()
      // 重置后立即同步几何体位置
      setTimeout(() => {
        this.syncGeometryWithSimulator()
      }, 50)
    }
  }

  /**
   * 设置自动旋转
   */
  setAutoRotate(enabled, speed = 1.0) {
    if (this.controls) {
      this.controls.autoRotate = enabled
      this.controls.autoRotateSpeed = speed
    }
  }

  /**
   * 重置相机
   */
  resetCamera() {
    if (this.camera && this.controls) {
      this.camera.position.set(800, 600, 800)
      this.controls.target.set(0, 0, 0)
      this.controls.update()
    }
  }

  /**
   * 事件绑定
   */
  bindEvents() {
    window.addEventListener('resize', () => this.onWindowResize())
    this.canvas.addEventListener('click', (event) => this.onMouseClick(event))
    this.canvas.addEventListener('mousemove', (event) => this.onMouseMove(event))
  }

  /**
   * 窗口大小改变处理
   */
  onWindowResize() {
    if (this.camera && this.renderer) {
      const rect = this.canvas.getBoundingClientRect()
      this.camera.aspect = rect.width / rect.height
      this.camera.updateProjectionMatrix()
      this.renderer.setSize(rect.width, rect.height)
      
      // 标签现在使用Sprite，不需要单独的渲染器
    }
  }

  /**
   * 鼠标点击处理
   */
  onMouseClick(event) {
    const rect = this.canvas.getBoundingClientRect()
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
    
    this.raycaster.setFromCamera(this.mouse, this.camera)
    
    if (this.nodeMesh) {
      const intersects = this.raycaster.intersectObject(this.nodeMesh)
      if (intersects.length > 0) {
        const nodeIndex = intersects[0].index
        this.selectNode(nodeIndex)
        
        if (this.onNodeClick) {
          this.onNodeClick(nodeIndex, this.getNodeInfo(nodeIndex))
        }
      }
    }
  }

  /**
   * 鼠标移动处理
   */
  onMouseMove(event) {
    // 可以在这里实现节点悬停效果
  }

  /**
   * 选择节点
   */
  selectNode(nodeIndex) {
    this.selectedNode = nodeIndex
    this.highlightNodeAndNeighbors(nodeIndex)
  }

  /**
   * 高亮节点和邻居
   */
  highlightNodeAndNeighbors(nodeIndex) {
    if (!this.nodeGeometry) return
    
    // 重置所有颜色
    this.applyNodeTypeColors()
    
    const colorAttribute = this.nodeGeometry.attributes.color
    
    // 高亮选中节点（白色）
    colorAttribute.array[nodeIndex * 3] = 1
    colorAttribute.array[nodeIndex * 3 + 1] = 1
    colorAttribute.array[nodeIndex * 3 + 2] = 1
    
    colorAttribute.needsUpdate = true
  }

  /**
   * 获取节点信息
   */
  getNodeInfo(nodeIndex) {
    const nodes = Object.values(this.graph.nodes).sort((a, b) => a.id - b.id)
    const node = nodes[nodeIndex]
    if (!node) return null
    
    const nodeData = sailisiGraphData.nodes[node.name]
    return {
      id: node.id,
      name: node.name,
      type: nodeData?.type,
      category: nodeData?.category,
      degree: node.getDegree(),
      data: node.data
    }
  }

  /**
   * 销毁资源
   */
  dispose() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId)
    }
    
    if (this.controls) {
      this.controls.dispose()
    }
    
    if (this.renderer) {
      this.renderer.dispose()
    }
    
    if (this.nodeGeometry) {
      this.nodeGeometry.dispose()
    }
    
    if (this.edgeGeometry) {
      this.edgeGeometry.dispose()
    }
    
    window.removeEventListener('resize', this.onWindowResize)
  }
}
