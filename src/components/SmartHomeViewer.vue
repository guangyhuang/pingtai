<template>
  <div class="smart-home-viewer">
    <div ref="viewerContainer" class="viewer-container"></div>
    
    <!-- 加载状态 -->
    <div class="loading-overlay" v-if="loading">
      <div class="loading-content">
        <a-spin size="large" />
        <div class="loading-text">{{ loadingText }}</div>
        <div class="loading-progress" v-if="loadingProgress > 0">
          <a-progress 
            :percent="loadingProgress" 
            size="small" 
            :show-text="false"
            stroke-color="linear-gradient(90deg, #4facfe 0%, #00f2fe 100%)"
          />
          <div class="progress-text">{{ Math.round(loadingProgress) }}%</div>
        </div>
      </div>
    </div>
    
    <!-- 3D控制面板 -->
    <div class="control-panel" v-if="!loading && model">
      <a-button-group size="small">
        <a-button @click="resetCamera" type="outline">
          <template #icon><icon-refresh /></template>
          重置视角
        </a-button>
        <a-button @click="toggleWireframe" type="outline">
          <template #icon><icon-eye /></template>
          {{ showWireframe ? '实体' : '线框' }}
        </a-button>
        <a-button @click="toggleAutoRotate" type="outline">
          <template #icon><icon-sync /></template>
          {{ autoRotate ? '停止' : '旋转' }}
        </a-button>
        <a-button @click="toggleAnimation" type="outline" v-if="animations.length > 0">
          <template #icon><icon-play-arrow v-if="!isAnimating" /><icon-pause v-else /></template>
          {{ isAnimating ? '暂停' : '播放' }}
        </a-button>
      </a-button-group>
    </div>
    
    <!-- 模型信息面板 - 暂时隐藏 -->
    <!-- <div class="info-panel" v-if="!loading && model">
      <a-button 
        @click="showModelInfo = !showModelInfo" 
        type="text" 
        size="small"
        class="info-toggle"
      >
        <template #icon><icon-info-circle /></template>
        模型信息
      </a-button>
      
      <div class="info-content" v-if="showModelInfo">
        <div class="info-item">
          <span class="info-label">顶点数:</span>
          <span class="info-value">{{ modelStats.vertices.toLocaleString() }}</span>
        </div>
        <div class="info-item">
          <span class="info-label">三角形:</span>
          <span class="info-value">{{ modelStats.triangles.toLocaleString() }}</span>
        </div>
        <div class="info-item">
          <span class="info-label">材质数:</span>
          <span class="info-value">{{ modelStats.materials }}</span>
        </div>
        <div class="info-item">
          <span class="info-label">贴图数:</span>
          <span class="info-value">{{ modelStats.textures }}</span>
        </div>
      </div>
    </div> -->
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { fbxModelCache } from '@/utils/fbxModelCache.js'
import {
  IconRefresh,
  IconEye,
  IconPlayArrow,
  IconPause,
  IconSync,
  IconInfoCircle
} from "@arco-design/web-vue/es/icon"

// 响应式状态
const viewerContainer = ref(null)
const loading = ref(true)
const loadingText = ref('初始化3D场景...')
const loadingProgress = ref(0)
const model = ref(null)
const showWireframe = ref(false)
const isAnimating = ref(false)
const autoRotate = ref(false)
const animations = ref([])
const showModelInfo = ref(false)
const modelStats = ref({ vertices: 0, triangles: 0, textures: 0, materials: 0 })

// Three.js 对象
let scene, camera, renderer, controls, clock
let animationId = null
let animationMixer = null
let currentAnimationAction = null

// 模型路径
const MODEL_PATH = '/smarthome.fbx'

// 初始化 Three.js 场景
const initThreeJS = async () => {
  loadingText.value = '初始化3D场景...'
  
  // 创建场景
  scene = new THREE.Scene()
  scene.background = new THREE.Color(0xf5f7fa)
  scene.fog = new THREE.Fog(0xf5f7fa, 50, 500)
  
  // 创建相机
  camera = new THREE.PerspectiveCamera(
    45,
    viewerContainer.value.clientWidth / viewerContainer.value.clientHeight,
    0.1,
    1000
  )
  camera.position.set(5, 5, 5)
  
  // 创建渲染器
  renderer = new THREE.WebGLRenderer({ 
    antialias: true, 
    alpha: true,
    powerPreference: "high-performance"
  })
  renderer.setSize(viewerContainer.value.clientWidth, viewerContainer.value.clientHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.0
  viewerContainer.value.appendChild(renderer.domElement)
  
  // 添加轨道控制器
  controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.05
  controls.screenSpacePanning = false
  controls.minDistance = 5
  controls.maxDistance = 100
  controls.maxPolarAngle = Math.PI * 0.8
  controls.autoRotate = false
  controls.autoRotateSpeed = 1.0
  
  // 添加光源
  setupLighting()
  
  // 时钟
  clock = new THREE.Clock()
  
  // 加载 FBX 模型
  await loadFBXModel()
  
  // 开始动画
  animate()
  
  // 窗口大小调整
  window.addEventListener('resize', onWindowResize)
}

// 设置光照
const setupLighting = () => {
  // 环境光
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
  scene.add(ambientLight)
  
  // 半球光
  const hemisphereLight = new THREE.HemisphereLight(0x87ceeb, 0x444444, 0.4)
  scene.add(hemisphereLight)
  
  // 主光源
  const mainLight = new THREE.DirectionalLight(0xffffff, 0.8)
  mainLight.position.set(20, 20, 20)
  mainLight.castShadow = true
  mainLight.shadow.mapSize.width = 2048
  mainLight.shadow.mapSize.height = 2048
  mainLight.shadow.camera.near = 0.1
  mainLight.shadow.camera.far = 200
  mainLight.shadow.camera.left = -50
  mainLight.shadow.camera.right = 50
  mainLight.shadow.camera.top = 50
  mainLight.shadow.camera.bottom = -50
  scene.add(mainLight)
  
  // 补光
  const fillLight = new THREE.DirectionalLight(0xffffff, 0.3)
  fillLight.position.set(-20, 10, -20)
  scene.add(fillLight)
}

// 加载 FBX 模型
const loadFBXModel = async () => {
  try {
    loadingText.value = '正在加载智能家居模型...'
    loadingProgress.value = 0
    
    const fbxModel = await fbxModelCache.loadModel(MODEL_PATH, {
      enableLOD: true,
      enableOptimization: true,
      enableCaching: true,
      onProgress: (percentage) => {
        loadingProgress.value = percentage
        loadingText.value = `加载模型中... ${Math.round(percentage)}%`
      }
    })
    
    // 设置模型
    model.value = fbxModel
    
    // 计算模型统计信息
    calculateModelStats(fbxModel)
    
    // 设置模型位置和缩放
    const box = new THREE.Box3().setFromObject(fbxModel)
    const center = box.getCenter(new THREE.Vector3())
    const size = box.getSize(new THREE.Vector3())
    
    console.log('模型边界框信息:', {
      center: center,
      size: size,
      min: box.min,
      max: box.max
    })
    
    // 居中模型
    fbxModel.position.x = -center.x
    fbxModel.position.y = -box.min.y
    fbxModel.position.z = -center.z
    
    // 自动缩放适配 - 降低缩放阈值
    const maxDim = Math.max(size.x, size.y, size.z)
    console.log('模型最大尺寸:', maxDim)
    
    if (maxDim > 10) {
      const scale = 10 / maxDim
      fbxModel.scale.setScalar(scale)
      console.log('应用缩放:', scale)
    } else if (maxDim < 1) {
      // 如果模型太小，放大它
      const scale = 2 / maxDim
      fbxModel.scale.setScalar(scale)
      console.log('放大小模型:', scale)
    }
    
    // 启用阴影
    fbxModel.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true
        child.receiveShadow = true
      }
    })
    
    // 检查动画
    if (fbxModel.animations && fbxModel.animations.length > 0) {
      animations.value = fbxModel.animations
      animationMixer = new THREE.AnimationMixer(fbxModel)
      
      // 播放第一个动画
      if (animations.value.length > 0) {
        currentAnimationAction = animationMixer.clipAction(animations.value[0])
        currentAnimationAction.play()
        isAnimating.value = true
      }
    }
    
    scene.add(fbxModel)
    
    // 调整相机位置 - 使用与resetCamera相同的逻辑
    const boundingSphere = box.getBoundingSphere(new THREE.Sphere())
    const distance = boundingSphere.radius * 2.5 // 使用与resetCamera相同的倍数
    
    console.log('相机调整信息:', {
      boundingSphereRadius: boundingSphere.radius,
      distance: distance,
      center: center
    })
    
    // 设置相机位置（与resetCamera保持一致）
    camera.position.set(distance, distance * 0.8, distance)
    camera.lookAt(center)
    controls.target.copy(center)
    controls.update()
    
    // 强制渲染一帧确保显示
    renderer.render(scene, camera)
    
    console.log('相机最终位置:', camera.position)
    console.log('相机目标:', controls.target)
    
    loadingText.value = '模型加载完成'
    
    // 延迟一帧后再次调整相机，确保所有渲染都完成
    requestAnimationFrame(() => {
      resetCamera()
    })
    
    setTimeout(() => {
      loading.value = false
    }, 500)
    
    console.log('智能家居模型加载成功', fbxModel)
    
  } catch (error) {
    console.error('模型加载失败:', error)
    loadingText.value = '模型加载失败，显示默认场景'
    
    // 创建默认场景
    createFallbackScene()
    
    setTimeout(() => {
      loading.value = false
    }, 1000)
  }
}

// 计算模型统计信息
const calculateModelStats = (model) => {
  let vertices = 0
  let triangles = 0
  let materials = 0
  let textures = 0
  const materialSet = new Set()
  const textureSet = new Set()
  
  model.traverse((child) => {
    if (child.isMesh) {
      if (child.geometry) {
        vertices += child.geometry.attributes.position.count
        if (child.geometry.index) {
          triangles += child.geometry.index.count / 3
        } else {
          triangles += child.geometry.attributes.position.count / 3
        }
      }
      
      if (child.material) {
        const materials = Array.isArray(child.material) ? child.material : [child.material]
        materials.forEach(material => {
          materialSet.add(material.uuid)
          
          // 统计贴图
          Object.keys(material).forEach(key => {
            if (material[key] && material[key].isTexture) {
              textureSet.add(material[key].uuid)
            }
          })
        })
      }
    }
  })
  
  modelStats.value = {
    vertices: Math.round(vertices),
    triangles: Math.round(triangles),
    materials: materialSet.size,
    textures: textureSet.size
  }
}

// 创建默认场景
const createFallbackScene = () => {
  // 创建一个简单的房屋模型
  const houseGroup = new THREE.Group()
  
  // 房屋主体
  const houseGeometry = new THREE.BoxGeometry(8, 6, 8)
  const houseMaterial = new THREE.MeshLambertMaterial({ color: 0xffffff })
  const house = new THREE.Mesh(houseGeometry, houseMaterial)
  house.position.y = 3
  house.castShadow = true
  house.receiveShadow = true
  houseGroup.add(house)
  
  // 屋顶
  const roofGeometry = new THREE.ConeGeometry(6, 3, 4)
  const roofMaterial = new THREE.MeshLambertMaterial({ color: 0xff6b6b })
  const roof = new THREE.Mesh(roofGeometry, roofMaterial)
  roof.position.y = 7.5
  roof.rotation.y = Math.PI / 4
  roof.castShadow = true
  houseGroup.add(roof)
  
  // 地面
  const groundGeometry = new THREE.PlaneGeometry(30, 30)
  const groundMaterial = new THREE.MeshLambertMaterial({ color: 0x4ecdc4 })
  const ground = new THREE.Mesh(groundGeometry, groundMaterial)
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  houseGroup.add(ground)
  
  scene.add(houseGroup)
  model.value = houseGroup
}

// 控制方法
const resetCamera = () => {
  if (model.value) {
    const box = new THREE.Box3().setFromObject(model.value)
    const center = box.getCenter(new THREE.Vector3())
    const boundingSphere = box.getBoundingSphere(new THREE.Sphere())
    const distance = boundingSphere.radius * 2.5
    
    camera.position.set(distance, distance * 0.8, distance)
    controls.target.copy(center)
    controls.update()
  }
}

const toggleWireframe = () => {
  showWireframe.value = !showWireframe.value
  
  if (model.value) {
    model.value.traverse((child) => {
      if (child.isMesh && child.material) {
        const materials = Array.isArray(child.material) ? child.material : [child.material]
        materials.forEach(material => {
          material.wireframe = showWireframe.value
        })
      }
    })
  }
}

const toggleAutoRotate = () => {
  autoRotate.value = !autoRotate.value
  controls.autoRotate = autoRotate.value
}

const toggleAnimation = () => {
  if (!animationMixer || !currentAnimationAction) return
  
  if (isAnimating.value) {
    currentAnimationAction.paused = true
    isAnimating.value = false
  } else {
    currentAnimationAction.paused = false
    isAnimating.value = true
  }
}

// 动画循环
const animate = () => {
  animationId = requestAnimationFrame(animate)
  
  const delta = clock.getDelta()
  
  // 更新动画混合器
  if (animationMixer) {
    animationMixer.update(delta)
  }
  
  // 更新控制器
  controls.update()
  
  // 渲染场景
  renderer.render(scene, camera)
}

// 窗口大小调整
const onWindowResize = () => {
  if (viewerContainer.value && camera && renderer) {
    camera.aspect = viewerContainer.value.clientWidth / viewerContainer.value.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(viewerContainer.value.clientWidth, viewerContainer.value.clientHeight)
  }
}

// 生命周期
onMounted(async () => {
  await initThreeJS()
})

onUnmounted(() => {
  // 清理动画
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  
  // 清理动画混合器
  if (animationMixer) {
    animationMixer.stopAllAction()
  }
  
  // 清理场景
  if (scene) {
    scene.traverse((child) => {
      if (child.isMesh) {
        if (child.geometry) child.geometry.dispose()
        if (child.material) {
          const materials = Array.isArray(child.material) ? child.material : [child.material]
          materials.forEach(material => material.dispose())
        }
      }
    })
    scene.clear()
  }
  
  // 清理渲染器
  if (renderer) {
    renderer.dispose()
  }
  
  // 清理控制器
  if (controls) {
    controls.dispose()
  }
  
  // 移除事件监听器
  window.removeEventListener('resize', onWindowResize)
})
</script>

<style scoped>
.smart-home-viewer {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 12px;
  overflow: hidden;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.viewer-container {
  width: 100%;
  height: 100%;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  z-index: 10;
}

.loading-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 40px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(79, 172, 254, 0.2);
  min-width: 300px;
}

.loading-text {
  color: #333;
  font-size: 14px;
  font-weight: 500;
  text-align: center;
}

.loading-progress {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.progress-text {
  color: #666;
  font-size: 12px;
  text-align: center;
}

.control-panel {
  position: absolute;
  top: 20px;
  right: 20px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border-radius: 8px;
  padding: 8px;
  border: 1px solid rgba(79, 172, 254, 0.2);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  z-index: 5;
}

.info-panel {
  position: absolute;
  bottom: 20px;
  left: 20px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border-radius: 8px;
  padding: 12px;
  border: 1px solid rgba(79, 172, 254, 0.2);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  min-width: 200px;
  z-index: 5;
}

.info-toggle {
  margin-bottom: 8px;
  color: #4facfe !important;
  font-weight: 500;
}

.info-content {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
}

.info-label {
  color: #666;
  font-weight: 500;
}

.info-value {
  color: #333;
  font-weight: 600;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .control-panel {
    top: 10px;
    right: 10px;
    left: 10px;
    display: flex;
    justify-content: center;
  }
  
  .info-panel {
    bottom: 10px;
    left: 10px;
    right: 10px;
    min-width: unset;
  }
  
  .loading-content {
    padding: 24px;
    min-width: 280px;
    margin: 20px;
  }
}

/* 动画效果 */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.control-panel,
.info-panel {
  animation: fadeIn 0.5s ease-out;
}
</style>
