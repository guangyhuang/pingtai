# 图数据库接口使用说明

## 快速开始

### 1. 使用示例数据
将 `sample_graph_data.json` 重命名为 `exported_graph_data.json` 即可立即看到效果：

```bash
# 在 src/components/3d-network/data/ 目录下
cp sample_graph_data.json exported_graph_data.json
```

### 2. 创建自己的数据
按照 `GraphDataInterface.md` 中的规范创建你的JSON文件：

```json
{
  "metadata": {
    "name": "我的知识图谱",
    "version": "1.0.0",
    "description": "图谱描述"
  },
  "nodes": [
    {
      "id": "node_1",
      "name": "节点名称",
      "type": "person|organization|location|event|concept|document|product|service|default",
      "label": "显示标签",
      "category": "分类",
      "group": 1,
      "size": 10,
      "properties": {}
    }
  ],
  "edges": [
    {
      "source": "node_1",
      "target": "node_2",
      "type": "关系类型",
      "label": "关系标签",
      "weight": 1.0,
      "properties": {}
    }
  ]
}
```

## 支持的数据格式

### 节点类型
- `person` - 人员（橙色）
- `organization` - 组织机构（蓝色）
- `location` - 地点（绿色）
- `event` - 事件（红色）
- `concept` - 概念（紫色）
- `document` - 文档（棕色）
- `product` - 产品（粉色）
- `service` - 服务（青色）
- `default` - 默认类型（灰色）

### 边类型
- `belongs_to` - 属于
- `works_for` - 工作于
- `located_in` - 位于
- `related_to` - 相关于
- `contains` - 包含
- `depends_on` - 依赖于
- `connects_to` - 连接到
- `similar_to` - 相似于
- `manages` - 管理
- `developed_by` - 开发于
- `uses` - 使用
- `serves` - 服务于
- `uses_technology` - 使用技术
- `provides` - 提供
- `collaborates_with` - 协作
- `expert_in` - 专精于

## 数据验证

系统会自动验证你的数据格式：
- ✅ **必需字段检查**：确保所有必需字段都存在
- ✅ **数据类型验证**：检查字段类型是否正确
- ✅ **引用完整性**：确保边引用的节点存在
- ✅ **ID唯一性**：检查节点和边ID的唯一性
- ✅ **格式标准化**：自动补全缺失的可选字段

## 兼容性

系统支持多种数据格式的自动转换：
- ✅ **标准格式**：按照接口规范的完整格式
- ✅ **旧格式兼容**：自动转换旧的数据格式
- ✅ **对象格式**：支持节点为对象格式的数据
- ✅ **links字段**：支持使用 `links` 代替 `edges`

## 错误处理

如果数据加载失败，系统会：
1. 显示详细的错误信息
2. 自动使用默认的示例数据
3. 在控制台输出警告和建议

## 性能优化

- 建议单个图谱节点数量不超过10,000个
- 边数量不超过50,000条
- 大型数据集建议分批加载或使用分层显示



