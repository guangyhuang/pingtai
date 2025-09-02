<template>
  <div class="knowledge-base-page">
    <div class="page-header">
      <h2>知识库</h2>
      <p>管理和维护企业知识资产</p>
    </div>
    
    <div class="knowledge-stats-container">
      <!-- 图数据库卡片 -->
      <div class="knowledge-card graph-database-card">
        <div class="card-header">
          <h3>图数据库</h3>
        </div>
        <div class="card-content">
          <div class="stat-item">
            <span class="stat-number">{{ graphDatabase.nodes }}</span>
            <span class="stat-label">个节点</span>
          </div>
          <div class="stat-item">
            <span class="stat-number">{{ graphDatabase.relations }}</span>
            <span class="stat-label">个关系</span>
          </div>
        </div>
      </div>

      <!-- 文档库卡片 -->
      <div class="knowledge-card document-library-card">
        <div class="card-header">
          <h3>文档库</h3>
        </div>
        <div class="card-content">
          <div class="document-grid">
            <div class="document-type">
              <span class="doc-count">{{ documentLibrary.ppt }}</span>
              <span class="doc-label">份PPT</span>
            </div>
            <div class="document-type">
              <span class="doc-count">{{ documentLibrary.pdf }}</span>
              <span class="doc-label">份PDF</span>
            </div>
            <div class="document-type">
              <span class="doc-count">{{ documentLibrary.word }}</span>
              <span class="doc-label">份Word</span>
            </div>
            <div class="document-type">
              <span class="doc-count">{{ documentLibrary.excel }}</span>
              <span class="doc-label">份Excel</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 向量数据库卡片 -->
      <div class="knowledge-card vector-database-card">
        <div class="card-header">
          <h3>向量数据库</h3>
        </div>
        <div class="card-content">
          <div class="stat-item">
            <span class="stat-label">向量维度：</span>
            <span class="stat-number">{{ vectorDatabase.dimensions }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">知识切片：</span>
            <span class="stat-number">{{ vectorDatabase.knowledgeSlices }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 操作按钮区域 -->
    <div class="action-buttons">
      <a-button type="primary" size="large" @click="viewGraphDatabase">
        <template #icon><icon-nodes /></template>
        查看图数据库
      </a-button>
      <a-button type="outline" size="large" @click="browseDocuments">
        <template #icon><icon-folder /></template>
        浏览文档库
      </a-button>
      <a-button type="outline" size="large" @click="searchVector">
        <template #icon><icon-search /></template>
        向量检索
      </a-button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 知识库统计数据
const graphDatabase = ref({
  nodes: 18,
  relations: 65
})

const documentLibrary = ref({
  ppt: 6,
  pdf: 3,
  word: 4,
  excel: 1
})

const vectorDatabase = ref({
  dimensions: 1024,
  knowledgeSlices: 6160
})

// 操作方法
const viewGraphDatabase = () => {
  router.push('/knowledge-graph')
}

const browseDocuments = () => {
  // 跳转到文档浏览页面或打开文档管理功能
  console.log('浏览文档库')
}

const searchVector = () => {
  // 打开向量检索功能
  console.log('向量检索')
}
</script>

<style scoped>
.knowledge-base-page {
  padding: 32px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  position: relative;
}

.knowledge-base-page::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: 
    radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.3) 0%, transparent 50%),
    radial-gradient(circle at 80% 20%, rgba(255, 119, 198, 0.3) 0%, transparent 50%),
    radial-gradient(circle at 40% 40%, rgba(120, 219, 226, 0.3) 0%, transparent 50%);
  pointer-events: none;
}

.page-header {
  margin-bottom: 48px;
  text-align: center;
  position: relative;
  z-index: 1;
}

.page-header h2 {
  margin: 0 0 12px 0;
  font-size: 36px;
  font-weight: 700;
  background: linear-gradient(135deg, #ffffff 0%, #f8f9ff 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  letter-spacing: -0.5px;
}

.page-header p {
  margin: 0;
  color: rgba(255, 255, 255, 0.8);
  font-size: 18px;
  font-weight: 400;
}

.knowledge-stats-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 32px;
  margin-bottom: 48px;
  max-width: 1400px;
  margin-left: auto;
  margin-right: auto;
  position: relative;
  z-index: 1;
}

.knowledge-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 24px;
  padding: 32px;
  box-shadow: 
    0 8px 32px rgba(0, 0, 0, 0.1),
    0 2px 8px rgba(0, 0, 0, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}

.knowledge-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #667eea, #764ba2, #f093fb);
  border-radius: 24px 24px 0 0;
}

.knowledge-card:hover {
  transform: translateY(-8px) scale(1.02);
  box-shadow: 
    0 20px 60px rgba(0, 0, 0, 0.15),
    0 8px 24px rgba(0, 0, 0, 0.1);
  border-color: rgba(255, 255, 255, 0.3);
}

.graph-database-card::before {
  background: linear-gradient(90deg, #667eea, #764ba2);
}

.document-library-card::before {
  background: linear-gradient(90deg, #f093fb, #f5576c);
}

.vector-database-card::before {
  background: linear-gradient(90deg, #4facfe, #00f2fe);
}

.card-header {
  text-align: center;
  margin-bottom: 28px;
  position: relative;
}

.card-header h3 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #2d3748;
  letter-spacing: -0.3px;
}

.card-content {
  text-align: center;
}

/* 图数据库和向量数据库卡片样式 */
.graph-database-card .stat-item,
.vector-database-card .stat-item {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 16px 24px;
  background: linear-gradient(135deg, #f8faff 0%, #f1f5ff 100%);
  border-radius: 16px;
  border: 1px solid rgba(102, 126, 234, 0.1);
}

.graph-database-card .stat-item:last-child,
.vector-database-card .stat-item:last-child {
  margin-bottom: 0;
}

.stat-number {
  font-size: 40px;
  font-weight: 800;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: -1px;
}

.stat-label {
  font-size: 18px;
  color: #4a5568;
  font-weight: 600;
}

/* 文档库卡片特殊样式 */
.document-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.document-type {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 20px 16px;
  background: linear-gradient(135deg, #fff5f5 0%, #fef5e7 100%);
  border-radius: 16px;
  border: 1px solid rgba(245, 87, 108, 0.1);
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
}

.document-type::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background: linear-gradient(90deg, #f093fb, #f5576c);
}

.document-type:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(245, 87, 108, 0.15);
}

.doc-count {
  font-size: 28px;
  font-weight: 800;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.doc-label {
  font-size: 16px;
  color: #4a5568;
  font-weight: 600;
}

/* 操作按钮区域 */
.action-buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
  flex-wrap: wrap;
  max-width: 700px;
  margin: 0 auto;
  position: relative;
  z-index: 1;
}

.action-buttons .arco-btn {
  min-width: 180px;
  height: 48px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 24px;
  border: none;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
}

.action-buttons .arco-btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.action-buttons .arco-btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(102, 126, 234, 0.3);
}

.action-buttons .arco-btn-outline {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  color: #667eea;
  border: 1px solid rgba(102, 126, 234, 0.2);
}

.action-buttons .arco-btn-outline:hover {
  transform: translateY(-2px);
  background: rgba(255, 255, 255, 1);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  color: #5a67d8;
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .knowledge-stats-container {
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 24px;
  }
}

@media (max-width: 768px) {
  .knowledge-base-page {
    padding: 24px;
  }
  
  .page-header h2 {
    font-size: 28px;
  }
  
  .page-header p {
    font-size: 16px;
  }
  
  .knowledge-stats-container {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .knowledge-card {
  padding: 24px;
  }
  
  .card-header h3 {
    font-size: 20px;
  }
  
  .stat-number {
    font-size: 32px;
  }
  
  .doc-count {
    font-size: 24px;
  }
  
  .action-buttons {
    flex-direction: column;
    align-items: center;
    gap: 16px;
  }
  
  .action-buttons .arco-btn {
    width: 100%;
    max-width: 300px;
  }
}

@media (max-width: 480px) {
  .knowledge-base-page {
    padding: 16px;
  }
  
  .page-header {
    margin-bottom: 32px;
  }
  
  .page-header h2 {
    font-size: 24px;
  }
  
  .knowledge-card {
    padding: 20px;
    border-radius: 20px;
  }
  
  .document-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .stat-number {
    font-size: 28px;
  }
  
  .doc-count {
    font-size: 20px;
  }
  
  .stat-label, .doc-label {
    font-size: 14px;
  }
}

/* 深色模式适配 */
@media (prefers-color-scheme: dark) {
  .knowledge-card {
    background: rgba(26, 32, 56, 0.95);
    border-color: rgba(255, 255, 255, 0.1);
  }
  
  .card-header h3 {
    color: #e2e8f0;
  }
  
  .stat-label, .doc-label {
    color: #a0aec0;
  }
  
  .graph-database-card .stat-item,
  .vector-database-card .stat-item {
    background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
    border-color: rgba(102, 126, 234, 0.2);
  }
  
  .document-type {
    background: linear-gradient(135deg, rgba(240, 147, 251, 0.1) 0%, rgba(245, 87, 108, 0.1) 100%);
    border-color: rgba(245, 87, 108, 0.2);
  }
}
</style>
