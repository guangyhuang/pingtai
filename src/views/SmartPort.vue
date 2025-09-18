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
          <!-- UE数据流iframe -->
          <iframe 
            src="http://127.0.0.1:11192/video.html" 
            class="video-iframe"
            frameborder="0"
            allowfullscreen
          ></iframe>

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
import { ref, onMounted, onUnmounted } from "vue";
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

use([
  CanvasRenderer,
  LineChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
]);

// 响应式状态
const loading = ref(false);
const loadingText = ref("加载中...");
const loadingProgress = ref(0);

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

// 生命周期 - 简化版本，只保留必要的初始化
onMounted(() => {
  console.log('智慧港口页面已加载，UE数据流iframe已就绪');
});

onUnmounted(() => {
  console.log('智慧港口页面已卸载');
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

.video-iframe {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border: none;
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

.chart-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.chart-container {
  width: 100%;
  height: 100%;
  min-height: 150px;
}

.berth-table,
.ship-table,
.crane-table {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}

.table-header {
  display: flex;
  font-weight: bold;
  color: #2c3e50;
  border-bottom: 2px solid #e6f0ff;
  padding-bottom: 8px;
  margin-bottom: 8px;
}

.table-row {
  display: flex;
  padding: 6px 0;
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.2s;
}

.table-row:hover {
  background-color: rgba(79, 172, 254, 0.05);
}

.col {
  flex: 1;
  text-align: center;
  font-size: 14px;
}

.positive {
  color: #52c41a;
  font-weight: bold;
}

.negative {
  color: #ff4d4f;
  font-weight: bold;
}

.arrival-summary {
  text-align: center;
  margin-bottom: 20px;
}

.summary-text {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.summary-number {
  font-size: 2rem;
  font-weight: bold;
  color: #4facfe;
}

.monitor-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  flex: 1;
}

.monitor-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px;
  background: #f0f8ff;
  border-radius: 6px;
  transition: all 0.3s ease;
  cursor: pointer;
}

.monitor-item:hover {
  background: #e6f7ff;
  transform: translateY(-2px);
}

.monitor-icon {
  font-size: 24px;
  margin-bottom: 6px;
}

.monitor-label {
  font-size: 12px;
  color: #666;
  text-align: center;
}

.crane-controls {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.crane-btn {
  flex: 1;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.loading-text {
  margin-top: 16px;
  font-size: 16px;
  color: #4facfe;
  font-weight: 500;
}

.loading-progress {
  width: 200px;
  margin-top: 16px;
}

.progress-text {
  text-align: center;
  margin-top: 8px;
  font-size: 14px;
  color: #4facfe;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .page-content {
    flex-direction: column;
    gap: 16px;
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

@media (max-width: 768px) {
  .smart-port-page {
    padding: 10px;
  }

  .page-header h2 {
    font-size: 1.8rem;
  }

  .monitor-grid {
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }

  .monitor-item {
    padding: 8px;
  }

  .crane-controls {
    flex-direction: column;
  }
}
</style>