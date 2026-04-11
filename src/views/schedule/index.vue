<template>
  <div class="schedule-page">
    <el-card class="main-card">
      <template #header>
        <div class="card-header">
          <span>排班管理</span>
          <div class="header-actions">
            <el-button type="primary" @click="handleAdd">
              <el-icon><Plus /></el-icon>
              新增排班
            </el-button>
          </div>
        </div>
      </template>

      <!-- 筛选区域 -->
      <div class="filter-section">
        <el-form :inline="true" :model="searchForm" class="search-form">
          <el-form-item label="科室">
            <el-select v-model="searchForm.departmentId" placeholder="全部科室" clearable @change="handleSearch">
              <el-option v-for="d in departments" :key="d.id" :label="d.name" :value="d.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="日期范围">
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
          <el-form-item>
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 日历视图 -->
      <div class="calendar-section">
        <div class="calendar-header">
          <el-button @click="prevWeek">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
          <span class="calendar-title">{{ weekRange }}</span>
          <el-button @click="nextWeek">
            <el-icon><ArrowRight /></el-icon>
          </el-button>
          <el-button type="primary" link @click="goToday">今天</el-button>
        </div>

        <div class="calendar-grid">
          <div class="calendar-header-row">
            <div class="time-column">时段</div>
            <div v-for="day in weekDays" :key="day.date" class="day-column" :class="{ today: isToday(day.date) }">
              <div class="day-name">{{ day.name }}</div>
              <div class="day-date">{{ day.date }}</div>
            </div>
          </div>

          <div class="calendar-body">
            <!-- 上午 -->
            <div class="time-row">
              <div class="time-label">
                <el-icon><Sunny /></el-icon>
                上午
              </div>
              <div v-for="day in weekDays" :key="day.date + '-am'" class="day-cell">
                <div
                  v-for="schedule in getSchedules(day.date, 'am')"
                  :key="schedule.id"
                  class="schedule-card"
                  :class="schedule.status"
                  @click="handleEdit(schedule)"
                >
                  <div class="schedule-doctor">{{ schedule.doctorName }}</div>
                  <div class="schedule-dept">{{ schedule.departmentName }}</div>
                  <div class="schedule-info">
                    <span>{{ schedule.registered }}/{{ schedule.total }}</span>
                    <el-tag size="small" :type="getStatusType(schedule.status)">{{ getStatusText(schedule.status) }}</el-tag>
                  </div>
                </div>
                <el-button v-if="getSchedules(day.date, 'am').length === 0" type="primary" link size="small" class="add-btn" @click="quickAdd(day.date, 'am')">
                  <el-icon><Plus /></el-icon>
                </el-button>
              </div>
            </div>

            <!-- 下午 -->
            <div class="time-row">
              <div class="time-label">
                <el-icon><Moon /></el-icon>
                下午
              </div>
              <div v-for="day in weekDays" :key="day.date + '-pm'" class="day-cell">
                <div
                  v-for="schedule in getSchedules(day.date, 'pm')"
                  :key="schedule.id"
                  class="schedule-card"
                  :class="schedule.status"
                  @click="handleEdit(schedule)"
                >
                  <div class="schedule-doctor">{{ schedule.doctorName }}</div>
                  <div class="schedule-dept">{{ schedule.departmentName }}</div>
                  <div class="schedule-info">
                    <span>{{ schedule.registered }}/{{ schedule.total }}</span>
                    <el-tag size="small" :type="getStatusType(schedule.status)">{{ getStatusText(schedule.status) }}</el-tag>
                  </div>
                </div>
                <el-button v-if="getSchedules(day.date, 'pm').length === 0" type="primary" link size="small" class="add-btn" @click="quickAdd(day.date, 'pm')">
                  <el-icon><Plus /></el-icon>
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 排班列表 -->
      <el-divider content-position="left">排班列表</el-divider>
      <el-table :data="tableData" v-loading="loading" border stripe class="data-table">
        <el-table-column prop="date" label="日期" min-width="120" align="center">
          <template #default="{ row }">
            <div :class="{ 'text-danger': isToday(row.date) }">
              {{ row.date }}
              <el-tag v-if="isToday(row.date)" type="danger" size="small">今天</el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="timeSlot" label="时段" min-width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.timeSlot === 'am' ? 'warning' : 'info'" size="small">
              {{ row.timeSlot === 'am' ? '上午' : '下午' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="doctorName" label="医生" min-width="100" />
        <el-table-column prop="departmentName" label="科室" min-width="100" />
        <el-table-column prop="total" label="可预约数" min-width="100" align="center" />
        <el-table-column prop="registered" label="已预约" min-width="100" align="center">
          <template #default="{ row }">
            <span :class="{ 'text-danger': row.registered >= row.total }">
              {{ row.registered }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" min-width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" effect="dark" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="排班日期" prop="date">
          <el-date-picker v-model="form.date" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" style="width: 100%" />
        </el-form-item>
        <el-form-item label="时段" prop="timeSlot">
          <el-radio-group v-model="form.timeSlot">
            <el-radio value="am">上午</el-radio>
            <el-radio value="pm">下午</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="科室" prop="departmentId">
          <el-select v-model="form.departmentId" placeholder="请选择科室" style="width: 100%" @change="handleDeptChange">
            <el-option v-for="d in departments" :key="d.id" :label="d.name" :value="d.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="医生" prop="doctorId">
          <el-select v-model="form.doctorId" placeholder="请选择医生" style="width: 100%">
            <el-option v-for="d in filteredDoctors" :key="d.id" :label="`${d.name} - ${d.title}`" :value="d.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="可预约数" prop="total">
          <el-input-number v-model="form.total" :min="1" :max="100" style="width: 100%" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio value="normal">正常</el-radio>
            <el-radio value="full">已满</el-radio>
            <el-radio value="cancelled">停诊</el-radio>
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

interface Schedule {
  id: number
  date: string
  timeSlot: string
  doctorId: number
  doctorName: string
  departmentId: number
  departmentName: string
  total: number
  registered: number
  status: string
}

const loading = ref(false)
const tableData = ref<Schedule[]>([])
const dialogVisible = ref(false)
const dialogTitle = ref('新增排班')
const formRef = ref()
const currentWeekStart = ref(new Date())

const departments = ref([
  { id: 1, name: '内科' },
  { id: 2, name: '外科' },
  { id: 3, name: '儿科' },
  { id: 4, name: '妇产科' },
  { id: 5, name: '骨科' }
])

const doctors = ref([
  { id: 1, name: '张医生', title: '主任医师', departmentId: 1 },
  { id: 2, name: '李医生', title: '副主任医师', departmentId: 1 },
  { id: 3, name: '王医生', title: '主治医师', departmentId: 2 },
  { id: 4, name: '赵医生', title: '主任医师', departmentId: 3 },
  { id: 5, name: '刘医生', title: '副主任医师', departmentId: 4 }
])

const searchForm = reactive({
  departmentId: null as number | null,
  dateRange: [] as string[]
})

const form = reactive({
  id: 0,
  date: '',
  timeSlot: 'am',
  doctorId: 0,
  departmentId: 0,
  total: 20,
  registered: 0,
  status: 'normal'
})

const rules = {
  date: [{ required: true, message: '请选择日期', trigger: 'change' }],
  timeSlot: [{ required: true, message: '请选择时段', trigger: 'change' }],
  doctorId: [{ required: true, message: '请选择医生', trigger: 'change' }],
  departmentId: [{ required: true, message: '请选择科室', trigger: 'change' }],
  total: [{ required: true, message: '请输入可预约数', trigger: 'blur' }]
}

// 过滤医生
const filteredDoctors = computed(() => {
  if (!form.departmentId) return doctors.value
  return doctors.value.filter(d => d.departmentId === form.departmentId)
})

// 周日期范围
const weekRange = computed(() => {
  const start = new Date(currentWeekStart.value)
  const end = new Date(start)
  end.setDate(start.getDate() + 6)
  return `${formatDate(start)} ~ ${formatDate(end)}`
})

// 周日期列表
const weekDays = computed(() => {
  const days = []
  const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  const start = new Date(currentWeekStart.value)

  for (let i = 0; i < 7; i++) {
    const date = new Date(start)
    date.setDate(start.getDate() + i)
    days.push({
      date: formatDate(date),
      name: dayNames[date.getDay()]
    })
  }
  return days
})

// 格式化日期
const formatDate = (date: Date) => {
  return date.toISOString().split('T')[0]
}

// 判断是否今天
const isToday = (dateStr: string) => {
  return dateStr === formatDate(new Date())
}

// 获取排班数据
const getSchedules = (date: string, timeSlot: string) => {
  return mockData.filter(s => s.date === date && s.timeSlot === timeSlot)
}

// 获取状态类型
const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    normal: 'success',
    full: 'warning',
    cancelled: 'info'
  }
  return map[status] || 'info'
}

// 获取状态文本
const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    normal: '正常',
    full: '已满',
    cancelled: '停诊'
  }
  return map[status] || status
}

// 模拟数据
const mockData: Schedule[] = [
  { id: 1, date: '2024-01-15', timeSlot: 'am', doctorId: 1, doctorName: '张医生', departmentId: 1, departmentName: '内科', total: 20, registered: 15, status: 'normal' },
  { id: 2, date: '2024-01-15', timeSlot: 'pm', doctorId: 2, doctorName: '李医生', departmentId: 1, departmentName: '内科', total: 15, registered: 15, status: 'full' },
  { id: 3, date: '2024-01-16', timeSlot: 'am', doctorId: 3, doctorName: '王医生', departmentId: 2, departmentName: '外科', total: 20, registered: 8, status: 'normal' },
  { id: 4, date: '2024-01-16', timeSlot: 'pm', doctorId: 4, doctorName: '赵医生', departmentId: 3, departmentName: '儿科', total: 25, registered: 0, status: 'cancelled' },
  { id: 5, date: '2024-01-17', timeSlot: 'am', doctorId: 5, doctorName: '刘医生', departmentId: 4, departmentName: '妇产科', total: 15, registered: 10, status: 'normal' }
]

const fetchData = () => {
  loading.value = true
  setTimeout(() => {
    let filtered = [...mockData]
    if (searchForm.departmentId) {
      filtered = filtered.filter(s => s.departmentId === searchForm.departmentId)
    }
    tableData.value = filtered.sort((a, b) => a.date.localeCompare(b.date))
    loading.value = false
  }, 300)
}

const handleSearch = () => {
  fetchData()
}

const handleReset = () => {
  searchForm.departmentId = null
  searchForm.dateRange = []
  fetchData()
}

const prevWeek = () => {
  const date = new Date(currentWeekStart.value)
  date.setDate(date.getDate() - 7)
  currentWeekStart.value = date
}

const nextWeek = () => {
  const date = new Date(currentWeekStart.value)
  date.setDate(date.getDate() + 7)
  currentWeekStart.value = date
}

const goToday = () => {
  const today = new Date()
  const day = today.getDay()
  const diff = today.getDate() - day + (day === 0 ? -6 : 1)
  currentWeekStart.value = new Date(today.setDate(diff))
}

const handleDeptChange = () => {
  form.doctorId = 0
}

const resetForm = () => {
  form.id = 0
  form.date = ''
  form.timeSlot = 'am'
  form.doctorId = 0
  form.departmentId = 0
  form.total = 20
  form.registered = 0
  form.status = 'normal'
}

const handleAdd = () => {
  resetForm()
  dialogTitle.value = '新增排班'
  dialogVisible.value = true
}

const quickAdd = (date: string, timeSlot: string) => {
  resetForm()
  form.date = date
  form.timeSlot = timeSlot
  dialogTitle.value = '新增排班'
  dialogVisible.value = true
}

const handleEdit = (row: Schedule) => {
  Object.assign(form, row)
  dialogTitle.value = '编辑排班'
  dialogVisible.value = true
}

const handleSubmit = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  const doctor = doctors.value.find(d => d.id === form.doctorId)
  const dept = departments.value.find(d => d.id === form.departmentId)

  if (form.id) {
    const index = mockData.findIndex(s => s.id === form.id)
    if (index > -1) {
      mockData[index] = {
        ...mockData[index],
        ...form,
        doctorName: doctor?.name || '',
        departmentName: dept?.name || ''
      }
    }
    ElMessage.success('更新成功')
  } else {
    mockData.push({
      id: Date.now(),
      date: form.date,
      timeSlot: form.timeSlot,
      doctorId: form.doctorId,
      doctorName: doctor?.name || '',
      departmentId: form.departmentId,
      departmentName: dept?.name || '',
      total: form.total,
      registered: 0,
      status: form.status
    })
    ElMessage.success('添加成功')
  }
  dialogVisible.value = false
  fetchData()
}

const handleDelete = async (row: Schedule) => {
  await ElMessageBox.confirm('确定要删除该排班吗？', '提示', { type: 'warning' })
  const index = mockData.findIndex(s => s.id === row.id)
  if (index > -1) {
    mockData.splice(index, 1)
    ElMessage.success('删除成功')
    fetchData()
  }
}

onMounted(() => {
  goToday()
  fetchData()
})
</script>

<style scoped>
.schedule-page {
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

/* 日历样式 */
.calendar-section {
  margin-bottom: 20px;
}

.calendar-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15px;
  margin-bottom: 15px;
}

.calendar-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a2e;
  min-width: 220px;
  text-align: center;
}

.calendar-grid {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  overflow: hidden;
}

.calendar-header-row {
  display: flex;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
}

.time-column {
  width: 80px;
  padding: 15px 10px;
  text-align: center;
  font-weight: 600;
  border-right: 1px solid rgba(255, 255, 255, 0.2);
}

.day-column {
  flex: 1;
  padding: 10px;
  text-align: center;
  border-right: 1px solid rgba(255, 255, 255, 0.2);
}

.day-column:last-child {
  border-right: none;
}

.day-column.today {
  background: rgba(255, 255, 255, 0.15);
}

.day-name {
  font-size: 14px;
  font-weight: 600;
}

.day-date {
  font-size: 12px;
  opacity: 0.8;
}

.calendar-body {
  display: flex;
  flex-direction: column;
}

.time-row {
  display: flex;
  border-top: 1px solid #e4e7ed;
}

.time-label {
  width: 80px;
  padding: 15px 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  font-size: 13px;
  color: #606266;
  border-right: 1px solid #e4e7ed;
}

.time-label .el-icon {
  font-size: 18px;
  margin-bottom: 5px;
  color: #e6a23c;
}

.day-cell {
  flex: 1;
  min-height: 120px;
  padding: 10px;
  border-right: 1px solid #e4e7ed;
  background: #fff;
}

.day-cell:last-child {
  border-right: none;
}

.schedule-card {
  padding: 10px;
  margin-bottom: 8px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s;
  border: 1px solid #e4e7ed;
}

.schedule-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.schedule-card.normal {
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
  border-color: #667eea;
}

.schedule-card.full {
  background: rgba(230, 162, 60, 0.1);
  border-color: #e6a23c;
}

.schedule-card.cancelled {
  background: rgba(144, 147, 153, 0.1);
  border-color: #909399;
  opacity: 0.6;
}

.schedule-doctor {
  font-weight: 600;
  font-size: 14px;
  color: #1a1a2e;
  margin-bottom: 4px;
}

.schedule-dept {
  font-size: 12px;
  color: #909399;
  margin-bottom: 6px;
}

.schedule-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
}

.add-btn {
  width: 100%;
  height: 40px;
  border: 1px dashed #dcdfe6;
  border-radius: 6px;
}

.text-danger {
  color: #f56c6c;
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
</style>
