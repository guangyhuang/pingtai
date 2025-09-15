# Graph Backend - CSV数据解析服务

这是一个基于Flask的Python后端服务，专门用于解析CSV数据并生成图谱节点数据，为前端图谱展示提供数据支持。

## 🚀 快速开始

### 方法一：使用批处理脚本（推荐）
```bash
# Windows用户
start_server.bat
```

### 方法二：使用Python脚本
```bash
# 安装依赖
pip install -r requirements.txt

# 启动服务
python start_server.py
```

### 方法三：直接运行Flask应用
```bash
# 安装依赖
pip install -r requirements.txt

# 启动服务
python app.py
```

## 📋 API端点

### 1. 健康检查
```http
GET /api/health
```
**响应示例：**
```json
{
  "status": "healthy",
  "message": "Graph Backend API is running",
  "timestamp": "2024-01-01T12:00:00"
}
```

### 2. 上传CSV文件
```http
POST /api/upload-csv
Content-Type: multipart/form-data

file: [CSV文件]
```
**响应示例：**
```json
{
  "nodes": [
    {
      "id": "column_name",
      "name": "列名称",
      "group": "numeric",
      "color": "#FF6B6B",
      "size": 25,
      "stats": {
        "total_count": 100,
        "null_count": 0,
        "unique_count": 50,
        "data_type": "int64",
        "mean": 25.5,
        "std": 10.2,
        "min": 1,
        "max": 100
      }
    }
  ],
  "links": [
    {
      "source": "column1",
      "target": "column2",
      "value": 0.75,
      "strength": 0.75,
      "type": "correlation",
      "color": "#999"
    }
  ],
  "stats": {
    "total_rows": 100,
    "total_columns": 5,
    "numeric_columns": 3,
    "categorical_columns": 2,
    "datetime_columns": 0,
    "missing_data_percentage": 2.5,
    "processed_at": "2024-01-01T12:00:00"
  },
  "success": true,
  "message": "CSV数据解析成功"
}
```

### 3. 处理CSV数据（直接传输）
```http
POST /api/process-csv-data
Content-Type: application/json

{
  "csv_data": "name,age,salary\nJohn,25,5000\nJane,30,6000"
}
```

### 4. 获取示例数据
```http
GET /api/sample-data
```

## 🎯 功能特性

### 📊 智能节点生成
- **自动分组**：根据列名和数据类型自动将列分组
  - `identifier`: ID、键值等标识符
  - `name`: 名称、标题等文本
  - `datetime`: 日期时间相关
  - `financial`: 价格、金额等财务数据
  - `count`: 计数、数量等
  - `numeric`: 数值型数据
  - `categorical`: 分类数据

- **动态颜色**：为每个节点分配独特的颜色
- **智能大小**：根据数据完整性和重要性计算节点大小

### 🔗 智能连线生成
- **相关性分析**：计算数值型列之间的相关性
- **阈值过滤**：只显示相关性较强的连接（默认阈值：0.3）
- **动态强度**：连线粗细反映相关性强度

### 📈 详细统计信息
- **数据概览**：总行数、列数、数据类型分布
- **缺失数据**：计算缺失数据百分比
- **列统计**：每列的详细统计信息（均值、标准差、最值等）

## 🛠️ 技术栈

- **Flask**: Web框架
- **Flask-CORS**: 跨域支持
- **Pandas**: 数据处理
- **NumPy**: 数值计算
- **Python 3.7+**: 运行环境

## 📁 项目结构

```
Graph_backend/
├── app.py                 # 主应用文件
├── start_server.py        # 启动脚本
├── start_server.bat       # Windows批处理启动脚本
├── requirements.txt       # 依赖包列表
├── README.md             # 项目文档
└── uploads/              # 临时文件上传目录（自动创建）
```

## 🔧 配置选项

### 服务器配置
- **主机**: 0.0.0.0（允许外部访问）
- **端口**: 5000
- **调试模式**: 开启
- **最大文件大小**: 16MB

### 图谱生成配置
- **相关性阈值**: 0.3（可在代码中调整）
- **颜色调色板**: 20种预定义颜色
- **节点基础大小**: 20px
- **碰撞半径**: 60px

## 🚨 错误处理

服务包含完整的错误处理机制：
- 文件格式验证
- 编码自动检测（UTF-8/GBK）
- 数据解析异常处理
- 详细的错误日志记录

## 📝 使用示例

### 前端调用示例（JavaScript）
```javascript
// 上传CSV文件
const formData = new FormData();
formData.append('file', csvFile);

fetch('http://localhost:5000/api/upload-csv', {
  method: 'POST',
  body: formData
})
.then(response => response.json())
.then(data => {
  if (data.success) {
    // 使用data.nodes和data.links更新图谱
    updateGraph(data.nodes, data.links);
  } else {
    console.error('处理失败:', data.message);
  }
});

// 直接处理CSV数据
fetch('http://localhost:5000/api/process-csv-data', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    csv_data: csvString
  })
})
.then(response => response.json())
.then(data => {
  // 处理返回的图谱数据
});
```

## 🐛 故障排除

### 常见问题

1. **端口被占用**
   - 修改`app.py`中的端口号
   - 或使用`netstat -ano | findstr :5000`查找占用进程

2. **依赖安装失败**
   - 确保Python版本 >= 3.7
   - 使用`pip install --upgrade pip`升级pip
   - 尝试使用虚拟环境

3. **CSV编码问题**
   - 服务会自动尝试UTF-8和GBK编码
   - 建议将CSV文件保存为UTF-8编码

4. **跨域问题**
   - 服务已配置CORS支持
   - 如仍有问题，检查前端请求URL是否正确

## 📞 支持

如有问题或建议，请检查：
1. 控制台日志输出
2. 浏览器开发者工具的网络请求
3. 确保所有依赖包已正确安装

---

**注意**: 这是一个开发环境配置，生产环境请相应调整安全设置和性能配置。







