#!/usr/bin/env python3
"""
CSV图谱分析系统集成测试脚本
测试前端和后端的完整集成流程
"""

import requests
import json
import os
import time
import subprocess
import sys
from pathlib import Path

# 配置
BACKEND_URL = "http://localhost:5000"
FRONTEND_URL = "http://localhost:5173"
SAMPLE_CSV_PATH = "Graph_backend/sample_data.csv"

def test_backend_health():
    """测试后端健康检查"""
    print("🔍 测试后端健康检查...")
    try:
        response = requests.get(f"{BACKEND_URL}/api/health", timeout=5)
        if response.status_code == 200:
            print("✅ 后端服务正常运行")
            return True
        else:
            print(f"❌ 后端服务响应异常: {response.status_code}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"❌ 无法连接到后端服务: {e}")
        return False

def test_csv_upload():
    """测试CSV文件上传和处理"""
    print("🔍 测试CSV文件上传...")
    
    if not os.path.exists(SAMPLE_CSV_PATH):
        print(f"❌ 示例CSV文件不存在: {SAMPLE_CSV_PATH}")
        return False
    
    try:
        with open(SAMPLE_CSV_PATH, 'rb') as f:
            files = {'file': f}
            response = requests.post(f"{BACKEND_URL}/api/upload-csv", files=files, timeout=30)
        
        if response.status_code == 200:
            result = response.json()
            if result.get('success'):
                print("✅ CSV文件上传和处理成功")
                print(f"   - 节点数量: {len(result.get('nodes', []))}")
                print(f"   - 连线数量: {len(result.get('links', []))}")
                print(f"   - 总行数: {result.get('stats', {}).get('total_rows', 0)}")
                print(f"   - 总列数: {result.get('stats', {}).get('total_columns', 0)}")
                return True
            else:
                print(f"❌ 后端处理失败: {result.get('message', '未知错误')}")
                return False
        else:
            print(f"❌ 上传请求失败: {response.status_code}")
            print(f"   响应内容: {response.text}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"❌ 上传请求异常: {e}")
        return False

def test_sample_data_api():
    """测试示例数据API"""
    print("🔍 测试示例数据API...")
    try:
        response = requests.get(f"{BACKEND_URL}/api/sample-data", timeout=10)
        if response.status_code == 200:
            result = response.json()
            if result.get('success'):
                print("✅ 示例数据API正常")
                return True
            else:
                print(f"❌ 示例数据API失败: {result.get('message', '未知错误')}")
                return False
        else:
            print(f"❌ 示例数据API请求失败: {response.status_code}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"❌ 示例数据API请求异常: {e}")
        return False

def check_frontend():
    """检查前端服务"""
    print("🔍 检查前端服务...")
    try:
        response = requests.get(FRONTEND_URL, timeout=5)
        if response.status_code == 200:
            print("✅ 前端服务正常运行")
            return True
        else:
            print(f"❌ 前端服务响应异常: {response.status_code}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"❌ 无法连接到前端服务: {e}")
        return False

def main():
    """主测试函数"""
    print("=" * 60)
    print("🚀 CSV图谱分析系统集成测试")
    print("=" * 60)
    
    # 测试后端服务
    backend_ok = test_backend_health()
    if not backend_ok:
        print("\n❌ 后端服务测试失败，请确保Graph Backend正在运行")
        print("   启动命令: cd Graph_backend && python start_server.py")
        return False
    
    # 测试示例数据API
    sample_ok = test_sample_data_api()
    
    # 测试CSV上传
    upload_ok = test_csv_upload()
    
    # 检查前端服务
    frontend_ok = check_frontend()
    
    print("\n" + "=" * 60)
    print("📊 测试结果汇总")
    print("=" * 60)
    print(f"后端健康检查: {'✅ 通过' if backend_ok else '❌ 失败'}")
    print(f"示例数据API: {'✅ 通过' if sample_ok else '❌ 失败'}")
    print(f"CSV文件上传: {'✅ 通过' if upload_ok else '❌ 失败'}")
    print(f"前端服务检查: {'✅ 通过' if frontend_ok else '❌ 失败'}")
    
    if backend_ok and upload_ok:
        print("\n🎉 核心功能测试通过！")
        print("\n📋 使用说明:")
        print("1. 确保后端服务正在运行: http://localhost:5000")
        print("2. 确保前端服务正在运行: http://localhost:5173")
        print("3. 访问 http://localhost:5173/csv-graph 进行CSV图谱分析")
        print("4. 或者访问图管理页面，点击'知识新增CSV'按钮")
        return True
    else:
        print("\n❌ 部分测试失败，请检查相关服务")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)







