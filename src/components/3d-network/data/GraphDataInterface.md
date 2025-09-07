# 图数据库接口规范

## 数据格式标准

### 1. 顶层结构
```json
{
  "metadata": {
    "name": "图谱名称",
    "version": "1.0.0",
    "description": "图谱描述",
    "created_at": "2024-01-01T00:00:00Z",
    "node_count": 100,
    "edge_count": 200
  },
  "nodes": [...],
  "edges": [...]
}
```

### 2. 节点（Node）结构
```json
{
  "id": "unique_node_id",           // 必需：唯一标识符
  "name": "节点显示名称",              // 必需：显示名称
  "type": "节点类型",                 // 必需：节点类型（用于分类和样式）
  "label": "节点标签",                // 可选：显示标签，默认使用name
  "category": "节点分类",             // 可选：更细粒度的分类
  "group": 1,                       // 可选：分组编号（用于颜色分组）
  "size": 10,                       // 可选：节点大小，默认10
  "color": "#ff0000",               // 可选：自定义颜色
  "position": {                     // 可选：初始位置
    "x": 0,
    "y": 0,
    "z": 0
  },
  "properties": {                   // 可选：自定义属性
    "description": "节点描述",
    "weight": 1.0,
    "tags": ["tag1", "tag2"],
    "custom_field": "自定义值"
  }
}
```

### 3. 边（Edge）结构
```json
{
  "id": "unique_edge_id",           // 可选：边的唯一标识符
  "source": "source_node_id",       // 必需：源节点ID
  "target": "target_node_id",       // 必需：目标节点ID
  "type": "关系类型",                 // 必需：边的类型
  "label": "关系标签",                // 可选：显示标签，默认使用type
  "weight": 1.0,                    // 可选：权重，默认1.0
  "color": "#cccccc",               // 可选：边的颜色
  "width": 1,                       // 可选：边的宽度，默认1
  "directed": true,                 // 可选：是否有向，默认true
  "properties": {                   // 可选：自定义属性
    "description": "关系描述",
    "strength": 0.8,
    "created_at": "2024-01-01",
    "custom_field": "自定义值"
  }
}
```

### 4. 节点类型定义
支持的标准节点类型：
- `person` - 人员
- `organization` - 组织机构
- `location` - 地点
- `event` - 事件
- `concept` - 概念
- `document` - 文档
- `product` - 产品
- `service` - 服务
- `default` - 默认类型

### 5. 边类型定义
支持的标准边类型：
- `belongs_to` - 属于
- `works_for` - 工作于
- `located_in` - 位于
- `related_to` - 相关于
- `contains` - 包含
- `depends_on` - 依赖于
- `connects_to` - 连接到
- `similar_to` - 相似于

### 6. 完整示例
参见 `sample_graph_data.json` 文件

