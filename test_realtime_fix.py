#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
测试实时检测修复
Test Real-time Detection Fix
"""

import requests
import json
import time
import os

def test_realtime_detection():
    """测试实时检测功能"""
    base_url = "http://localhost:5000"
    
    print("🧪 开始测试实时检测功能...")
    
    # 1. 检查服务器状态
    print("\n1. 检查服务器状态...")
    try:
        response = requests.get(f"{base_url}/api/pose/status")
        if response.status_code == 200:
            print("✅ 服务器状态正常")
            print(f"   状态: {response.json()}")
        else:
            print(f"❌ 服务器状态异常: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ 无法连接到服务器: {e}")
        return False
    
    # 2. 检查是否有测试视频文件
    test_video = "test_video.mp4"
    if not os.path.exists(test_video):
        print(f"❌ 测试视频文件不存在: {test_video}")
        print("请确保有测试视频文件")
        return False
    
    # 3. 开始实时处理
    print("\n2. 开始实时处理...")
    try:
        with open(test_video, 'rb') as f:
            files = {'file': f}
            data = {'conf': '0.5', 'iou': '0.7'}
            response = requests.post(f"{base_url}/api/pose/realtime/start", files=files, data=data)
        
        if response.status_code == 200:
            result = response.json()
            print("✅ 实时处理启动成功")
            print(f"   响应: {result}")
        else:
            print(f"❌ 实时处理启动失败: {response.status_code}")
            print(f"   错误: {response.text}")
            return False
    except Exception as e:
        print(f"❌ 启动实时处理失败: {e}")
        return False
    
    # 4. 等待处理开始
    print("\n3. 等待处理开始...")
    time.sleep(2)
    
    # 5. 检查处理状态
    print("\n4. 检查处理状态...")
    try:
        response = requests.get(f"{base_url}/api/pose/realtime/status")
        if response.status_code == 200:
            status = response.json()
            print(f"✅ 处理状态: {status}")
            if not status.get('is_processing', False):
                print("❌ 处理未开始")
                return False
        else:
            print(f"❌ 获取状态失败: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ 获取状态失败: {e}")
        return False
    
    # 6. 测试SSE流
    print("\n5. 测试SSE流...")
    try:
        response = requests.get(f"{base_url}/api/pose/realtime/stream", stream=True)
        if response.status_code == 200:
            print("✅ SSE流连接成功")
            
            # 读取前几个数据包
            frame_count = 0
            for line in response.iter_lines():
                if line:
                    line_str = line.decode('utf-8')
                    if line_str.startswith('data: '):
                        try:
                            data = json.loads(line_str[6:])
                            if 'error' in data:
                                print(f"❌ 服务器错误: {data['error']}")
                                return False
                            elif 'frame' in data:
                                frame_count += 1
                                print(f"   收到帧 {data['frame']}, 检测到 {len(data.get('detections', []))} 人")
                                if frame_count >= 3:  # 测试3帧就够了
                                    break
                        except json.JSONDecodeError as e:
                            print(f"❌ 解析JSON失败: {e}")
                            continue
            
            if frame_count > 0:
                print(f"✅ 成功接收 {frame_count} 帧数据")
            else:
                print("❌ 未接收到任何帧数据")
                return False
        else:
            print(f"❌ SSE流连接失败: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ 测试SSE流失败: {e}")
        return False
    
    # 7. 停止处理
    print("\n6. 停止处理...")
    try:
        response = requests.post(f"{base_url}/api/pose/realtime/stop")
        if response.status_code == 200:
            print("✅ 处理停止成功")
        else:
            print(f"❌ 停止处理失败: {response.status_code}")
    except Exception as e:
        print(f"❌ 停止处理失败: {e}")
    
    print("\n🎉 实时检测功能测试完成！")
    return True

if __name__ == "__main__":
    test_realtime_detection()

