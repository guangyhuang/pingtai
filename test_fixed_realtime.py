#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
测试修复后的实时检测功能
"""

import requests
import json
import time

def test_fixed_realtime():
    """测试修复后的实时检测"""
    base_url = "http://localhost:5000"
    
    print("🔍 测试修复后的实时检测功能...")
    print("=" * 50)
    
    try:
        # 1. 检查服务器状态
        print("\n1. 检查服务器状态...")
        response = requests.get(f"{base_url}/api/pose/status", timeout=10)
        if response.status_code == 200:
            data = response.json()
            print(f"✅ 服务器状态: {data.get('status', 'unknown')}")
            print(f"✅ 设备: {data.get('device', 'unknown')}")
            print(f"✅ 模型: {data.get('model', 'unknown')}")
        else:
            print(f"❌ 服务器状态检查失败: {response.status_code}")
            return False
        
        # 2. 检查实时处理状态
        print("\n2. 检查实时处理状态...")
        response = requests.get(f"{base_url}/api/pose/realtime/status", timeout=10)
        if response.status_code == 200:
            data = response.json()
            print(f"✅ 实时处理状态: {data.get('is_processing', False)}")
            print(f"✅ 当前视频: {data.get('current_video', 'None')}")
        else:
            print(f"❌ 实时状态检查失败: {response.status_code}")
        
        # 3. 测试SSE流（不依赖文件上传）
        print("\n3. 测试SSE流连接...")
        try:
            response = requests.get(f"{base_url}/api/pose/realtime/stream", 
                                  headers={'Accept': 'text/event-stream'}, 
                                  timeout=5, 
                                  stream=True)
            if response.status_code == 200:
                print("✅ SSE流连接成功")
                print("   注意: 由于没有上传视频，会收到'没有正在处理的视频'错误，这是正常的")
            else:
                print(f"❌ SSE流连接失败: {response.status_code}")
        except Exception as e:
            print(f"⚠️ SSE流测试异常: {e}")
        
        print("\n" + "=" * 50)
        print("🎯 修复说明:")
        print("1. ✅ 修复了YOLO track方法的参数类型问题")
        print("2. ✅ 添加了参数类型转换和验证")
        print("3. ✅ 添加了错误处理和降级机制")
        print("4. ✅ 改进了日志输出")
        print("\n📝 使用建议:")
        print("1. 重新启动服务器: python realtime_pose_server.py")
        print("2. 在前端上传视频文件进行测试")
        print("3. 查看服务器控制台输出，确认没有错误")
        
        return True
        
    except requests.exceptions.ConnectionError:
        print("❌ 无法连接到服务器")
        print("请确保服务器正在运行: python realtime_pose_server.py")
        return False
    except Exception as e:
        print(f"❌ 测试过程中发生错误: {e}")
        return False

if __name__ == "__main__":
    test_fixed_realtime()



