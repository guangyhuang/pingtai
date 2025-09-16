<template>
  <div class="dashboard-container">
    <div class="main-header">未来工厂</div>
    <div class="main-content">
      <!-- Left Panel -->
      <div class="left-panel">
        <div class="panel-card">
          <div class="panel-header">
            <span class="panel-title">能耗状态</span>
          </div>
          <div class="energy-stats">
            <div class="stat-item">
              <div class="icon-wrapper">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M13 1.07V9h7l-8 12.93V15H5l8-13.93z" />
                </svg>
              </div>
              <div class="stat-info">
                <p>用电总量</p>
                <span>1234.56 <small>KWh</small></span>
              </div>
            </div>
            <div class="stat-item">
              <div class="icon-wrapper">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path
                    d="M12 2.02c-5.51 0-9.98 4.47-9.98 9.98s4.47 9.98 9.98 9.98 9.98-4.47 9.98-9.98S17.51 2.02 12 2.02zM12 20c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6z"
                  />
                </svg>
              </div>
              <div class="stat-info">
                <p>用水总量</p>
                <span>1234.56 <small>m³</small></span>
              </div>
            </div>
            <div class="stat-item">
              <div class="icon-wrapper">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M16 11V3h-4v8H8l4 4 4-4h-4zM4 18v2h16v-2H4z" />
                </svg>
              </div>
              <div class="stat-info">
                <p>耗电排名</p>
                <span># 2</span>
              </div>
            </div>
            <div class="stat-item">
              <div class="icon-wrapper">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path
                    d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"
                  />
                </svg>
              </div>
              <div class="stat-info">
                <p>碳排放总量</p>
                <span>1234.56 <small>t</small></span>
              </div>
            </div>
          </div>
        </div>
        <div class="panel-card">
          <div class="panel-header">
            <span class="panel-title">设备监测</span>
          </div>
          <div class="device-monitoring">
            <div class="device-status">
              <p>运行设备</p>
              <span>12 <small>个</small></span>
            </div>
            <div class="device-status">
              <p>待机设备</p>
              <span>3 <small>个</small></span>
            </div>
          </div>
        </div>
        <div class="panel-card chart-card">
          <div class="panel-header">
            <span class="panel-title">产能对比</span>
          </div>
          <div class="chart-container">
            <Bar :data="barChartData" :options="barChartOptions" />
          </div>
        </div>
      </div>

      <!-- Center Panel -->
      <div class="center-panel">
        <div class="model-viewer">
          <iframe 
            src="http://127.0.0.1:11188/video.html" 
            class="video-iframe"
            frameborder="0"
            allowfullscreen
          ></iframe>
        </div>
        <div class="panel-card event-list">
          <div class="panel-header">
            <span class="panel-title">安防事件</span>
          </div>
          <ul class="event-grid">
            <li
              v-for="event in securityEvents"
              :key="event.id"
              :class="event.status"
            >
              <span class="description">{{ event.description }}</span>
              <span class="time">{{ event.time }}</span>
              <a href="#" class="action">立即查看</a>
            </li>
          </ul>
        </div>
      </div>

      <!-- Right Panel -->
      <div class="right-panel">
        <div class="panel-card">
          <div class="panel-header">
            <span class="panel-title">生产指标</span>
          </div>
          <div class="production-metrics">
            <div class="metric-item" v-for="i in 6" :key="i">
              <div class="metric-icon">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path
                    d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9v-2h2v2zm0-4H9V7h2v5zm4 4h-2v-2h2v2zm0-4h-2V7h2v5z"
                  />
                </svg>
              </div>
              <div class="metric-info">
                <p>100</p>
                <span>今年新加入设备(个)</span>
              </div>
            </div>
          </div>
        </div>
        <div class="panel-card chart-card">
          <div class="panel-header">
            <span class="panel-title">能耗统计</span>
          </div>
          <div class="chart-container">
            <Line :data="lineChartData" :options="lineChartOptions" />
          </div>
        </div>
        <div class="panel-card">
          <div class="panel-header">
            <span class="panel-title">产线切换</span>
          </div>
          <div class="line-switch">
            <div class="tabs">
              <button class="active">产线一</button>
              <button>产线二</button>
            </div>
            <div class="line-display"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { Bar, Line } from "vue-chartjs";
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
} from "chart.js";

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler
);

// Security Events Data
const securityEvents = ref([
  {
    id: 1,
    description: "A区摄像头-01检测到异常闯入",
    time: "2025-08-20 14:30 报警中",
    status: "alarm",
  },
  {
    id: 2,
    description: "B区产线-03压力传感器读数异常",
    time: "2025-08-20 11:15 已消除",
    status: "cleared",
  },
  {
    id: 3,
    description: "C区仓库-02烟雾传感器触发",
    time: "2025-08-19 22:05 已消除",
    status: "cleared",
  },
  {
    id: 4,
    description: "A区摄像头-04画面丢失",
    time: "2025-08-19 08:30 已消除",
    status: "cleared",
  },
  {
    id: 5,
    description: "D区机器人-01运行轨迹偏离",
    time: "2025-08-18 16:45 已消除",
    status: "cleared",
  },
]);

// Bar Chart Data
const barChartData = ref({
  labels: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月"],
  datasets: [
    {
      label: "今年",
      backgroundColor: "#2c7be5",
      data: [90, 60, 75, 50, 70, 95, 40, 70],
    },
    {
      label: "去年",
      backgroundColor: "#a0c4ff",
      data: [65, 55, 45, 60, 35, 60, 25, 40],
    },
  ],
});

const barChartOptions = ref({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: "top",
      align: "end",
      labels: {
        boxWidth: 15,
        color: "#555",
      },
    },
  },
  scales: {
    x: {
      grid: {
        display: false,
      },
      ticks: {
        color: "#555",
      },
    },
    y: {
      grid: {
        color: "#eee",
      },
      ticks: {
        color: "#555",
      },
    },
  },
});

// Line Chart Data
const lineChartData = ref({
  labels: [
    "2025-08-09",
    "2025-08-10",
    "2025-08-11",
    "2025-08-12",
    "2025-08-13",
  ],
  datasets: [
    {
      label: "能耗",
      borderColor: "#2c7be5",
      backgroundColor: "rgba(44, 123, 229, 0.2)",
      data: [20, 40, 35, 60, 38],
      fill: true,
      tension: 0.4,
    },
  ],
});

const lineChartOptions = ref({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
    tooltip: {
      callbacks: {
        label: function () {
          return `比力组织: 35.53%`;
        },
      },
    },
  },
  scales: {
    x: {
      grid: {
        display: false,
      },
      ticks: {
        color: "#555",
      },
    },
    y: {
      grid: {
        color: "#eee",
      },
      ticks: {
        color: "#555",
      },
    },
  },
});
</script>

<style scoped>
.dashboard-container {
  width: 100%;
  height: 100vh;
  background: linear-gradient(to bottom, #eef5ff, #ffffff);
  color: #333;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.main-header {
  height: 60px;
  text-align: center;
  font-size: 2.5rem;
  font-weight: bold;
  padding: 10px 0;
  background: linear-gradient(90deg, #4facfe 0%, #00f2fe 100%);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: 0 0 10px rgba(79, 172, 254, 0.5);
}

.main-content {
  height: 85%;
  display: flex;
  gap: 20px;
  min-height: 0; /* Prevents vertical overflow in flexbox */
}

.left-panel,
.right-panel {
  flex: 0 0 25%; /* 缩小侧面板宽度从30%到25% */
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.center-panel {
  flex: 1 1 50%; /* 增大中心面板比例从40%到50% */
  min-width: 0; /* Prevents overflow issues */
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.panel-card {
  background-color: #fff;
  border: 1px solid #dce8f5;
  border-radius: 8px;
  padding: 15px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
}

.panel-header {
  margin-bottom: 15px;
  padding-left: 10px;
  border-left: 3px solid #2c7be5;
}

.panel-title {
  font-size: 1.2rem;
  font-weight: bold;
  color: #2c3e50;
}

/* Left Panel */
.energy-stats,
.production-metrics {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

.stat-item,
.metric-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.icon-wrapper,
.metric-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: rgba(44, 123, 229, 0.1);
  border: 1px solid rgba(44, 123, 229, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-wrapper svg,
.metric-icon svg {
  width: 24px;
  height: 24px;
  color: #2c7be5;
}

.stat-info p,
.metric-info p {
  margin: 0;
  font-size: 0.9rem;
  color: #555;
}

.stat-info span,
.metric-info span {
  font-size: 1.1rem;
  font-weight: bold;
  color: #2c3e50;
}

.device-monitoring {
  display: flex;
  justify-content: space-around;
  text-align: center;
}

.device-status p {
  margin: 0;
  font-size: 1rem;
  color: #555;
}

.device-status span {
  font-size: 1.5rem;
  font-weight: bold;
  color: #2c7be5;
}

.chart-card {
  flex-grow: 1;
  background-color: #f8f9fa;
  padding: 20px;
}

.chart-container {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 200px;
}

/* Center Panel */
.model-viewer {
  flex-grow: 1;
  background-color: #000;
  border-radius: 8px;
  /* overflow: hidden; */
  position: relative;
  width: 100%;
  transform: scale(0.348, 0.37);
  transform-origin: top left;
  max-height: 70vh; /* 增大最大高度从60vh到70vh */
}

.video-iframe {
  position: absolute;
  top: 0;
  left: 0;
  width: 286%;
  height: 270%;
  border: none;
  border-radius: 8px;
}

.event-grid {
  list-style: none;
  padding: 0;
  margin: 0;
}

.event-grid li {
  display: grid;
  grid-template-columns: 2fr 1.5fr 1fr;
  gap: 15px;
  align-items: center;
  text-align: center;
  padding: 10px 0;
  border-bottom: 1px solid #eee;
}

.event-grid li:last-child {
  border-bottom: none;
}

.event-grid .description {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: left; /* Keep description left-aligned for readability */
}

.event-grid .time {
  color: #777;
  font-size: 0.9rem;
}

.event-grid .action {
  color: #2c7be5;
  text-decoration: none;
  font-weight: bold;
}

.event-grid li.alarm .description {
  color: #e53935;
  font-weight: bold;
}

/* Right Panel */
.metric-info span {
  font-size: 0.8rem;
  color: #555;
}

.metric-info p {
  font-size: 1.2rem;
  font-weight: bold;
  color: #2c3e50;
}

.line-switch .tabs {
  display: flex;
  margin-bottom: 15px;
}

.line-switch button {
  flex: 1;
  padding: 10px;
  border: none;
  background-color: transparent;
  color: #777;
  cursor: pointer;
  border-bottom: 2px solid #eee;
}

.line-switch button.active {
  color: #2c7be5;
  border-bottom: 2px solid #2c7be5;
}

.line-display {
  height: 100px;
  background-color: #f0f4f8;
  border-radius: 8px;
}

/* 响应式设计 - 针对iframe长宽比 */
@media (max-width: 1200px) {
  .left-panel,
  .right-panel {
    flex: 0 0 22%; /* 进一步缩小侧面板 */
  }
  
  .center-panel {
    flex: 1 1 56%; /* 进一步增大中心面板 */
  }
  
  .model-viewer {
    max-height: 65vh; /* 保持较大的iframe */
  }
}

@media (max-width: 768px) {
  .left-panel,
  .right-panel {
    flex: 0 0 20%; /* 移动端进一步缩小 */
  }
  
  .center-panel {
    flex: 1 1 60%; /* 移动端中心面板更大 */
  }
  
  .model-viewer {
    max-height: 50vh;
    aspect-ratio: 16 / 9;
  }
}
</style>
