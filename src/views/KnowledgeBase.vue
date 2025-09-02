<template>
  <div class="knowledge-base-page">
    <div class="page-header">
      <h2>知识库</h2>
      <p>管理和维护企业知识资产</p>
    </div>
    
    <div class="content-container">
      <div class="knowledge-sections">
        <!-- 图数据库链接 -->
        <div class="knowledge-card graph-database-card">
          <div class="card-header">
            <div class="card-icon">
              <icon-database />
            </div>
            <div class="card-title">
              <h3>图数据库</h3>
              <p>Neo4j 图数据库管理界面</p>
            </div>
          </div>
          <div class="card-content">
            <p>访问 Neo4j 图数据库管理界面，查看和管理知识图谱数据</p>
            <div class="database-stats">
              <div class="stat-item">18个节点</div>
              <div class="stat-item">65个关系</div>
            </div>
            <div class="card-actions">
              <a-button 
                type="primary" 
                size="large"
                @click="openGraphDatabase"
                class="action-button"
              >
                <template #icon><icon-external-link /></template>
                打开图数据库
              </a-button>
            </div>
          </div>
        </div>

        <!-- 向量数据库 -->
        <div class="knowledge-card vector-database-card">
          <div class="card-header">
            <div class="card-icon">
              <icon-vector />
            </div>
            <div class="card-title">
              <h3>向量数据库</h3>
              <p>高维向量数据存储与检索</p>
            </div>
          </div>
          <div class="card-content">
            <p>管理和查询高维向量数据，支持语义搜索和相似性匹配</p>
            <div class="vector-stats">
              <div class="stat-item">向量维度：1024</div>
              <div class="stat-item">知识切片：6160</div>
            </div>
            <div class="card-actions">
              <a-button 
                type="primary" 
                size="large"
                class="action-button"
                @click="openVectorDatabase"
              >
                <template #icon><icon-search /></template>
                打开向量数据库
              </a-button>
            </div>
          </div>
        </div>

        <!-- 文档库 -->
        <div class="knowledge-card document-library-card">
          <div class="card-header">
            <div class="card-icon">
              <icon-file />
            </div>
            <div class="card-title">
              <h3>文档库</h3>
              <p>企业文档管理与检索系统</p>
            </div>
          </div>
          <div class="card-content">
            <p>存储、管理和检索企业各类文档，支持全文搜索和智能分类</p>
            <div class="document-stats">
              <div class="stat-item">6份PPT   3份PDF</div>
              <div class="stat-item">4份Word   1份Excel</div>
            </div>
            <div class="card-actions">
              <a-button 
                type="primary" 
                size="large"
                class="action-button"
                @click="openDocumentLibrary"
              >
                <template #icon><icon-folder /></template>
                打开文档库
              </a-button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { Message } from '@arco-design/web-vue'

// 知识库页面逻辑

// 打开图数据库
const openGraphDatabase = () => {
  try {
    // 在新窗口中打开图数据库链接
    window.open('http://localhost:7474/', '_blank')
    Message.success('正在打开图数据库管理界面')
  } catch (error) {
    console.error('打开图数据库失败:', error)
    Message.error('打开图数据库失败，请检查链接是否可用')
  }
}

// 打开向量数据库
const openVectorDatabase = () => {
  try {
    // 跳转到SQLite查看器页面
    window.location.href = '/sqlite-viewer'
    Message.success('正在打开向量数据库查看器')
  } catch (error) {
    console.error('打开向量数据库失败:', error)
    Message.error('打开向量数据库失败，请检查路径是否正确')
  }
}

// 打开文档库
const openDocumentLibrary = () => {
  try {
    // 跳转到文档库查看器页面
    window.location.href = '/document-library-viewer'
    Message.success('正在打开文档库查看器')
  } catch (error) {
    console.error('打开文档库失败:', error)
    Message.error('打开文档库失败，请检查路径是否正确')
  }
}


</script>

<style scoped>
.knowledge-base-page {
  padding: 24px;
}

.page-header {
  margin-bottom: 24px;
}

.page-header h2 {
  margin: 0 0 8px 0;
  font-size: 24px;
  font-weight: 600;
  color: #000000;
}

.page-header p {
  margin: 0;
  color: #666;
}

.content-container {
  background: white;
  padding: 24px;
  border-radius: 8px;
  min-height: 400px;
}

.knowledge-sections {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 24px;
  margin-top: 20px;
}

.knowledge-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border: 1px solid #f0f0f0;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.knowledge-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.knowledge-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
}

.graph-database-card::before {
  background: linear-gradient(90deg, #4facfe 0%, #00f2fe 100%);
}

.management-card::before {
  background: linear-gradient(90deg, #43e97b 0%, #38f9d7 100%);
}

.vector-database-card::before {
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
}

.document-library-card::before {
  background: linear-gradient(90deg, #fa709a 0%, #fee140 100%);
}

.card-header {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  gap: 16px;
}

.card-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: white;
}

.graph-database-card .card-icon {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.management-card .card-icon {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.vector-database-card .card-icon {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.document-library-card .card-icon {
  background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
}

.card-title h3 {
  margin: 0 0 4px 0;
  font-size: 20px;
  font-weight: 600;
  color: #1d2129;
}

.card-title p {
  margin: 0;
  color: #86909c;
  font-size: 14px;
}

.card-content p {
  margin: 0 0 20px 0;
  color: #4e5969;
  line-height: 1.6;
  font-size: 14px;
}

.database-stats {
  margin: 0 0 20px 0;
  background: rgba(24, 144, 255, 0.1);
  padding: 12px;
  border-radius: 6px;
  border-left: 3px solid #1890ff;
}

.database-stats .stat-item {
  color: #1890ff;
  font-weight: 500;
  font-size: 16px;
  padding: 4px 0;
  text-align: center;
}

.database-stats .stat-item:first-child {
  margin-bottom: 8px;
  border-bottom: 1px solid rgba(24, 144, 255, 0.2);
  padding-bottom: 8px;
}

.document-stats {
  margin: 0 0 20px 0;
  background: rgba(250, 112, 154, 0.1);
  padding: 12px;
  border-radius: 6px;
  border-left: 3px solid #fa709a;
}

.document-stats .stat-item {
  color: #fa709a;
  font-weight: 500;
  font-size: 16px;
  padding: 4px 0;
  text-align: center;
}

.document-stats .stat-item:first-child {
  margin-bottom: 8px;
  border-bottom: 1px solid rgba(250, 112, 154, 0.2);
  padding-bottom: 8px;
}

.vector-stats {
  margin: 0 0 20px 0;
  background: rgba(102, 126, 234, 0.1);
  padding: 12px;
  border-radius: 6px;
  border-left: 3px solid #667eea;
}

.vector-stats .stat-item {
  color: #667eea;
  font-weight: 500;
  font-size: 16px;
  padding: 4px 0;
  text-align: center;
}

.vector-stats .stat-item:first-child {
  margin-bottom: 8px;
  border-bottom: 1px solid rgba(102, 126, 234, 0.2);
  padding-bottom: 8px;
}

.card-actions {
  display: flex;
  gap: 12px;
}

.action-button {
  flex: 1;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .knowledge-sections {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .knowledge-card {
    padding: 20px;
  }
  
  .card-header {
    flex-direction: column;
    text-align: center;
    gap: 12px;
  }
}
</style>
