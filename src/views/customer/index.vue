<template>
  <div class="customer-page">
    <el-row :gutter="20">
      <!-- 左侧客户列表 -->
      <el-col :span="8">
        <el-card class="customer-list-card">
          <template #header>
            <div class="card-header">
              <span>客户列表</span>
              <el-button type="primary" size="small" @click="handleAdd">
                <el-icon><Plus /></el-icon>
                新增客户
              </el-button>
            </div>
          </template>

          <el-input
            v-model="searchKeyword"
            placeholder="搜索客户姓名/手机号"
            clearable
            prefix-icon="Search"
            style="margin-bottom: 15px"
          />

          <div class="customer-list">
            <div
              v-for="customer in filteredCustomers"
              :key="customer.id"
              :class="['customer-item', { active: selectedCustomer?.id === customer.id }]"
              @click="selectCustomer(customer)"
            >
              <el-avatar :size="40" :src="customer.avatar">
                {{ customer.name.charAt(0) }}
              </el-avatar>
              <div class="customer-info">
                <div class="customer-name">{{ customer.name }}</div>
                <div class="customer-phone">{{ customer.phone }}</div>
              </div>
              <el-tag :type="customer.status === 'active' ? 'success' : 'info'" size="small">
                {{ customer.status === 'active' ? '活跃' : '沉默' }}
              </el-tag>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 右侧客户详情 -->
      <el-col :span="16">
        <el-card v-if="selectedCustomer" class="customer-detail-card">
          <template #header>
            <div class="card-header">
              <span>客户详情</span>
              <div class="header-actions">
                <el-button type="primary" size="small" @click="handleEdit">编辑</el-button>
                <el-button type="danger" size="small" @click="handleDelete">删除</el-button>
              </div>
            </div>
          </template>

          <el-descriptions :column="2" border>
            <el-descriptions-item label="姓名">
              {{ selectedCustomer.name }}
            </el-descriptions-item>
            <el-descriptions-item label="性别">
              {{ selectedCustomer.gender }}
            </el-descriptions-item>
            <el-descriptions-item label="手机号">
              <div class="copy-field">
                <span>{{ selectedCustomer.phone }}</span>
                <el-button type="primary" link size="small" @click="copyPhone">
                  <el-icon><DocumentCopy /></el-icon>
                  复制
                </el-button>
              </div>
            </el-descriptions-item>
            <el-descriptions-item label="年龄">
              {{ selectedCustomer.age }} 岁
            </el-descriptions-item>
            <el-descriptions-item label="身份证号">
              <div class="copy-field">
                <span>{{ selectedCustomer.idCard }}</span>
                <el-button type="primary" link size="small" @click="copyIdCard">
                  <el-icon><DocumentCopy /></el-icon>
                  复制
                </el-button>
              </div>
            </el-descriptions-item>
            <el-descriptions-item label="地址">
              {{ selectedCustomer.address }}
            </el-descriptions-item>
            <el-descriptions-item label="客户状态">
              <el-tag :type="selectedCustomer.status === 'active' ? 'success' : 'info'">
                {{ selectedCustomer.status === 'active' ? '活跃' : '沉默' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="创建时间">
              {{ selectedCustomer.createTime }}
            </el-descriptions-item>
            <el-descriptions-item label="备注" :span="2">
              {{ selectedCustomer.remark || '暂无备注' }}
            </el-descriptions-item>
          </el-descriptions>

          <!-- 沟通记录 -->
          <div class="communication-section">
            <div class="section-header">
              <h4>沟通记录</h4>
              <el-button type="primary" size="small" @click="showAddRecord">添加记录</el-button>
            </div>
            <el-timeline>
              <el-timeline-item
                v-for="record in selectedCustomer.records"
                :key="record.id"
                :timestamp="record.time"
                placement="top"
              >
                <el-card shadow="hover">
                  <div class="record-content">
                    <div class="record-type">
                      <el-tag size="small">{{ record.type }}</el-tag>
                    </div>
                    <div class="record-text">{{ record.content }}</div>
                    <div class="record-operator">记录人：{{ record.operator }}</div>
                  </div>
                </el-card>
              </el-timeline-item>
            </el-timeline>
            <el-empty v-if="!selectedCustomer.records?.length" description="暂无沟通记录" />
          </div>
        </el-card>

        <el-empty v-else description="请选择一个客户查看详情" />
      </el-col>
    </el-row>

    <!-- 新增/编辑客户对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="姓名" prop="name">
              <el-input v-model="form.name" placeholder="请输入姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="性别" prop="gender">
              <el-radio-group v-model="form.gender">
                <el-radio value="男">男</el-radio>
                <el-radio value="女">女</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="form.phone" placeholder="请输入手机号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="年龄" prop="age">
              <el-input-number v-model="form.age" :min="0" :max="150" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="身份证号" prop="idCard">
          <el-input v-model="form.idCard" placeholder="请输入身份证号" />
        </el-form-item>
        <el-form-item label="地址" prop="address">
          <el-input v-model="form.address" placeholder="请输入地址" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio value="active">活跃</el-radio>
            <el-radio value="inactive">沉默</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 添加沟通记录对话框 -->
    <el-dialog v-model="recordDialogVisible" title="添加沟通记录" width="500px">
      <el-form :model="recordForm" ref="recordFormRef" label-width="80px">
        <el-form-item label="沟通方式" prop="type">
          <el-select v-model="recordForm.type" placeholder="请选择" style="width: 100%">
            <el-option label="电话" value="电话" />
            <el-option label="微信" value="微信" />
            <el-option label="面谈" value="面谈" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="沟通内容" prop="content">
          <el-input v-model="recordForm.content" type="textarea" :rows="4" placeholder="请输入沟通内容" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="recordDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitRecord">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

interface CustomerRecord {
  id: number
  type: string
  content: string
  time: string
  operator: string
}

interface Customer {
  id: number
  name: string
  gender: string
  age: number
  phone: string
  idCard: string
  address: string
  status: string
  remark: string
  avatar: string
  createTime: string
  records: CustomerRecord[]
}

const searchKeyword = ref('')
const selectedCustomer = ref<Customer | null>(null)
const dialogVisible = ref(false)
const dialogTitle = ref('新增客户')
const recordDialogVisible = ref(false)
const formRef = ref()
const recordFormRef = ref()

const customers = ref<Customer[]>([
  {
    id: 1,
    name: '张三',
    gender: '男',
    age: 35,
    phone: '13800138001',
    idCard: '110101199001011234',
    address: '北京市朝阳区xxx街道',
    status: 'active',
    remark: 'VIP客户',
    avatar: '',
    createTime: '2024-01-15 10:30:00',
    records: [
      { id: 1, type: '电话', content: '客户咨询体检套餐，已推荐基础套餐', time: '2024-01-20 14:30', operator: '李客服' }
    ]
  },
  {
    id: 2,
    name: '李四',
    gender: '女',
    age: 28,
    phone: '13800138002',
    idCard: '110101199502022345',
    address: '北京市海淀区xxx路',
    status: 'active',
    remark: '',
    avatar: '',
    createTime: '2024-01-16 09:20:00',
    records: []
  },
  {
    id: 3,
    name: '王五',
    gender: '男',
    age: 45,
    phone: '13800138003',
    idCard: '110101197803033456',
    address: '北京市西城区xxx胡同',
    status: 'inactive',
    remark: '需要定期回访',
    avatar: '',
    createTime: '2024-01-10 16:45:00',
    records: []
  }
])

const filteredCustomers = computed(() => {
  if (!searchKeyword.value) return customers.value
  const keyword = searchKeyword.value.toLowerCase()
  return customers.value.filter(c =>
    c.name.toLowerCase().includes(keyword) ||
    c.phone.includes(keyword)
  )
})

const form = reactive({
  id: 0,
  name: '',
  gender: '男',
  age: 30,
  phone: '',
  idCard: '',
  address: '',
  status: 'active',
  remark: ''
})

const recordForm = reactive({
  type: '电话',
  content: ''
})

const rules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ]
}

const selectCustomer = (customer: Customer) => {
  selectedCustomer.value = customer
}

const copyPhone = () => {
  if (selectedCustomer.value) {
    navigator.clipboard.writeText(selectedCustomer.value.phone)
    ElMessage.success('手机号已复制到剪贴板')
  }
}

const copyIdCard = () => {
  if (selectedCustomer.value) {
    navigator.clipboard.writeText(selectedCustomer.value.idCard)
    ElMessage.success('身份证号已复制到剪贴板')
  }
}

const resetForm = () => {
  form.id = 0
  form.name = ''
  form.gender = '男'
  form.age = 30
  form.phone = ''
  form.idCard = ''
  form.address = ''
  form.status = 'active'
  form.remark = ''
}

const handleAdd = () => {
  resetForm()
  dialogTitle.value = '新增客户'
  dialogVisible.value = true
}

const handleEdit = () => {
  if (selectedCustomer.value) {
    Object.assign(form, {
      id: selectedCustomer.value.id,
      name: selectedCustomer.value.name,
      gender: selectedCustomer.value.gender,
      age: selectedCustomer.value.age,
      phone: selectedCustomer.value.phone,
      idCard: selectedCustomer.value.idCard,
      address: selectedCustomer.value.address,
      status: selectedCustomer.value.status,
      remark: selectedCustomer.value.remark
    })
    dialogTitle.value = '编辑客户'
    dialogVisible.value = true
  }
}

const handleSubmit = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  if (form.id) {
    const index = customers.value.findIndex(c => c.id === form.id)
    if (index > -1) {
      customers.value[index] = { ...customers.value[index], ...form }
      selectedCustomer.value = customers.value[index]
      ElMessage.success('更新成功')
    }
  } else {
    const newCustomer: Customer = {
      id: customers.value.length + 1,
      name: form.name,
      gender: form.gender,
      age: form.age,
      phone: form.phone,
      idCard: form.idCard,
      address: form.address,
      status: form.status,
      remark: form.remark,
      avatar: '',
      createTime: new Date().toLocaleString(),
      records: []
    }
    customers.value.unshift(newCustomer)
    ElMessage.success('添加成功')
  }
  dialogVisible.value = false
}

const handleDelete = async () => {
  await ElMessageBox.confirm('确定要删除该客户吗？', '提示', { type: 'warning' })
  const index = customers.value.findIndex(c => c.id === selectedCustomer.value?.id)
  if (index > -1) {
    customers.value.splice(index, 1)
    selectedCustomer.value = null
    ElMessage.success('删除成功')
  }
}

const showAddRecord = () => {
  recordForm.type = '电话'
  recordForm.content = ''
  recordDialogVisible.value = true
}

const submitRecord = () => {
  if (!recordForm.content.trim()) {
    ElMessage.warning('请输入沟通内容')
    return
  }
  if (selectedCustomer.value) {
    const newRecord: CustomerRecord = {
      id: Date.now(),
      type: recordForm.type,
      content: recordForm.content,
      time: new Date().toLocaleString(),
      operator: '当前用户'
    }
    selectedCustomer.value.records = [newRecord, ...(selectedCustomer.value.records || [])]
    ElMessage.success('添加成功')
  }
  recordDialogVisible.value = false
}

onMounted(() => {
  if (customers.value.length > 0) {
    selectedCustomer.value = customers.value[0]
  }
})
</script>

<style scoped>
.customer-page {
  height: 100%;
}

.customer-list-card {
  height: calc(100vh - 140px);
  display: flex;
  flex-direction: column;
  border-radius: 12px;
  border: none;
}

.customer-list-card :deep(.el-card__header) {
  padding: 15px 20px;
  border-bottom: 1px solid #f0f0f0;
}

.customer-list-card :deep(.el-card__body) {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  padding: 15px;
}

.customer-list {
  flex: 1;
  overflow-y: auto;
}

.customer-item {
  display: flex;
  align-items: center;
  padding: 15px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s;
  margin-bottom: 10px;
  background: #f8f9fa;
  border: 2px solid transparent;
}

.customer-item:hover {
  background: #f0f2f5;
  transform: translateX(4px);
}

.customer-item.active {
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
  border-color: #667eea;
}

.customer-info {
  flex: 1;
  margin-left: 15px;
}

.customer-name {
  font-weight: 600;
  font-size: 15px;
  color: #1a1a2e;
}

.customer-phone {
  font-size: 13px;
  color: #909399;
  margin-top: 4px;
}

.customer-detail-card {
  height: calc(100vh - 140px);
  overflow-y: auto;
  border-radius: 12px;
  border: none;
}

.customer-detail-card :deep(.el-card__header) {
  padding: 15px 20px;
  border-bottom: 1px solid #f0f0f0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header span {
  font-weight: 600;
  color: #1a1a2e;
  font-size: 16px;
}

.copy-field {
  display: flex;
  align-items: center;
  gap: 10px;
}

.copy-field span {
  font-family: 'Consolas', monospace;
}

.communication-section {
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h4 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #1a1a2e;
}

.record-content {
  padding: 5px 0;
}

.record-type {
  margin-bottom: 10px;
}

.record-text {
  color: #606266;
  line-height: 1.6;
}

.record-operator {
  margin-top: 10px;
  font-size: 12px;
  color: #909399;
}

/* 对话框样式优化 */
:deep(.el-dialog) {
  border-radius: 12px;
}

:deep(.el-dialog__header) {
  padding: 20px 20px 15px;
  border-bottom: 1px solid #f0f0f0;
}

:deep(.el-dialog__body) {
  padding: 20px;
}

:deep(.el-descriptions) {
  border-radius: 8px;
  overflow: hidden;
}
</style>
