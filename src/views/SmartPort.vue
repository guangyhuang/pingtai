<template>
  <div class="smart-port-page">
    <div class="page-header">
      <h2>智慧港口</h2>
      <p>港口运营数据监控与3D可视化</p>
    </div>

    <div class="page-content">
      <!-- 左侧面板 -->
      <div class="left-panel">
        <!-- 码头泊位管理 -->
        <div class="chart-card">
          <div class="card-header">码头泊位管理</div>
          <div class="chart-content">
            <div class="berth-table">
              <div class="table-header">
                <span class="col">入港时间</span>
                <span class="col">入港编号</span>
              </div>
              <div class="table-row" v-for="i in 5" :key="i">
                <span class="col">2025-09-01 17:37</span>
                <span class="col">127653AAA</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 本月船舶到港情况 -->
        <div class="chart-card">
          <div class="card-header">本月船舶到港情况</div>
          <div class="chart-content">
            <div class="arrival-summary">
              <div class="summary-text">今日共计到港</div>
              <div class="summary-number">51112</div>
            </div>
            <div class="ship-table">
              <div class="table-header">
                <span class="col">国家/地区</span>
                <span class="col">起运港</span>
                <span class="col">到达港</span>
              </div>
              <div class="table-row" v-for="i in 4" :key="i">
                <span class="col">英国/伦敦</span>
                <span class="col">伦敦</span>
                <span class="col">宁波</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 中间3D模型区域 -->
      <div class="center-panel">
        <div class="model-container">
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
              <div class="progress-text">
                {{ Math.round(loadingProgress) }}%
              </div>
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
                {{ showWireframe ? "实体" : "线框" }}
              </a-button>
              <a-button
                @click="toggleAnimation"
                type="outline"
                v-if="animations.length > 0"
              >
                <template #icon
                  ><icon-play-arrow v-if="!isAnimating" /><icon-pause v-else
                /></template>
                {{ isAnimating ? "暂停" : "播放" }}
              </a-button>
              <a-button @click="toggleAutoRotate" type="outline">
                <template #icon><icon-sync /></template>
                {{ autoRotate ? "停止旋转" : "自动旋转" }}
              </a-button>
            </a-button-group>
          </div>
        </div>
      </div>

      <!-- 右侧面板 -->
      <div class="right-panel">
        <!-- 局部监控 -->
        <div class="chart-card">
          <div class="card-header">局部监控</div>
          <div class="chart-content">
            <div class="monitor-grid">
              <div class="monitor-item" v-for="i in 12" :key="i">
                <div class="monitor-icon">📹</div>
                <div class="monitor-label">XXX区域</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 港口起重机情况 -->
        <div class="chart-card">
          <div class="card-header">港口起重机情况</div>
          <div class="chart-content">
            <div class="crane-controls">
              <a-button size="small" type="outline" class="crane-btn"
                >XX起重机</a-button
              >
              <a-button size="small" type="outline" class="crane-btn"
                >XX起重机</a-button
              >
            </div>
            <div class="crane-table">
              <div class="table-header">
                <span class="col">起重机编号</span>
                <span class="col">吊件数量</span>
                <span class="col">较昨日</span>
              </div>
              <div class="table-row" v-for="i in 3" :key="i">
                <span class="col">HM001</span>
                <span class="col">{{ 120 + i * 15 }}</span>
                <span
                  class="col"
                  :class="i % 2 === 0 ? 'positive' : 'negative'"
                >
                  {{ i % 2 === 0 ? "+" : "-" }}{{ 45.123 + i * 5 }}%
                  {{ i % 2 === 0 ? "↑" : "↓" }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- 本月吞吐情况 -->
        <div class="chart-card">
          <div class="card-header">本月吞吐情况</div>
          <div class="chart-content">
            <div class="chart-container">
              <v-chart :option="throughputOption" style="height: 100%" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from "vue";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { fbxModelCache } from "@/utils/fbxModelCache.js";
import { asyncModelProcessor } from "@/utils/asyncModelProcessor.js";
import VChart from "vue-echarts";
import { use, graphic } from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { LineChart } from "echarts/charts";
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
} from "echarts/components";
import {
  IconRefresh,
  IconEye,
  IconPlayArrow,
  IconPause,
  IconSync,
} from "@arco-design/web-vue/es/icon";

use([
  CanvasRenderer,
  LineChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
]);

// 响应式状态
const viewerContainer = ref(null);
const loading = ref(true);
const loadingText = ref("初始化3D场景...");
const loadingProgress = ref(0);
const model = ref(null);
const showWireframe = ref(false);
const isAnimating = ref(false);
const autoRotate = ref(false);
const animations = ref([]);

// 吞吐情况图表配置
const throughputOption = ref({
  grid: { top: 20, bottom: 30, left: 35, right: 10 },
  xAxis: {
    type: "category",
    data: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"],
    axisTick: { show: false },
    axisLabel: { color: "#8aa1c1" },
  },
  yAxis: {
    type: "value",
    splitLine: { lineStyle: { type: "dashed", color: "#e6f0ff" } },
    axisLabel: { color: "#8aa1c1" },
  },
  series: [
    {
      name: "出港",
      type: "line",
      data: [65, 48, 55, 42, 70, 58, 36, 49, 75, 62, 68, 72],
      itemStyle: {
        color: "#3a8ee6",
      },
      lineStyle: {
        color: "#3a8ee6",
        width: 3,
      },
      smooth: true,
    },
    {
      name: "入港",
      type: "line",
      data: [48, 35, 42, 28, 53, 40, 22, 31, 58, 45, 52, 48],
      itemStyle: {
        color: "#52a8ff",
      },
      lineStyle: {
        color: "#52a8ff",
        width: 3,
      },
      smooth: true,
    },
  ],
});

// Three.js 对象
let scene, camera, renderer, controls, clock;
let animationId = null;
let animationMixer = null;
let currentAnimationAction = null;

// 模型路径
const MODEL_PATH = "/港口new.fbx";

// 初始化Three.js场景
const initThreeJS = async () => {
  if (!viewerContainer.value) return;

  loadingText.value = "初始化3D场景...";

  // 创建场景
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf0f8ff);

  // 创建相机
  camera = new THREE.PerspectiveCamera(
    45,
    viewerContainer.value.clientWidth / viewerContainer.value.clientHeight,
    0.1,
    5000
  );
  camera.position.set(100, 50, 100);

  // 创建渲染器
  renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setSize(
    viewerContainer.value.clientWidth,
    viewerContainer.value.clientHeight
  );
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.5;
  viewerContainer.value.appendChild(renderer.domElement);

  // 添加轨道控制器
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.screenSpacePanning = false;
  controls.enablePan = true;
  controls.enableZoom = true;
  controls.enableRotate = true;
  controls.minDistance = 5;
  controls.maxDistance = 2000;
  controls.maxPolarAngle = Math.PI * 0.95;
  controls.minPolarAngle = 0;
  controls.autoRotate = autoRotate.value;
  controls.autoRotateSpeed = 2.0;
  controls.zoomSpeed = 1.0;
  controls.rotateSpeed = 1.0;
  controls.panSpeed = 1.0;

  // 添加时钟
  clock = new THREE.Clock();

  // 设置光照
  setupLighting();

  // 加载模型
  await loadPortModel();

  // 开始渲染循环
  animate();
};

// 设置光照
const setupLighting = () => {
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
  directionalLight.position.set(100, 200, 100);
  directionalLight.castShadow = true;
  directionalLight.shadow.mapSize.width = 2048;
  directionalLight.shadow.mapSize.height = 2048;
  directionalLight.shadow.camera.near = 0.5;
  directionalLight.shadow.camera.far = 500;
  directionalLight.shadow.camera.left = -200;
  directionalLight.shadow.camera.right = 200;
  directionalLight.shadow.camera.top = 200;
  directionalLight.shadow.camera.bottom = -200;
  scene.add(directionalLight);

  const fillLight = new THREE.DirectionalLight(0xffffff, 0.6);
  fillLight.position.set(-50, 50, -50);
  scene.add(fillLight);

  const backLight = new THREE.DirectionalLight(0xffffff, 0.4);
  backLight.position.set(-100, 100, -100);
  scene.add(backLight);

  const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x888888, 0.6);
  scene.add(hemisphereLight);

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTexture = pmremGenerator.fromScene(new THREE.Scene()).texture;
  scene.environment = envTexture;
  scene.environmentIntensity = 1.0;
};

// 加载港口模型
const loadPortModel = async () => {
  loadingText.value = "加载港口模型...";
  loadingProgress.value = 0;

  try {
    const fbxModel = await fbxModelCache.loadModel(MODEL_PATH, {
      enableCaching: true,
      onProgress: (percentage) => {
        loadingProgress.value = Math.min(percentage, 80);
        loadingText.value = `加载港口模型... ${Math.round(percentage)}%`;
      },
      onProcessProgress: (percentage) => {
        const overallProgress = 80 + percentage * 0.15;
        loadingProgress.value = overallProgress;
        loadingText.value = `处理模型数据... ${Math.round(percentage)}%`;
      },
    });

    model.value = fbxModel;
    scene.add(fbxModel);

    // 启用阴影并处理材质
    fbxModel.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;

        if (child.material) {
          const materialsArray = Array.isArray(child.material)
            ? child.material
            : [child.material];

          materialsArray.forEach((material) => {
            if (
              material.isMeshLambertMaterial ||
              material.isMeshPhongMaterial
            ) {
              const pbrMaterial = new THREE.MeshStandardMaterial({
                color: material.color || 0xffffff,
                map: material.map,
                normalMap: material.normalMap,
                roughness: 0.8,
                metalness: 0.1,
              });

              if (material.map && material.color.getHex() === 0x000000) {
                pbrMaterial.color.setHex(0xffffff);
              }

              child.material = Array.isArray(child.material)
                ? child.material.map((m) => (m === material ? pbrMaterial : m))
                : pbrMaterial;

              material = pbrMaterial;
            }

            if (material.color && material.color.getHex() === 0x000000) {
              material.color.setHex(0x888888);
            }

            if (material.isMeshStandardMaterial) {
              if (
                material.metalness === undefined ||
                material.metalness > 0.9
              ) {
                material.metalness = 0.1;
              }

              if (
                material.roughness === undefined ||
                material.roughness < 0.1
              ) {
                material.roughness = 0.8;
              }

              if (!material.envMap && scene.environment) {
                material.envMap = scene.environment;
                material.envMapIntensity = 0.5;
              }
            }

            material.needsUpdate = true;
          });
        }
      }
    });

    // 调整相机位置以适应模型
    fitCameraToModel(fbxModel);

    // 检查动画
    if (fbxModel.animations && fbxModel.animations.length > 0) {
      animations.value = fbxModel.animations;
      setupAnimations(fbxModel);
    }

    loadingProgress.value = 100;
    loadingText.value = "模型加载完成";
    setTimeout(() => {
      loading.value = false;
    }, 500);
  } catch (error) {
    console.error("加载港口模型失败:", error);
    loadingText.value = "模型加载失败";
    setTimeout(() => {
      loading.value = false;
    }, 1000);
  }
};

// 调整相机以适应模型
const fitCameraToModel = (object) => {
  const box = new THREE.Box3().setFromObject(object);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());

  const maxDim = Math.max(size.x, size.y, size.z);
  const fov = camera.fov * (Math.PI / 180);
  const cameraDistance = Math.abs(maxDim / Math.sin(fov / 2)) * 1.2;

  camera.position.copy(center);
  camera.position.x += cameraDistance * 0.7;
  camera.position.y += cameraDistance * 0.5;
  camera.position.z += cameraDistance * 0.7;
  camera.lookAt(center);

  controls.target.copy(center);
  controls.update();
};

// 设置动画
const setupAnimations = (object) => {
  animationMixer = new THREE.AnimationMixer(object);

  animations.value.forEach((clip, index) => {
    const action = animationMixer.clipAction(clip);
    if (index === 0) {
      currentAnimationAction = action;
    }
  });
};

// 渲染循环
const animate = () => {
  animationId = requestAnimationFrame(animate);

  const delta = clock.getDelta();

  controls.update();

  if (animationMixer) {
    animationMixer.update(delta);
  }

  renderer.render(scene, camera);
};

// 重置相机
const resetCamera = () => {
  if (model.value) {
    fitCameraToModel(model.value);
  }
};

// 切换线框模式
const toggleWireframe = () => {
  showWireframe.value = !showWireframe.value;

  if (model.value) {
    model.value.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material.wireframe = showWireframe.value;
      }
    });
  }
};

// 切换动画
const toggleAnimation = () => {
  if (!currentAnimationAction) return;

  isAnimating.value = !isAnimating.value;

  if (isAnimating.value) {
    currentAnimationAction.play();
  } else {
    currentAnimationAction.pause();
  }
};

// 切换自动旋转
const toggleAutoRotate = () => {
  autoRotate.value = !autoRotate.value;
  if (controls) {
    controls.autoRotate = autoRotate.value;
  }
};

// 处理窗口大小变化
const handleResize = () => {
  if (!camera || !renderer || !viewerContainer.value) return;

  const width = viewerContainer.value.clientWidth;
  const height = viewerContainer.value.clientHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
};

// 清理资源
const cleanup = () => {
  if (animationId) {
    cancelAnimationFrame(animationId);
  }

  if (renderer && viewerContainer.value) {
    viewerContainer.value.removeChild(renderer.domElement);
    renderer.dispose();
  }

  if (scene) {
    scene.clear();
  }
};

// 生命周期
onMounted(async () => {
  await nextTick();
  initThreeJS();
  window.addEventListener("resize", handleResize);
});

onUnmounted(() => {
  if (animationMixer) {
    animationMixer.stopAllAction();
    animationMixer = null;
  }

  asyncModelProcessor.clear();

  cleanup();
  window.removeEventListener("resize", handleResize);
});
</script>

<style scoped>
.smart-port-page {
  width: 100%;
  height: 100vh;
  background: linear-gradient(to bottom, #eef5ff, #ffffff);
  color: #333;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  font-family: "Microsoft YaHei", sans-serif;
}

.page-header {
  height: 60px;
  text-align: center;
}

.page-header h2 {
  margin: 0;
  font-size: 2.5rem;
  font-weight: bold;
  padding: 10px 0;
  background: linear-gradient(90deg, #4facfe 0%, #00f2fe 100%);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: 0 0 10px rgba(79, 172, 254, 0.5);
}

.page-content {
  height: 85%;
  display: flex;
  gap: 20px;
  min-height: 0;
}

.left-panel,
.right-panel {
  flex: 0 0 25%;
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.left-panel .chart-card,
.right-panel .chart-card {
  flex: 1 1 0;
  min-height: 0;
}

.center-panel {
  flex: 1 1 50%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page-content > .left-panel,
.page-content > .right-panel,
.page-content > .center-panel {
  align-self: stretch;
}

.model-container {
  flex-grow: 1;

  border-radius: 16px;
  overflow: hidden;
  position: relative;
  border: 2px solid rgba(144, 202, 249, 0.3); 
  box-shadow: 0 12px 40px rgba(25, 118, 210, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

.threejs-viewer {
  width: 100%;
  height: 100%;
}

.chart-card {
  background-color: #f8f9fa;
  border: 1px solid #dce8f5;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
}

.card-header {
  margin-bottom: 15px;
  padding: 8px 16px;
  background: linear-gradient(
    135deg,
    rgba(144, 202, 249, 0.1) 0%,
    rgba(187, 222, 251, 0.1) 100%
  );
  border-radius: 12px;
  font-size: 1.1rem;
  font-weight: bold;
  color: #1976d2;
  text-shadow: 0 1px 2px rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(144, 202, 249, 0.2);
  position: relative;
}

.card-header::before {
  content: "";
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 60%;
  background: linear-gradient(180deg, #1976d2 0%, #42a5f5 100%);
  border-radius: 0 2px 2px 0;
}

.chart-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

/* 表格样式 */
.berth-table,
.ship-table,
.crane-table {
  flex: 1;
  display: flex;
  flex-direction: column;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid rgba(144, 202, 249, 0.2);
}

.table-header,
.table-row {
  display: flex;
  padding: 12px 8px;
  border-bottom: 1px solid rgba(144, 202, 249, 0.1);
  transition: background-color 0.2s ease;
}

.table-header {
  font-weight: bold;
  color: #1976d2;
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
  border-bottom: 2px solid #90caf9;
  margin-bottom: 0;
  font-size: 13px;
}

.table-row:nth-child(odd) {
  background-color: rgba(255, 255, 255, 0.8);
}

.table-row:nth-child(even) {
  background-color: rgba(227, 242, 253, 0.4);
}

.table-row:hover {
  background-color: rgba(144, 202, 249, 0.1);
  transform: scale(1.01);
  transition: all 0.2s ease;
}

.table-row:last-child {
  border-bottom: none;
}

.col {
  flex: 1;
  text-align: center;
  font-size: 12px;
  padding: 0 4px;
}

/* 到港情况摘要 */
.arrival-summary {
  text-align: center;
  margin-bottom: 20px;
  padding: 24px;
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
  border-radius: 16px;
  border: 1px solid rgba(144, 202, 249, 0.3);
  box-shadow: 0 8px 24px rgba(144, 202, 249, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
  position: relative;
  overflow: hidden;
}

.arrival-summary::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #1976d2 0%, #42a5f5 50%, #90caf9 100%);
  border-radius: 16px 16px 0 0;
}

.summary-text {
  font-size: 14px;
  color: #666;
  margin-bottom: 10px;
}

.summary-number {
  font-size: 32px;
  font-weight: bold;
  color: #3a8ee6;
}

/* 监控网格 */
.monitor-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  flex: 1;
  padding: 4px;
}

.monitor-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 8px 4px;
  min-height: 60px;
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.9) 0%,
    rgba(227, 242, 253, 0.8) 100%
  );
  border-radius: 8px;
  border: 1px solid rgba(144, 202, 249, 0.2);
  box-shadow: 0 2px 8px rgba(144, 202, 249, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.monitor-item::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, #1976d2 0%, #42a5f5 100%);
  border-radius: 8px 8px 0 0;
}

.monitor-item:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 16px rgba(144, 202, 249, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
  border-color: rgba(144, 202, 249, 0.4);
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.95) 0%,
    rgba(227, 242, 253, 0.9) 100%
  );
}

.monitor-icon {
  font-size: 18px;
  margin-bottom: 4px;
  line-height: 1;
}

.monitor-label {
  font-size: 9px;
  color: #666;
  text-align: center;
  line-height: 1;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 起重机控制 */
.crane-controls {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.crane-btn {
  flex: 1;
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
  border: 1px solid rgba(144, 202, 249, 0.3);
  border-radius: 8px;
  color: #1976d2;
  font-weight: 500;
  transition: all 0.3s ease;
}

.crane-btn:hover {
  background: linear-gradient(135deg, #bbdefb 0%, #90caf9 100%);
  border-color: rgba(144, 202, 249, 0.6);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(144, 202, 249, 0.3);
}

/* 起重机表格特殊样式 */
.crane-table .col:last-child {
  font-size: 10px;
}

.positive {
  color: #28a745;
}

.negative {
  color: #dc3545;
}

/* 图表容器 */
.chart-container {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 200px;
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

/* 响应式设计 */
@media (max-width: 768px) {
  .page-content {
    flex-direction: column;
  }

  .left-panel,
  .right-panel,
  .center-panel {
    flex: none;
  }

  .monitor-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}
</style>
