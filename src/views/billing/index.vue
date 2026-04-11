<template>
  <div class="billing-page">
    <el-card class="main-card">
      <template #header>
        <div class="card-header">
          <span>收费管理</span>
          <div class="header-actions">
            <el-button type="primary" @click="handleAdd">
              <el-icon><Plus /></el-icon>
              新建收费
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
          <el-form-item label="收费状态">
            <el-select v-model="searchForm.status" placeholder="全部状态" clearable @change="handleSearch">
              <el-option label="未缴费" value="unpaid" />
              <el-option label="已缴费" value="paid" />
              <el-option label="已退费" value="refunded" />
            </el-select>
          </el-form-item>
          <el-form-item label="关键词">
            <el-input v-model="searchForm.keyword" placeholder="患者姓名/单号" clearable @keyup.enter="handleSearch" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>

        <!-- 统计信息 -->
        <div class="stats-bar">
          <div class="stat-item">
            <span class="stat-label">今日收费：</span>
            <span class="stat-value success">¥{{ todayIncome.toFixed(2) }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">本月收费：</span>
            <span class="stat-value primary">¥{{ monthIncome.toFixed(2) }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">待缴费：</span>
            <span class="stat-value warning">{{ unpaidCount }} 笔</span>
          </div>
        </div>
      </div>

      <el-table :data="tableData" v-loading="loading" border stripe class="data-table">
        <el-table-column prop="orderNo" label="收费单号" min-width="150">
          <template #default="{ row }">
            <span class="order-no">{{ row.orderNo }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="patientName" label="患者姓名" min-width="100">
          <template #default="{ row }">
            <div class="patient-cell">
              <el-icon><User /></el-icon>
              <span>{{ row.patientName }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="departmentName" label="科室" min-width="100" />
        <el-table-column prop="doctorName" label="接诊医生" min-width="100" />
        <el-table-column label="收费项目" min-width="200">
          <template #default="{ row }">
            <div class="items-cell">
              <el-tag v-for="(item, idx) in row.items.slice(0, 2)" :key="idx" size="small" class="item-tag">
                {{ item.name }}
              </el-tag>
              <el-tag v-if="row.items.length > 2" size="small" type="info">
                +{{ row.items.length - 2 }}
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="totalAmount" label="总金额" min-width="100" align="right">
          <template #default="{ row }">
            <span class="amount-text">¥{{ row.totalAmount.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="payMethod" label="支付方式" min-width="100" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.payMethod" :type="payMethodMap[row.payMethod].type" size="small">
              {{ payMethodMap[row.payMethod].label }}
            </el-tag>
            <span v-else class="text-muted">-</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" min-width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status].type" effect="dark" size="small">
              {{ statusMap[row.status].label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="160" />
        <el-table-column label="操作" width="200" fixed="right" align="center">
          <template #default="{ row }">
            <template v-if="row.status === 'unpaid'">
              <el-button type="success" size="small" @click="handlePay(row)">
                <el-icon><Money /></el-icon>
                收费
              </el-button>
              <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
            </template>
            <template v-else-if="row.status === 'paid'">
              <el-button type="primary" size="small" @click="handlePrint(row)">
                <el-icon><Printer /></el-icon>
                打印
              </el-button>
              <el-button type="warning" link size="small" @click="handleRefund(row)">退费</el-button>
            </template>
            <template v-else>
              <el-button type="info" size="small" @click="handleView(row)">查看</el-button>
            </template>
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

    <!-- 新建收费对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="800px" class="form-dialog">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="患者" prop="patientId">
              <el-select v-model="form.patientId" filterable placeholder="请选择患者" style="width: 100%">
                <el-option v-for="p in patients" :key="p.id" :label="p.name" :value="p.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="科室" prop="departmentId">
              <el-select v-model="form.departmentId" placeholder="请选择科室" style="width: 100%">
                <el-option v-for="d in departments" :key="d.id" :label="d.name" :value="d.id" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="接诊医生" prop="doctorId">
              <el-select v-model="form.doctorId" filterable placeholder="请选择医生" style="width: 100%">
                <el-option v-for="d in doctors" :key="d.id" :label="d.name" :value="d.id" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 收费项目 -->
        <el-divider content-position="left">收费项目</el-divider>
        <div class="items-section">
          <el-table :data="form.items" border size="small">
            <el-table-column label="项目名称" min-width="150">
              <template #default="{ row, $index }">
                <el-select v-model="row.name" placeholder="选择项目" style="width: 100%">
                  <el-option label="挂号费" value="挂号费" />
                  <el-option label="诊查费" value="诊查费" />
                  <el-option label="检查费" value="检查费" />
                  <el-option label="化验费" value="化验费" />
                  <el-option label="治疗费" value="治疗费" />
                  <el-option label="材料费" value="材料费" />
                  <el-option label="西药费" value="西药费" />
                  <el-option label="中成药费" value="中成药费" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="单价" width="120">
              <template #default="{ row }">
                <el-input-number v-model="row.price" :min="0" :precision="2" size="small" style="width: 100%" />
              </template>
            </el-table-column>
            <el-table-column label="数量" width="100">
              <template #default="{ row }">
                <el-input-number v-model="row.quantity" :min="1" size="small" style="width: 100%" />
              </template>
            </el-table-column>
            <el-table-column label="金额" width="100" align="right">
              <template #default="{ row }">
                <span class="amount-text">¥{{ (row.price * row.quantity).toFixed(2) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80" align="center">
              <template #default="{ $index }">
                <el-button type="danger" link size="small" @click="removeItem($index)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-button type="primary" link class="add-item-btn" @click="addItem">
            <el-icon><Plus /></el-icon>
            添加项目
          </el-button>
        </div>

        <div class="total-section">
          <span class="total-label">合计金额：</span>
          <span class="total-amount">¥{{ totalAmount.toFixed(2) }}</span>
        </div>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">保存</el-button>
      </template>
    </el-dialog>

    <!-- 收费对话框 -->
    <el-dialog v-model="payDialogVisible" title="收费" width="500px">
      <div class="pay-info">
        <div class="pay-row">
          <span class="pay-label">收费单号：</span>
          <span>{{ currentBill?.orderNo }}</span>
        </div>
        <div class="pay-row">
          <span class="pay-label">患者姓名：</span>
          <span>{{ currentBill?.patientName }}</span>
        </div>
        <div class="pay-row total">
          <span class="pay-label">应收金额：</span>
          <span class="pay-amount">¥{{ currentBill?.totalAmount.toFixed(2) }}</span>
        </div>
      </div>
      <el-divider />
      <el-form :model="payForm" label-width="100px">
        <el-form-item label="支付方式">
          <el-radio-group v-model="payForm.method">
            <el-radio-button value="cash">现金</el-radio-button>
            <el-radio-button value="wechat">微信</el-radio-button>
            <el-radio-button value="alipay">支付宝</el-radio-button>
            <el-radio-button value="card">银行卡</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="实收金额">
          <el-input-number v-model="payForm.received" :min="0" :precision="2" style="width: 200px" />
        </el-form-item>
        <el-form-item label="找零">
          <span class="change-amount">¥{{ Math.max(0, payForm.received - (currentBill?.totalAmount || 0)).toFixed(2) }}</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="payDialogVisible = false">取消</el-button>
        <el-button type="success" @click="confirmPay" :disabled="payForm.received < (currentBill?.totalAmount || 0)">
          确认收费
        </el-button>
      </template>
    </el-dialog>

    <!-- 收据预览对话框 -->
    <el-dialog v-model="printDialogVisible" title="收费收据" width="400px">
      <div class="receipt" ref="receiptRef">
        <div class="receipt-header">
          <h2>医疗收费收据</h2>
          <p>收费单号：{{ currentBill?.orderNo }}</p>
        </div>
        <div class="receipt-body">
          <div class="receipt-row">
            <span>患者姓名：</span>
            <span>{{ currentBill?.patientName }}</span>
          </div>
          <div class="receipt-row">
            <span>科室：</span>
            <span>{{ currentBill?.departmentName }}</span>
          </div>
          <div class="receipt-row">
            <span>接诊医生：</span>
            <span>{{ currentBill?.doctorName }}</span>
          </div>
          <div class="receipt-row">
            <span>收费时间：</span>
            <span>{{ currentBill?.payTime }}</span>
          </div>
          <el-divider />
          <div class="receipt-items">
            <div class="receipt-item" v-for="(item, idx) in currentBill?.items" :key="idx">
              <span>{{ item.name }}</span>
              <span>¥{{ item.price.toFixed(2) }} x {{ item.quantity }}</span>
            </div>
          </div>
          <el-divider />
          <div class="receipt-total">
            <span>合计金额：</span>
            <span class="total-amount">¥{{ currentBill?.totalAmount.toFixed(2) }}</span>
          </div>
          <div class="receipt-pay-method">
            <span>支付方式：</span>
            <span>{{ payMethodMap[currentBill?.payMethod || 'cash']?.label }}</span>
          </div>
        </div>
        <div class="receipt-footer">
          <p>感谢您的信任，祝您早日康复！</p>
        </div>
      </div>
      <template #footer>
        <el-button @click="printDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="doPrint">打印</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

interface BillItem {
  name: string
  price: number
  quantity: number
}

interface Bill {
  id: number
  orderNo: string
  patientId: number
  patientName: string
  departmentId: number
  departmentName: string
  doctorId: number
  doctorName: string
  items: BillItem[]
  totalAmount: number
  payMethod: string
  status: string
  createTime: string
  payTime: string
}

const loading = ref(false)
const tableData = ref<Bill[]>([])
const dialogVisible = ref(false)
const dialogTitle = ref('新建收费')
const payDialogVisible = ref(false)
const printDialogVisible = ref(false)
const formRef = ref()
const currentBill = ref<Bill | null>(null)

const patients = ref([
  { id: 1, name: '张三' },
  { id: 2, name: '李四' },
  { id: 3, name: '王五' }
])

const departments = ref([
  { id: 1, name: '内科' },
  { id: 2, name: '外科' },
  { id: 3, name: '儿科' }
])

const doctors = ref([
  { id: 1, name: '张医生' },
  { id: 2, name: '李医生' },
  { id: 3, name: '王医生' }
])

const statusMap: Record<string, { label: string; type: string }> = {
  unpaid: { label: '未缴费', type: 'warning' },
  paid: { label: '已缴费', type: 'success' },
  refunded: { label: '已退费', type: 'info' }
}

const payMethodMap: Record<string, { label: string; type: string }> = {
  cash: { label: '现金', type: 'warning' },
  wechat: { label: '微信', type: 'success' },
  alipay: { label: '支付宝', type: 'primary' },
  card: { label: '银行卡', type: 'info' }
}

const searchForm = reactive({
  dateType: 'all',
  status: '',
  keyword: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const form = reactive({
  id: 0,
  patientId: 0,
  departmentId: 0,
  doctorId: 0,
  items: [{ name: '挂号费', price: 50, quantity: 1 }] as BillItem[]
})

const payForm = reactive({
  method: 'cash',
  received: 0
})

const rules = {
  patientId: [{ required: true, message: '请选择患者', trigger: 'change' }],
  departmentId: [{ required: true, message: '请选择科室', trigger: 'change' }],
  doctorId: [{ required: true, message: '请选择医生', trigger: 'change' }]
}

// 计算总金额
const totalAmount = computed(() => {
  return form.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
})

// 今日收入
const todayIncome = computed(() => {
  return tableData.value
    .filter(b => b.status === 'paid')
    .reduce((sum, b) => sum + b.totalAmount, 0)
})

// 本月收入
const monthIncome = computed(() => {
  return tableData.value
    .filter(b => b.status === 'paid')
    .reduce((sum, b) => sum + b.totalAmount, 0) * 30
})

// 待缴费数量
const unpaidCount = computed(() => {
  return tableData.value.filter(b => b.status === 'unpaid').length
})

// 模拟数据
const mockData: Bill[] = [
  {
    id: 1, orderNo: 'SF202401150001', patientId: 1, patientName: '张三',
    departmentId: 1, departmentName: '内科', doctorId: 1, doctorName: '张医生',
    items: [{ name: '挂号费', price: 50, quantity: 1 }, { name: '诊查费', price: 30, quantity: 1 }],
    totalAmount: 80, payMethod: 'wechat', status: 'paid', createTime: '2024-01-15 09:30:00', payTime: '2024-01-15 09:35:00'
  },
  {
    id: 2, orderNo: 'SF202401150002', patientId: 2, patientName: '李四',
    departmentId: 2, departmentName: '外科', doctorId: 2, doctorName: '李医生',
    items: [{ name: '挂号费', price: 50, quantity: 1 }, { name: '检查费', price: 200, quantity: 1 }],
    totalAmount: 250, payMethod: '', status: 'unpaid', createTime: '2024-01-15 10:00:00', payTime: ''
  },
  {
    id: 3, orderNo: 'SF202401150003', patientId: 3, patientName: '王五',
    departmentId: 3, departmentName: '儿科', doctorId: 3, doctorName: '王医生',
    items: [{ name: '挂号费', price: 50, quantity: 1 }, { name: '化验费', price: 150, quantity: 1 }, { name: '西药费', price: 80, quantity: 1 }],
    totalAmount: 280, payMethod: 'alipay', status: 'paid', createTime: '2024-01-15 11:00:00', payTime: '2024-01-15 11:10:00'
  }
]

const fetchData = () => {
  loading.value = true
  setTimeout(() => {
    let filtered = [...mockData]
    if (searchForm.status) {
      filtered = filtered.filter(b => b.status === searchForm.status)
    }
    if (searchForm.keyword) {
      filtered = filtered.filter(b =>
        b.patientName.includes(searchForm.keyword) ||
        b.orderNo.includes(searchForm.keyword)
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
  searchForm.status = ''
  searchForm.keyword = ''
  pagination.page = 1
  fetchData()
}

const resetForm = () => {
  form.id = 0
  form.patientId = 0
  form.departmentId = 0
  form.doctorId = 0
  form.items = [{ name: '挂号费', price: 50, quantity: 1 }]
}

const addItem = () => {
  form.items.push({ name: '', price: 0, quantity: 1 })
}

const removeItem = (index: number) => {
  form.items.splice(index, 1)
}

const handleAdd = () => {
  resetForm()
  dialogTitle.value = '新建收费'
  dialogVisible.value = true
}

const handleEdit = (row: Bill) => {
  Object.assign(form, {
    id: row.id,
    patientId: row.patientId,
    departmentId: row.departmentId,
    doctorId: row.doctorId,
    items: [...row.items]
  })
  dialogTitle.value = '编辑收费'
  dialogVisible.value = true
}

const handleSubmit = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  if (form.id) {
    const index = mockData.findIndex(b => b.id === form.id)
    if (index > -1) {
      mockData[index] = {
        ...mockData[index],
        ...form,
        totalAmount: totalAmount.value
      }
    }
    ElMessage.success('更新成功')
  } else {
    mockData.unshift({
      id: Date.now(),
      orderNo: `SF${new Date().toISOString().slice(0, 10).replace(/-/g, '')}${String(mockData.length + 1).padStart(4, '0')}`,
      patientId: form.patientId,
      patientName: patients.value.find(p => p.id === form.patientId)?.name || '',
      departmentId: form.departmentId,
      departmentName: departments.value.find(d => d.id === form.departmentId)?.name || '',
      doctorId: form.doctorId,
      doctorName: doctors.value.find(d => d.id === form.doctorId)?.name || '',
      items: [...form.items],
      totalAmount: totalAmount.value,
      payMethod: '',
      status: 'unpaid',
      createTime: new Date().toLocaleString(),
      payTime: ''
    })
    ElMessage.success('创建成功')
  }
  dialogVisible.value = false
  fetchData()
}

const handlePay = (row: Bill) => {
  currentBill.value = row
  payForm.method = 'cash'
  payForm.received = row.totalAmount
  payDialogVisible.value = true
}

const confirmPay = () => {
  if (currentBill.value) {
    const index = mockData.findIndex(b => b.id === currentBill.value!.id)
    if (index > -1) {
      mockData[index].status = 'paid'
      mockData[index].payMethod = payForm.method
      mockData[index].payTime = new Date().toLocaleString()
    }
    ElMessage.success('收费成功')
    payDialogVisible.value = false
    fetchData()
  }
}

const handlePrint = (row: Bill) => {
  currentBill.value = row
  printDialogVisible.value = true
}

const doPrint = () => {
  ElMessage.success('打印成功')
  printDialogVisible.value = false
}

const handleRefund = async (row: Bill) => {
  await ElMessageBox.confirm('确定要退费吗？退费后将无法恢复。', '退费确认', { type: 'warning' })
  const index = mockData.findIndex(b => b.id === row.id)
  if (index > -1) {
    mockData[index].status = 'refunded'
    ElMessage.success('退费成功')
    fetchData()
  }
}

const handleView = (row: Bill) => {
  currentBill.value = row
  printDialogVisible.value = true
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.billing-page {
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

.stat-label {
  color: #909399;
  font-size: 14px;
}

.stat-value {
  font-size: 18px;
  font-weight: 700;
}

.stat-value.success { color: #67c23a; }
.stat-value.primary { color: #409eff; }
.stat-value.warning { color: #e6a23c; }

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

.patient-cell {
  display: flex;
  align-items: center;
  gap: 6px;
}

.patient-cell .el-icon {
  color: #667eea;
}

.items-cell {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.item-tag {
  margin: 2px;
}

.amount-text {
  color: #f5576c;
  font-weight: 600;
}

.text-muted {
  color: #c0c4cc;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 收费项目区域 */
.items-section {
  margin-bottom: 20px;
}

.add-item-btn {
  margin-top: 10px;
}

.total-section {
  text-align: right;
  padding: 15px;
  background: #f5f7fa;
  border-radius: 8px;
}

.total-label {
  font-size: 14px;
  color: #606266;
}

.total-amount {
  font-size: 24px;
  font-weight: 700;
  color: #f5576c;
}

/* 收费对话框 */
.pay-info {
  padding: 10px 0;
}

.pay-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  font-size: 14px;
}

.pay-row.total {
  font-size: 18px;
  font-weight: 600;
  color: #f5576c;
}

.pay-amount {
  font-size: 24px;
  font-weight: 700;
}

.change-amount {
  font-size: 18px;
  font-weight: 600;
  color: #67c23a;
}

/* 收据样式 */
.receipt {
  background: #fff;
  padding: 20px;
  border: 1px dashed #ddd;
}

.receipt-header {
  text-align: center;
  margin-bottom: 20px;
}

.receipt-header h2 {
  margin: 0 0 10px;
  color: #1a1a2e;
}

.receipt-header p {
  margin: 0;
  color: #909399;
  font-size: 12px;
}

.receipt-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  font-size: 14px;
}

.receipt-item {
  display: flex;
  justify-content: space-between;
  padding: 6px 0;
  font-size: 13px;
  color: #606266;
}

.receipt-total {
  display: flex;
  justify-content: space-between;
  font-size: 16px;
  font-weight: 600;
}

.receipt-total .total-amount {
  color: #f5576c;
}

.receipt-pay-method {
  display: flex;
  justify-content: space-between;
  margin-top: 10px;
  font-size: 14px;
}

.receipt-footer {
  text-align: center;
  margin-top: 20px;
  padding-top: 15px;
  border-top: 1px dashed #ddd;
}

.receipt-footer p {
  margin: 0;
  font-size: 12px;
  color: #909399;
}
</style>
