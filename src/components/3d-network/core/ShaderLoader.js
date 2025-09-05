/**
 * 着色器加载器 - 简化版本，使用内置着色器
 */
export class ShaderLoader {
  constructor() {
    this.shaders = {
      vertex: {},
      fragment: {},
      simulation: {}
    }
    this.onShadersLoaded = null
  }

  /**
   * 加载着色器
   */
  loadShaders() {
    // 使用内置着色器代替文件加载
    this.shaders.vertex.node = this.getNodeVertexShader()
    this.shaders.fragment.node = this.getNodeFragmentShader()
    this.shaders.vertex.edge = this.getEdgeVertexShader()
    this.shaders.fragment.edge = this.getEdgeFragmentShader()
    
    // 模拟异步加载
    setTimeout(() => {
      if (this.onShadersLoaded) {
        this.onShadersLoaded()
      }
    }, 100)
  }

  /**
   * 节点顶点着色器
   */
  getNodeVertexShader() {
    return `
      attribute vec3 position;
      attribute vec3 color;
      attribute float size;
      attribute float nodeId;
      
      uniform mat4 modelViewMatrix;
      uniform mat4 projectionMatrix;
      uniform float currentTime;
      
      varying vec3 vColor;
      varying float vNodeId;
      
      void main() {
        vColor = color;
        vNodeId = nodeId;
        
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = size * (300.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `
  }

  /**
   * 节点片段着色器
   */
  getNodeFragmentShader() {
    return `
      varying vec3 vColor;
      varying float vNodeId;
      
      void main() {
        float dist = distance(gl_PointCoord, vec2(0.5));
        if (dist > 0.5) discard;
        
        float alpha = 1.0 - smoothstep(0.3, 0.5, dist);
        gl_FragColor = vec4(vColor, alpha);
      }
    `
  }

  /**
   * 边顶点着色器
   */
  getEdgeVertexShader() {
    return `
      attribute vec3 position;
      attribute vec3 color;
      attribute float weight;
      
      uniform mat4 modelViewMatrix;
      uniform mat4 projectionMatrix;
      
      varying vec3 vColor;
      varying float vWeight;
      
      void main() {
        vColor = color;
        vWeight = weight;
        
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `
  }

  /**
   * 边片段着色器
   */
  getEdgeFragmentShader() {
    return `
      varying vec3 vColor;
      varying float vWeight;
      
      void main() {
        float alpha = min(1.0, vWeight / 5.0) * 0.6;
        gl_FragColor = vec4(vColor, alpha);
      }
    `
  }
}
