#!/usr/bin/env python3
"""
Graph Backend API 测试脚本
用于测试CSV数据解析和图谱生成功能
"""

import requests
import json
import pandas as pd
from io import StringIO
import time

# 服务器配置
BASE_URL = "http://localhost:5000"

def test_health_check():
    """测试健康检查端点"""
    print("🔍 测试健康检查端点...")
    try:
        response = requests.get(f"{BASE_URL}/api/health")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ 健康检查通过: {data['message']}")
            return True
        else:
            print(f"❌ 健康检查失败: {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print("❌ 无法连接到服务器，请确保服务器正在运行")
        return False
    except Exception as e:
        print(f"❌ 健康检查出错: {e}")
        return False

def test_sample_data():
    """测试示例数据端点"""
    print("\n🔍 测试示例数据端点...")
    try:
        response = requests.get(f"{BASE_URL}/api/sample-data")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ 示例数据获取成功")
            print(f"   - 节点数量: {len(data['nodes'])}")
            print(f"   - 连线数量: {len(data['links'])}")
            print(f"   - 统计信息: {data['stats']}")
            return True
        else:
            print(f"❌ 示例数据获取失败: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ 示例数据测试出错: {e}")
        return False

def test_csv_data_processing():
    """测试CSV数据处理端点"""
    print("\n🔍 测试CSV数据处理端点...")
    
    # 创建测试CSV数据
    test_csv = """name,age,salary,department,join_date
John Doe,25,5000,Engineering,2023-01-15
Jane Smith,30,6000,Marketing,2023-02-20
Bob Johnson,35,7000,Engineering,2023-03-10
Alice Brown,28,5500,Sales,2023-04-05
Charlie Wilson,32,6500,Marketing,2023-05-12"""
    
    try:
        response = requests.post(
            f"{BASE_URL}/api/process-csv-data",
            headers={'Content-Type': 'application/json'},
            json={'csv_data': test_csv}
        )
        
        if response.status_code == 200:
            data = response.json()
            if data['success']:
                print("✅ CSV数据处理成功")
                print(f"   - 节点数量: {len(data['nodes'])}")
                print(f"   - 连线数量: {len(data['links'])}")
                print(f"   - 总行数: {data['stats']['total_rows']}")
                print(f"   - 总列数: {data['stats']['total_columns']}")
                
                # 显示节点详情
                print("\n📊 节点详情:")
                for node in data['nodes']:
                    print(f"   - {node['name']} ({node['group']}) - 大小: {node['size']}, 颜色: {node['color']}")
                
                # 显示连线详情
                if data['links']:
                    print("\n🔗 连线详情:")
                    for link in data['links']:
                        print(f"   - {link['source']} -> {link['target']} (强度: {link['value']:.2f})")
                else:
                    print("\n🔗 无相关性连线")
                
                return True
            else:
                print(f"❌ CSV数据处理失败: {data['message']}")
                return False
        else:
            print(f"❌ CSV数据处理请求失败: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ CSV数据处理测试出错: {e}")
        return False

def test_file_upload():
    """测试文件上传端点"""
    print("\n🔍 测试文件上传端点...")
    
    # 创建临时CSV文件
    test_data = """product_id,product_name,price,category,stock
1,Laptop,999.99,Electronics,50
2,Mouse,29.99,Electronics,100
3,Keyboard,79.99,Electronics,75
4,Monitor,299.99,Electronics,25
5,Desk,199.99,Furniture,30"""
    
    # 创建文件对象
    files = {
        'file': ('test_data.csv', test_data, 'text/csv')
    }
    
    try:
        response = requests.post(f"{BASE_URL}/api/upload-csv", files=files)
        
        if response.status_code == 200:
            data = response.json()
            if data['success']:
                print("✅ 文件上传处理成功")
                print(f"   - 节点数量: {len(data['nodes'])}")
                print(f"   - 连线数量: {len(data['links'])}")
                print(f"   - 缺失数据百分比: {data['stats']['missing_data_percentage']:.1f}%")
                return True
            else:
                print(f"❌ 文件上传处理失败: {data['message']}")
                return False
        else:
            print(f"❌ 文件上传请求失败: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ 文件上传测试出错: {e}")
        return False

def run_performance_test():
    """运行性能测试"""
    print("\n🔍 运行性能测试...")
    
    # 创建较大的测试数据集
    import random
    import string
    
    def generate_random_data(rows=1000):
        data = []
        for i in range(rows):
            row = {
                'id': i + 1,
                'name': ''.join(random.choices(string.ascii_letters, k=8)),
                'age': random.randint(18, 65),
                'salary': random.randint(3000, 15000),
                'department': random.choice(['Engineering', 'Marketing', 'Sales', 'HR']),
                'score': random.uniform(0, 100)
            }
            data.append(row)
        return data
    
    # 生成测试数据
    test_data = generate_random_data(1000)
    df = pd.DataFrame(test_data)
    csv_string = df.to_csv(index=False)
    
    # 测试处理时间
    start_time = time.time()
    try:
        response = requests.post(
            f"{BASE_URL}/api/process-csv-data",
            headers={'Content-Type': 'application/json'},
            json={'csv_data': csv_string}
        )
        end_time = time.time()
        
        if response.status_code == 200:
            data = response.json()
            if data['success']:
                processing_time = end_time - start_time
                print(f"✅ 性能测试通过")
                print(f"   - 处理时间: {processing_time:.2f}秒")
                print(f"   - 数据行数: {data['stats']['total_rows']}")
                print(f"   - 数据列数: {data['stats']['total_columns']}")
                print(f"   - 处理速度: {data['stats']['total_rows']/processing_time:.0f} 行/秒")
                return True
            else:
                print(f"❌ 性能测试失败: {data['message']}")
                return False
        else:
            print(f"❌ 性能测试请求失败: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ 性能测试出错: {e}")
        return False

def main():
    """主测试函数"""
    print("=" * 60)
    print("🧪 Graph Backend API 测试套件")
    print("=" * 60)
    
    # 等待服务器启动
    print("⏳ 等待服务器启动...")
    time.sleep(2)
    
    # 运行测试
    tests = [
        ("健康检查", test_health_check),
        ("示例数据", test_sample_data),
        ("CSV数据处理", test_csv_data_processing),
        ("文件上传", test_file_upload),
        ("性能测试", run_performance_test)
    ]
    
    results = []
    for test_name, test_func in tests:
        try:
            result = test_func()
            results.append((test_name, result))
        except Exception as e:
            print(f"❌ {test_name}测试异常: {e}")
            results.append((test_name, False))
    
    # 显示测试结果汇总
    print("\n" + "=" * 60)
    print("📊 测试结果汇总")
    print("=" * 60)
    
    passed = 0
    total = len(results)
    
    for test_name, result in results:
        status = "✅ 通过" if result else "❌ 失败"
        print(f"{test_name:15} : {status}")
        if result:
            passed += 1
    
    print(f"\n总计: {passed}/{total} 个测试通过")
    
    if passed == total:
        print("🎉 所有测试通过！后端服务运行正常。")
    else:
        print("⚠️  部分测试失败，请检查服务器状态和配置。")

if __name__ == "__main__":
    main()







