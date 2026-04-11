<template>
  <div class="message-page">
    <el-row :gutter="20">
      <!-- 左侧消息列表 -->
      <el-col :span="8">
        <el-card class="message-list-card">
          <template #header>
            <div class="card-header">
              <span>消息中心</span>
              <el-badge :value="unreadCount" :hidden="unreadCount === 0">
                <el-button type="primary" size="small" @click="markAllRead">
                  <i class="iconfont icon-yidu" style="margin-right: 5px;"></i>
                  全部已读
                </el-button>
              </el-badge>
            </div>
          </template>

          <el-tabs v-model="activeTab" @tab-change="handleTabChange">
            <el-tab-pane label="全部" name="all">
              <template #label>
                <span>全部 ({{ allMessages.length }})</span>
              </template>
            </el-tab-pane>
            <el-tab-pane label="未读" name="unread">
              <template #label>
                <span>未读 ({{ unreadCount }})</span>
              </template>
            </el-tab-pane>
            <el-tab-pane label="系统" name="system" />
            <el-tab-pane label="通知" name="notice" />
          </el-tabs>

          <div class="message-list">
            <div
              v-for="msg in filteredMessages"
              :key="msg.id"
              :class="['message-item', { unread: !msg.read, active: selectedMessage?.id === msg.id }]"
              @click="selectMessage(msg)"
            >
              <div class="message-icon" :class="msg.type">
                <i :class="['iconfont', getIconClass(msg.type)]"></i>
              </div>
              <div class="message-content">
                <div class="message-title">
                  <span class="title-text">{{ msg.title }}</span>
                  <el-tag v-if="!msg.read" type="danger" size="small" effect="dark">新</el-tag>
                </div>
                <div class="message-preview">{{ msg.content.slice(0, 30) }}...</div>
                <div class="message-time">{{ msg.time }}</div>
              </div>
            </div>
            <el-empty v-if="filteredMessages.length === 0" description="暂无消息" />
          </div>
        </el-card>
      </el-col>

      <!-- 右侧消息详情 -->
      <el-col :span="16">
        <el-card v-if="selectedMessage" class="message-detail-card">
          <template #header>
            <div class="card-header">
              <span>{{ selectedMessage.title }}</span>
              <div class="header-actions">
                <el-button type="danger" link size="small" @click="handleDelete">
                  <i class="iconfont icon-shanchu"></i>
                  删除
                </el-button>
              </div>
            </div>
          </template>

          <div class="detail-meta">
            <span class="meta-item">
              <i class="iconfont icon-shijian"></i>
              {{ selectedMessage.time }}
            </span>
            <span class="meta-item">
              <i :class="['iconfont', getIconClass(selectedMessage.type)]"></i>
              {{ getTypeName(selectedMessage.type) }}
            </span>
          </div>

          <el-divider />

          <div class="detail-content" v-html="selectedMessage.content"></div>

          <!-- 附件 -->
          <div v-if="selectedMessage.attachments?.length" class="attachments">
            <el-divider content-position="left">附件</el-divider>
            <div class="attachment-list">
              <div v-for="file in selectedMessage.attachments" :key="file.name" class="attachment-item">
                <i class="iconfont icon-wenjian"></i>
                <span>{{ file.name }}</span>
                <el-button type="primary" link size="small">下载</el-button>
              </div>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div v-if="selectedMessage.actionType" class="message-actions">
            <el-divider />
            <el-button v-if="selectedMessage.actionType === 'approval'" type="primary" @click="handleApprove">
              <i class="iconfont icon-tongguo"></i>
              同意
            </el-button>
            <el-button v-if="selectedMessage.actionType === 'approval'" type="danger" @click="handleReject">
              <i class="iconfont icon-bohui"></i>
              驳回
            </el-button>
            <el-button v-if="selectedMessage.actionType === 'link'" type="primary" @click="handleLink">
              <i class="iconfont icon-chakan"></i>
              查看详情
            </el-button>
          </div>
        </el-card>

        <el-empty v-else description="请选择一条消息查看" />
      </el-col>
    </el-row>

    <!-- 发送消息对话框 -->
    <el-dialog v-model="sendDialogVisible" title="发送消息" width="600px">
      <el-form :model="sendForm" :rules="sendRules" ref="sendFormRef" label-width="80px">
        <el-form-item label="接收人" prop="receiver">
          <el-select v-model="sendForm.receiver" filterable placeholder="请选择接收人" style="width: 100%">
            <el-option label="全体用户" value="all" />
            <el-option label="管理员" value="admin" />
            <el-option label="医生" value="doctor" />
            <el-option label="护士" value="nurse" />
          </el-select>
        </el-form-item>
        <el-form-item label="消息类型" prop="type">
          <el-radio-group v-model="sendForm.type">
            <el-radio value="system">系统消息</el-radio>
            <el-radio value="notice">通知公告</el-radio>
            <el-radio value="approval">审批消息</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="消息标题" prop="title">
          <el-input v-model="sendForm.title" placeholder="请输入消息标题" />
        </el-form-item>
        <el-form-item label="消息内容" prop="content">
          <el-input v-model="sendForm.content" type="textarea" :rows="5" placeholder="请输入消息内容" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="sendDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitSend">发送</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

interface Message {
  id: number
  type: string
  title: string
  content: string
  time: string
  read: boolean
  actionType?: string
  attachments?: { name: string; url: string }[]
}

const activeTab = ref('all')
const selectedMessage = ref<Message | null>(null)
const sendDialogVisible = ref(false)
const sendFormRef = ref()

const sendForm = reactive({
  receiver: '',
  type: 'notice',
  title: '',
  content: ''
})

const sendRules = {
  receiver: [{ required: true, message: '请选择接收人', trigger: 'change' }],
  type: [{ required: true, message: '请选择消息类型', trigger: 'change' }],
  title: [{ required: true, message: '请输入消息标题', trigger: 'blur' }],
  content: [{ required: true, message: '请输入消息内容', trigger: 'blur' }]
}

// 模拟消息数据
const allMessages = ref<Message[]>([
  {
    id: 1,
    type: 'system',
    title: '系统升级通知',
    content: '<p>尊敬的用户：</p><p>系统将于2024年1月20日凌晨2:00-6:00进行升级维护，届时系统将暂停服务。请您提前做好相关工作安排。</p><p>升级内容包括：</p><ul><li>新增住院管理模块</li><li>优化挂号流程</li><li>修复已知问题</li></ul><p>给您带来的不便，敬请谅解。</p>',
    time: '2024-01-18 10:30:00',
    read: false
  },
  {
    id: 2,
    type: 'notice',
    title: '春节放假通知',
    content: '<p>根据国家法定节假日安排，我院2024年春节放假时间如下：</p><p>放假时间：2024年2月10日-2月17日</p><p>值班安排：急诊科24小时值班，其他科室按排班表执行。</p><p>祝大家新春快乐！</p>',
    time: '2024-01-17 14:00:00',
    read: false
  },
  {
    id: 3,
    type: 'approval',
    title: '请假审批',
    content: '<p>张医生提交了请假申请：</p><p>请假类型：年假</p><p>请假时间：2024年1月22日-1月24日</p><p>请假原因：个人事务</p><p>请及时审批。</p>',
    time: '2024-01-16 09:20:00',
    read: true,
    actionType: 'approval'
  },
  {
    id: 4,
    type: 'system',
    title: '密码修改提醒',
    content: '<p>您的账户密码已超过90天未修改，为了账户安全，建议您及时修改密码。</p><p>修改路径：个人中心 -> 修改密码</p>',
    time: '2024-01-15 08:00:00',
    read: true
  },
  {
    id: 5,
    type: 'notice',
    title: '培训通知',
    content: '<p>为提高医疗服务质量，医院将于2024年1月25日下午2:00在会议室举办"医患沟通技巧"培训。</p><p>请各科室安排相关人员参加。</p>',
    time: '2024-01-14 16:00:00',
    read: true,
    attachments: [
      { name: '培训日程安排.docx', url: '#' }
    ]
  }
])

// 未读数量
const unreadCount = computed(() => {
  return allMessages.value.filter(m => !m.read).length
})

// 过滤消息
const filteredMessages = computed(() => {
  if (activeTab.value === 'all') return allMessages.value
  if (activeTab.value === 'unread') return allMessages.value.filter(m => !m.read)
  return allMessages.value.filter(m => m.type === activeTab.value)
})

// 获取图标类
const getIconClass = (type: string) => {
  const map: Record<string, string> = {
    system: 'icon-xitong',
    notice: 'icon-gonggao',
    approval: 'icon-shenpi'
  }
  return map[type] || 'icon-xiaoxi'
}

// 获取类型名称
const getTypeName = (type: string) => {
  const map: Record<string, string> = {
    system: '系统消息',
    notice: '通知公告',
    approval: '审批消息'
  }
  return map[type] || '消息'
}

const handleTabChange = () => {
  selectedMessage.value = null
}

const selectMessage = (msg: Message) => {
  selectedMessage.value = msg
  if (!msg.read) {
    msg.read = true
  }
}

const markAllRead = () => {
  allMessages.value.forEach(m => m.read = true)
  ElMessage.success('已全部标记为已读')
}

const handleDelete = async () => {
  await ElMessageBox.confirm('确定要删除该消息吗？', '提示', { type: 'warning' })
  const index = allMessages.value.findIndex(m => m.id === selectedMessage.value?.id)
  if (index > -1) {
    allMessages.value.splice(index, 1)
    selectedMessage.value = null
    ElMessage.success('删除成功')
  }
}

const handleApprove = () => {
  ElMessage.success('已同意')
  selectedMessage.value!.actionType = undefined
}

const handleReject = () => {
  ElMessage.warning('已驳回')
  selectedMessage.value!.actionType = undefined
}

const handleLink = () => {
  ElMessage.info('跳转功能开发中...')
}

const submitSend = async () => {
  const valid = await sendFormRef.value.validate().catch(() => false)
  if (!valid) return

  allMessages.value.unshift({
    id: Date.now(),
    type: sendForm.type,
    title: sendForm.title,
    content: `<p>${sendForm.content}</p>`,
    time: new Date().toLocaleString(),
    read: false
  })

  ElMessage.success('发送成功')
  sendDialogVisible.value = false
}

onMounted(() => {
  if (filteredMessages.value.length > 0) {
    selectedMessage.value = filteredMessages.value[0]
  }
})
</script>

<style scoped>
.message-page {
  height: 100%;
}

.message-list-card {
  height: calc(100vh - 140px);
  display: flex;
  flex-direction: column;
  border-radius: 12px;
  border: none;
}

.message-list-card :deep(.el-card__body) {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  padding: 15px;
}

.message-list-card :deep(.el-tabs__content) {
  display: none;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header span {
  font-weight: 600;
  font-size: 16px;
  color: #1a1a2e;
}

.message-list {
  flex: 1;
  overflow-y: auto;
  margin-top: 10px;
}

.message-item {
  display: flex;
  padding: 15px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s;
  margin-bottom: 10px;
  background: #f8f9fa;
}

.message-item:hover {
  background: #f0f2f5;
}

.message-item.active {
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
  border: 1px solid #667eea;
}

.message-item.unread {
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.message-icon {
  width: 45px;
  height: 45px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  flex-shrink: 0;
}

.message-icon .iconfont {
  font-size: 22px;
  color: #fff;
}

.message-icon.system {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.message-icon.notice {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.message-icon.approval {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.message-content {
  flex: 1;
  min-width: 0;
}

.message-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 5px;
}

.title-text {
  font-weight: 600;
  color: #1a1a2e;
  font-size: 14px;
}

.message-preview {
  font-size: 13px;
  color: #909399;
  margin-bottom: 5px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.message-time {
  font-size: 12px;
  color: #c0c4cc;
}

.message-detail-card {
  height: calc(100vh - 140px);
  overflow-y: auto;
  border-radius: 12px;
  border: none;
}

.detail-meta {
  display: flex;
  gap: 20px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 14px;
  color: #909399;
}

.meta-item .iconfont {
  font-size: 16px;
}

.detail-content {
  font-size: 14px;
  line-height: 1.8;
  color: #606266;
}

.detail-content :deep(p) {
  margin: 10px 0;
}

.detail-content :deep(ul) {
  padding-left: 20px;
}

.attachment-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.attachment-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 15px;
  background: #f5f7fa;
  border-radius: 8px;
}

.attachment-item .iconfont {
  font-size: 20px;
  color: #667eea;
}

.attachment-item span {
  flex: 1;
  color: #606266;
}

.message-actions {
  text-align: center;
}

.message-actions .el-button {
  margin: 0 10px;
}
</style>
