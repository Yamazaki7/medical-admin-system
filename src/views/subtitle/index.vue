<template>
  <div class="subtitle-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>视频字幕工具</span>
        </div>
      </template>

      <el-alert
        title="使用说明"
        type="info"
        :closable="false"
        style="margin-bottom: 20px"
      >
        <p>1. 上传或直接拖拽本地视频/音频文件，支持一次选择多个文件</p>
        <p>2. 配置阿里云听悟 AppKey 和 OSS Bucket 信息</p>
        <p>3. 点击"开始批量转写"，完成后可下载 TXT 字幕文件</p>
      </el-alert>

      <el-form :model="config" label-width="120px" class="config-form">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="听悟 AppKey">
              <el-input v-model="config.appKey" placeholder="请输入听悟项目 AppKey" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="OSS Bucket">
              <el-input v-model="config.ossBucket" placeholder="请输入 OSS Bucket 名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="OSS Region">
              <el-input v-model="config.ossRegion" placeholder="cn-beijing" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="转写语言">
              <el-select v-model="config.language" style="width: 100%">
                <el-option label="普通话" value="cn" />
                <el-option label="中英混说" value="fspk" />
                <el-option label="英语" value="en" />
                <el-option label="粤语" value="yue" />
                <el-option label="日语" value="ja" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <el-upload
        ref="uploadRef"
        class="upload-area"
        drag
        :auto-upload="false"
        :on-change="handleFileChange"
        :file-list="fileList"
        accept="video/*,audio/*"
        multiple
      >
        <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
        <div class="el-upload__text">
          拖拽文件到此处，或<em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            支持视频和音频文件，文件会先上传到 OSS，再交给通义听悟离线转写
          </div>
        </template>
      </el-upload>

      <div class="actions">
        <el-button type="primary" @click="handleStart" :loading="processing" :disabled="fileList.length === 0">
          开始批量转写
        </el-button>
        <el-button @click="handleDownloadAll" :disabled="results.length === 0">
          下载全部 TXT
        </el-button>
        <el-button @click="handleClear">清空列表</el-button>
      </div>

      <el-progress
        v-if="processing"
        :percentage="progress"
        :format="progressFormat"
        style="margin: 20px 0"
      />

      <el-table :data="results" border stripe style="margin-top: 20px">
        <el-table-column prop="sourceName" label="文件名" min-width="200" />
        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="row.error ? 'danger' : 'success'">
              {{ row.error ? '失败' : '成功' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="sentenceCount" label="字幕条数" width="100" />
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button type="primary" link @click="handlePreview(row)" :disabled="!!row.error">预览</el-button>
            <el-button type="primary" link @click="handleDownload(row)" :disabled="!!row.error">下载</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="previewVisible" title="字幕预览" width="700px">
      <pre class="preview-content">{{ previewContent }}</pre>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'
import type { UploadFile, UploadInstance } from 'element-plus'

interface ResultItem {
  sourceName: string
  fileName: string
  text: string
  taskId: string
  sentences: any[]
  sentenceCount: number
  error?: string
}

const uploadRef = ref<UploadInstance>()
const fileList = ref<UploadFile[]>([])
const results = ref<ResultItem[]>([])
const processing = ref(false)
const progress = ref(0)
const previewVisible = ref(false)
const previewContent = ref('')

const config = reactive({
  appKey: '',
  ossBucket: '',
  ossRegion: 'cn-beijing',
  language: 'cn'
})

const progressFormat = (percentage: number) => {
  return `处理进度: ${percentage}%`
}

const handleFileChange = (file: UploadFile, files: UploadFile[]) => {
  fileList.value = files
}

const handleStart = async () => {
  if (fileList.value.length === 0) {
    ElMessage.warning('请先选择文件')
    return
  }

  if (!config.appKey || !config.ossBucket) {
    ElMessage.warning('请填写听悟 AppKey 和 OSS Bucket')
    return
  }

  processing.value = true
  progress.value = 0
  results.value = []

  const total = fileList.value.length
  let completed = 0

  for (const file of fileList.value) {
    try {
      // 模拟转写过程
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000))

      const mockSentences = [
        { begin: 0, end: 3000, text: '这是第一句测试字幕内容。' },
        { begin: 3000, end: 6000, text: '这是第二句测试字幕内容。' },
        { begin: 6000, end: 9000, text: '这是第三句测试字幕内容。' }
      ]

      const text = mockSentences.map(s => `[${formatTime(s.begin)} - ${formatTime(s.end)}] ${s.text}`).join('\n')

      results.value.push({
        sourceName: file.name,
        fileName: file.name.replace(/\.[^.]+$/, '.txt'),
        text,
        taskId: `task_${Date.now()}`,
        sentences: mockSentences,
        sentenceCount: mockSentences.length
      })
    } catch (error) {
      results.value.push({
        sourceName: file.name,
        fileName: '',
        text: '',
        taskId: '',
        sentences: [],
        sentenceCount: 0,
        error: '转写失败'
      })
    }

    completed++
    progress.value = Math.round((completed / total) * 100)
  }

  processing.value = false
  ElMessage.success(`批量处理完成，成功 ${results.value.filter(r => !r.error).length} 个`)
}

const formatTime = (ms: number) => {
  const hours = Math.floor(ms / 3600000)
  const minutes = Math.floor((ms % 3600000) / 60000)
  const seconds = Math.floor((ms % 60000) / 1000)
  const millis = Math.floor(ms % 1000)
  return [hours, minutes, seconds].map(n => String(n).padStart(2, '0')).join(':') + '.' + String(millis).padStart(3, '0')
}

const handlePreview = (row: ResultItem) => {
  previewContent.value = row.text
  previewVisible.value = true
}

const handleDownload = (row: ResultItem) => {
  const blob = new Blob([row.text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = row.fileName
  a.click()
  URL.revokeObjectURL(url)
}

const handleDownloadAll = () => {
  const downloadable = results.value.filter(r => !r.error)
  for (const item of downloadable) {
    handleDownload(item)
  }
}

const handleClear = () => {
  fileList.value = []
  results.value = []
  progress.value = 0
}
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.config-form {
  margin-bottom: 20px;
}

.upload-area {
  width: 100%;
}

.upload-area :deep(.el-upload-dragger) {
  width: 100%;
}

.actions {
  margin-top: 20px;
  display: flex;
  gap: 10px;
}

.preview-content {
  background: #f5f7fa;
  padding: 15px;
  border-radius: 4px;
  max-height: 400px;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
