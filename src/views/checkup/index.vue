<template>
  <div class="checkup-page">
    <el-card class="main-card">
      <template #header>
        <div class="card-header">
          <span>体检管理</span>
          <div class="header-actions">
            <el-button type="primary" @click="handleAdd">
              <i class="iconfont icon-tijian" style="margin-right: 5px;"></i>
              新增体检
            </el-button>
          </div>
        </div>
      </template>

      <!-- 筛选区域 -->
      <div class="filter-section">
        <el-form :inline="true" :model="searchForm" class="search-form">
          <el-form-item label="日期筛选">
            <el-radio-group v-model="searchForm.dateType" @change="handleSearch">
              <el-radio-button value="all">全部</el-radio-button>
              <el-radio-button value="today">今日</el-radio-button>
              <el-radio-button value="week">本周</el-radio-button>
              <el-radio-button value="month">本月</el-radio-button>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="套餐类型">
            <el-select v-model="searchForm.packageId" placeholder="全部套餐" clearable @change="handleSearch">
              <el-option v-for="p in packages" :key="p.id" :label="p.name" :value="p.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="体检状态">
            <el-select v-model="searchForm.status" placeholder="全部状态" clearable @change="handleSearch">
              <el-option label="待体检" value="pending" />
              <el-option label="体检中" value="processing" />
              <el-option label="已完成" value="completed" />
            </el-select>
          </el-form-item>
          <el-form-item label="关键词">
            <el-input v-model="searchForm.keyword" placeholder="姓名/手机号" clearable @keyup.enter="handleSearch" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>

        <!-- 统计信息 -->
        <div class="stats-bar">
          <div class="stat-item">
            <i class="iconfont icon-tijian" style="color: #667eea;"></i>
            <span class="stat-label">今日体检：</span>
            <span class="stat-value">{{ stats.todayCount }}</span>
            <span class="stat-unit">人</span>
          </div>
          <div class="stat-item">
            <i class="iconfont icon-wancheng" style="color: #43e97b;"></i>
            <span class="stat-label">已完成：</span>
            <span class="stat-value">{{ stats.completedCount }}</span>
            <span class="stat-unit">人</span>
          </div>
          <div class="stat-item">
            <i class="iconfont icon-daizhifu" style="color: #f5576c;"></i>
            <span class="stat-label">待体检：</span>
            <span class="stat-value">{{ stats.pendingCount }}</span>
            <span class="stat-unit">人</span>
          </div>
          <div class="stat-item">
            <i class="iconfont icon-shouyi" style="color: #4facfe;"></i>
            <span class="stat-label">今日收入：</span>
            <span class="stat-value fee">¥{{ stats.todayIncome.toFixed(2) }}</span>
          </div>
        </div>
      </div>

      <el-table :data="tableData" v-loading="loading" border stripe class="data-table">
        <el-table-column prop="orderNo" label="体检单号" min-width="140">
          <template #default="{ row }">
            <span class="order-no">{{ row.orderNo }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="姓名" min-width="80" />
        <el-table-column prop="gender" label="性别" width="60" align="center" />
        <el-table-column prop="age" label="年龄" width="60" align="center" />
        <el-table-column prop="phone" label="手机号" min-width="120" />
        <el-table-column prop="packageName" label="套餐" min-width="120">
          <template #default="{ row }">
            <el-tag type="primary" effect="plain" size="small">{{ row.packageName }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="price" label="金额" width="100" align="right">
          <template #default="{ row }">
            <span class="price-text">¥{{ row.price.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="appointmentDate" label="预约日期" width="110" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status].type" effect="dark" size="small">
              {{ statusMap[row.status].label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="160" />
        <el-table-column label="操作" width="220" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">详情</el-button>
            <el-button v-if="row.status === 'pending'" type="success" link size="small" @click="handleStart(row)">开始体检</el-button>
            <el-button v-if="row.status === 'processing'" type="warning" link size="small" @click="handleComplete(row)">完成</el-button>
            <el-button v-if="row.status === 'completed'" type="primary" link size="small" @click="handleReport(row)">报告</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="fetchData"
          @current-change="fetchData"
        />
      </div>
    </el-card>

    <!-- 套餐管理抽屉 -->
    <el-drawer v-model="packageDrawerVisible" title="体检套餐管理" size="600px">
      <div class="package-header">
        <el-button type="primary" @click="handleAddPackage">
          <el-icon><Plus /></el-icon>
          新增套餐
        </el-button>
      </div>
      <el-table :data="packages" border stripe>
        <el-table-column prop="name" label="套餐名称" min-width="120" />
        <el-table-column prop="price" label="价格" width="100" align="right">
          <template #default="{ row }">
            <span class="price-text">¥{{ row.price }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="items" label="包含项目" min-width="200">
          <template #default="{ row }">
            <el-tag v-for="item in row.items.slice(0, 3)" :key="item" size="small" class="item-tag">{{ item }}</el-tag>
            <el-tag v-if="row.items.length > 3" size="small" type="info">+{{ row.items.length - 3 }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" align="center">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEditPackage(row)">编辑</el-button>
            <el-button type="danger" link size="small" @click="handleDeletePackage(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-drawer>

    <!-- 新增体检对话框 -->
    <el-dialog v-model="dialogVisible" title="新增体检预约" width="600px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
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
            <el-form-item label="年龄" prop="age">
              <el-input-number v-model="form.age" :min="1" :max="120" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="form.phone" placeholder="请输入手机号" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="套餐" prop="packageId">
              <el-select v-model="form.packageId" placeholder="请选择套餐" style="width: 100%" @change="handlePackageChange">
                <el-option v-for="p in packages" :key="p.id" :label="`${p.name} - ¥${p.price}`" :value="p.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="预约日期" prop="appointmentDate">
              <el-date-picker v-model="form.appointmentDate" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="身份证号">
          <el-input v-model="form.idCard" placeholder="请输入身份证号" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 体检详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="体检详情" width="700px">
      <el-descriptions :column="2" border v-if="currentCheckup">
        <el-descriptions-item label="体检单号">{{ currentCheckup.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="姓名">{{ currentCheckup.name }}</el-descriptions-item>
        <el-descriptions-item label="性别">{{ currentCheckup.gender }}</el-descriptions-item>
        <el-descriptions-item label="年龄">{{ currentCheckup.age }}岁</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ currentCheckup.phone }}</el-descriptions-item>
        <el-descriptions-item label="套餐">{{ currentCheckup.packageName }}</el-descriptions-item>
        <el-descriptions-item label="金额">
          <span class="price-text">¥{{ currentCheckup.price.toFixed(2) }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="预约日期">{{ currentCheckup.appointmentDate }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="statusMap[currentCheckup.status].type">{{ statusMap[currentCheckup.status].label }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ currentCheckup.createTime }}</el-descriptions-item>
      </el-descriptions>

      <el-divider content-position="left">体检项目</el-divider>
      <el-table :data="checkupItems" border size="small">
        <el-table-column prop="name" label="检查项目" min-width="120" />
        <el-table-column prop="department" label="检查科室" width="100" />
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 'done' ? 'success' : 'info'" size="small">
              {{ row.status === 'done' ? '已完成' : '待检' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="result" label="检查结果" min-width="150" show-overflow-tooltip />
      </el-table>
    </el-dialog>

    <!-- 体检报告对话框 -->
    <el-dialog v-model="reportDialogVisible" title="体检报告" width="800px">
      <div class="report-content" v-if="currentCheckup">
        <div class="report-header">
          <h2>健康体检报告</h2>
          <p>体检单号：{{ currentCheckup.orderNo }}</p>
        </div>
        <el-descriptions :column="3" border size="small">
          <el-descriptions-item label="姓名">{{ currentCheckup.name }}</el-descriptions-item>
          <el-descriptions-item label="性别">{{ currentCheckup.gender }}</el-descriptions-item>
          <el-descriptions-item label="年龄">{{ currentCheckup.age }}岁</el-descriptions-item>
          <el-descriptions-item label="体检日期">{{ currentCheckup.appointmentDate }}</el-descriptions-item>
          <el-descriptions-item label="体检套餐">{{ currentCheckup.packageName }}</el-descriptions-item>
          <el-descriptions-item label="报告日期">{{ new Date().toLocaleDateString() }}</el-descriptions-item>
        </el-descriptions>

        <el-divider content-position="left">检查结果</el-divider>
        <el-table :data="reportItems" border size="small">
          <el-table-column prop="category" label="检查分类" width="100" />
          <el-table-column prop="item" label="检查项目" min-width="120" />
          <el-table-column prop="result" label="结果" width="80" align="center">
            <template #default="{ row }">
              <el-tag :type="row.result === '正常' ? 'success' : 'warning'" size="small">{{ row.result }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="value" label="检测值" width="100" />
          <el-table-column prop="reference" label="参考范围" width="120" />
          <el-table-column prop="advice" label="建议" min-width="150" show-overflow-tooltip />
        </el-table>

        <el-divider content-position="left">总检建议</el-divider>
        <div class="report-summary">
          <p>本次体检各项指标基本正常，建议保持良好的生活习惯，定期进行健康体检。</p>
          <p>体检医师：张医生 &nbsp;&nbsp;&nbsp;&nbsp; 审核医师：李医生</p>
        </div>
      </div>
      <template #footer>
        <el-button @click="reportDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="handlePrintReport">打印报告</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

interface Checkup {
  id: number
  orderNo: string
  name: string
  gender: string
  age: number
  phone: string
  idCard: string
  packageId: number
  packageName: string
  price: number
  appointmentDate: string
  status: string
  remark: string
  createTime: string
}

const loading = ref(false)
const tableData = ref<Checkup[]>([])
const dialogVisible = ref(false)
const detailDialogVisible = ref(false)
const reportDialogVisible = ref(false)
const packageDrawerVisible = ref(false)
const formRef = ref()
const currentCheckup = ref<Checkup | null>(null)

const statusMap: Record<string, { label: string; type: string }> = {
  pending: { label: '待体检', type: 'warning' },
  processing: { label: '体检中', type: 'primary' },
  completed: { label: '已完成', type: 'success' }
}

const packages = ref([
  { id: 1, name: '基础体检套餐', price: 298, items: ['一般检查', '血常规', '尿常规', '肝功能', '肾功能', '血糖', '血脂', '心电图', '胸部X光'] },
  { id: 2, name: '白领体检套餐', price: 598, items: ['一般检查', '血常规', '尿常规', '肝功能', '肾功能', '血糖', '血脂', '甲状腺功能', '腹部B超', '心电图', '胸部CT', '颈椎检查'] },
  { id: 3, name: '高端体检套餐', price: 1298, items: ['一般检查', '血常规', '尿常规', '肝功能', '肾功能', '血糖', '血脂', '甲状腺功能', '肿瘤标志物', '腹部B超', '心脏彩超', '颈动脉彩超', '心电图', '胸部CT', '骨密度', '眼底检查'] },
  { id: 4, name: '老年体检套餐', price: 698, items: ['一般检查', '血常规', '尿常规', '肝功能', '肾功能', '血糖', '血脂', '心电图', '心脏彩超', '颈动脉彩超', '骨密度', '胸部CT'] }
])

const searchForm = reactive({
  dateType: 'all',
  packageId: null as number | null,
  status: '',
  keyword: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const form = reactive({
  name: '',
  gender: '男',
  age: 30,
  phone: '',
  idCard: '',
  packageId: 0,
  appointmentDate: '',
  remark: ''
})

const rules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ],
  packageId: [{ required: true, message: '请选择套餐', trigger: 'change' }],
  appointmentDate: [{ required: true, message: '请选择预约日期', trigger: 'change' }]
}

// 体检项目
const checkupItems = ref([
  { name: '一般检查', department: '体检科', status: 'done', result: '身高175cm，体重70kg，血压120/80mmHg' },
  { name: '血常规', department: '检验科', status: 'done', result: '各项指标正常' },
  { name: '尿常规', department: '检验科', status: 'done', result: '各项指标正常' },
  { name: '肝功能', department: '检验科', status: 'pending', result: '' },
  { name: '心电图', department: '功能科', status: 'pending', result: '' }
])

// 报告项目
const reportItems = ref([
  { category: '一般检查', item: '血压', result: '正常', value: '120/80', reference: '90-140/60-90', advice: '保持良好生活习惯' },
  { category: '血常规', item: '白细胞', result: '正常', value: '6.5', reference: '4-10', advice: '' },
  { category: '血常规', item: '红细胞', result: '正常', value: '4.8', reference: '4-5.5', advice: '' },
  { category: '血常规', item: '血红蛋白', result: '正常', value: '145', reference: '120-160', advice: '' },
  { category: '肝功能', item: '谷丙转氨酶', result: '正常', value: '25', reference: '0-40', advice: '' },
  { category: '肾功能', item: '肌酐', result: '正常', value: '85', reference: '44-133', advice: '' }
])

// 统计数据
const stats = computed(() => ({
  todayCount: mockData.filter(c => c.appointmentDate === new Date().toISOString().split('T')[0]).length,
  completedCount: mockData.filter(c => c.status === 'completed').length,
  pendingCount: mockData.filter(c => c.status === 'pending').length,
  todayIncome: mockData.filter(c => c.status === 'completed').reduce((sum, c) => sum + c.price, 0)
}))

// 模拟数据
const mockData: Checkup[] = [
  { id: 1, orderNo: 'TJ202401150001', name: '张三', gender: '男', age: 35, phone: '13800138001', idCard: '', packageId: 2, packageName: '白领体检套餐', price: 598, appointmentDate: '2024-01-15', status: 'completed', remark: '', createTime: '2024-01-14 10:00:00' },
  { id: 2, orderNo: 'TJ202401150002', name: '李四', gender: '女', age: 28, phone: '13800138002', idCard: '', packageId: 1, packageName: '基础体检套餐', price: 298, appointmentDate: '2024-01-15', status: 'processing', remark: '', createTime: '2024-01-14 11:00:00' },
  { id: 3, orderNo: 'TJ202401150003', name: '王五', gender: '男', age: 45, phone: '13800138003', idCard: '', packageId: 3, packageName: '高端体检套餐', price: 1298, appointmentDate: '2024-01-15', status: 'pending', remark: '', createTime: '2024-01-14 14:00:00' },
  { id: 4, orderNo: 'TJ202401160001', name: '赵六', gender: '女', age: 55, phone: '13800138004', idCard: '', packageId: 4, packageName: '老年体检套餐', price: 698, appointmentDate: '2024-01-16', status: 'pending', remark: '', createTime: '2024-01-15 09:00:00' }
]

const fetchData = () => {
  loading.value = true
  setTimeout(() => {
    let filtered = [...mockData]
    if (searchForm.packageId) {
      filtered = filtered.filter(c => c.packageId === searchForm.packageId)
    }
    if (searchForm.status) {
      filtered = filtered.filter(c => c.status === searchForm.status)
    }
    if (searchForm.keyword) {
      filtered = filtered.filter(c =>
        c.name.includes(searchForm.keyword) ||
        c.phone.includes(searchForm.keyword)
      )
    }
    tableData.value = filtered
    pagination.total = filtered.length
    loading.value = false
  }, 300)
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.dateType = 'all'
  searchForm.packageId = null
  searchForm.status = ''
  searchForm.keyword = ''
  pagination.page = 1
  fetchData()
}

const handlePackageChange = () => {
  const pkg = packages.value.find(p => p.id === form.packageId)
  if (pkg) {
    form.packageId = pkg.id
  }
}

const handleAdd = () => {
  form.name = ''
  form.gender = '男'
  form.age = 30
  form.phone = ''
  form.idCard = ''
  form.packageId = 0
  form.appointmentDate = ''
  form.remark = ''
  dialogVisible.value = true
}

const handleSubmit = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  const pkg = packages.value.find(p => p.id === form.packageId)

  mockData.unshift({
    id: Date.now(),
    orderNo: `TJ${new Date().toISOString().slice(0, 10).replace(/-/g, '')}${String(mockData.length + 1).padStart(4, '0')}`,
    name: form.name,
    gender: form.gender,
    age: form.age,
    phone: form.phone,
    idCard: form.idCard,
    packageId: form.packageId,
    packageName: pkg?.name || '',
    price: pkg?.price || 0,
    appointmentDate: form.appointmentDate,
    status: 'pending',
    remark: form.remark,
    createTime: new Date().toLocaleString()
  })

  ElMessage.success('预约成功')
  dialogVisible.value = false
  fetchData()
}

const handleView = (row: Checkup) => {
  currentCheckup.value = row
  detailDialogVisible.value = true
}

const handleStart = (row: Checkup) => {
  const index = mockData.findIndex(c => c.id === row.id)
  if (index > -1) {
    mockData[index].status = 'processing'
    ElMessage.success('已开始体检')
    fetchData()
  }
}

const handleComplete = (row: Checkup) => {
  const index = mockData.findIndex(c => c.id === row.id)
  if (index > -1) {
    mockData[index].status = 'completed'
    ElMessage.success('体检已完成')
    fetchData()
  }
}

const handleReport = (row: Checkup) => {
  currentCheckup.value = row
  reportDialogVisible.value = true
}

const handlePrintReport = () => {
  ElMessage.success('报告打印中...')
}

const handleAddPackage = () => {
  ElMessage.info('套餐管理功能开发中...')
}

const handleEditPackage = (row: any) => {
  ElMessage.info('编辑套餐功能开发中...')
}

const handleDeletePackage = async (row: any) => {
  await ElMessageBox.confirm('确定要删除该套餐吗？', '提示', { type: 'warning' })
  const index = packages.value.findIndex(p => p.id === row.id)
  if (index > -1) {
    packages.value.splice(index, 1)
    ElMessage.success('删除成功')
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.checkup-page {
  height: 100%;
}

.main-card {
  border-radius: 12px;
  border: none;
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

.header-actions {
  display: flex;
  gap: 10px;
}

.filter-section {
  background: #f8f9fa;
  border-radius: 10px;
  padding: 15px;
  margin-bottom: 20px;
}

.search-form {
  margin-bottom: 0;
}

.search-form :deep(.el-form-item) {
  margin-bottom: 0;
}

.stats-bar {
  display: flex;
  gap: 40px;
  padding-top: 15px;
  margin-top: 15px;
  border-top: 1px dashed #e0e0e0;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stat-item .iconfont {
  font-size: 24px;
}

.stat-label {
  color: #909399;
  font-size: 14px;
}

.stat-value {
  font-size: 18px;
  font-weight: 700;
  color: #1a1a2e;
}

.stat-value.fee {
  color: #f5576c;
}

.stat-unit {
  color: #909399;
  font-size: 14px;
}

.data-table {
  border-radius: 8px;
  overflow: hidden;
}

.data-table :deep(.el-table__header th) {
  background: #f5f7fa;
  color: #1a1a2e;
  font-weight: 600;
}

.order-no {
  font-family: 'Consolas', monospace;
  color: #667eea;
}

.price-text {
  color: #f5576c;
  font-weight: 600;
}

.item-tag {
  margin: 2px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.package-header {
  margin-bottom: 15px;
}

/* 报告样式 */
.report-content {
  padding: 10px;
}

.report-header {
  text-align: center;
  margin-bottom: 20px;
}

.report-header h2 {
  margin: 0 0 10px;
  color: #1a1a2e;
}

.report-header p {
  margin: 0;
  color: #909399;
  font-size: 12px;
}

.report-summary {
  background: #f5f7fa;
  padding: 15px;
  border-radius: 8px;
}

.report-summary p {
  margin: 5px 0;
  color: #606266;
  font-size: 14px;
}
</style>
