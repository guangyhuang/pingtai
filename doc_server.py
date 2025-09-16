from langchain_chroma import Chroma
from langchain.storage import InMemoryStore
from langchain.retrievers import ParentDocumentRetriever
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_core.documents import Document
from docx import Document as DocxDocument
import torch, os
from langchain.chat_models import ChatOpenAI
import time
from langchain_core.prompts import ChatPromptTemplate
from flask import Flask, request, jsonify
from flask_cors import CORS
import logging

def load_docs_from_directory(directory_path):
    """
    遍历指定文件夹中的所有文件，读取并转换为docs格式
    """
    docs = []
    for filename in os.listdir(directory_path):
        if filename.endswith(".docx"):
            file_path = os.path.join(directory_path, filename)
            docs.extend(docx_to_documents(file_path))
    return docs


# def docx_to_documents(docx_path: str):
#     docx = DocxDocument(docx_path)
#     documents = []
#     for para in docx.paragraphs:
#         paragraph = para.text.strip().replace(" ", "")
#         if paragraph:
#             doc = Document(page_content=paragraph)
#             documents.append(doc)
#     return documents



def docx_to_documents(docx_path: str, chunk_size: int = 3000):
    docx = DocxDocument(docx_path)
    documents = []
    buffer = ""
    filename = os.path.basename(docx_path)

    for para in docx.paragraphs:
        text = para.text.strip().replace(" ", "")
        if text:
            buffer += text
            while len(buffer) >= chunk_size:
                chunk = buffer[:chunk_size]
                documents.append(Document(page_content=chunk, metadata={"filename": filename}))
                buffer = buffer[chunk_size:]

    if buffer:
        documents.append(Document(page_content=buffer, metadata={"filename": filename}))

    return documents


def doc_initialization(docs):
    chunk_size = 30
    chunk_overlap = 10

    EMBEDDING_DEVICE = "cuda" if torch.cuda.is_available() else "mps" if torch.backends.mps.is_available() else "cpu"
    embeddings = HuggingFaceEmbeddings(
        model_name='bge-m3',
        model_kwargs={'device': EMBEDDING_DEVICE},
        encode_kwargs={'normalize_embeddings': True}
    )

    vectordb = Chroma(
        embedding_function=embeddings,
        collection_name="docs_collection",
        collection_metadata={"hnsw:space": "cosine"}
    )

    text_splitter = RecursiveCharacterTextSplitter(chunk_size=chunk_size, chunk_overlap=chunk_overlap)
    store = InMemoryStore()

    retriever = ParentDocumentRetriever(
        vectorstore=vectordb,
        docstore=store,
        child_splitter=text_splitter,
        search_kwargs={"k": 6},
        search_type="similarity",
    )

    # 拆分文档时保留父文档内容作为metadata
    split_docs = []
    for doc in docs:
        splits = text_splitter.split_text(doc.page_content)
        for split in splits:
            split_doc = Document(
                page_content=split,
                metadata={
                    "full_doc": doc.page_content,
                    "filename": doc.metadata.get("filename", "unknown")
                }
            )
            split_docs.append(split_doc)


    # 分批添加,否则Chroma可能会报错
    batch_size = 5000
    for i in range(0, len(split_docs), batch_size):
        batch = split_docs[i:i + batch_size]
        retriever.add_documents(batch)

    return retriever


def extract_context_snippet(child_doc: Document, context_chars: int = 300):
    full_text = child_doc.metadata.get("full_doc", "")
    filename = child_doc.metadata.get("filename", "unknown")
    if not full_text:
        return Document(
            page_content=child_doc.page_content,
            metadata={"filename": filename}
        )

    start_idx = full_text.find(child_doc.page_content)
    if start_idx == -1:
        return Document(
            page_content=child_doc.page_content,
            metadata={"filename": filename}
        )

    end_idx = start_idx + len(child_doc.page_content)
    context_start = max(0, start_idx - context_chars)
    context_end = min(len(full_text), end_idx + context_chars)

    snippet = full_text[context_start:context_end]
    return Document(
        page_content=snippet,
        metadata={"filename": filename}
    )

# 1. 初始化 LLM
llm = ChatOpenAI(
    model_name="deepseek-ai/DeepSeek-V3",
    openai_api_key="sk-bfqyraeeuqfhkikwlqhqvuszlbdouyeppwvjtsexsalkpmzh",
    base_url="https://api.siliconflow.cn/v1",
    temperature=0.7,
    top_p=0.7,
    streaming=True
)

def chat_with_llm(prompt):
    response_text = ""

    for chunk in llm.stream(prompt):
        response_text += chunk.content  # 提取内容
    return response_text





# 全局变量
app = Flask(__name__)
CORS(app)  # 启用CORS支持
retriever = None
template = None
prompt = None

# 配置日志
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def initialize_system():
    """初始化系统，加载文档和模型"""
    global retriever, template, prompt
    
    directory_path = r"文档"
    
    logger.info("开始初始化研究院知识问答系统...")
    start_time = time.time()
    
    try:
        docs = load_docs_from_directory(directory_path)
        logger.info(f"文档数量：{len(docs)}")
        
        retriever = doc_initialization(docs=docs)
        
        end_time = time.time()
        logger.info(f"系统初始化完成，耗时: {end_time - start_time:.2f} 秒")
        
        # 更新模板为研究院知识问答
        template = """
你是东方理工数字孪生研究院的AI智能问答助手。请你参考下方提供的相关文档资料来尽量完整地回答用户问题。
注意！！你的回答只能从给你的数据中提取，不能超出数据范围。如果文档中没有相关信息，请明确说明。

用户的问题：{user_input}。

该问题涉及到的相关文档资料：{ans}。
"""
        
        prompt = ChatPromptTemplate.from_template(template)
        logger.info("研究院知识问答系统初始化成功")
        
    except Exception as e:
        logger.error(f"系统初始化失败: {str(e)}")
        raise e

@app.route('/health', methods=['GET'])
def health_check():
    """健康检查接口"""
    try:
        if retriever is None:
            return jsonify({
                "status": "unhealthy",
                "message": "系统未初始化"
            }), 500
        
        return jsonify({
            "status": "healthy",
            "message": "研究院知识问答服务运行正常"
        })
    except Exception as e:
        return jsonify({
            "status": "unhealthy",
            "error": str(e),
            "message": "研究院知识问答服务异常"
        }), 500

@app.route('/ask', methods=['POST'])
def ask_question():
    """问答接口"""
    try:
        if retriever is None:
            return jsonify({
                "status": "error",
                "message": "系统未初始化，请稍后重试"
            }), 500
        
        data = request.get_json()
        if not data or 'question' not in data:
            return jsonify({
                "status": "error",
                "message": "请提供问题内容"
            }), 400
        
        query = data['question'].strip()
        if not query:
            return jsonify({
                "status": "error",
                "message": "问题内容不能为空"
            }), 400
        
        logger.info(f"收到问题: {query}")
        
        # 检索相关文档
        results = retriever.get_relevant_documents(query)
        logger.info(f"检索到 {len(results)} 个相关文档片段")
        
        # 格式化结果
        formatted_results = [extract_context_snippet(doc) for doc in results]
        
        # 生成回答
        final_prompt = prompt.format(user_input=query, ans=formatted_results)
        answer = chat_with_llm(final_prompt)
        
        logger.info("问题回答完成")
        
        return jsonify({
            "status": "success",
            "answer": answer,
            "text": answer,  # 添加text字段以兼容前端
            "sources": [
                {
                    "filename": doc.metadata.get('filename', 'unknown'),
                    "content": doc.page_content[:200] + "..." if len(doc.page_content) > 200 else doc.page_content
                }
                for doc in formatted_results
            ]
        })
        
    except Exception as e:
        logger.error(f"问答处理失败: {str(e)}")
        return jsonify({
            "status": "error",
            "message": f"处理问题时发生错误: {str(e)}"
        }), 500

@app.route('/status', methods=['GET'])
def get_status():
    """获取系统状态"""
    try:
        if retriever is None:
            return jsonify({
                "status": "initializing",
                "message": "系统正在初始化中..."
            })
        
        return jsonify({
            "status": "ready",
            "message": "研究院知识问答系统已就绪"
        })
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": f"获取状态失败: {str(e)}"
        }), 500

if __name__ == '__main__':
    # 初始化系统
    initialize_system()
    
    # 启动Flask服务
    logger.info("启动研究院知识问答API服务...")
    app.run(host='0.0.0.0', port=5001, debug=False)


