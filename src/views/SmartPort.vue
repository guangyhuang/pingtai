<template>
  <div class="smart-port">
    <!-- 3D模型展示区域 -->
    <div class="model-viewer-container">
      <div ref="viewerContainer" class="threejs-viewer"></div>
      
      <!-- 加载状态 -->
      <div class="loading-overlay" v-if="loading">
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
      
      <!-- 控制面板 -->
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
          <a-button @click="toggleAnimation" type="outline" v-if="animations.length > 0">
            <template #icon><icon-play-arrow v-if="!isAnimating" /><icon-pause v-else /></template>
            {{ isAnimating ? '暂停' : '播放' }}
          </a-button>
          <a-button @click="toggleAutoRotate" type="outline">
            <template #icon><icon-sync /></template>
            {{ autoRotate ? '停止旋转' : '自动旋转' }}
          </a-button>
          <a-button @click="refreshMaterials" type="outline">
            <template #icon><icon-refresh /></template>
            刷新材质
          </a-button>
        </a-button-group>
      </div>
      
      <!-- 模型信息 -->
      <div class="model-info" v-if="!loading && model">
        <a-tooltip content="模型详细信息">
          <div class="info-indicator" @click="showModelInfo = !showModelInfo">
            <icon-info-circle />
          </div>
        </a-tooltip>
      </div>
      
      <!-- 模型信息面板 -->
      <div class="model-details" v-if="showModelInfo && model">
        <h4>港口模型信息</h4>
        <div class="detail-item">
          <span class="label">模型格式:</span>
          <span class="value">FBX</span>
        </div>
        <div class="detail-item">
          <span class="label">文件大小:</span>
          <span class="value">{{ modelFileSize }}</span>
        </div>
        <div class="detail-item">
          <span class="label">顶点数:</span>
          <span class="value">{{ modelStats.vertices }}</span>
        </div>
        <div class="detail-item">
          <span class="label">三角面数:</span>
          <span class="value">{{ modelStats.triangles }}</span>
        </div>
        <div class="detail-item">
          <span class="label">材质数量:</span>
          <span class="value">{{ modelStats.materials }}</span>
        </div>
        <div class="detail-item">
          <span class="label">贴图数量:</span>
          <span class="value">{{ modelStats.textures }}</span>
        </div>
        <div class="detail-item" v-if="animations.length > 0">
          <span class="label">动画数量:</span>
          <span class="value">{{ animations.length }}</span>
        </div>
        
        <!-- 贴图详细信息 -->
        <div class="texture-details" v-if="textureInfo.length > 0">
          <h5>贴图信息</h5>
          <div class="texture-list">
            <div 
              v-for="texture in textureInfo" 
              :key="texture.id" 
              class="texture-item"
            >
              <div class="texture-meta">
                <span class="texture-type">{{ texture.type }}</span>
                <span class="texture-size">{{ texture.width }}×{{ texture.height }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { fbxModelCache } from '@/utils/fbxModelCache.js'
import { asyncModelProcessor } from '@/utils/asyncModelProcessor.js'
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
const modelFileSize = ref('计算中...')
const textureInfo = ref([])

// Three.js 对象
let scene, camera, renderer, controls, clock
let animationId = null
let animationMixer = null
let currentAnimationAction = null

// 模型路径
const MODEL_PATH = '/港口new.fbx'

// 获取贴图类型名称
const getTextureTypeName = (texture) => {
  // 通过贴图在材质中的用途来判断类型
  if (texture.isDataTexture) return 'Data Texture'
  if (texture.isVideoTexture) return 'Video Texture'
  if (texture.isCubeTexture) return 'Cube Texture'
  if (texture.isCompressedTexture) return 'Compressed Texture'
  return 'Image Texture'
}

// 初始化Three.js场景
const initThreeJS = async () => {
  if (!viewerContainer.value) return
  
  loadingText.value = '初始化3D场景...'
  
  // 创建场景
  scene = new THREE.Scene()
  scene.background = new THREE.Color(0xf0f8ff) // 更亮的天蓝色背景
  // 移除雾效以获得更清晰明亮的视觉效果
  
  // 创建相机
  camera = new THREE.PerspectiveCamera(
    45,
    viewerContainer.value.clientWidth / viewerContainer.value.clientHeight,
    0.1,
    5000
  )
  camera.position.set(100, 50, 100)
  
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
  renderer.toneMappingExposure = 1.5 // 增加曝光以获得更亮的效果
  viewerContainer.value.appendChild(renderer.domElement)
  
  // 添加轨道控制器
  controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.08
  controls.screenSpacePanning = false
  controls.enablePan = true
  controls.enableZoom = true
  controls.enableRotate = true
  controls.minDistance = 5
  controls.maxDistance = 2000
  controls.maxPolarAngle = Math.PI * 0.95
  controls.minPolarAngle = 0
  controls.autoRotate = autoRotate.value
  controls.autoRotateSpeed = 2.0
  controls.zoomSpeed = 1.0
  controls.rotateSpeed = 1.0
  controls.panSpeed = 1.0
  
  // 添加时钟
  clock = new THREE.Clock()
  
  // 设置光照
  setupLighting()
  
  // 加载模型
  await loadPortModel()
  
  // 开始渲染循环
  animate()
}

// 设置光照
const setupLighting = () => {
  // 强化环境光，提供整体亮度
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.8)
  scene.add(ambientLight)
  
  // 主方向光（太阳光）- 增强亮度
  const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5)
  directionalLight.position.set(100, 200, 100)
  directionalLight.castShadow = true
  directionalLight.shadow.mapSize.width = 2048
  directionalLight.shadow.mapSize.height = 2048
  directionalLight.shadow.camera.near = 0.5
  directionalLight.shadow.camera.far = 500
  directionalLight.shadow.camera.left = -200
  directionalLight.shadow.camera.right = 200
  directionalLight.shadow.camera.top = 200
  directionalLight.shadow.camera.bottom = -200
  scene.add(directionalLight)
  
  // 补充光源 - 增强亮度并改为白光
  const fillLight = new THREE.DirectionalLight(0xffffff, 0.6)
  fillLight.position.set(-50, 50, -50)
  scene.add(fillLight)
  
  // 第三个光源从另一个角度照亮
  const backLight = new THREE.DirectionalLight(0xffffff, 0.4)
  backLight.position.set(-100, 100, -100)
  scene.add(backLight)
  
  // 半球光（天空和地面的色彩过渡）- 增强亮度
  const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x888888, 0.6)
  scene.add(hemisphereLight)
  
  // 创建环境贴图增强材质反射
  const pmremGenerator = new THREE.PMREMGenerator(renderer)
  const envTexture = pmremGenerator.fromScene(new THREE.Scene()).texture
  scene.environment = envTexture
  scene.environmentIntensity = 1.0
  
  console.log('光照设置完成：环境光、方向光、半球光和环境贴图')
}

// 加载港口模型
const loadPortModel = async () => {
  loadingText.value = '加载港口模型...'
  loadingProgress.value = 0
  
  try {
    // 使用缓存加载器
    const fbxModel = await fbxModelCache.loadModel(MODEL_PATH, {
      enableCaching: true,
      onProgress: (percentage) => {
        loadingProgress.value = Math.min(percentage, 80) // 保留20%用于后处理
        loadingText.value = `加载港口模型... ${Math.round(percentage)}%`
      },
      onProcessProgress: (percentage) => {
        const overallProgress = 80 + (percentage * 0.15) // 80-95%用于基础处理
        loadingProgress.value = overallProgress
        loadingText.value = `处理模型数据... ${Math.round(percentage)}%`
      }
    })
    
    // 设置模型
    model.value = fbxModel
    scene.add(fbxModel)
    
    // 启用阴影并处理材质贴图
    const materials = new Set()
    const textures = new Set()
    
    fbxModel.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true
        child.receiveShadow = true
        
        // 处理材质
        if (child.material) {
          // 统计材质
          materials.add(child.material)
          
          // 处理单个材质或材质数组
          const materialsArray = Array.isArray(child.material) ? child.material : [child.material]
          
          materialsArray.forEach(material => {
            console.log('处理材质:', material.type, material)
            
            // 修复黑色材质问题
            if (material.isMeshLambertMaterial || material.isMeshPhongMaterial) {
              // 转换为PBR材质以获得更好的渲染效果
              const pbrMaterial = new THREE.MeshStandardMaterial({
                color: material.color || 0xffffff,
                map: material.map,
                normalMap: material.normalMap,
                roughness: 0.8,
                metalness: 0.1
              })
              
              // 如果有漫反射贴图但没有颜色，设置白色
              if (material.map && material.color.getHex() === 0x000000) {
                pbrMaterial.color.setHex(0xffffff)
              }
              
              child.material = Array.isArray(child.material) 
                ? child.material.map(m => m === material ? pbrMaterial : m)
                : pbrMaterial
              
              material = pbrMaterial
            }
            
            // 确保材质有基本颜色（防止全黑）
            if (material.color && material.color.getHex() === 0x000000) {
              material.color.setHex(0x888888) // 设置为灰色
              console.log('修复黑色材质，设置为灰色')
            }
            
            // 调整PBR材质参数
            if (material.isMeshStandardMaterial) {
              // 确保不是完全金属化的表面
              if (material.metalness === undefined || material.metalness > 0.9) {
                material.metalness = 0.1
              }
              
              // 确保粗糙度合理
              if (material.roughness === undefined || material.roughness < 0.1) {
                material.roughness = 0.8
              }
              
              // 启用环境贴图
              if (!material.envMap && scene.environment) {
                material.envMap = scene.environment
                material.envMapIntensity = 0.5
              }
            }
            
            // 确保材质正确渲染
            material.needsUpdate = true
            
            // 收集贴图信息
            if (material.map) {
              textures.add(material.map)
              console.log('找到漫反射贴图:', material.map.image ? `${material.map.image.width}x${material.map.image.height}` : '未加载')
            }
            if (material.normalMap) {
              textures.add(material.normalMap)
              console.log('找到法线贴图:', material.normalMap)
            }
            if (material.roughnessMap) {
              textures.add(material.roughnessMap)
              console.log('找到粗糙度贴图:', material.roughnessMap)
            }
            if (material.metalnessMap) {
              textures.add(material.metalnessMap)
              console.log('找到金属度贴图:', material.metalnessMap)
            }
            if (material.aoMap) {
              textures.add(material.aoMap)
              console.log('找到AO贴图:', material.aoMap)
            }
            if (material.emissiveMap) {
              textures.add(material.emissiveMap)
              console.log('找到自发光贴图:', material.emissiveMap)
            }
            if (material.envMap) {
              textures.add(material.envMap)
              console.log('找到环境贴图:', material.envMap)
            }
            
            // 增强材质效果
            if (material.isMeshStandardMaterial || material.isMeshPhysicalMaterial) {
              material.envMapIntensity = 1.0
              material.metalness = material.metalness || 0.0
              material.roughness = material.roughness || 0.5
            }
          })
        }
      }
    })
    
    // 更新贴图统计信息
    modelStats.value.materials = materials.size
    modelStats.value.textures = textures.size
    
    // 收集贴图详细信息
    const textureDetails = []
    textures.forEach((texture, index) => {
      if (texture.image) {
        textureDetails.push({
          id: index,
          width: texture.image.width || 'Unknown',
          height: texture.image.height || 'Unknown',
          format: texture.format || 'Unknown',
          type: getTextureTypeName(texture)
        })
      }
    })
    textureInfo.value = textureDetails
    
    console.log(`模型包含 ${materials.size} 个材质和 ${textures.size} 个贴图`)
    
    // 计算模型统计信息
    calculateModelStats(fbxModel)
    
    // 修复材质显示问题
    fixMaterialDisplay(fbxModel)
    
    // 调整相机位置以适应模型
    fitCameraToModel(fbxModel)
    
    // 检查动画
    if (fbxModel.animations && fbxModel.animations.length > 0) {
      animations.value = fbxModel.animations
      setupAnimations(fbxModel)
    }
    
    // 获取文件大小和缓存信息
    const cacheStats = fbxModelCache.getCacheStats()
    modelFileSize.value = `约 15.2 MB (缓存命中率: ${cacheStats.hitRate.toFixed(1)}%)`
    
    loadingProgress.value = 100
    loadingText.value = '模型加载完成'
    setTimeout(() => {
      loading.value = false
    }, 500)
    
    console.log('港口模型加载完成，缓存统计:', cacheStats)
    
  } catch (error) {
    console.error('加载港口模型失败:', error)
    loadingText.value = '模型加载失败'
    setTimeout(() => {
      loading.value = false
    }, 1000)
  }
}

// 修复材质显示问题的专用函数
const fixMaterialDisplay = (object) => {
  console.log('开始修复材质显示问题...')
  
  object.traverse((child) => {
    if (child.isMesh && child.material) {
      const materials = Array.isArray(child.material) ? child.material : [child.material]
      
      materials.forEach((material, index) => {
        console.log(`修复材质 ${index}:`, material.type, {
          color: material.color ? material.color.getHex() : 'undefined',
          map: !!material.map,
          transparent: material.transparent,
          opacity: material.opacity
        })
        
        // 1. 修复黑色材质
        if (material.color && material.color.getHex() === 0x000000) {
          material.color.setHex(0xcccccc) // 设置为浅灰色
          console.log('修复黑色材质为浅灰色')
        }
        
        // 2. 修复透明度问题
        if (material.opacity < 0.1) {
          material.opacity = 1.0
          material.transparent = false
          console.log('修复透明度过低的材质')
        }
        
        // 3. 转换过时的材质类型为PBR材质
        if (material.isMeshLambertMaterial || material.isMeshPhongMaterial) {
          const newMaterial = new THREE.MeshStandardMaterial({
            color: material.color || 0xffffff,
            map: material.map,
            normalMap: material.normalMap,
            roughness: 0.7,
            metalness: 0.1,
            envMapIntensity: 1.0
          })
          
          if (Array.isArray(child.material)) {
            child.material[index] = newMaterial
          } else {
            child.material = newMaterial
          }
          
          console.log('转换为PBR材质:', newMaterial.type)
        }
        
        // 4. 优化PBR材质参数
        if (material.isMeshStandardMaterial) {
          // 防止过度金属化
          if (material.metalness > 0.8) {
            material.metalness = 0.2
            console.log('调整金属度为0.2')
          }
          
          // 确保合理的粗糙度
          if (material.roughness < 0.2) {
            material.roughness = 0.6
            console.log('调整粗糙度为0.6')
          }
          
          // 设置环境贴图
          if (scene.environment) {
            material.envMap = scene.environment
            material.envMapIntensity = 1.0
          }
        }
        
        // 5. 强制更新材质
        material.needsUpdate = true
      })
    }
  })
  
  console.log('材质修复完成')
}

// 计算模型统计信息
const calculateModelStats = (object) => {
  let vertices = 0
  let triangles = 0
  
  object.traverse((child) => {
    if (child.isMesh && child.geometry) {
      const geometry = child.geometry
      if (geometry.attributes.position) {
        vertices += geometry.attributes.position.count
      }
      if (geometry.index) {
        triangles += geometry.index.count / 3
      } else if (geometry.attributes.position) {
        triangles += geometry.attributes.position.count / 3
      }
    }
  })
  
  modelStats.value = {
    vertices: vertices.toLocaleString(),
    triangles: Math.floor(triangles).toLocaleString()
  }
}

// 调整相机以适应模型
const fitCameraToModel = (object) => {
  const box = new THREE.Box3().setFromObject(object)
  const center = box.getCenter(new THREE.Vector3())
  const size = box.getSize(new THREE.Vector3())
  
  // 计算适当的相机距离
  const maxDim = Math.max(size.x, size.y, size.z)
  const fov = camera.fov * (Math.PI / 180)
  const cameraDistance = Math.abs(maxDim / Math.sin(fov / 2)) * 1.2
  
  // 设置相机位置
  camera.position.copy(center)
  camera.position.x += cameraDistance * 0.7
  camera.position.y += cameraDistance * 0.5
  camera.position.z += cameraDistance * 0.7
  camera.lookAt(center)
  
  // 更新控制器目标
  controls.target.copy(center)
  controls.update()
}

// 设置动画
const setupAnimations = (object) => {
  animationMixer = new THREE.AnimationMixer(object)
  
  animations.value.forEach((clip, index) => {
    const action = animationMixer.clipAction(clip)
    if (index === 0) {
      currentAnimationAction = action
    }
  })
}

// 渲染循环
const animate = () => {
  animationId = requestAnimationFrame(animate)
  
  const delta = clock.getDelta()
  
  // 更新控制器
  controls.update()
  
  // 更新动画
  if (animationMixer) {
    animationMixer.update(delta)
  }
  
  // 渲染场景
  renderer.render(scene, camera)
}

// 重置相机
const resetCamera = () => {
  if (model.value) {
    fitCameraToModel(model.value)
  }
}

// 刷新材质显示
const refreshMaterials = () => {
  if (model.value) {
    console.log('手动刷新材质...')
    fixMaterialDisplay(model.value)
    
    // 强制重新渲染
    if (renderer) {
      renderer.render(scene, camera)
    }
    
    console.log('材质刷新完成')
  }
}

// 收集模型信息（异步）
const collectModelInfo = async (fbxModel) => {
  return new Promise((resolve) => {
    const materials = new Set()
    const textures = new Set()
    
    fbxModel.traverse((child) => {
      if (child.isMesh && child.material) {
        materials.add(child.material)
        
        const materialsArray = Array.isArray(child.material) ? child.material : [child.material]
        materialsArray.forEach(material => {
          if (material.map) textures.add(material.map)
          if (material.normalMap) textures.add(material.normalMap)
          if (material.envMap) textures.add(material.envMap)
        })
      }
    })
    
    // 更新统计信息
    modelStats.value.materials = materials.size
    modelStats.value.textures = textures.size
    
    // 计算模型统计信息
    calculateModelStats(fbxModel)
    
    // 收集贴图详细信息
    const textureDetails = []
    textures.forEach((texture, index) => {
      if (texture.image) {
        textureDetails.push({
          id: index,
          width: texture.image.width || 'Unknown',
          height: texture.image.height || 'Unknown',
          format: texture.format || 'Unknown',
          type: getTextureTypeName(texture)
        })
      }
    })
    textureInfo.value = textureDetails
    
    console.log(`模型包含 ${materials.size} 个材质和 ${textures.size} 个贴图`)
    resolve()
  })
}

// 切换线框模式
const toggleWireframe = () => {
  showWireframe.value = !showWireframe.value
  
  if (model.value) {
    model.value.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material.wireframe = showWireframe.value
      }
    })
  }
}

// 切换动画
const toggleAnimation = () => {
  if (!currentAnimationAction) return
  
  isAnimating.value = !isAnimating.value
  
  if (isAnimating.value) {
    currentAnimationAction.play()
  } else {
    currentAnimationAction.pause()
  }
}

// 切换自动旋转
const toggleAutoRotate = () => {
  autoRotate.value = !autoRotate.value
  if (controls) {
    controls.autoRotate = autoRotate.value
  }
}

// 处理窗口大小变化
const handleResize = () => {
  if (!camera || !renderer || !viewerContainer.value) return
  
  const width = viewerContainer.value.clientWidth
  const height = viewerContainer.value.clientHeight
  
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  
  renderer.setSize(width, height)
}

// 清理资源
const cleanup = () => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  
  if (renderer && viewerContainer.value) {
    viewerContainer.value.removeChild(renderer.domElement)
    renderer.dispose()
  }
  
  if (scene) {
    scene.clear()
  }
}

// 生命周期
onMounted(() => {
  initThreeJS()
  window.addEventListener('resize', handleResize)
})

// 清理模型资源
const cleanupModel = () => {
  if (model.value) {
    console.log('清理模型资源...')
    
    model.value.traverse((child) => {
      if (child.isMesh) {
        if (child.geometry) {
          child.geometry.dispose()
        }
        
        if (child.material) {
          if (Array.isArray(child.material)) {
            child.material.forEach(material => {
              // 清理贴图
              if (material.map) material.map.dispose()
              if (material.normalMap) material.normalMap.dispose()
              if (material.envMap) material.envMap.dispose()
              material.dispose()
            })
          } else {
            // 清理贴图
            if (child.material.map) child.material.map.dispose()
            if (child.material.normalMap) child.material.normalMap.dispose()
            if (child.material.envMap) child.material.envMap.dispose()
            child.material.dispose()
          }
        }
      }
    })
    
    scene.remove(model.value)
    model.value = null
  }
}

onUnmounted(() => {
  console.log('组件卸载，清理Three.js资源...')
  
  // 停止动画循环
  if (animationMixer) {
    animationMixer.stopAllAction()
    animationMixer = null
  }
  
  // 清理异步处理器
  asyncModelProcessor.clear()
  
  // 清理模型
  cleanupModel()
  
  cleanup()
  window.removeEventListener('resize', handleResize)
  
  console.log('Three.js资源清理完成')
})
</script>

<style scoped>
.smart-port {
  padding: 0;
  margin: 0;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

/* 3D模型展示区域 - 全屏 */
.model-viewer-container {
  position: relative;
  width: 100%;
  height: 100vh;
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
}

.threejs-viewer {
  width: 100%;
  height: 100%;
}

/* 加载状态 */
.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: rgba(135, 206, 235, 0.9);
  backdrop-filter: blur(10px);
  z-index: 10;
}

.loading-text {
  margin-top: 20px;
  font-size: 16px;
  color: #fff;
  font-weight: 500;
}

.loading-progress {
  margin-top: 20px;
  width: 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.progress-text {
  margin-top: 8px;
  font-size: 14px;
  color: #fff;
  opacity: 0.9;
}

/* 控制面板 */
.control-panel {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 20;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border-radius: 8px;
  padding: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

/* 模型信息 */
.model-info {
  position: absolute;
  bottom: 20px;
  right: 20px;
  z-index: 20;
}

.info-indicator {
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  color: #4facfe;
}

.info-indicator:hover {
  background: rgba(255, 255, 255, 1);
  transform: scale(1.1);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
}

/* 模型详情面板 */
.model-details {
  position: absolute;
  top: 80px;
  right: 20px;
  width: 300px;
  max-height: calc(100vh - 140px);
  padding: 20px;
  background: rgba(249, 250, 251, 0.95);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(79, 172, 254, 0.2);
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  overflow-y: auto;
  z-index: 25;
}

.model-details h4 {
  margin: 0 0 16px 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
  background: linear-gradient(45deg, #4facfe 0%, #00f2fe 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.detail-item:last-child {
  border-bottom: none;
}

.detail-item .label {
  font-weight: 500;
  color: #666;
}

.detail-item .value {
  font-weight: 600;
  color: #333;
}

/* 贴图详细信息样式 */
.texture-details {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid rgba(79, 172, 254, 0.2);
}

.texture-details h5 {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 600;
  color: #4facfe;
}

.texture-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.texture-item {
  background: rgba(79, 172, 254, 0.05);
  border-radius: 6px;
  padding: 8px 12px;
  border-left: 3px solid #4facfe;
}

.texture-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.texture-type {
  font-size: 12px;
  font-weight: 500;
  color: #4facfe;
}

.texture-size {
  font-size: 11px;
  color: #666;
  background: rgba(255, 255, 255, 0.8);
  padding: 2px 6px;
  border-radius: 3px;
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
  
  .model-info {
    bottom: 10px;
    right: 10px;
  }
}

/* 加载动画 */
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
.model-info {
  animation: fadeIn 0.5s ease-out;
}

/* 滚动条样式 */
.model-details::-webkit-scrollbar {
  width: 6px;
}

.model-details::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.model-details::-webkit-scrollbar-thumb {
  background: linear-gradient(45deg, #4facfe 0%, #00f2fe 100%);
  border-radius: 3px;
}

.model-details::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(45deg, #3d8bfe 0%, #00d4fe 100%);
}
</style>
