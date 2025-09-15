<template>
  <div class="knowledge-graph-page">
    <div class="page-header">
      <h2>赛力斯知识图谱</h2>
      <p>交互式3D知识结构和关系网络可视化</p>
    </div>

    <div class="page-content">
      <div class="content-main">
        <div class="graph-container">
          <!-- 3D画布 -->
          <canvas ref="canvas" id="knowledge-graph-canvas" v-show="!showErrorFallback"></canvas>
          
          <!-- 错误回退显示 -->
          <div v-if="showErrorFallback" class="error-fallback">
            <div class="error-message">
              <h3>⚠️ {{ errorInfo.title }}</h3>
              <p>{{ errorInfo.message }}</p>
              <div class="error-suggestions">
                <h4>建议解决方案：</h4>
                <ul>
                  <li v-for="(suggestion, index) in errorInfo.suggestions" :key="index">
                    {{ suggestion }}
                  </li>
                </ul>
              </div>
              <div class="error-actions">
                <button @click="retryInitialization" class="retry-btn">重试</button>
                <button @click="showBasicInfo" class="fallback-btn">查看基本信息</button>
              </div>
            </div>
            
            <!-- 基本信息显示 -->
            <div v-if="showBasicInfoPanel" class="basic-info-panel">
              <h4>图数据概览</h4>
              <div class="info-stats">
                <div class="stat-item">
                  <span class="stat-label">节点数量:</span>
                  <span class="stat-value">{{ basicGraphInfo.nodeCount }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">边数量:</span>
                  <span class="stat-value">{{ basicGraphInfo.edgeCount }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">节点类型:</span>
                  <span class="stat-value">{{ basicGraphInfo.nodeTypes.join(', ') }}</span>
                </div>
              </div>
              <div class="node-list">
                <h5>节点列表 (前20个):</h5>
                <ul>
                  <li v-for="node in basicGraphInfo.sampleNodes" :key="node.id">
                    <strong>{{ node.name }}</strong> - {{ node.type }}
                  </li>
                </ul>
              </div>
            </div>
          </div>
          
          
          <!-- 控制面板 -->
          <div class="controls-panel">
            <h3>可视化控制</h3>
            <div class="control-group">
              <label>
                <input type="checkbox" v-model="simulate" @change="toggleSimulation"> 
                启动物理模拟
              </label>
            </div>
            <div class="control-group">
              <label>布局模式:</label>
              <select v-model="layoutMode" @change="changeLayout">
                <option value="force">力导向</option>
                <option value="circle">圆形</option>
                <option value="sphere">球形</option>
                <option value="spiral">螺旋线</option>
                <option value="grid">网格</option>
              </select>
            </div>
            <div class="control-group">
              <label>
                <input type="checkbox" v-model="autoRotate" @change="toggleAutoRotate"> 
                自动旋转
              </label>
            </div>
            <div class="control-group">
              <label>
                <input type="checkbox" v-model="showLabels" @change="toggleLabels"> 
                显示节点名称
              </label>
            </div>
            <div class="control-group">
              <button @click="resetLayout">重置布局</button>
            </div>
            <div class="control-group">
              <button @click="resetCamera">重置视角</button>
            </div>
          </div>

          <!-- 节点信息面板 -->
          <div class="node-info-panel" v-if="selectedNodeInfo">
            <h3>节点信息</h3>
            <div class="node-details">
              <p><strong>名称:</strong> {{ selectedNodeInfo.name }}</p>
              <p><strong>类型:</strong> {{ selectedNodeInfo.type }}</p>
              <p><strong>分类:</strong> {{ selectedNodeInfo.category }}</p>
              <p><strong>连接数:</strong> {{ selectedNodeInfo.degree }}</p>
            </div>
            <button @click="clearSelection" class="close-btn">关闭</button>
          </div>
        </div>
      </div>

      <div class="content-sidebar">
        <div class="sidebar-section">
          <h3>图谱统计</h3>
          <div class="stats-grid">
            <div class="stat-item">
              <div class="stat-number">{{ stats.nodeCount }}</div>
              <div class="stat-label">总节点数</div>
            </div>
            <div class="stat-item">
              <div class="stat-number">{{ stats.edgeCount }}</div>
              <div class="stat-label">总连线数</div>
            </div>
            <div class="stat-item">
              <div class="stat-number">{{ stats.totalDataPoints }}</div>
              <div class="stat-label">数据点数</div>
            </div>
            <div class="stat-item">
              <div class="stat-number">{{ temperature.toFixed(1) }}</div>
              <div class="stat-label">系统温度</div>
            </div>
          </div>
        </div>

        <!-- 节点类型图例 -->
        <NetworkLegend 
          :graph-data="graphData"
          :highlighted-types="highlightedTypes"
          @type-highlight-toggle="toggleTypeHighlight"
          @clear-highlights="clearHighlights"
          @highlight-all="highlightAllTypes"
          @type-hover="onTypeHover"
          @legend-toggle="onLegendToggle"
        />

        <div class="sidebar-section">
          <h3>操作说明</h3>
          <div class="instructions">
            <p>• 鼠标拖拽：旋转视角</p>
            <p>• 滚轮：缩放视图</p>
            <p>• 点击节点：查看详情</p>
            <p>• 右键：平移视图</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import NetworkRenderer3D from '@/components/3d-network/NetworkRenderer3D.js'
import { nodeTypeColors } from '@/components/3d-network/data/sailisiSampleData.js'
import NetworkLegend from '@/components/3d-network/components/NetworkLegend.vue'

// 渲染器实例
const canvas = ref(null)
let networkRenderer = null

// 响应式数据
const simulate = ref(true)
const layoutMode = ref('force')
const autoRotate = ref(false)
const showLabels = ref(true)
const selectedNodeInfo = ref(null)
const temperature = ref(100)

// 错误处理相关
const showErrorFallback = ref(false)
const showBasicInfoPanel = ref(false)
const errorInfo = ref({
  title: '',
  message: '',
  suggestions: []
})
const basicGraphInfo = ref({
  nodeCount: 0,
  edgeCount: 0,
  nodeTypes: [],
  sampleNodes: []
})

// 统计数据
const stats = ref({
  nodeCount: 0,
  edgeCount: 0,
  totalDataPoints: 0
})

// 图例相关数据
const graphData = ref({
  nodes: [],
  edges: []
})
const highlightedTypes = ref([])
const hoveredType = ref(null)

// 节点类型显示名称映射 - 扩展版本
const typeDisplayNames = {
  factory: '工厂设备',
  production: '生产系统',
  monitor: '监控系统',
  quality: '质量检测',
  data: '数据处理',
  ai: 'AI智能',
  maintenance: '维护保养',
  energy: '能源管理',
  personnel: '人员管理',
  sensor: '传感器',
  schedule: '生产调度',
  inventory: '库存管理',
  supply: '供应链',
  feedback: '用户反馈',
  trace: '产品追溯',
  safety: '安全保障'
}

// 获取类型显示名称
const getTypeDisplayName = (type) => {
  return typeDisplayNames[type] || type
}

// 控制函数
const toggleSimulation = () => {
  if (networkRenderer) {
    networkRenderer.setSimulation(simulate.value)
  }
}

const changeLayout = () => {
  if (networkRenderer) {
    networkRenderer.setLayoutMode(layoutMode.value)
  }
}

const toggleAutoRotate = () => {
  if (networkRenderer) {
    networkRenderer.setAutoRotate(autoRotate.value)
  }
}

const toggleLabels = () => {
  if (networkRenderer) {
    networkRenderer.toggleLabels(showLabels.value)
  }
}

const resetLayout = () => {
  if (networkRenderer) {
    networkRenderer.resetLayout()
    temperature.value = 100
  }
}

const resetCamera = () => {
  if (networkRenderer) {
    networkRenderer.resetCamera()
  }
}

const clearSelection = () => {
  selectedNodeInfo.value = null
}

// 数据更新回调
const onDataUpdate = (data) => {
  if (data.nodeCount !== undefined) {
    stats.value.nodeCount = data.nodeCount
  }
  if (data.edgeCount !== undefined) {
    stats.value.edgeCount = data.edgeCount
  }
  if (data.totalDataPoints !== undefined) {
    stats.value.totalDataPoints = data.totalDataPoints
  }
  if (data.temperature !== undefined) {
    temperature.value = data.temperature
  }
}

// 节点点击回调
const onNodeClick = (nodeIndex, nodeInfo) => {
  selectedNodeInfo.value = nodeInfo
  // console.log('节点点击:', nodeInfo)
}

// 错误回退机制相关方法
const loadBasicGraphInfo = async () => {
  try {
    // 尝试直接加载图数据文件来获取基本信息
    const response = await fetch('/src/components/3d-network/data/exported_graph_data.json')
    const graphData = await response.json()
    
    if (graphData && graphData.nodes && graphData.edges) {
      // 统计节点类型
      const typeSet = new Set()
      const sampleNodes = []
      
      graphData.nodes.forEach((node, index) => {
        const nodeType = node.type || '未知'
        typeSet.add(nodeType)
        
        // 收集前20个节点作为样本
        if (index < 20) {
          sampleNodes.push({
            id: node.id,
            name: node.name || `节点${node.id}`,
            type: nodeType
          })
        }
      })
      
      basicGraphInfo.value = {
        nodeCount: graphData.nodes.length,
        edgeCount: graphData.edges.length,
        nodeTypes: Array.from(typeSet),
        sampleNodes
      }
    }
  } catch (error) {
    console.error('加载基本图数据信息失败:', error)
    basicGraphInfo.value = {
      nodeCount: 0,
      edgeCount: 0,
      nodeTypes: ['无法加载'],
      sampleNodes: []
    }
  }
}

const retryInitialization = async () => {
  showErrorFallback.value = false
  showBasicInfoPanel.value = false
  
  // 清理之前的渲染器
  if (networkRenderer) {
    networkRenderer.dispose()
    networkRenderer = null
  }
  
  // 延迟一下再重试
  setTimeout(async () => {
    if (canvas.value) {
      try {
        networkRenderer = new NetworkRenderer3D(canvas.value)
        networkRenderer.onDataUpdate = onDataUpdate
        networkRenderer.onNodeClick = onNodeClick
        await networkRenderer.init()
        console.log('重试初始化成功')
      } catch (error) {
        console.error('重试失败:', error)
        // 重新显示错误界面
        showErrorFallback.value = true
      }
    }
  }, 1000)
}

const showBasicInfo = () => {
  showBasicInfoPanel.value = !showBasicInfoPanel.value
}

onMounted(async () => {
  if (canvas.value) {
    try {
      networkRenderer = new NetworkRenderer3D(canvas.value)
      
      // 设置回调函数
      networkRenderer.onDataUpdate = onDataUpdate
      networkRenderer.onNodeClick = onNodeClick
      
      // 初始化渲染器（包含数据加载）
      await networkRenderer.init()
      
      // 更新图例数据
      if (networkRenderer.graph) {
        graphData.value = {
          nodes: Object.values(networkRenderer.graph.nodes).map(node => ({
            id: node.id,
            name: node.name,
            type: node.data?.[0]?.type || node.type || '未知',
            color: node.color,
            ...node.data?.[0]
          })),
          edges: Object.values(networkRenderer.graph.edges)
        }
      }
      
      console.log(`[${new Date().toLocaleTimeString()}] 3D知识图谱初始化完成`)
    } catch (error) {
      console.error('初始化3D知识图谱失败:', error)
      
      // 显示用户友好的错误提示
      let errorMessage = '3D知识图谱初始化失败'
      let suggestions = []
      
      if (error.message.includes('WebGL')) {
        errorMessage = 'WebGL支持问题'
        suggestions = [
          '请确保您的浏览器支持WebGL',
          '尝试更新浏览器到最新版本',
          '检查是否启用了硬件加速',
          '如果使用集成显卡，可能需要更新显卡驱动',
          '尝试关闭其他占用GPU的网页或应用'
        ]
      } else if (error.message.includes('context loss')) {
        errorMessage = 'WebGL上下文丢失'
        suggestions = [
          '这通常是由于GPU资源不足导致的',
          '请关闭其他占用GPU的应用程序',
          '尝试刷新页面重新加载',
          '降低浏览器的硬件加速设置'
        ]
      } else if (error.message.includes('内存') || error.message.includes('memory')) {
        errorMessage = '内存不足'
        suggestions = [
          '当前图数据可能过大',
          '请尝试关闭其他网页标签',
          '重启浏览器释放内存',
          '考虑使用性能更好的设备'
        ]
      } else {
        suggestions = [
          '请检查网络连接',
          '尝试刷新页面重新加载',
          '如果问题持续存在，请联系技术支持'
        ]
      }
      
      // 显示错误回退界面
      errorInfo.value = {
        title: errorMessage,
        message: error.message,
        suggestions
      }
      showErrorFallback.value = true
      
      // 尝试加载基本图数据信息
      await loadBasicGraphInfo()
      
      // 控制台输出详细信息
      console.group('🚨 错误诊断')
      console.error('错误类型:', errorMessage)
      console.error('详细信息:', error.message)
      console.log('建议解决方案:')
      suggestions.forEach((suggestion, index) => {
        console.log(`${index + 1}. ${suggestion}`)
      })
      console.groupEnd()
    }
  }
})

onUnmounted(() => {
  if (networkRenderer) {
    networkRenderer.dispose()
  }
})

// 图例相关方法
const toggleTypeHighlight = (type) => {
  const index = highlightedTypes.value.indexOf(type)
  if (index > -1) {
    highlightedTypes.value.splice(index, 1)
  } else {
    highlightedTypes.value.push(type)
  }
  updateNodeHighlights()
}

const clearHighlights = () => {
  highlightedTypes.value = []
  hoveredType.value = null
  updateNodeHighlights()
}

const highlightAllTypes = (types) => {
  highlightedTypes.value = [...types]
  updateNodeHighlights()
}

const onTypeHover = ({ type, isHover }) => {
  hoveredType.value = isHover ? type : null
  updateNodeHighlights()
}

const onLegendToggle = (isCollapsed) => {
  console.log('图例折叠状态:', isCollapsed)
}

const updateNodeHighlights = () => {
  if (!networkRenderer) return
  
  const shouldHighlight = highlightedTypes.value.length > 0 || hoveredType.value
  
  if (shouldHighlight) {
    // 高亮指定类型的节点
    const typesToHighlight = hoveredType.value 
      ? [hoveredType.value] 
      : highlightedTypes.value
    
    networkRenderer.highlightNodesByType(typesToHighlight)
  } else {
    // 清除所有高亮
    networkRenderer.clearHighlights()
  }
}
</script>

<style scoped>
.knowledge-graph-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f5f5;
}

.page-header {
  padding: 20px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  text-align: center;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.page-header h2 {
  margin: 0 0 8px 0;
  font-size: 28px;
  font-weight: 700;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.page-header p {
  margin: 0;
  font-size: 16px;
  opacity: 0.9;
}

.page-content {
  flex: 1;
  display: flex;
  gap: 16px;
  padding: 16px;
  overflow: hidden;
}

.content-main {
  flex: 1;
  background: #000;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  overflow: hidden;
  position: relative;
}

.graph-container {
  height: 100%;
  width: 100%;
  position: relative;
}

#knowledge-graph-canvas {
  width: 100%;
  height: 100%;
  display: block;
  border-radius: 12px;
}

/* 控制面板 */
.controls-panel {
  position: absolute;
  top: 20px;
  right: 20px;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(10px);
  padding: 20px;
  border-radius: 12px;
  color: white;
  z-index: 1000;
  min-width: 250px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}

.controls-panel h3 {
  margin: 0 0 16px 0;
  color: #4ecdc4;
  font-size: 16px;
  font-weight: 600;
  border-bottom: 1px solid rgba(78, 205, 196, 0.3);
  padding-bottom: 8px;
}

.control-group {
  margin-bottom: 16px;
}

.control-group label {
  display: block;
  margin-bottom: 8px;
  color: #e0e0e0;
  font-size: 14px;
}

.control-group input[type="checkbox"] {
  margin-right: 8px;
  transform: scale(1.1);
}

.control-group select {
  width: 100%;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  color: white;
  font-size: 14px;
}

.control-group select option {
  background: #2a2a2a;
  color: white;
}

.control-group button {
  width: 100%;
  padding: 10px;
  background: linear-gradient(135deg, #4ecdc4, #44a08d);
  border: none;
  border-radius: 6px;
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.control-group button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(78, 205, 196, 0.4);
}

/* 节点信息面板 */
.node-info-panel {
  position: absolute;
  bottom: 20px;
  left: 20px;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(10px);
  padding: 20px;
  border-radius: 12px;
  color: white;
  z-index: 1000;
  min-width: 280px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}

.node-info-panel h3 {
  margin: 0 0 16px 0;
  color: #ff9ff3;
  font-size: 16px;
  font-weight: 600;
  border-bottom: 1px solid rgba(255, 159, 243, 0.3);
  padding-bottom: 8px;
}

.node-details p {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: #e0e0e0;
}

.node-details strong {
  color: #4ecdc4;
}

.close-btn {
  width: 100%;
  padding: 8px;
  background: rgba(255, 107, 107, 0.8);
  border: none;
  border-radius: 6px;
  color: white;
  font-size: 12px;
  cursor: pointer;
  margin-top: 12px;
  transition: all 0.3s ease;
}

.close-btn:hover {
  background: rgba(255, 107, 107, 1);
}

.content-sidebar {
  width: 320px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  padding: 24px;
  overflow-y: auto;
}

.sidebar-section {
  margin-bottom: 32px;
}

.sidebar-section h3 {
  margin: 0 0 20px 0;
  font-size: 18px;
  color: #2d3748;
  border-bottom: 2px solid #e2e8f0;
  padding-bottom: 10px;
  font-weight: 700;
}

.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.stat-item {
  text-align: center;
  padding: 20px;
  background: linear-gradient(135deg, #f7fafc, #edf2f7);
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  transition: all 0.3s ease;
}

.stat-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-number {
  font-size: 28px;
  font-weight: 700;
  color: #4299e1;
  margin-bottom: 4px;
  text-shadow: 0 2px 4px rgba(66, 153, 225, 0.1);
}

.stat-label {
  font-size: 13px;
  color: #718096;
  font-weight: 500;
}

/* 节点类型 */
.node-types {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.type-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.type-item:hover {
  background: #e9ecef;
  transform: translateX(4px);
}

.type-color {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.8);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.type-name {
  font-size: 14px;
  color: #495057;
  font-weight: 500;
}

/* 错误回退样式 */
.error-fallback {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  min-height: 500px;
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  border-radius: 8px;
  padding: 40px 20px;
  color: white;
  text-align: center;
}

.error-message {
  max-width: 600px;
  margin-bottom: 30px;
}

.error-message h3 {
  font-size: 24px;
  margin-bottom: 16px;
  color: #ffd700;
}

.error-message p {
  font-size: 16px;
  margin-bottom: 20px;
  line-height: 1.6;
  opacity: 0.9;
}

.error-suggestions {
  text-align: left;
  margin: 20px 0;
  padding: 20px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  border-left: 4px solid #ffd700;
}

.error-suggestions h4 {
  margin-bottom: 12px;
  color: #ffd700;
  font-size: 16px;
}

.error-suggestions ul {
  list-style: none;
  padding: 0;
}

.error-suggestions li {
  margin-bottom: 8px;
  padding-left: 20px;
  position: relative;
  line-height: 1.5;
}

.error-suggestions li:before {
  content: "•";
  color: #ffd700;
  font-weight: bold;
  position: absolute;
  left: 0;
}

.error-actions {
  display: flex;
  gap: 16px;
  justify-content: center;
  margin-top: 20px;
}

.retry-btn, .fallback-btn {
  padding: 12px 24px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.retry-btn {
  background: #28a745;
  color: white;
}

.retry-btn:hover {
  background: #218838;
  transform: translateY(-1px);
}

.fallback-btn {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.fallback-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-1px);
}

.basic-info-panel {
  width: 100%;
  max-width: 800px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 24px;
  margin-top: 20px;
  text-align: left;
}

.basic-info-panel h4 {
  color: #ffd700;
  margin-bottom: 20px;
  font-size: 20px;
  text-align: center;
}

.info-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 6px;
}

.stat-label {
  font-weight: 500;
  opacity: 0.9;
}

.stat-value {
  font-weight: bold;
  color: #ffd700;
}

.node-list h5 {
  color: #ffd700;
  margin-bottom: 12px;
  font-size: 16px;
}

.node-list ul {
  list-style: none;
  padding: 0;
  max-height: 300px;
  overflow-y: auto;
}

.node-list li {
  padding: 8px 12px;
  margin-bottom: 4px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  border-left: 3px solid #ffd700;
}

.node-list li strong {
  color: #ffd700;
}

/* 操作说明 */
.instructions {
  background: #f8f9fa;
  padding: 16px;
  border-radius: 8px;
  border-left: 4px solid #4ecdc4;
}

.instructions p {
  margin: 0 0 8px 0;
  font-size: 13px;
  color: #6c757d;
  line-height: 1.5;
}

.instructions p:last-child {
  margin-bottom: 0;
}

/* 响应式设计 */
@media (max-width: 1400px) {
  .content-sidebar {
    width: 280px;
  }
}

@media (max-width: 1200px) {
  .page-content {
    flex-direction: column;
  }
  
  .content-sidebar {
    width: 100%;
    order: -1;
    max-height: 300px;
  }
  
  .controls-panel {
    position: relative;
    top: auto;
    right: auto;
    margin-bottom: 16px;
  }
  
  .node-info-panel {
    position: relative;
    bottom: auto;
    left: auto;
  }
}

@media (max-width: 768px) {
  .page-content {
    padding: 8px;
    gap: 8px;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .controls-panel {
    min-width: auto;
    width: 100%;
  }
  
  .node-info-panel {
    min-width: auto;
    width: 100%;
  }
}
</style>
