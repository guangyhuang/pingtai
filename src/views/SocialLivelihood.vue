<template>
  <div class="smart-home">
    <!-- 主要内容布局 -->
    <div class="main-layout">
      <!-- 左侧区域：用户信息 + 菜单 -->
      <div class="left-section">
        <!-- 用户信息头部 -->
        <div class="user-header">
          <div class="user-avatar">
            <div class="avatar-placeholder">
              <icon-user />
            </div>
          </div>
          <div class="user-info">
            <div class="user-name">XXXX</div>
            <div class="user-id">xxxxxxxxxxxx</div>
          </div>
        </div>
        
        <!-- 左侧菜单 -->
        <div class="left-menu">
          <div 
            v-for="item in menuItems" 
            :key="item.id"
            class="menu-item"
            :class="{ active: item.id === activeMenu }"
            @click="setActiveMenu(item.id)"
          >
            <div class="menu-icon">
              <component :is="item.icon" />
            </div>
            <div class="menu-text">{{ item.text }}</div>
          </div>
        </div>
      </div>

      <!-- 中央内容区域 -->
      <div class="center-content">
                  <!-- 室内场景大图 -->
          <div class="room-scene">
            <SmartHomeViewer />
          </div>
      </div>

      <!-- 右侧面板 -->
      <div class="right-panel">
        <!-- 房间总耗 -->
        <div class="panel-card energy-overview">
          <div class="card-header">
            <div class="card-icon">
              <icon-thunderbolt />
            </div>
            <div class="card-title">房间总耗</div>
            <div class="card-subtitle">FANGJIANZONGHAO</div>
          </div>
          <div class="energy-chart">
            <div class="chart-container" id="energy-pie-chart"></div>
            <div class="energy-legend">
              <div class="legend-item">
                <span class="legend-color" style="background: #1890ff;"></span>
                <span class="legend-text">水</span>
                <span class="legend-value">5197 (25.92%)</span>
              </div>
              <div class="legend-item">
                <span class="legend-color" style="background: #52c41a;"></span>
                <span class="legend-text">网络</span>
                <span class="legend-value">547 (12.97%)</span>
              </div>
              <div class="legend-item">
                <span class="legend-color" style="background: #722ed1;"></span>
                <span class="legend-text">燃气</span>
                <span class="legend-value">485 (9.22%)</span>
              </div>
              <div class="legend-item">
                <span class="legend-color" style="background: #faad14;"></span>
                <span class="legend-text">天然气</span>
                <span class="legend-value">4859 (25.05%)</span>
              </div>
              <div class="legend-item">
                <span class="legend-color" style="background: #13c2c2;"></span>
                <span class="legend-text">电</span>
                <span class="legend-value">5584 (58.24%)</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 日能耗 -->
        <div class="panel-card daily-energy">
          <div class="card-header">
            <div class="card-icon">
              <icon-bar-chart />
            </div>
            <div class="card-title">日能耗</div>
            <div class="card-subtitle">RINENGHAO</div>
          </div>
          <div class="daily-chart">
            <div class="chart-container" id="daily-chart"></div>
          </div>
        </div>

        <!-- 家庭能耗 -->
        <div class="panel-card family-energy">
          <div class="card-header">
            <div class="card-title">家庭能耗</div>
          </div>
          <div class="energy-info">
            <div class="energy-main">
              <span class="energy-number">3</span>
              <span class="energy-unit">度</span>
              <span class="energy-period">今日用电</span>
            </div>
            <div class="energy-note">本月用电168度，节省了7度</div>
          </div>
        </div>

        <!-- 家庭用水 -->
        <div class="panel-card family-water">
          <div class="card-header">
            <div class="card-title">家庭用水</div>
          </div>
          <div class="water-info">
            <div class="water-status">水质达标</div>
            <div class="water-details">
              <div>今日用水</div>
              <div>浊度TDS: 126mg/L，许可1003MG/L</div>
            </div>
          </div>
        </div>

        <!-- 家庭网络 -->
        <div class="panel-card family-network">
          <div class="card-header">
            <div class="card-title">家庭网络</div>
          </div>
          <div class="network-info">
            <div class="network-status">良</div>
            <div class="network-details">
              <div>网络条带</div>
              <div>35 Mbps 2:00Mbps</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 设备控制区域 -->
      <div class="device-control-area">
        <!-- 房间选择tabs -->
        <div class="room-tabs">
          <div 
            v-for="room in rooms" 
            :key="room"
            class="room-tab"
            :class="{ active: room === activeRoom }"
            @click="setActiveRoom(room)"
          >
            {{ room }}
          </div>
    </div>
    
        <!-- 设备控制卡片 -->
        <div class="device-grid">
          <div 
            v-for="device in devices" 
            :key="device.id"
            class="device-card"
          >
            <div class="device-info">
              <div class="device-name">{{ device.name }}</div>
              <div class="device-location">{{ device.location }}</div>
            </div>
            <div class="device-image">
              <component :is="device.icon" />
            </div>
            <div class="device-control">
              <a-switch 
                v-model="device.status" 
                :checked-color="device.status ? '#52c41a' : '#d9d9d9'"
                @change="toggleDevice(device)"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import SmartHomeViewer from '../components/SmartHomeViewer.vue'
import {
  IconHome,
  IconUser,
  IconFire,
  IconCloud,
  IconApps,
  IconThunderbolt,
  IconBarChart
} from '@arco-design/web-vue/es/icon'

// 响应式数据
const activeMenu = ref(1)
const activeRoom = ref('客厅')

// 左侧菜单项
const menuItems = ref([
  {
    id: 1,
    text: '温馨回家',
    icon: IconHome
  },
  {
    id: 2,
    text: '安全离家',
    icon: IconUser
  },
  {
    id: 3,
    text: '全屋恒温',
    icon: IconFire
  },
  {
    id: 4,
    text: '全屋除湿',
    icon: IconCloud
  },
  {
    id: 5,
    text: '全屋通风',
    icon: IconApps
  }
])

// 房间列表
const rooms = ref(['全部设备', '客厅', '卧室', '卫生间'])

// 设备列表
const devices = ref([
  {
    id: 1,
    name: '智能摄像头',
    location: '客厅 | 打开',
    icon: IconUser,
    status: true
  },
  {
    id: 2,
    name: '打印机',
    location: '客厅 | 打开',
    icon: IconApps,
    status: true
  },
  {
    id: 3,
    name: '扫地机器人',
    location: '客厅 | 关闭',
    icon: IconCloud,
    status: false
  },
  {
    id: 4,
    name: '空调',
    location: '客厅 | 打开',
    icon: IconFire,
    status: true
  },
  {
    id: 5,
    name: '卧室灯',
    location: '卧室 | 打开',
    icon: IconThunderbolt,
    status: true
  }
])

// 图表实例
let energyPieChart = null
let dailyChart = null

// 方法
const setActiveMenu = (id) => {
  activeMenu.value = id
}

const setActiveRoom = (room) => {
  activeRoom.value = room
}

const toggleDevice = (device) => {
  console.log('切换设备状态:', device.name, device.status)
}

// 初始化图表
const initCharts = () => {
  // 房间总耗饼图
  const energyContainer = document.getElementById('energy-pie-chart')
  if (energyContainer) {
    energyPieChart = echarts.init(energyContainer)
    const energyOption = {
      series: [{
        type: 'pie',
        radius: ['60%', '80%'],
        center: ['50%', '50%'],
        data: [
          { value: 5197, name: '水', itemStyle: { color: '#1890ff' } },
          { value: 547, name: '网络', itemStyle: { color: '#52c41a' } },
          { value: 485, name: '燃气', itemStyle: { color: '#722ed1' } },
          { value: 4859, name: '天然气', itemStyle: { color: '#faad14' } },
          { value: 5584, name: '电', itemStyle: { color: '#13c2c2' } }
        ],
        label: {
          show: false
        },
        emphasis: {
          scale: false
        }
      }]
    }
    energyPieChart.setOption(energyOption)
  }

  // 日能耗柱状图
  const dailyContainer = document.getElementById('daily-chart')
  if (dailyContainer) {
    dailyChart = echarts.init(dailyContainer)
    const dailyOption = {
      grid: {
        left: '3%',
        right: '4%',
        bottom: '12%',
        top: '8%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
        axisLine: {
          show: false
        },
        axisTick: {
          show: false
        },
        axisLabel: {
          color: '#999',
          fontSize: 10
        }
      },
      yAxis: {
        type: 'value',
        show: false
      },
      series: [{
        data: [15, 20, 18, 25, 22, 30, 28],
        type: 'bar',
        barWidth: '60%',
        itemStyle: {
          color: '#1890ff',
          borderRadius: [2, 2, 0, 0]
        }
      }]
    }
    dailyChart.setOption(dailyOption)
  }
}

// 生命周期
onMounted(() => {
  setTimeout(() => {
    initCharts()
  }, 500)
})

onUnmounted(() => {
  if (energyPieChart) {
    energyPieChart.dispose()
  }
  if (dailyChart) {
    dailyChart.dispose()
  }
})
</script>

<style scoped>
.smart-home {
  height: 100vh;
  background: linear-gradient(135deg, #f0f2f5 0%, #fafafa 100%);
  padding: 15px;
  box-sizing: border-box;
  overflow: hidden;
}

.user-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  overflow: hidden;
  background: #f0f0f0;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(45deg, #1890ff, #69c0ff);
  color: white;
  font-size: 24px;
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.user-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.user-id {
  font-size: 12px;
  color: #999;
}

/* 主要布局 */
.main-layout {
  display: grid;
  grid-template-columns: 180px 1fr 300px;
  grid-template-rows: 1fr auto;
  gap: 15px;
  height: calc(100vh - 30px); /* 适应padding */
  box-sizing: border-box;
}

/* 左侧区域：用户信息 + 菜单 */
.left-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* 用户信息头部（在左侧区域内） */
.user-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

/* 左侧菜单 */
.left-menu {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1; /* 让菜单占据剩余空间 */
}

.menu-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px 12px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.menu-item:hover {
  background: rgba(24, 144, 255, 0.05);
  border-color: rgba(24, 144, 255, 0.2);
}

.menu-item.active {
  background: rgba(24, 144, 255, 0.1);
  border-color: #1890ff;
}

.menu-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(45deg, #1890ff, #69c0ff);
  border-radius: 8px;
  color: white;
  font-size: 20px;
  margin-bottom: 8px;
}

.menu-text {
  font-size: 12px;
  color: #666;
  text-align: center;
  font-weight: 500;
}

.menu-item.active .menu-text {
  color: #1890ff;
  font-weight: 600;
}

/* 中央内容区域 */
.center-content {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 16px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.room-scene {
  width: 100%;
  height: 300px;
  background: #f8f9fa;
  flex: 1;
}



/* 设备控制区域 */
.device-control-area {
  grid-column: 1 / 3; /* 从第一列到第三列（覆盖左侧菜单和中央内容区域） */
  grid-row: 2; /* 位于第二行 */
  background: white;
  padding: 20px;
  border-top: 1px solid #f0f0f0;
}

/* 房间tabs */
.room-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
  padding: 4px;
  background: #f0f0f0;
  border-radius: 8px;
  width: fit-content;
}

.room-tab {
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.room-tab:hover {
  color: #1890ff;
}

.room-tab.active {
  background: #1890ff;
  color: white;
}

/* 设备网格 */
.device-grid {
  display: flex;
  gap: 16px;
  overflow-x: auto;
  padding: 4px;
}

.device-card {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 16px;
  border: 2px solid transparent;
  transition: all 0.3s ease;
  min-width: 160px;
  width: 160px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.device-card:hover {
  border-color: #1890ff;
  background: rgba(24, 144, 255, 0.02);
}

.device-image {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  overflow: hidden;
  background: #fff;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.device-image .arco-icon {
  font-size: 32px;
  color: #1890ff;
}

.device-info {
  margin-bottom: 8px;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.device-name {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.device-location {
  font-size: 12px;
  color: #999;
}

.device-control {
  display: flex;
  justify-content: center;
  margin-top: auto;
}

/* 右侧面板 */
.right-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
  grid-row: 1 / -1; /* 跨越所有行，从第一行到最后一行 */
  align-self: stretch; /* 确保拉伸到整个可用高度 */
  justify-content: flex-start; /* 从顶部开始排列 */
  padding: 0; /* 移除默认内边距，让卡片自己控制间距 */
  height: 100%; /* 确保占满高度 */
}

.panel-card {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}

.card-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1890ff;
  font-size: 16px;
}

.card-title {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.card-subtitle {
  font-size: 10px;
  color: #999;
  margin-left: auto;
}

/* 房间总耗 */
.energy-overview {
  min-height: 240px;
  flex: 0.6; /* 让这个卡片占据更多可用空间 */
}

.energy-chart {
  position: relative;
}

.chart-container {
  width: 100%;
  height: 120px;
  margin-bottom: 16px;
}

.energy-legend {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 2px;
}

.legend-text {
  color: #333;
  min-width: 40px;
}

.legend-value {
  color: #999;
  margin-left: auto;
}

/* 日能耗 */
.daily-energy {
  min-height: 150px;
  flex: 0.5; /* 让这个卡片也占据一定的可用空间，但比房间总耗稍小 */
}

.daily-chart .chart-container {
  height: 250px;
}

/* 家庭能耗 */
.energy-info {
  text-align: center;
}

.energy-main {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 4px;
  margin-bottom: 8px;
}

.energy-number {
  font-size: 28px;
  font-weight: 700;
  color: #1890ff;
}

.energy-unit {
  font-size: 14px;
  color: #666;
}

.energy-period {
  font-size: 12px;
  color: #999;
  margin-left: 8px;
}

.energy-note {
  font-size: 11px;
  color: #999;
}

/* 家庭用水 */
.water-info {
  text-align: center;
}

.water-status {
  font-size: 16px;
  font-weight: 600;
  color: #1890ff;
  margin-bottom: 8px;
}

.water-details {
  font-size: 11px;
  color: #999;
  line-height: 1.4;
}

/* 家庭网络 */
.network-info {
  text-align: center;
}

.network-status {
  font-size: 16px;
  font-weight: 600;
  color: #52c41a;
  margin-bottom: 8px;
}

.network-details {
  font-size: 11px;
  color: #999;
  line-height: 1.4;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .main-layout {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .left-section {
    flex-direction: row;
    align-items: flex-start;
    gap: 20px;
  }
  
  .user-header {
    flex-shrink: 0;
    min-width: 200px;
  }
  
  .left-menu {
    flex-direction: row;
    overflow-x: auto;
    flex: 1;
  }
  
  .menu-item {
    min-width: 80px;
  }
  
  .right-panel {
    grid-row: 2;
  }
}

@media (max-width: 768px) {
  .smart-home {
    padding: 10px;
  }
  
  .device-grid {
    grid-template-columns: 1fr 1fr;
  }
  
  .room-scene {
    height: 200px;
  }
}
</style>