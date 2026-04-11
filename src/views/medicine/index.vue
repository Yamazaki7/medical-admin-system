<template>
  <div class="medicine-page">
    <el-card class="main-card">
      <template #header>
        <div class="card-header">
          <span>药品管理</span>
          <div class="header-actions">
            <el-button type="warning" @click="showLowStock">
              <el-icon><Warning /></el-icon>
              库存预警 ({{ lowStockCount }})
            </el-button>
            <el-button type="success" @click="handleExport">
              <el-icon><Download /></el-icon>
              导出
            </el-button>
            <el-button type="primary" @click="handleAdd">
              <el-icon><Plus /></el-icon>
              新增药品
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索筛选 -->
      <div class="filter-section">
        <el-form :inline="true" :model="searchForm" class="search-form">
          <el-form-item label="药品分类">
            <el-select v-model="searchForm.category" placeholder="全部分类" clearable @change="handleSearch">
              <el-option label="西药" value="西药" />
              <el-option label="中成药" value="中成药" />
              <el-option label="中药饮片" value="中药饮片" />
              <el-option label="生物制品" value="生物制品" />
              <el-option label="医疗器械" value="医疗器械" />
            </el-select>
          </el-form-item>
          <el-form-item label="库存状态">
            <el-select v-model="searchForm.stockStatus" placeholder="全部状态" clearable @change="handleSearch">
              <el-option label="充足" value="normal" />
              <el-option label="库存偏低" value="low" />
              <el-option label="库存不足" value="critical" />
            </el-select>
          </el-form-item>
          <el-form-item label="关键词">
            <el-input v-model="searchForm.keyword" placeholder="药品名称/编码" clearable @keyup.enter="handleSearch" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon>
              搜索
            </el-button>
            <el-button @click="handleReset">
              <el-icon><Refresh /></el-icon>
              重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 统计卡片 -->
      <el-row :gutter="15" class="stats-row">
        <el-col :span="6">
          <div class="stat-card total">
            <div class="stat-icon">
              <el-icon><Box /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.total }}</div>
              <div class="stat-label">药品总数</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card normal">
            <div class="stat-icon">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.normal }}</div>
              <div class="stat-label">库存充足</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card warning">
            <div class="stat-icon">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.low }}</div>
              <div class="stat-label">库存偏低</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card danger">
            <div class="stat-icon">
              <el-icon><CircleClose /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.critical }}</div>
              <div class="stat-label">库存不足</div>
            </div>
          </div>
        </el-col>
      </el-row>

      <el-table :data="tableData" v-loading="loading" border stripe class="data-table">
        <el-table-column prop="code" label="药品编码" min-width="120" />
        <el-table-column prop="name" label="药品名称" min-width="150">
          <template #default="{ row }">
            <div class="medicine-name">
              <span>{{ row.name }}</span>
              <el-tag v-if="row.prescription" type="danger" size="small" class="rx-tag">处方药</el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="category" label="分类" min-width="100">
          <template #default="{ row }">
            <el-tag size="small" effect="plain">{{ row.category }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="specification" label="规格" min-width="100" />
        <el-table-column prop="unit" label="单位" min-width="80" align="center" />
        <el-table-column prop="price" label="单价" min-width="100" align="right">
          <template #default="{ row }">
            <span class="price-text">¥{{ row.price.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="stock" label="库存" min-width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStockType(row)" effect="dark" size="small">
              {{ row.stock }} {{ row.unit }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="warningValue" label="预警值" min-width="80" align="center" />
        <el-table-column prop="supplier" label="供应商" min-width="120" />
        <el-table-column label="操作" width="200" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="success" link size="small" @click="handleStockIn(row)">
              <el-icon><Plus /></el-icon>
              入库
            </el-button>
            <el-button type="primary" link size="small" @click="handleEdit(row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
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

    <!-- 新增/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="700px" class="form-dialog">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="药品编码" prop="code">
              <el-input v-model="form.code" placeholder="请输入药品编码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="药品名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入药品名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="药品分类" prop="category">
              <el-select v-model="form.category" placeholder="请选择分类" style="width: 100%">
                <el-option label="西药" value="西药" />
                <el-option label="中成药" value="中成药" />
                <el-option label="中药饮片" value="中药饮片" />
                <el-option label="生物制品" value="生物制品" />
                <el-option label="医疗器械" value="医疗器械" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="规格" prop="specification">
              <el-input v-model="form.specification" placeholder="如：10mg*20片" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="单位" prop="unit">
              <el-select v-model="form.unit" placeholder="请选择" style="width: 100%">
                <el-option label="盒" value="盒" />
                <el-option label="瓶" value="瓶" />
                <el-option label="袋" value="袋" />
                <el-option label="支" value="支" />
                <el-option label="片" value="片" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="单价" prop="price">
              <el-input-number v-model="form.price" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="预警值" prop="warningValue">
              <el-input-number v-model="form.warningValue" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="供应商" prop="supplier">
              <el-input v-model="form.supplier" placeholder="请输入供应商" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="处方药">
              <el-switch v-model="form.prescription" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 入库对话框 -->
    <el-dialog v-model="stockDialogVisible" title="药品入库" width="400px">
      <el-form :model="stockForm" ref="stockFormRef" label-width="80px">
        <el-form-item label="药品名称">
          <el-input :value="currentMedicine?.name" disabled />
        </el-form-item>
        <el-form-item label="当前库存">
          <el-input :value="`${currentMedicine?.stock} ${currentMedicine?.unit}`" disabled />
        </el-form-item>
        <el-form-item label="入库数量" prop="quantity">
          <el-input-number v-model="stockForm.quantity" :min="1" style="width: 100%" />
        </el-form-item>
        <el-form-item label="入库类型">
          <el-radio-group v-model="stockForm.type">
            <el-radio value="purchase">采购入库</el-radio>
            <el-radio value="return">退货入库</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="stockForm.remark" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="stockDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitStockIn">确认入库</el-button>
      </template>
    </el-dialog>

    <!-- 库存预警对话框 -->
    <el-dialog v-model="lowStockDialogVisible" title="库存预警列表" width="800px">
      <el-table :data="lowStockList" border stripe>
        <el-table-column prop="code" label="药品编码" width="120" />
        <el-table-column prop="name" label="药品名称" width="150" />
        <el-table-column prop="specification" label="规格" width="100" />
        <el-table-column prop="stock" label="当前库存" width="100" align="center">
          <template #default="{ row }">
            <el-tag type="danger">{{ row.stock }} {{ row.unit }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="warningValue" label="预警值" width="80" align="center" />
        <el-table-column prop="supplier" label="供应商" width="120" />
        <el-table-column label="操作" width="100" align="center">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="quickStockIn(row)">快速入库</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

interface Medicine {
  id: number
  code: string
  name: string
  category: string
  specification: string
  unit: string
  price: number
  stock: number
  warningValue: number
  supplier: string
  prescription: boolean
  remark: string
}

const loading = ref(false)
const tableData = ref<Medicine[]>([])
const dialogVisible = ref(false)
const dialogTitle = ref('新增药品')
const stockDialogVisible = ref(false)
const lowStockDialogVisible = ref(false)
const formRef = ref()
const stockFormRef = ref()
const currentMedicine = ref<Medicine | null>(null)

const searchForm = reactive({
  category: '',
  stockStatus: '',
  keyword: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const form = reactive({
  id: 0,
  code: '',
  name: '',
  category: '',
  specification: '',
  unit: '盒',
  price: 0,
  stock: 0,
  warningValue: 10,
  supplier: '',
  prescription: false,
  remark: ''
})

const stockForm = reactive({
  quantity: 1,
  type: 'purchase',
  remark: ''
})

const rules = {
  code: [{ required: true, message: '请输入药品编码', trigger: 'blur' }],
  name: [{ required: true, message: '请输入药品名称', trigger: 'blur' }],
  category: [{ required: true, message: '请选择药品分类', trigger: 'change' }],
  unit: [{ required: true, message: '请选择单位', trigger: 'change' }],
  price: [{ required: true, message: '请输入单价', trigger: 'blur' }]
}

// 模拟数据
const mockData: Medicine[] = [
  { id: 1, code: 'XY001', name: '阿莫西林胶囊', category: '西药', specification: '0.5g*24粒', unit: '盒', price: 15.5, stock: 120, warningValue: 20, supplier: '华北制药', prescription: true, remark: '' },
  { id: 2, code: 'XY002', name: '布洛芬缓释胶囊', category: '西药', specification: '0.3g*20粒', unit: '盒', price: 22.0, stock: 85, warningValue: 15, supplier: '中美史克', prescription: false, remark: '' },
  { id: 3, code: 'XY003', name: '头孢克肟分散片', category: '西药', specification: '0.1g*6片', unit: '盒', price: 35.0, stock: 8, warningValue: 10, supplier: '广州白云山', prescription: true, remark: '' },
  { id: 4, code: 'ZC001', name: '感冒灵颗粒', category: '中成药', specification: '10g*9袋', unit: '盒', price: 12.0, stock: 200, warningValue: 30, supplier: '三九医药', prescription: false, remark: '' },
  { id: 5, code: 'ZC002', name: '板蓝根颗粒', category: '中成药', specification: '10g*20袋', unit: '袋', price: 18.0, stock: 5, warningValue: 20, supplier: '白云山药业', prescription: false, remark: '' },
  { id: 6, code: 'XY004', name: '奥美拉唑肠溶胶囊', category: '西药', specification: '20mg*14粒', unit: '盒', price: 28.0, stock: 45, warningValue: 10, supplier: '阿斯利康', prescription: true, remark: '' },
  { id: 7, code: 'ZC003', name: '六味地黄丸', category: '中成药', specification: '200粒', unit: '瓶', price: 25.0, stock: 60, warningValue: 15, supplier: '同仁堂', prescription: false, remark: '' },
  { id: 8, code: 'XY005', name: '阿司匹林肠溶片', category: '西药', specification: '100mg*30片', unit: '盒', price: 18.5, stock: 3, warningValue: 10, supplier: '拜耳医药', prescription: true, remark: '' },
]

// 统计数据
const stats = computed(() => {
  const data = filterData(mockData)
  return {
    total: data.length,
    normal: data.filter(m => m.stock > m.warningValue).length,
    low: data.filter(m => m.stock <= m.warningValue && m.stock > m.warningValue * 0.3).length,
    critical: data.filter(m => m.stock <= m.warningValue * 0.3).length
  }
})

// 库存预警数量
const lowStockCount = computed(() => {
  return mockData.filter(m => m.stock <= m.warningValue).length
})

// 库存预警列表
const lowStockList = computed(() => {
  return mockData.filter(m => m.stock <= m.warningValue)
})

// 筛选数据
const filterData = (data: Medicine[]) => {
  let result = [...data]
  if (searchForm.category) {
    result = result.filter(m => m.category === searchForm.category)
  }
  if (searchForm.stockStatus) {
    if (searchForm.stockStatus === 'normal') {
      result = result.filter(m => m.stock > m.warningValue)
    } else if (searchForm.stockStatus === 'low') {
      result = result.filter(m => m.stock <= m.warningValue && m.stock > m.warningValue * 0.3)
    } else if (searchForm.stockStatus === 'critical') {
      result = result.filter(m => m.stock <= m.warningValue * 0.3)
    }
  }
  if (searchForm.keyword) {
    const keyword = searchForm.keyword.toLowerCase()
    result = result.filter(m =>
      m.name.toLowerCase().includes(keyword) ||
      m.code.toLowerCase().includes(keyword)
    )
  }
  return result
}

// 获取库存状态类型
const getStockType = (row: Medicine) => {
  if (row.stock <= row.warningValue * 0.3) return 'danger'
  if (row.stock <= row.warningValue) return 'warning'
  return 'success'
}

const fetchData = () => {
  loading.value = true
  setTimeout(() => {
    const filtered = filterData(mockData)
    tableData.value = filtered.slice((pagination.page - 1) * pagination.pageSize, pagination.page * pagination.pageSize)
    pagination.total = filtered.length
    loading.value = false
  }, 300)
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.category = ''
  searchForm.stockStatus = ''
  searchForm.keyword = ''
  pagination.page = 1
  fetchData()
}

const resetForm = () => {
  form.id = 0
  form.code = ''
  form.name = ''
  form.category = ''
  form.specification = ''
  form.unit = '盒'
  form.price = 0
  form.stock = 0
  form.warningValue = 10
  form.supplier = ''
  form.prescription = false
  form.remark = ''
}

const handleAdd = () => {
  resetForm()
  dialogTitle.value = '新增药品'
  dialogVisible.value = true
}

const handleEdit = (row: Medicine) => {
  Object.assign(form, row)
  dialogTitle.value = '编辑药品'
  dialogVisible.value = true
}

const handleSubmit = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  if (form.id) {
    const index = mockData.findIndex(m => m.id === form.id)
    if (index > -1) {
      mockData[index] = { ...mockData[index], ...form }
    }
    ElMessage.success('更新成功')
  } else {
    mockData.unshift({
      ...form,
      id: Date.now()
    } as Medicine)
    ElMessage.success('添加成功')
  }
  dialogVisible.value = false
  fetchData()
}

const handleDelete = async (row: Medicine) => {
  await ElMessageBox.confirm('确定要删除该药品吗？', '提示', { type: 'warning' })
  const index = mockData.findIndex(m => m.id === row.id)
  if (index > -1) {
    mockData.splice(index, 1)
    ElMessage.success('删除成功')
    fetchData()
  }
}

const handleStockIn = (row: Medicine) => {
  currentMedicine.value = row
  stockForm.quantity = 1
  stockForm.type = 'purchase'
  stockForm.remark = ''
  stockDialogVisible.value = true
}

const submitStockIn = () => {
  if (currentMedicine.value) {
    const index = mockData.findIndex(m => m.id === currentMedicine.value!.id)
    if (index > -1) {
      mockData[index].stock += stockForm.quantity
      ElMessage.success(`入库成功，新增 ${stockForm.quantity} ${currentMedicine.value.unit}`)
      stockDialogVisible.value = false
      fetchData()
    }
  }
}

const showLowStock = () => {
  lowStockDialogVisible.value = true
}

const quickStockIn = (row: Medicine) => {
  lowStockDialogVisible.value = false
  handleStockIn(row)
}

const handleExport = () => {
  ElMessage.success('导出功能开发中...')
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.medicine-page {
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

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 15px 20px;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.stat-card .stat-icon {
  width: 45px;
  height: 45px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
}

.stat-card .stat-icon .el-icon {
  font-size: 22px;
  color: #fff;
}

.stat-card.total .stat-icon {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-card.normal .stat-icon {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-card.warning .stat-icon {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-card.danger .stat-icon {
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a5a 100%);
}

.stat-card .stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #1a1a2e;
}

.stat-card .stat-label {
  font-size: 13px;
  color: #909399;
  margin-top: 2px;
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

.medicine-name {
  display: flex;
  align-items: center;
  gap: 8px;
}

.rx-tag {
  font-size: 10px;
}

.price-text {
  color: #f5576c;
  font-weight: 600;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
