<template>
  <div class="dashboard">
    <!-- 顶部标题区域 -->
    <div class="header-section">
      <div class="title-container">
        <h1 class="main-title">未来工厂</h1>
      </div>
    </div>

    <!-- 左侧设备监控面板 -->
    <div class="left-panel">
      <div class="panel-header">
        <h3>物料</h3>
      </div>

      <div class="monitor-item">
        <div class="monitor-icon">
          <div class="icon-circle">⚡</div>
        </div>
        <div class="monitor-content">
          <div class="monitor-label">用电总量</div>
          <div class="monitor-value">1234.56 <span class="unit">kWh</span></div>
        </div>
      </div>

      <div class="monitor-item">
        <div class="monitor-icon">
          <div class="icon-circle">💧</div>
        </div>
        <div class="monitor-content">
          <div class="monitor-label">用水总量</div>
          <div class="monitor-value">1234.56 <span class="unit">m³</span></div>
        </div>
      </div>

      <div class="monitor-item">
        <div class="monitor-icon">
          <div class="icon-circle">🔌</div>
        </div>
        <div class="monitor-content">
          <div class="monitor-label">其他用电</div>
          <div class="monitor-value"># <span class="unit">2</span></div>
        </div>
      </div>

      <div class="monitor-item">
        <div class="monitor-icon">
          <div class="icon-circle">🌱</div>
        </div>
        <div class="monitor-content">
          <div class="monitor-label">碳排放量</div>
          <div class="monitor-value">1234.56 <span class="unit">t</span></div>
        </div>
      </div>
    </div>

    <!-- 中间3D模型展示区域 -->
    <div class="center-section">
      <div class="model-container">
        <div class="threejs-wrapper">
          <ThreeJSView model-path="/mox.glb" class="threejs-view" />
        </div>
      </div>
    </div>

    <!-- 右侧状态监控面板 -->
    <div class="right-panel">
      <div class="panel-header">
        <h3>主控制器</h3>
      </div>

      <div class="status-grid">
        <div class="status-item">
          <div class="status-icon">100</div>
          <div class="status-label">全厂总人数(人)</div>
        </div>
        <div class="status-item">
          <div class="status-icon">100</div>
          <div class="status-label">生产线人数(人)</div>
        </div>
        <div class="status-item">
          <div class="status-icon">100</div>
          <div class="status-label">全厂总人数(人)</div>
        </div>
        <div class="status-item">
          <div class="status-icon">100</div>
          <div class="status-label">生产线人数(人)</div>
        </div>
        <div class="status-item">
          <div class="status-icon">100</div>
          <div class="status-label">全厂总人数(人)</div>
        </div>
        <div class="status-item">
          <div class="status-icon">100</div>
          <div class="status-label">生产线人数(人)</div>
        </div>
      </div>

      <div class="panel-section">
        <div class="section-header">
          <h4>能耗统计</h4>
        </div>
        <div class="chart-placeholder">
          <div class="chart-line"></div>
          <div class="chart-data">
            <span>2024-06-11</span>
            <span>能耗数据</span>
            <span>54.94%</span>
          </div>
        </div>
      </div>

      <div class="panel-section">
        <div class="section-header">
          <h4>产能分析</h4>
        </div>
        <div class="mini-model">
          <div class="model-3d-placeholder">3D</div>
        </div>
      </div>
    </div>

    <!-- 底部设备运行状态和空间管理 -->
    <div class="bottom-section">
      <div class="bottom-left">
        <div class="panel-header">
          <h3>设备运行</h3>
        </div>
        <div class="device-stats">
          <div class="device-item">
            <div class="device-icon">🔧</div>
            <div class="device-count">12 <span>个</span></div>
          </div>
          <div class="device-item">
            <div class="device-icon">⚙️</div>
            <div class="device-count">3 <span>个</span></div>
          </div>
        </div>
      </div>

      <div class="bottom-center">
        <div class="panel-header">
          <h3>产能分析</h3>
        </div>
        <div class="chart-container">
          <div class="bar-chart">
            <div class="chart-placeholder-bars">
              <div class="bar" style="height: 60%"></div>
              <div class="bar" style="height: 80%"></div>
              <div class="bar" style="height: 40%"></div>
              <div class="bar" style="height: 90%"></div>
              <div class="bar" style="height: 70%"></div>
              <div class="bar" style="height: 50%"></div>
            </div>
          </div>
        </div>
      </div>

      <div class="bottom-right">
        <div class="panel-header">
          <h3>空间管理</h3>
        </div>
        <div class="space-info">
          <div class="space-item">
            <span class="space-label">XXXXXXXXX</span>
            <span class="space-date">2025-06-20 报警中</span>
          </div>
          <div class="space-item">
            <span class="space-label">XXXXXXXXXXXXXXXXX</span>
            <span class="space-date">2025-06-01已处理</span>
          </div>
          <div class="space-item">
            <span class="space-label">XXXXXXXXXXXXXXXXXXXXXXXXX</span>
            <span class="space-date">2025-06-01已处理</span>
          </div>
          <div class="space-item">
            <span class="space-label">XXXXXXXXXXXXXXXXX</span>
            <span class="space-date">2025-06-01已处理</span>
          </div>
          <div class="space-item">
            <span class="space-label">XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX</span>
            <span class="space-date">2025-06-01已处理</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import ThreeJSView from "../components/ThreeJSView.vue";
</script>

<style scoped>
.dashboard {
  width: 100%;
  height: 100vh;
  background: linear-gradient(135deg, #e8f4fd 0%, #d1e7dd 100%);
  color: #333;
  display: grid;
  grid-template-areas:
    "header header header header"
    "left center center right"
    "bottom bottom bottom bottom";
  grid-template-rows: 60px 1fr 380px;
  grid-template-columns: 250px 1fr 1fr 300px;
  gap: 15px;
  padding: 15px;
  overflow: hidden;
}

/* 顶部标题区域 */
.header-section {
  grid-area: header;
  display: flex;
  justify-content: center;
  align-items: center;
  background: rgba(74, 144, 226, 0.1);
  border-radius: 10px;
  padding: 15px;
  border: 1px solid rgba(74, 144, 226, 0.3);
}

.title-container .main-title {
  font-size: 2rem;
  font-weight: 700;
  margin: 0;
  color: #4a90e2;
  text-align: center;
}

/* 左侧设备监控面板 */
.left-panel {
  grid-area: left;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 10px;
  padding: 15px;
  border: 1px solid rgba(74, 144, 226, 0.2);
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.panel-header {
  background: #4a90e2;
  color: white;
  padding: 8px 15px;
  border-radius: 5px;
  margin: -5px -5px 10px -5px;
}

.panel-header h3 {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
}

.monitor-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 12px;
  background: rgba(74, 144, 226, 0.05);
  border-radius: 8px;
  border: 1px solid rgba(74, 144, 226, 0.1);
}

.monitor-icon .icon-circle {
  width: 40px;
  height: 40px;
  background: #4a90e2;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  color: white;
}

.monitor-content {
  flex: 1;
}

.monitor-label {
  font-size: 0.9rem;
  color: #666;
  margin-bottom: 5px;
}

.monitor-value {
  font-size: 1.2rem;
  font-weight: 700;
  color: #333;
}

.monitor-value .unit {
  font-size: 0.9rem;
  font-weight: 400;
  color: #666;
}

/* 中间3D模型展示区域 */
.center-section {
  grid-area: center;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 10px;
  padding: 15px;
  border: 1px solid rgba(74, 144, 226, 0.2);
}

.model-container {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.threejs-wrapper {
  flex: 1;
  border-radius: 10px;
  overflow: hidden;
  background: #000;
}

.threejs-view {
  width: 100%;
  height: 100%;
}

/* 右侧状态监控面板 */
.right-panel {
  grid-area: right;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 10px;
  padding: 15px;
  border: 1px solid rgba(74, 144, 226, 0.2);
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.status-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 20px;
}

.status-item {
  background: rgba(74, 144, 226, 0.1);
  border-radius: 8px;
  padding: 10px;
  text-align: center;
  border: 1px solid rgba(74, 144, 226, 0.2);
}

.status-icon {
  font-size: 1.5rem;
  font-weight: 700;
  color: #4a90e2;
  margin-bottom: 5px;
}

.status-label {
  font-size: 0.8rem;
  color: #666;
}

.panel-section {
  background: rgba(74, 144, 226, 0.05);
  border-radius: 8px;
  padding: 15px;
  border: 1px solid rgba(74, 144, 226, 0.1);
}

.section-header h4 {
  margin: 0 0 10px 0;
  font-size: 1rem;
  color: #4a90e2;
  background: #4a90e2;
  color: white;
  padding: 5px 10px;
  border-radius: 5px;
  margin: -5px -5px 10px -5px;
}

.chart-placeholder {
  height: 80px;
  background: rgba(74, 144, 226, 0.1);
  border-radius: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.chart-line {
  width: 80%;
  height: 2px;
  background: #4a90e2;
  position: relative;
}

.chart-data {
  position: absolute;
  bottom: 5px;
  left: 5px;
  font-size: 0.7rem;
  color: #666;
}

.mini-model {
  height: 80px;
  background: rgba(74, 144, 226, 0.1);
  border-radius: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.model-3d-placeholder {
  font-size: 2rem;
  color: #4a90e2;
  font-weight: 700;
}

/* 底部设备运行状态和空间管理 */
.bottom-section {
  grid-area: bottom;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 10px;
  padding: 10px;
  border: 1px solid rgba(74, 144, 226, 0.2);
  display: grid;
  grid-template-columns: 200px 1fr 300px;
  gap: 10px;
  height: 100%;
  min-height: 450px;
}

.bottom-left,
.bottom-center,
.bottom-right {
  background: rgba(74, 144, 226, 0.05);
  border-radius: 8px;
  padding: 10px;
  border: 1px solid rgba(74, 144, 226, 0.1);
  display: flex;
  flex-direction: column;
  height: 100%;
}

.device-stats {
  display: flex;
  gap: 15px;
  justify-content: center;
  align-items: center;
  flex: 1;
}

.device-item {
  text-align: center;
}

.device-icon {
  font-size: 1.5rem;
  margin-bottom: 5px;
}

.device-count {
  font-size: 1rem;
  font-weight: 700;
  color: #4a90e2;
}

.device-count span {
  font-size: 0.8rem;
  font-weight: 400;
  color: #666;
}

.chart-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 80px;
}

.bar-chart {
  width: 100%;
  height: 60px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.chart-placeholder-bars {
  display: flex;
  gap: 6px;
  align-items: flex-end;
  height: 100%;
}

.bar {
  width: 15px;
  background: linear-gradient(to top, #4a90e2, #74b9ff);
  border-radius: 2px 2px 0 0;
  min-height: 8px;
}

.space-info {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
  overflow-y: auto;
}

.space-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 4px 6px;
  background: rgba(74, 144, 226, 0.1);
  border-radius: 4px;
  border: 1px solid rgba(74, 144, 226, 0.2);
}

.space-label {
  font-size: 0.75rem;
  color: #333;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.space-date {
  font-size: 0.65rem;
  color: #666;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .dashboard {
    grid-template-areas:
      "header header header"
      "left center right"
      "bottom bottom bottom";
    grid-template-columns: 200px 1fr 250px;
  }

  .status-grid {
    grid-template-columns: 1fr;
  }

  .bottom-section {
    grid-template-columns: 150px 1fr 250px;
  }
}

@media (max-width: 768px) {
  .dashboard {
    grid-template-areas:
      "header"
      "center"
      "left"
      "right"
      "bottom";
    grid-template-columns: 1fr;
    grid-template-rows: 60px 300px auto auto auto;
    padding: 10px;
    gap: 10px;
  }

  .title-container .main-title {
    font-size: 1.5rem;
  }

  .bottom-section {
    grid-template-columns: 1fr;
    grid-template-rows: auto auto auto;
  }

  .status-grid {
    grid-template-columns: 1fr 1fr;
  }

  .device-stats {
    flex-direction: column;
    gap: 10px;
  }
}
</style>
