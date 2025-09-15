# 📊 CSV图谱分析系统

一个完整的CSV数据解析和图谱可视化系统，包含Python后端和Vue.js前端，能够自动分析CSV数据并生成交互式网络图谱。

## 🚀 快速开始

### 方法一：一键启动（推荐）
```bash
# 运行启动脚本，自动启动前端和后端服务
start_csv_graph.bat
```

### 方法二：手动启动
```bash
# 1. 启动后端服务
cd Graph_backend
python start_server.py

# 2. 启动前端服务（新终端窗口）
npm run dev
```

## 📁 项目结构

```
New_Project/
├── Graph_backend/                 # Python后端服务
│   ├── app.py                    # Flask主应用
│   ├── start_server.py           # 启动脚本
│   ├── start_server.bat          # Windows批处理启动脚本
│   ├── test_api.py               # API测试脚本
│   ├── requirements.txt          # Python依赖
│   ├── sample_data.csv           # 示例数据
│   └── README.md                 # 后端文档
├── src/
│   ├── components/3d-network/
│   │   ├── SimpleD3Graph.vue     # D3图谱组件
│   │   └── CsvGraphUploader.vue  # CSV上传组件
│   └── views/
│       └── CsvGraphView.vue      # CSV图谱分析页面
├── start_csv_graph.bat           # 一键启动脚本
└── CSV_GRAPH_SYSTEM_README.md    # 本文档
```

## 🎯 功能特性

### 🔧 后端功能 (Python Flask)
- **CSV文件解析**：支持UTF-8和GBK编码
- **智能节点生成**：根据列名和数据类型自动分组
- **相关性分析**：计算数值型列之间的相关性
- **统计信息生成**：提供详细的数据统计
- **RESTful API**：完整的API接口
- **CORS支持**：跨域请求支持
- **错误处理**：完善的异常处理机制

### 🎨 前端功能 (Vue.js + D3.js)
- **拖拽上传**：支持拖拽和点击上传CSV文件
- **实时处理**：实时显示处理进度
- **交互式图谱**：可拖拽、缩放、重置的D3图谱
- **数据统计**：直观的数据统计展示
- **响应式设计**：适配不同屏幕尺寸
- **错误提示**：友好的错误信息显示

## 📋 API接口

### 1. 健康检查
```http
GET /api/health
```

### 2. 上传CSV文件
```http
POST /api/upload-csv
Content-Type: multipart/form-data
```

### 3. 处理CSV数据
```http
POST /api/process-csv-data
Content-Type: application/json
```

### 4. 获取示例数据
```http
GET /api/sample-data
```

## 🎨 图谱解读

### 节点 (Nodes)
- **大小**：反映数据的重要性和完整性
- **颜色**：表示不同的数据类型分组
  - 🔴 标识符 (identifier)
  - 🔵 名称 (name)
  - 🟢 日期时间 (datetime)
  - 🟡 财务数据 (financial)
  - 🟣 计数 (count)
  - 🟠 数值型 (numeric)
  - ⚪ 分类数据 (categorical)

### 连线 (Links)
- **粗细**：反映相关性强度
- **颜色**：正相关(灰色) / 负相关(红色)
- **阈值**：只显示相关性 ≥ 0.3 的连接

## 📊 数据统计

系统会自动生成以下统计信息：
- 总行数和列数
- 数值型、分类型、日期型列的数量
- 缺失数据百分比
- 每列的详细统计（均值、标准差、最值等）

## 🛠️ 技术栈

### 后端
- **Flask**: Web框架
- **Pandas**: 数据处理
- **NumPy**: 数值计算
- **Flask-CORS**: 跨域支持

### 前端
- **Vue.js 3**: 前端框架
- **D3.js**: 数据可视化
- **Vite**: 构建工具

## 📝 使用示例

### 1. 准备CSV文件
```csv
name,age,salary,department,experience_years
张三,28,8500,技术部,5
李四,32,12000,技术部,8
王五,25,6500,市场部,3
```

### 2. 上传文件
- 访问 `http://localhost:5173/csv-graph`
- 拖拽或点击上传CSV文件
- 等待处理完成

### 3. 查看图谱
- 系统自动生成节点和连线
- 可以拖拽节点、缩放图谱
- 查看数据统计信息

## 🧪 测试

### 运行API测试
```bash
cd Graph_backend
python test_api.py
```

### 使用示例数据
系统提供了示例数据文件 `Graph_backend/sample_data.csv`，可以直接用于测试。

## 🚨 故障排除

### 常见问题

1. **后端服务无法启动**
   - 检查Python版本 (需要3.7+)
   - 安装依赖：`pip install -r requirements.txt`
   - 检查端口5000是否被占用

2. **前端无法连接后端**
   - 确保后端服务正在运行
   - 检查CORS配置
   - 验证API地址是否正确

3. **CSV文件解析失败**
   - 检查文件编码（支持UTF-8和GBK）
   - 确保文件格式正确
   - 检查文件大小（限制16MB）

4. **图谱显示异常**
   - 检查浏览器控制台错误
   - 确保D3.js正确加载
   - 验证数据格式是否正确

## 🔧 配置选项

### 后端配置
- **端口**: 5000
- **最大文件大小**: 16MB
- **相关性阈值**: 0.3
- **调试模式**: 开启

### 前端配置
- **端口**: 5173 (Vite默认)
- **API地址**: http://localhost:5000
- **图谱尺寸**: 800x600

## 📈 性能优化

- 使用Pandas进行高效数据处理
- D3.js力导向图算法优化
- 前端组件懒加载
- 文件上传进度显示

## 🔒 安全考虑

- 文件类型验证
- 文件大小限制
- 临时文件自动清理
- CORS配置限制

## 📞 支持

如有问题，请检查：
1. 控制台日志输出
2. 网络请求状态
3. 依赖包安装情况
4. 文件格式和编码

## 🎉 总结

这个CSV图谱分析系统提供了：
- ✅ 完整的后端API服务
- ✅ 美观的前端界面
- ✅ 智能的数据分析
- ✅ 交互式图谱可视化
- ✅ 详细的使用文档
- ✅ 一键启动脚本

现在您可以轻松上传CSV文件，自动生成美观的数据关系图谱！







