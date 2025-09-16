<template>
  <div class="smart-campus-container">
    <div class="page-header">
      <h1 class="page-title">智慧校园</h1>
      <p class="page-description">基于数字孪生技术的智能化校园管理平台</p>
    </div>
    
    <div class="campus-overview">
      <div class="overview-cards">
        <div class="card">
          <div class="card-icon">🏫</div>
          <div class="card-content">
            <h3>校园建筑</h3>
            <p>教学楼、图书馆、实验室等建筑的三维数字化管理</p>
          </div>
        </div>
        
        <div class="card">
          <div class="card-icon">👥</div>
          <div class="card-content">
            <h3>人员管理</h3>
            <p>学生、教师、访客的智能识别与轨迹追踪</p>
          </div>
        </div>
        
        <div class="card">
          <div class="card-icon">🚗</div>
          <div class="card-content">
            <h3>交通管理</h3>
            <p>车辆进出、停车位管理、交通流量监控</p>
          </div>
        </div>
        
        <div class="card">
          <div class="card-icon">🌡️</div>
          <div class="card-content">
            <h3>环境监测</h3>
            <p>空气质量、温湿度、噪音等环境参数实时监控</p>
          </div>
        </div>
        
        <div class="card">
          <div class="card-icon">⚡</div>
          <div class="card-content">
            <h3>能源管理</h3>
            <p>电力、水、燃气等能源消耗的智能监控与优化</p>
          </div>
        </div>
        
        <div class="card">
          <div class="card-icon">🔒</div>
          <div class="card-content">
            <h3>安全监控</h3>
            <p>视频监控、门禁系统、消防安全的统一管理</p>
          </div>
        </div>
      </div>
    </div>
    
    <div class="campus-features">
      <h2 class="section-title">核心功能</h2>
      <div class="features-grid">
        <div class="feature-item">
          <div class="feature-icon">📊</div>
          <h3>数据可视化</h3>
          <p>实时数据大屏展示，多维度数据分析与展示</p>
        </div>
        
        <div class="feature-item">
          <div class="feature-icon">🤖</div>
          <h3>智能决策</h3>
          <p>基于AI算法的智能决策支持系统</p>
        </div>
        
        <div class="feature-item">
          <div class="feature-icon">📱</div>
          <h3>移动应用</h3>
          <p>师生移动端应用，随时随地访问校园服务</p>
        </div>
        
        <div class="feature-item">
          <div class="feature-icon">🔗</div>
          <h3>系统集成</h3>
          <p>与现有校园系统无缝集成，统一管理</p>
        </div>
      </div>
    </div>
    
    <div class="campus-stats">
      <h2 class="section-title">校园数据统计</h2>
      <div class="stats-grid">
        <div class="stat-item">
          <div class="stat-number">{{ campusStats.students }}</div>
          <div class="stat-label">在校学生</div>
        </div>
        
        <div class="stat-item">
          <div class="stat-number">{{ campusStats.teachers }}</div>
          <div class="stat-label">教职工</div>
        </div>
        
        <div class="stat-item">
          <div class="stat-number">{{ campusStats.buildings }}</div>
          <div class="stat-label">建筑数量</div>
        </div>
        
        <div class="stat-item">
          <div class="stat-number">{{ campusStats.area }}</div>
          <div class="stat-label">占地面积(亩)</div>
        </div>
        
        <div class="stat-item">
          <div class="stat-number">{{ campusStats.devices }}</div>
          <div class="stat-label">智能设备</div>
        </div>
        
        <div class="stat-item">
          <div class="stat-number">{{ campusStats.systems }}</div>
          <div class="stat-label">集成系统</div>
        </div>
      </div>
    </div>
    
    <div class="campus-demo">
      <h2 class="section-title">3D校园演示</h2>
      <div class="demo-container">
        <div class="demo-placeholder">
          <div class="demo-icon">🏛️</div>
          <h3>3D校园模型</h3>
          <p>基于数字孪生技术的三维校园可视化</p>
          <button class="demo-btn" @click="open3DViewer">查看3D模型</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

// 校园统计数据
const campusStats = ref({
  students: '15,000+',
  teachers: '1,200+',
  buildings: '45',
  area: '2,500',
  devices: '3,500+',
  systems: '12'
})

// 打开3D查看器
const open3DViewer = () => {
  // 这里可以集成3D模型查看器
  alert('3D校园模型查看器功能开发中...')
}

onMounted(() => {
  console.log('智慧校园页面已加载')
})
</script>

<style scoped>
.smart-campus-container {
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
  min-height: 100vh;
}

.page-header {
  text-align: center;
  margin-bottom: 40px;
}

.page-title {
  font-size: 36px;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 12px;
}

.page-description {
  font-size: 18px;
  color: #666;
  margin: 0;
}

.campus-overview {
  margin-bottom: 60px;
}

.overview-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
  margin-bottom: 40px;
}

.card {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 16px;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.card-icon {
  font-size: 48px;
  flex-shrink: 0;
}

.card-content h3 {
  font-size: 20px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 8px 0;
}

.card-content p {
  font-size: 14px;
  color: #666;
  margin: 0;
  line-height: 1.5;
}

.campus-features {
  margin-bottom: 60px;
}

.section-title {
  font-size: 28px;
  font-weight: 600;
  color: #1a1a1a;
  text-align: center;
  margin-bottom: 40px;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 24px;
}

.feature-item {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 24px;
  text-align: center;
  transition: transform 0.3s ease;
}

.feature-item:hover {
  transform: translateY(-2px);
}

.feature-icon {
  font-size: 40px;
  margin-bottom: 16px;
}

.feature-item h3 {
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 12px 0;
}

.feature-item p {
  font-size: 14px;
  color: #666;
  margin: 0;
  line-height: 1.5;
}

.campus-stats {
  margin-bottom: 60px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 24px;
}

.stat-item {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 12px;
  padding: 24px;
  text-align: center;
  transition: transform 0.3s ease;
}

.stat-item:hover {
  transform: translateY(-2px);
}

.stat-number {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  opacity: 0.9;
}

.campus-demo {
  margin-bottom: 40px;
}

.demo-container {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 60px 24px;
  text-align: center;
}

.demo-placeholder {
  max-width: 500px;
  margin: 0 auto;
}

.demo-icon {
  font-size: 80px;
  margin-bottom: 24px;
}

.demo-placeholder h3 {
  font-size: 24px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 12px 0;
}

.demo-placeholder p {
  font-size: 16px;
  color: #666;
  margin: 0 0 24px 0;
}

.demo-btn {
  background: #007bff;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 12px 24px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.demo-btn:hover {
  background: #0056b3;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .smart-campus-container {
    padding: 15px;
  }
  
  .page-title {
    font-size: 28px;
  }
  
  .page-description {
    font-size: 16px;
  }
  
  .overview-cards {
    grid-template-columns: 1fr;
  }
  
  .card {
    flex-direction: column;
    text-align: center;
  }
  
  .features-grid {
    grid-template-columns: 1fr;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .demo-container {
    padding: 40px 20px;
  }
  
  .demo-icon {
    font-size: 60px;
  }
}

@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
