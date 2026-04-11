<template>
  <div class="registration-page">
    <el-card class="main-card">
      <template #header>
        <div class="card-header">
          <span>挂号列表</span>
          <div class="header-actions">
            <el-button type="success" @click="handleExport">
              <el-icon><Download /></el-icon>
              导出Excel
            </el-button>
            <el-button type="primary" @click="handleAdd">
              <el-icon><Plus /></el-icon>
              新增挂号
            </el-button>
          </div>
        </div>
      </template>

      <!-- 筛选表单 -->
      <div class="filter-section">
        <el-form :inline="true" :model="searchForm" class="search-form">
          <el-form-item label="日期筛选">
            <el-radio-group v-model="searchForm.dateType" @change="handleDateTypeChange">
              <el-radio-button value="all">全部</el-radio-button>
              <el-radio-button value="today">今日</el-radio-button>
              <el-radio-button value="week">本周</el-radio-button>
              <el-radio-button value="month">本月</el-radio-button>
              <el-radio-button value="custom">自定义</el-radio-button>
            </el-radio-group>
          </el-form-item>
          <el-form-item v-if="searchForm.dateType === 'custom'" label="日期范围">
            <el-date-picker
              v-model="searchForm.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
              @change="handleSearch"
            />
          </el-form-item>
          <el-form-item label="科室">
            <el-select v-model="searchForm.departmentId" placeholder="全部科室" clearable @change="handleSearch">
              <el-option v-for="d in departments" :key="d.id" :label="d.name" :value="d.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="searchForm.status" placeholder="全部状态" clearable @change="handleSearch">
              <el-option label="待就诊" :value="0" />
              <el-option label="就诊中" :value="1" />
              <el-option label="已完成" :value="2" />
              <el-option label="已取消" :value="3" />
            </el-select>
          </el-form-item>
          <el-form-item label="关键词">
            <el-input v-model="searchForm.keyword" placeholder="患者/医生姓名" clearable @keyup.enter="handleSearch" />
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

        <!-- 统计信息 -->
        <div class="stats-bar">
          <div class="stat-item">
            <span class="stat-label">筛选结果：</span>
            <span class="stat-value">{{ pagination.total }}</span>
            <span class="stat-unit">条记录</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">挂号费合计：</span>
            <span class="stat-value fee">¥{{ totalFee.toFixed(2) }}</span>
          </div>
        </div>
      </div>

      <el-table :data="tableData" v-loading="loading" border stripe class="data-table">
        <el-table-column prop="id" label="ID" width="70" align="center" />
        <el-table-column prop="patientName" label="患者姓名" min-width="100">
          <template #default="{ row }">
            <div class="patient-cell">
              <el-icon><User /></el-icon>
              <span>{{ row.patientName }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="doctorName" label="医生姓名" min-width="120">
          <template #default="{ row }">
            <div class="doctor-cell">
              <el-icon><Avatar /></el-icon>
              <span>{{ row.doctorName }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="departmentName" label="科室" min-width="100">
          <template #default="{ row }">
            <el-tag size="small" effect="plain">{{ row.departmentName }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="registrationDate" label="挂号日期" min-width="120" align="center" />
        <el-table-column prop="registrationTime" label="时间段" min-width="130" align="center" />
        <el-table-column prop="fee" label="挂号费" min-width="100" align="right">
          <template #default="{ row }">
            <span class="fee-text">¥{{ row.fee }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" min-width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status].type" effect="dark" size="small">
              {{ statusMap[row.status].label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="170" />
        <el-table-column label="操作" width="150" fixed="right" align="center">
          <template #default="{ row }">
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
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px" class="form-dialog">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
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
              <el-select v-model="form.departmentId" placeholder="请选择科室" style="width: 100%" @change="handleDeptChange">
                <el-option v-for="d in departments" :key="d.id" :label="d.name" :value="d.id" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="医生" prop="doctorId">
              <el-select v-model="form.doctorId" filterable placeholder="请选择医生" style="width: 100%">
                <el-option v-for="d in filteredDoctors" :key="d.id" :label="`${d.name} - ${d.title}`" :value="d.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="挂号费" prop="fee">
              <el-input-number v-model="form.fee" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="挂号日期" prop="registrationDate">
              <el-date-picker v-model="form.registrationDate" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="时间段" prop="registrationTime">
              <el-select v-model="form.registrationTime" placeholder="请选择时间段" style="width: 100%">
                <el-option label="08:00-08:30" value="08:00-08:30" />
                <el-option label="08:30-09:00" value="08:30-09:00" />
                <el-option label="09:00-09:30" value="09:00-09:30" />
                <el-option label="09:30-10:00" value="09:30-10:00" />
                <el-option label="10:00-10:30" value="10:00-10:30" />
                <el-option label="14:00-14:30" value="14:00-14:30" />
                <el-option label="14:30-15:00" value="14:30-15:00" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="0">待就诊</el-radio>
            <el-radio :value="1">就诊中</el-radio>
            <el-radio :value="2">已完成</el-radio>
            <el-radio :value="3">已取消</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import { getRegistrationList, addRegistration, updateRegistration, deleteRegistration, getPatientList, getDoctorList, getAllDepartments } from '@/api'

const loading = ref(false)
const tableData = ref<any[]>([])
const patients = ref([])
const doctors = ref([])
const departments = ref([])
const dialogVisible = ref(false)
const dialogTitle = ref('新增挂号')
const formRef = ref()

const statusMap: Record<number, { label: string; type: string }> = {
  0: { label: '待就诊', type: 'info' },
  1: { label: '就诊中', type: 'warning' },
  2: { label: '已完成', type: 'success' },
  3: { label: '已取消', type: 'danger' }
}

const searchForm = reactive({
  keyword: '',
  dateType: 'all',
  dateRange: [] as string[],
  departmentId: null as number | null,
  status: null as number | null
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const form = reactive({
  id: 0,
  patientId: 0,
  doctorId: 0,
  departmentId: 0,
  registrationDate: '',
  registrationTime: '',
  fee: 50,
  status: 0
})

const rules = {
  patientId: [{ required: true, message: '请选择患者', trigger: 'change' }],
  doctorId: [{ required: true, message: '请选择医生', trigger: 'change' }],
  departmentId: [{ required: true, message: '请选择科室', trigger: 'change' }],
  registrationDate: [{ required: true, message: '请选择挂号日期', trigger: 'change' }],
  registrationTime: [{ required: true, message: '请选择时间段', trigger: 'change' }]
}

const filteredDoctors = computed(() => {
  if (!form.departmentId) return doctors.value
  return doctors.value.filter((d: any) => d.departmentId === form.departmentId)
})

// 计算挂号费合计
const totalFee = computed(() => {
  return tableData.value.reduce((sum, item) => sum + (item.fee || 0), 0)
})

// 获取日期范围
const getDateRange = (type: string) => {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  switch (type) {
    case 'today':
      const todayStr = today.toISOString().split('T')[0]
      return { start: todayStr, end: todayStr }
    case 'week':
      const weekStart = new Date(today)
      weekStart.setDate(today.getDate() - today.getDay() + 1)
      const weekEnd = new Date(weekStart)
      weekEnd.setDate(weekStart.getDate() + 6)
      return {
        start: weekStart.toISOString().split('T')[0],
        end: weekEnd.toISOString().split('T')[0]
      }
    case 'month':
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
      const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)
      return {
        start: monthStart.toISOString().split('T')[0],
        end: monthEnd.toISOString().split('T')[0]
      }
    default:
      return null
  }
}

const handleDateTypeChange = () => {
  handleSearch()
}

const fetchData = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword,
      departmentId: searchForm.departmentId,
      status: searchForm.status
    }

    // 添加日期筛选
    if (searchForm.dateType === 'custom' && searchForm.dateRange?.length === 2) {
      params.startDate = searchForm.dateRange[0]
      params.endDate = searchForm.dateRange[1]
    } else if (searchForm.dateType !== 'all' && searchForm.dateType !== 'custom') {
      const range = getDateRange(searchForm.dateType)
      if (range) {
        params.startDate = range.start
        params.endDate = range.end
      }
    }

    const res = await getRegistrationList(params)
    if (res.code === 200) {
      tableData.value = res.data.list
      pagination.total = res.data.total
    }
  } finally {
    loading.value = false
  }
}

const fetchOptions = async () => {
  const [patientRes, doctorRes, deptRes] = await Promise.all([
    getPatientList({ page: 1, pageSize: 1000 }),
    getDoctorList({ page: 1, pageSize: 1000 }),
    getAllDepartments()
  ])
  if (patientRes.code === 200) patients.value = patientRes.data.list
  if (doctorRes.code === 200) doctors.value = doctorRes.data.list
  if (deptRes.code === 200) departments.value = deptRes.data
}

const handleDeptChange = () => {
  form.doctorId = 0
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.dateType = 'all'
  searchForm.dateRange = []
  searchForm.departmentId = null
  searchForm.status = null
  pagination.page = 1
  fetchData()
}

const resetForm = () => {
  form.id = 0
  form.patientId = 0
  form.doctorId = 0
  form.departmentId = 0
  form.registrationDate = ''
  form.registrationTime = ''
  form.fee = 50
  form.status = 0
}

const handleAdd = () => {
  resetForm()
  dialogTitle.value = '新增挂号'
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  resetForm()
  Object.assign(form, row)
  dialogTitle.value = '编辑挂号'
  dialogVisible.value = true
}

const handleSubmit = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  const api = form.id ? updateRegistration : addRegistration
  const res = await api(form)
  if (res.code === 200) {
    ElMessage.success(form.id ? '更新成功' : '添加成功')
    dialogVisible.value = false
    fetchData()
  }
}

const handleDelete = async (row: any) => {
  await ElMessageBox.confirm('确定要删除该挂号记录吗？', '提示', { type: 'warning' })
  const res = await deleteRegistration(row.id)
  if (res.code === 200) {
    ElMessage.success('删除成功')
    fetchData()
  }
}

// 导出Excel
const handleExport = async () => {
  if (tableData.value.length === 0) {
    ElMessage.warning('暂无数据可导出')
    return
  }

  // 准备导出数据
  const exportData = tableData.value.map((row, index) => ({
    '序号': index + 1,
    '患者姓名': row.patientName,
    '医生姓名': row.doctorName,
    '科室': row.departmentName,
    '挂号日期': row.registrationDate,
    '时间段': row.registrationTime,
    '挂号费(元)': row.fee,
    '状态': statusMap[row.status].label,
    '创建时间': row.createTime
  }))

  // 创建工作簿
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.json_to_sheet(exportData)

  // 设置列宽
  ws['!cols'] = [
    { wch: 6 },   // 序号
    { wch: 12 },  // 患者姓名
    { wch: 12 },  // 医生姓名
    { wch: 10 },  // 科室
    { wch: 12 },  // 挂号日期
    { wch: 14 },  // 时间段
    { wch: 10 },  // 挂号费
    { wch: 10 },  // 状态
    { wch: 18 }   // 创建时间
  ]

  // 添加标题行样式
  const range = XLSX.utils.decode_range(ws['!ref'] || 'A1')
  for (let C = range.s.c; C <= range.e.c; ++C) {
    const address = XLSX.utils.encode_col(C) + '1'
    if (!ws[address]) continue
    ws[address].s = {
      fill: { fgColor: { rgb: '667EEA' } },
      font: { bold: true, color: { rgb: 'FFFFFF' } },
      alignment: { horizontal: 'center', vertical: 'center' }
    }
  }

  XLSX.utils.book_append_sheet(wb, ws, '挂号记录')

  // 生成文件名
  const now = new Date()
  const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`
  const fileName = `挂号记录_${dateStr}.xlsx`

  // 导出文件
  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  const blob = new Blob([wbout], { type: 'application/octet-stream' })
  saveAs(blob, fileName)

  ElMessage.success('导出成功')
}

onMounted(() => {
  fetchData()
  fetchOptions()
})
</script>

<style scoped>
.registration-page {
  height: 100%;
}

.main-card {
  border-radius: 12px;
  border: none;
}

.main-card :deep(.el-card__header) {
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
  margin-bottom: 10px;
}

.stats-bar {
  display: flex;
  gap: 30px;
  padding-top: 10px;
  border-top: 1px dashed #e0e0e0;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 5px;
}

.stat-label {
  color: #909399;
  font-size: 13px;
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
  font-size: 13px;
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

.patient-cell,
.doctor-cell {
  display: flex;
  align-items: center;
  gap: 6px;
}

.patient-cell .el-icon {
  color: #667eea;
}

.doctor-cell .el-icon {
  color: #43e97b;
}

.fee-text {
  color: #f5576c;
  font-weight: 600;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.form-dialog :deep(.el-dialog) {
  border-radius: 12px;
}

.form-dialog :deep(.el-dialog__header) {
  padding: 20px 20px 15px;
  border-bottom: 1px solid #f0f0f0;
}

.form-dialog :deep(.el-dialog__body) {
  padding: 20px;
}
</style>
