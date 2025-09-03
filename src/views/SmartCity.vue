<template>
  <div class="smart-city-page">
    <div class="page-header">
      <h2>智慧城市</h2>
      <p>数字孪生城市模型展示</p>
    </div>

    <div class="page-content">
      <!-- 左侧面板 -->
      <div class="left-panel">
        <!-- 建筑用地规划 -->
        <div class="chart-card">
          <div class="card-header">建筑用地规划</div>
          <div class="chart-content content--vertical-split">
            <div class="chart-container">
              <v-chart :option="landUsePieOption" style="height: 100%" />
              <div class="pie-center-text">54%</div>
            </div>
            <div class="info-container">
              <div class="info-item">
                <div class="info-value">
                  123 <span class="unit">平方公里</span>
                </div>
                <div class="info-label">建筑用地规模</div>
              </div>
              <div class="info-item">
                <div class="info-label">总建设用地占比</div>
              </div>
            </div>
          </div>
        </div>
        <!-- 城市用地规划 -->
        <div class="chart-card">
          <div class="card-header">城市用地规划</div>
          <div class="chart-content">
            <div class="land-use-bars">
              <div
                class="bar-item"
                v-for="item in landUseData"
                :key="item.label"
              >
                <span class="label">{{ item.label }}</span>
                <div
                  class="bar-container"
                  :style="{ '--bar-progress': item.percentage + '%' }"
                >
                  <div
                    class="bar"
                    :style="{ width: item.percentage + '%' }"
                  ></div>
                </div>
                <span class="percentage">{{ item.percentage }}%</span>
              </div>
            </div>
          </div>
        </div>
        <!-- 基础资源用量 -->
        <div class="chart-card">
          <div class="card-header">基础资源用量</div>
          <div class="chart-content">
            <div class="infra-item" v-for="item in infraData" :key="item.label">
              <div class="infra-icon"></div>
              <div class="infra-info">
                <div class="infra-value">
                  {{ item.value }} <span class="unit">{{ item.unit }}</span>
                </div>
                <div class="infra-label">{{ item.label }}</div>
              </div>
              <div class="infra-progress">
                <div
                  class="progress-circle"
                  v-for="p in item.progress"
                  :key="p.label"
                >
                  <v-chart
                    :option="createInfraPieOption(p.value)"
                    style="height: 100%"
                  />
                  <div class="progress-text">{{ p.value }}%</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 中间3D模型区域 -->
      <div class="center-panel">
        <div class="model-container">
          <div id="three-container" class="three-container"></div>
        </div>
      </div>

      <!-- 右侧面板 -->
      <div class="right-panel">
        <!-- 人口规划 -->
        <div class="chart-card">
          <div class="card-header">人口规划</div>
          <div class="chart-content content--vertical-split">
            <div class="chart-container">
              <v-chart :option="populationPieOption" style="height: 100%" />
              <div class="pie-center-text large">{{ totalPopulation }}万</div>
            </div>
            <div class="info-container">
              <div
                class="info-item legend-item"
                v-for="item in populationData"
                :key="item.name"
              >
                <span
                  class="legend-dot"
                  :style="{ backgroundColor: item.color }"
                ></span>
                <span class="legend-name">{{ item.name }}</span>
                <span class="legend-value">{{ item.value }}万</span>
              </div>
            </div>
          </div>
        </div>
        <!-- 建设规模 -->
        <div class="chart-card">
          <div class="card-header">建设规模</div>
          <div class="chart-content">
            <div class="chart-container">
              <v-chart :option="constructionScaleOption" style="height: 100%" />
            </div>
          </div>
        </div>
        <!-- 土地规划用地占比 -->
        <div class="chart-card">
          <div class="card-header">土地规划用地占比</div>
          <div class="chart-content">
            <div class="land-ratio-bars">
              <div
                class="ratio-bar-item"
                v-for="item in landRatioData"
                :key="item.label"
              >
                <div class="ratio-bar-top">{{ item.percentage }}%</div>
                <div class="ratio-bar-container">
                  <div
                    class="ratio-bar"
                    :style="{ height: item.percentage + '%' }"
                  ></div>
                </div>
                <div class="ratio-bar-value">{{ item.value }}公顷</div>
                <div class="ratio-bar-label">{{ item.label }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, computed } from "vue";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import VChart from "vue-echarts";
import { use, graphic } from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { PieChart, BarChart } from "echarts/charts";
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
} from "echarts/components";

use([
  CanvasRenderer,
  PieChart,
  BarChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
]);

// 响应式数据
const rotationSpeed = ref(1);
const scale = ref(1);
const autoRotate = ref(false); // 关闭自动旋转

// 图表数据
// 城市用地占比（更贴近真实的示例）
const landUseData = ref([
  { label: "城镇居住", percentage: 28 },
  { label: "农村居住", percentage: 12 },
  { label: "公共设施", percentage: 10 },
  { label: "工业仓储", percentage: 18 },
  { label: "绿地广场", percentage: 15 },
  { label: "道路交通设施", percentage: 17 },
]);

// 基础资源示例（单位与取值更合理）
const infraData = ref([
  {
    label: "公共文化年投入",
    value: 86.5,
    unit: "亿元",
    progress: [{ value: 54 }, { value: 62 }],
  },
  {
    label: "人均体育用地",
    value: 2.6,
    unit: "平方米/人",
    progress: [{ value: 48 }, { value: 55 }],
  },
]);

// 常住人口（城镇/农村）单位：万
const populationData = ref([
  { name: "城镇人口", value: 980, color: "#3a8ee6" },
  { name: "农村人口", value: 250, color: "#52a8ff" },
]);

const totalPopulation = computed(() =>
  populationData.value.reduce((sum, i) => sum + i.value, 0)
);

// 土地规划占比示例（单位：公顷）
const landRatioData = ref([
  { label: "住宅用地", value: 620, percentage: 32 },
  { label: "公共管理与服务", value: 180, percentage: 9 },
  { label: "工业用地", value: 420, percentage: 22 },
  { label: "绿地与广场", value: 260, percentage: 13 },
  { label: "交通设施", value: 350, percentage: 17 },
  { label: "水域及其他", value: 120, percentage: 7 },
]);

// 图表配置
const landUsePieOption = ref({
  series: [
    {
      type: "pie",
      radius: ["70%", "90%"],
      avoidLabelOverlap: false,
      label: { show: false },
      emphasis: { scale: false },
      data: [
        { value: 54, itemStyle: { color: "#3a8ee6" } },
        { value: 46, itemStyle: { color: "#e0e0e0" } },
      ],
    },
  ],
});

const populationPieOption = ref({
  series: [
    {
      type: "pie",
      radius: ["70%", "90%"],
      avoidLabelOverlap: false,
      label: { show: false },
      emphasis: { scale: false },
      data: populationData.value.map((i) => ({
        value: i.value,
        itemStyle: { color: i.color },
        name: i.name,
      })),
    },
  ],
});

const constructionScaleOption = ref({
  grid: { top: 20, bottom: 30, left: 35, right: 10 },
  xAxis: {
    type: "category",
    data: ["A区", "B区", "C区", "D区", "E区", "F区", "G区", "H区"],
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
      type: "bar",
      data: [65, 48, 55, 42, 70, 58, 36, 49],
      itemStyle: {
        color: new graphic.LinearGradient(0, 1, 0, 0, [
          { offset: 0, color: "#8ec5fc" },
          { offset: 1, color: "#3a8ee6" },
        ]),
        borderRadius: [8, 8, 0, 0],
      },
    },
    {
      type: "bar",
      data: [48, 35, 42, 28, 53, 40, 22, 31],
      itemStyle: {
        color: new graphic.LinearGradient(0, 1, 0, 0, [
          { offset: 0, color: "#b3ffe2" },
          { offset: 1, color: "#2ad4a3" },
        ]),
        borderRadius: [8, 8, 0, 0],
      },
    },
  ],
});

const createInfraPieOption = (value) => ({
  series: [
    {
      type: "pie",
      radius: ["70%", "90%"],
      avoidLabelOverlap: false,
      label: { show: false },
      emphasis: { scale: false },
      data: [
        { value, itemStyle: { color: "#3a8ee6" } },
        { value: 100 - value, itemStyle: { color: "#e0e0e0" } },
      ],
    },
  ],
});

// Three.js 相关变量
let scene, camera, renderer, controls;
let animationId;
let models = {}; // 存储多个模型
let orientalPearlTower = null; // 东方明珠塔模型引用
let groundModel = null; // 地面模型引用
let orientalPearlLights = []; // 东方明珠环绕光源
let orientalPearlRipples = []; // 东方明珠圆形扩散特效

onMounted(async () => {
  // 等待 DOM 完全渲染后再初始化
  await nextTick();
  initThreeJS();
  loadCityModels();
  animate();
});

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId);
  }
  if (renderer) {
    renderer.dispose();
  }
});

const initThreeJS = () => {
  const container = document.getElementById("three-container");

  // 安全检查：确保容器元素存在
  if (!container) {
    console.error("Three.js container not found!");
    return;
  }

  // 创建场景
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf1f6fb); // 改为白色背景，提高对比度

  // 创建相机
  camera = new THREE.PerspectiveCamera(
    75,
    container.clientWidth / container.clientHeight,
    0.1,
    1000
  );
  camera.position.set(0, 5, 10);

  // 创建渲染器
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  // 创建控制器
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.autoRotate = false; // 禁用自动旋转
  controls.autoRotateSpeed = 0;

  // 添加光源 - 超强光照效果
  const ambientLight = new THREE.AmbientLight(0xffffff, 1.0); // 超强环境光
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5); // 超强方向光
  directionalLight.position.set(10, 10, 5);
  directionalLight.castShadow = true;
  directionalLight.shadow.mapSize.width = 2048;
  directionalLight.shadow.mapSize.height = 2048;
  scene.add(directionalLight);

  // 添加多个点光源包围模型
  const pointLight1 = new THREE.PointLight(0xffffff, 1.0, 100);
  pointLight1.position.set(10, 10, 10);
  scene.add(pointLight1);

  const pointLight2 = new THREE.PointLight(0xffffff, 1.0, 100);
  pointLight2.position.set(-10, 10, -10);
  scene.add(pointLight2);

  const pointLight3 = new THREE.PointLight(0xffffff, 1.0, 100);
  pointLight3.position.set(10, -10, 10);
  scene.add(pointLight3);

  const pointLight4 = new THREE.PointLight(0xffffff, 1.0, 100);
  pointLight4.position.set(-10, -10, -10);
  scene.add(pointLight4);

  // 添加顶部光源
  const topLight = new THREE.DirectionalLight(0xffffff, 1.2);
  topLight.position.set(0, 20, 0);
  scene.add(topLight);

  // 添加半球光
  const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x888888, 0.8);
  scene.add(hemisphereLight);

  // 地面已移除

  // 监听窗口大小变化
  window.addEventListener("resize", onWindowResize);
};

const loadCityModels = async () => {
  const loader = new GLTFLoader();

  // 定义要加载的模型文件
  const modelFiles = [
    { name: "ground", path: "/city_model/地面.glb" },
    { name: "buildings", path: "/city_model/房屋.glb" },
    { name: "river", path: "/city_model/河流.glb" },
    { name: "orientalPearl", path: "/city_model/东方明珠.glb" },
  ];

  let loadedCount = 0;
  const totalCount = modelFiles.length;

  // 并行加载所有模型
  const loadPromises = modelFiles.map(({ name, path }) => {
    return new Promise((resolve, reject) => {
      loader.load(
        path,
        (gltf) => {
          const model = gltf.scene;
          models[name] = model;

          // 特殊处理不同类型的模型
          if (name === "ground") {
            setupGroundModel(model);
            groundModel = model;
          } else if (name === "orientalPearl") {
            setupOrientalPearlModel(model);
            orientalPearlTower = model;
          } else if (name === "river") {
            setupRiverModel(model);
          } else if (name === "buildings") {
            setupBuildingsModel(model);
          } else {
            setupRegularModel(model);
          }

          // 将模型添加到场景中（保持原始位置）
          scene.add(model);

          loadedCount++;
          console.log(`${name} 模型加载成功 (${loadedCount}/${totalCount})`);
          resolve(model);
        },
        (progress) => {
          const percentage = ((progress.loaded / progress.total) * 100).toFixed(
            1
          );
          console.log(`${name} 加载进度: ${percentage}%`);
        },
        (error) => {
          console.error(`加载 ${name} 模型失败:`, error);
          reject(error);
        }
      );
    });
  });

  try {
    await Promise.all(loadPromises);
    console.log("所有城市模型加载完成");

    // 调整相机视角以查看整个场景
    adjustCameraView();
  } catch (error) {
    console.error("部分模型加载失败:", error);
  }
};

// 设置地面模型（浅蓝色发光材质）
const setupGroundModel = (model) => {
  model.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = false;
      child.receiveShadow = true;

      // 创建浅蓝色发光地面材质
      const glowingMaterial = new THREE.MeshLambertMaterial({
        color: 0x87ceeb, // 天空蓝（浅蓝色）
        emissive: 0x87cefa, // 浅蓝色发光
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: 0.8,
      });

      child.material = glowingMaterial;
      child.material.needsUpdate = true;
    }
  });
};

// 设置东方明珠模型（科技紫粉色特效）
const setupOrientalPearlModel = (model) => {
  model.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = false;

      // 创建科技感紫粉色材质
      const pearlMaterial = new THREE.MeshPhongMaterial({
        color: 0xff69b4, // 热粉色
        emissive: 0x9370db, // 紫色发光
        emissiveIntensity: 0.6,
        shininess: 150,
        specular: 0xffffff,
        transparent: true,
        opacity: 0.95,
      });

      child.material = pearlMaterial;
      child.material.needsUpdate = true;
    }
  });

  // 添加东方明珠周围的炫酷光效
  addOrientalPearlLightEffects(model);

  // 添加额外的特效
  addAdvancedOrientalPearlEffects(model);
};

// 设置河流模型（深蓝色）
const setupRiverModel = (model) => {
  model.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = false;
      child.receiveShadow = true;

      // 创建深蓝色河流材质
      const riverMaterial = new THREE.MeshLambertMaterial({
        color: 0x191970, // 深蓝色（午夜蓝）
        transparent: true,
        opacity: 0.9,
        emissive: 0x000080, // 深蓝色微发光
        emissiveIntensity: 0.2,
      });

      child.material = riverMaterial;
      child.material.needsUpdate = true;
    }
  });
};

// 设置房屋模型（淡紫白色透明）
const setupBuildingsModel = (model) => {
  model.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;

      // 创建淡紫白色透明材质，与东方明珠呼应
      const buildingMaterial = new THREE.MeshLambertMaterial({
        color: 0xf8f8ff, // 幽灵白（带一点紫调）
        transparent: true,
        opacity: 0.75,
        emissive: 0xe6e6fa, // 淡紫色发光
        emissiveIntensity: 0.15,
      });

      child.material = buildingMaterial;
      child.material.needsUpdate = true;
    }
  });
};

// 设置普通模型
const setupRegularModel = (model) => {
  model.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;

      if (child.material) {
        // 增强材质的可见性
        if (
          child.material.color &&
          child.material.color.r < 0.2 &&
          child.material.color.g < 0.2 &&
          child.material.color.b < 0.2
        ) {
          // 替换黑色材质
          const newMaterial = new THREE.MeshLambertMaterial({
            color: 0x666666,
            transparent: true,
            opacity: 0.9,
            emissive: 0x333333,
            emissiveIntensity: 0.1,
          });

          child.material = newMaterial;
        } else {
          // 增强非黑色材质
          child.material.emissive = new THREE.Color(0x111111);
          child.material.emissiveIntensity = 0.05;
        }

        child.material.needsUpdate = true;
      }
    }
  });
};

// 添加东方明珠光效
const addOrientalPearlLightEffects = (model) => {
  // 计算模型边界
  const box = new THREE.Box3().setFromObject(model);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());

  // 添加主聚光灯（紫粉色）
  const spotlight = new THREE.SpotLight(0xff69b4, 3, 60, Math.PI / 5, 0.3);
  spotlight.position.set(center.x, center.y + size.y + 8, center.z);
  spotlight.target.position.copy(center);
  scene.add(spotlight);
  scene.add(spotlight.target);

  // 添加顶部聚光灯（紫色）
  const topSpotlight = new THREE.SpotLight(0x9370db, 2.5, 40, Math.PI / 8, 0.2);
  topSpotlight.position.set(center.x, center.y + size.y + 15, center.z);
  topSpotlight.target.position.copy(center);
  scene.add(topSpotlight);
  scene.add(topSpotlight.target);

  // 添加环绕点光源（紫粉色系）
  const colors = [0xff69b4, 0x9370db, 0xda70d6, 0xff1493, 0xba55d3, 0xff69b4];
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const radius = Math.max(size.x, size.z) + 4;

    const pointLight = new THREE.PointLight(colors[i], 1.5, 35);
    pointLight.position.set(
      center.x + Math.cos(angle) * radius,
      center.y + size.y * 0.8,
      center.z + Math.sin(angle) * radius
    );
    scene.add(pointLight);

    // 存储光源用于动画
    orientalPearlLights.push({
      light: pointLight,
      angle: angle,
      radius: radius,
      baseY: center.y + size.y * 0.8,
      originalIntensity: 1.5,
    });
  }
};

// 添加东方明珠圆形扩散特效
const addAdvancedOrientalPearlEffects = (model) => {
  const box = new THREE.Box3().setFromObject(model);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());

  // 创建多层圆形扩散特效
  for (let i = 0; i < 3; i++) {
    const rippleGeometry = new THREE.RingGeometry(0.1, 1, 32);
    const rippleMaterial = new THREE.MeshBasicMaterial({
      color: i === 0 ? 0xff69b4 : i === 1 ? 0x9370db : 0x00ffff, // 紫粉色、紫色、青色
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });

    const rippleMesh = new THREE.Mesh(rippleGeometry, rippleMaterial);
    rippleMesh.position.set(center.x, center.y - 1, center.z); // 放在地面附近
    rippleMesh.rotation.x = -Math.PI / 2; // 平放在地面

    scene.add(rippleMesh);

    // 存储扩散圈数据
    // 计算周期：maxRadius / speed = 6 / 0.8 = 7.5秒
    // 设置延迟为周期的1/3，让三层形成完美的接续效果
    const cycleTime = 6 / 0.8; // 7.5秒完整周期
    orientalPearlRipples.push({
      mesh: rippleMesh,
      baseRadius: 0.5,
      maxRadius: 6, // 适中的扩散范围
      speed: 0.8, // 统一速度，保证周期一致
      delay: i * (cycleTime / 3), // 延迟为周期的1/3：0、2.5、5.0秒
      ringWidth: 0.3, // 固定环宽度
      material: rippleMaterial,
    });
  }
};

// 调整相机视角
const adjustCameraView = () => {
  // 计算所有模型的总边界
  let totalBox = new THREE.Box3();

  Object.values(models).forEach((model) => {
    const box = new THREE.Box3().setFromObject(model);
    totalBox.union(box);
  });

  const center = totalBox.getCenter(new THREE.Vector3());
  const size = totalBox.getSize(new THREE.Vector3());

  const maxDim = Math.max(size.x, size.y, size.z);
  const fov = camera.fov * (Math.PI / 180);
  let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2)) * 1.5;

  camera.position.set(
    center.x + maxDim * 0.5,
    center.y + maxDim * 0.8,
    center.z + cameraZ
  );
  camera.lookAt(center);
  controls.target.copy(center);
  controls.update();
};

const animate = () => {
  animationId = requestAnimationFrame(animate);

  const time = Date.now() * 0.001;

  // 东方明珠保持静态，不旋转
  // if (orientalPearlTower) {
  //   orientalPearlTower.rotation.y = time * 0.05
  // }

  // 环绕光源动画
  if (orientalPearlLights.length > 0) {
    orientalPearlLights.forEach((lightData, index) => {
      const { light, angle, radius, baseY, originalIntensity } = lightData;

      // 上下浮动
      const floatY = Math.sin(time * 2 + index) * 2;
      light.position.y = baseY + floatY;

      // 强度脉动
      const pulse = Math.sin(time * 3 + index) * 0.3 + 0.7;
      light.intensity = originalIntensity * pulse;

      // 色彩变化
      const hue = (time * 0.1 + index * 0.1) % 1;
      light.color.setHSL(0.8 + hue * 0.2, 0.8, 0.6);
    });
  }

  // 圆形扩散特效动画
  if (orientalPearlRipples.length > 0) {
    orientalPearlRipples.forEach((rippleData, index) => {
      const { mesh, baseRadius, maxRadius, speed, delay, ringWidth, material } =
        rippleData;

      // 计算当前扩散半径
      const animationTime = (time * speed + delay) % (maxRadius / speed);
      const currentRadius = baseRadius + animationTime * speed;

      // 更新几何体的内外半径 - 使用固定宽度
      if (currentRadius <= maxRadius) {
        const innerRadius = Math.max(0.1, currentRadius - ringWidth); // 使用固定环宽
        const outerRadius = currentRadius;

        // 重新创建环形几何体
        mesh.geometry.dispose();
        mesh.geometry = new THREE.RingGeometry(innerRadius, outerRadius, 64); // 更平滑的圆

        // 优化透明度变化：保持更高的可见度
        const progress =
          (currentRadius - baseRadius) / (maxRadius - baseRadius);
        const alpha = Math.max(0.15, 0.8 - progress * 0.6); // 15%-80% 透明度范围
        material.opacity = alpha;

        // 色彩渐变效果
        const hue = (time * 0.1 + index * 0.2) % 1;
        if (index === 0) {
          material.color.setHSL(0.9 + hue * 0.1, 0.8, 0.6); // 紫粉色渐变
        } else if (index === 1) {
          material.color.setHSL(0.75 + hue * 0.1, 0.7, 0.5); // 紫色渐变
        } else {
          material.color.setHSL(0.5 + hue * 0.1, 0.9, 0.7); // 青色渐变
        }
      }
    });
  }

  if (controls) {
    controls.update();
  }

  if (renderer && scene && camera) {
    renderer.render(scene, camera);
  }
};

const onWindowResize = () => {
  const container = document.getElementById("three-container");

  // 安全检查：确保容器元素和相机、渲染器存在
  if (!container || !camera || !renderer) {
    return;
  }

  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
};

const updateRotation = () => {
  if (controls) {
    controls.autoRotateSpeed = rotationSpeed.value;
  }
};

const updateScale = () => {
  Object.values(models).forEach((model) => {
    if (model) {
      model.scale.set(scale.value, scale.value, scale.value);
    }
  });
};

const resetCamera = () => {
  if (Object.keys(models).length > 0 && controls) {
    adjustCameraView();
  }
};

const toggleAutoRotate = () => {
  autoRotate.value = !autoRotate.value;
  if (controls) {
    controls.autoRotate = autoRotate.value;
  }
};
</script>

<style scoped>
.smart-city-page {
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

/* 让左右面板的每个卡片等高分配可用空间 */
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

/* 三栏填充父容器高度 */
.page-content > .left-panel,
.page-content > .right-panel,
.page-content > .center-panel {
  align-self: stretch;
}

.model-container {
  flex-grow: 1;
  background-color: #000;
  border-radius: 8px;
  overflow: hidden;
}

.three-container {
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
  padding-left: 10px;
  border-left: 3px solid #2c7be5;
  font-size: 1.1rem;
  font-weight: bold;
  color: #2c3e50;
}

.card-header::before {
  content: none;
}

.content--vertical-split {
  display: flex;
  align-items: center;
  gap: 16px;
}

.chart-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.chart-container {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 200px;
}

.pie-center-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 24px;
  font-weight: bold;
  color: #3a8ee6;
}

.pie-center-text.large {
  font-size: 28px;
}

.info-container {
  flex-grow: 1;
}

.info-item {
  margin-bottom: 8px;
}

.info-value {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.info-value .unit {
  font-size: 12px;
  font-weight: normal;
  color: #999;
  margin-left: 4px;
}

.info-label {
  font-size: 12px;
  color: #999;
}

.land-use-bars .bar-item {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
  font-size: 12px;
}

/* 让城市用地规划的条形列表撑满卡片高度并居中分布 */
.land-use-bars {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 8px 0;
}

.land-use-bars .label {
  width: 100px;
  color: #666;
}

.land-use-bars .bar-container {
  flex-grow: 1;
  height: 6px;
  background-color: #f0f4f8;
  border-radius: 3px;
  margin: 0 8px;
  position: relative;
}

.land-use-bars .bar {
  height: 100%;
  background-color: #3a8ee6;
  border-radius: 3px;
}

/* 伪滑杆的圆点 */
.land-use-bars .bar-container::after {
  content: "";
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
  right: calc(100% - var(--bar-progress, 50%));
  width: 10px;
  height: 10px;
  background: #ffffff;
  border: 2px solid #3a8ee6;
  border-radius: 50%;
  box-shadow: 0 0 4px rgba(58, 142, 230, 0.5);
}

.land-use-bars .percentage {
  color: #333;
  font-weight: bold;
}

.infra-item {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.infra-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #8ec5fc 0%, #3a8ee6 100%);
}

.infra-info {
  flex-grow: 1;
}

.infra-value {
  font-size: 16px;
  font-weight: bold;
}

.infra-label {
  font-size: 12px;
  color: #999;
}

.infra-progress {
  display: flex;
  gap: 8px;
}

.infra-progress .progress-circle {
  position: relative;
  width: 40px;
  height: 40px;
}

.infra-progress .progress-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 12px;
  font-weight: bold;
  color: #3a8ee6;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.legend-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.legend-name {
  font-size: 12px;
  color: #666;
}

.legend-value {
  font-size: 12px;
  font-weight: bold;
  color: #333;
  margin-left: auto;
}

.land-ratio-bars {
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  height: 180px;
}

.ratio-bar-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 40px;
  height: 100%;
}

.ratio-bar-top {
  font-size: 12px;
  font-weight: bold;
  color: #3a8ee6;
}

.ratio-bar-container {
  flex-grow: 1;
  width: 12px;
  background-color: #f0f4f8;
  border-radius: 6px;
  margin: 4px 0;
  display: flex;
  align-items: flex-end;
  height: 100%;
}

.ratio-bar {
  width: 100%;
  background: linear-gradient(to top, #8ec5fc, #3a8ee6);
  border-radius: 6px;
  min-height: 2px;
}

.ratio-bar-value,
.ratio-bar-label {
  font-size: 12px;
  color: #999;
}

/* 土地规划用地占比：避免文字换行错位与过长溢出 */
.ratio-bar-label,
.ratio-bar-value,
.ratio-bar-top {
  white-space: nowrap;
}

.ratio-bar-label {
  max-width: 56px;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: center;
}
</style>
