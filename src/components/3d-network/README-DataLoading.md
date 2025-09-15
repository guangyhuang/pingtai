# 3D网络数据加载系统

## 概述

本系统已从硬编码的JS数据文件改为动态JSON数据加载方式，支持从Neo4j导出的JSON文件加载图数据。

## 文件结构

```
src/components/3d-network/
├── data/
│   ├── dataLoader.js              # 数据加载器
│   ├── exported_graph_data.json   # Neo4j导出的图数据
│   ├── sailisiSampleData.js       # 示例数据（仅保留颜色配置）
│   └── README-DataLoading.md      # 本文档
├── core/
│   └── Graph.js                   # 图数据结构（已添加setData方法）
├── NetworkRenderer3D.js           # 3D渲染器（已更新数据加载逻辑）
└── test-data-loading.html         # 数据加载测试页面
```

## 数据格式

### JSON数据格式（Neo4j导出）

```json
{
  "nodes": [
    {
      "id": "节点ID",
      "name": "节点名称", 
      "type": "节点类型",
      "group": 分组编号,
      "label": "节点标签",
      "properties": { "属性名": "属性值" }
    }
  ],
  "links": [
    {
      "source": "源节点ID",
      "target": "目标节点ID", 
      "type": "关系类型",
      "weight": 权重,
      "rel_type": "关系类型名称",
      "properties": { "属性名": "属性值" }
    }
  ],
  "metadata": {
    "total_nodes": 节点总数,
    "total_relationships": 关系总数,
    "node_types": ["节点类型列表"],
    "relationship_types": ["关系类型列表"]
  }
}
```

### 转换后的内部格式

```javascript
{
  settings: {
    epoch: 'time',
    epochFormat: 'YYYY-M-D H:m:s', 
    source: 'source',
    target: 'target'
  },
  nodes: {
    "节点名称": {
      type: "节点类型",
      group: 分组编号,
      category: "分类",
      id: "节点ID",
      label: "节点标签",
      properties: { "属性名": "属性值" }
    }
  },
  links: [
    {
      source: "源节点名称",
      target: "目标节点名称",
      type: "关系类型", 
      weight: 权重,
      rel_type: "关系类型名称",
      properties: { "属性名": "属性值" }
    }
  ],
  metadata: { /* 元数据 */ }
}
```

## 使用方法

### 1. 基本使用

```javascript
import NetworkRenderer3D from './NetworkRenderer3D.js';

// 创建渲染器实例
const renderer = new NetworkRenderer3D(canvas);

// 初始化（自动加载数据）
await renderer.init();
```

### 2. 自定义数据路径

```javascript
// 加载指定路径的JSON数据
await renderer.loadGraphData('./path/to/your/data.json');
```

### 3. 数据加载器直接使用

```javascript
import { 
  loadGraphDataFromJSON, 
  validateGraphData, 
  getGraphStatistics 
} from './data/dataLoader.js';

// 加载数据
const graphData = await loadGraphDataFromJSON('./data.json');

// 验证数据
const validation = validateGraphData(graphData);

// 获取统计信息
const stats = getGraphStatistics(graphData);
```

## 数据转换规则

### 节点类型到分组的映射

| 节点类型 | 分组 | 分类 |
|---------|------|------|
| 工厂、区域、车间、生产线 | 1 | 制造 |
| 零部件、零件名称、组件、总成 | 1 | 制造 |
| 车型、产品 | 1 | 制造 |
| 故障现象、故障类别、问题事件 | 2 | 质量 |
| 检测、测试、监控 | 2 | 质量 |
| 根本原因、原因、分析 | 3 | 分析 |
| 发起人、责任人、人员 | 3 | 人员 |
| 供应商、频次、管理 | 4 | 管理 |
| 调度、计划 | 4 | 管理 |
| 系统、平台、工具 | 5 | 系统 |

### 关系类型处理

- 保持原始关系类型
- 默认权重为1
- 支持自定义权重

## 测试和调试

### 1. 使用测试页面

打开 `test-data-loading.html` 进行交互式测试：

```bash
# 在浏览器中打开
open test-data-loading.html
```

### 2. 使用测试脚本

```javascript
// 在浏览器控制台中运行
import('./test-json-loading.js').then(() => {
  testJSONDataLoading();
});
```

### 3. 数据验证

系统会自动验证加载的数据：

- ✅ 检查基本数据结构
- ✅ 验证节点和关系格式
- ⚠️ 显示数据警告
- ❌ 报告数据错误

## 错误处理

### 常见错误

1. **JSON文件不存在**
   - 错误：`HTTP error! status: 404`
   - 解决：检查文件路径是否正确

2. **JSON格式错误**
   - 错误：`SyntaxError: Unexpected token`
   - 解决：验证JSON文件格式

3. **数据验证失败**
   - 错误：`数据验证失败: 缺少节点数据`
   - 解决：检查JSON文件是否包含必需的字段

### Fallback机制

如果JSON数据加载失败，系统会自动使用默认数据：

```javascript
// 默认数据
{
  nodes: { '默认节点': { type: 'default', group: 1, category: '默认' } },
  links: [],
  metadata: { isDefault: true }
}
```

## 性能优化

### 大数据集处理

- 支持大型图数据（1000+节点）
- 自动数据验证和统计
- 内存优化的数据结构

### 加载策略

- 异步数据加载
- 进度反馈
- 错误恢复机制

## 扩展功能

### 自定义数据转换

可以扩展 `dataLoader.js` 中的转换函数：

```javascript
// 自定义节点类型映射
function getGroupByType(type) {
  const customMap = {
    '自定义类型': 6
  };
  return customMap[type] || getDefaultGroup(type);
}
```

### 数据预处理

支持在加载前对数据进行预处理：

```javascript
// 在loadGraphDataFromJSON中添加预处理逻辑
const preprocessedData = preprocessData(rawData);
```

## 更新日志

- **v1.0.0**: 初始版本，支持从JSON文件动态加载数据
- **v1.1.0**: 添加数据验证和统计功能
- **v1.2.0**: 优化大数据集处理性能
- **v1.3.0**: 添加测试页面和调试工具

## 注意事项

1. **文件路径**: 确保JSON文件路径相对于项目根目录正确
2. **数据格式**: 严格按照Neo4j导出格式组织数据
3. **性能**: 大型数据集可能需要较长的加载时间
4. **兼容性**: 保持与现有渲染逻辑的兼容性

## 技术支持

如有问题，请检查：

1. 浏览器控制台错误信息
2. 网络请求状态
3. 数据格式验证结果
4. 测试页面输出日志



