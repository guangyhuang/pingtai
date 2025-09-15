#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
测试实时人体关键点检测功能
"""

import requests
import json
import time

def test_realtime_detection():
    """测试实时检测功能"""
    base_url = "http://localhost:5000"
    
    print("🔍 测试实时人体关键点检测功能...")
    
    try:
        # 测试服务器状态
        print("\n1. 测试服务器状态...")
        response = requests.get(f"{base_url}/api/pose/status", timeout=10)
        if response.status_code == 200:
            data = response.json()
            print(f"✅ 服务器状态: {data.get('status', 'unknown')}")
            print(f"✅ 设备: {data.get('device', 'unknown')}")
            print(f"✅ 模型: {data.get('model', 'unknown')}")
            print(f"✅ 是否正在处理: {data.get('is_processing', False)}")
        else:
            print(f"❌ 状态检查失败: {response.status_code}")
            return False

        # 测试实时处理状态
        print("\n2. 测试实时处理状态...")
        response = requests.get(f"{base_url}/api/pose/realtime/status", timeout=10)
        if response.status_code == 200:
            data = response.json()
            print(f"✅ 实时处理状态: {data.get('is_processing', False)}")
            print(f"✅ 当前视频: {data.get('current_video', 'None')}")
        else:
            print(f"❌ 实时状态检查失败: {response.status_code}")

        # 测试停止实时处理
        print("\n3. 测试停止实时处理...")
        response = requests.post(f"{base_url}/api/pose/realtime/stop", timeout=10)
        if response.status_code == 200:
            data = response.json()
            print(f"✅ 停止处理: {data.get('message', 'unknown')}")
        else:
            print(f"❌ 停止处理失败: {response.status_code}")

        print("\n🎉 实时检测功能测试完成！")
        print("\n📝 使用说明:")
        print("1. 启动实时检测服务器: python realtime_pose_server.py")
        print("2. 启动前端开发服务器: npm run dev")
        print("3. 访问人体关键点检测页面")
        print("4. 选择'实时检测'模式")
        print("5. 上传视频文件并开始实时检测")
        print("6. 观察实时的人体关键点检测结果")
        
        return True
        
    except requests.exceptions.ConnectionError:
        print("❌ 无法连接到后端服务器 (http://localhost:5000)")
        print("请确保实时检测服务器正在运行")
        return False
    except Exception as e:
        print(f"❌ 测试过程中发生错误: {e}")
        return False

if __name__ == "__main__":
    test_realtime_detection()



