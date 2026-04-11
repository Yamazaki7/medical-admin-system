<template>
  <div class="hospitalization-page">
    <el-card class="main-card">
      <template #header>
        <div class="card-header">
          <span>住院管理</span>
          <div class="header-actions">
            <el-button type="success" @click="showAvailableBeds">
              <i class="iconfont icon-chuangwei" style="margin-right: 5px;"></i>
              空余床位 ({{ availableBedsCount }})
            </el-button>
            <el-button type="primary" @click="handleAdmit">
              <i class="iconfont icon-ruyuan" style="margin-right: 5px;"></i>
              办理入院
            </el-button>
          </div>
        </div>
      </template>

      <!-- 筛选区域 -->
      <div class="filter-section">
        <el-form :inline="true" :model="searchForm" class="search-form">
          <el-form-item label="病区">
            <el-select v-model="searchForm.wardId" placeholder="全部病区" clearable @change="handleSearch">
              <el-option v-for="w in wards" :key="w.id" :label="w.name" :value="w.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="住院状态">
            <el-select v-model="searchForm.status" placeholder="全部状态" clearable @change="handleSearch">
              <el-option label="在院" value="in" />
              <el-option label="已出院" value="out" />
            </el-select>
          </el-form-item>
          <el-form-item label="关键词">
            <el-input v-model="searchForm.keyword" placeholder="患者姓名/住院号" clearable @keyup.enter="handleSearch" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>

        <!-- 统计卡片 -->
        <el-row :gutter="15" class="stats-row">
          <el-col :span="4">
            <div class="stat-item">
              <i class="iconfont icon-huanzhe" style="color: #667eea;"></i>
              <div class="stat-info">
                <span class="stat-value">{{ stats.total }}</span>
                <span class="stat-label">在院人数</span>
              </div>
            </div>
          </el-col>
          <el-col :span="4">
            <div class="stat-item">
              <i class="iconfont icon-ruyuan" style="color: #43e97b;"></i>
              <div class="stat-info">
                <span class="stat-value">{{ stats.todayAdmit }}</span>
                <span class="stat-label">今日入院</span>
              </div>
            </div>
          </el-col>
          <el-col :span="4">
            <div class="stat-item">
              <i class="iconfont icon-chuyuan" style="color: #f5576c;"></i>
              <div class="stat-info">
                <span class="stat-value">{{ stats.todayDischarge }}</span>
                <span class="stat-label">今日出院</span>
              </div>
            </div>
          </el-col>
          <el-col :span="4">
            <div class="stat-item">
              <i class="iconfont icon-chuangwei" style="color: #4facfe;"></i>
              <div class="stat-info">
                <span class="stat-value">{{ availableBedsCount }}</span>
                <span class="stat-label">空余床位</span>
              </div>
            </div>
          </el-col>
          <el-col :span="4">
            <div class="stat-item">
              <i class="iconfont icon-bingfang" style="color: #f093fb;"></i>
              <div class="stat-info">
                <span class="stat-value">{{ wards.length }}</span>
                <span class="stat-label">病区数量</span>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>

      <el-table :data="tableData" v-loading="loading" border stripe class="data-table">
        <el-table-column prop="admissionNo" label="住院号" min-width="130">
          <template #default="{ row }">
            <span class="admission-no">{{ row.admissionNo }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="patientName" label="患者姓名" min-width="100" />
        <el-table-column prop="gender" label="性别" width="60" align="center" />
        <el-table-column prop="age" label="年龄" width="60" align="center" />
        <el-table-column prop="wardName" label="病区" min-width="100" />
        <el-table-column prop="bedNo" label="床位号" width="80" align="center">
          <template #default="{ row }">
            <el-tag type="primary" size="small">{{ row.bedNo }}床</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="departmentName" label="科室" min-width="100" />
        <el-table-column prop="doctorName" label="主治医生" min-width="100" />
        <el-table-column prop="diagnosis" label="诊断" min-width="150" show-overflow-tooltip />
        <el-table-column prop="admissionDate" label="入院日期" width="110" />
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 'in' ? 'success' : 'info'" effect="dark" size="small">
              {{ row.status === 'in' ? '在院' : '已出院' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right" align="center">
          <template #default="{ row }">
            <template v-if="row.status === 'in'">
              <el-button type="primary" link size="small" @click="handleView(row)">详情</el-button>
              <el-button type="warning" link size="small" @click="handleTransfer(row)">转床</el-button>
              <el-button type="danger" link size="small" @click="handleDischarge(row)">出院</el-button>
            </template>
            <template v-else>
              <el-button type="primary" link size="small" @click="handleView(row)">查看</el-button>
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

    <!-- 办理入院对话框 -->
    <el-dialog v-model="admitDialogVisible" title="办理入院" width="700px">
      <el-form :model="admitForm" :rules="admitRules" ref="admitFormRef" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="患者" prop="patientId">
              <el-select v-model="admitForm.patientId" filterable placeholder="请选择患者" style="width: 100%">
                <el-option v-for="p in patients" :key="p.id" :label="p.name" :value="p.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="科室" prop="departmentId">
              <el-select v-model="admitForm.departmentId" placeholder="请选择科室" style="width: 100%">
                <el-option v-for="d in departments" :key="d.id" :label="d.name" :value="d.id" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="病区" prop="wardId">
              <el-select v-model="admitForm.wardId" placeholder="请选择病区" style="width: 100%" @change="handleWardChange">
                <el-option v-for="w in wards" :key="w.id" :label="w.name" :value="w.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="床位" prop="bedId">
              <el-select v-model="admitForm.bedId" placeholder="请选择床位" style="width: 100%">
                <el-option v-for="b in availableBeds" :key="b.id" :label="`${b.bedNo}床`" :value="b.id" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="主治医生" prop="doctorId">
              <el-select v-model="admitForm.doctorId" filterable placeholder="请选择医生" style="width: 100%">
                <el-option v-for="d in doctors" :key="d.id" :label="d.name" :value="d.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="入院日期" prop="admissionDate">
              <el-date-picker v-model="admitForm.admissionDate" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="入院诊断" prop="diagnosis">
          <el-input v-model="admitForm.diagnosis" type="textarea" :rows="3" placeholder="请输入入院诊断" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="admitForm.remark" type="textarea" :rows="2" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="admitDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAdmit">确认入院</el-button>
      </template>
    </el-dialog>

    <!-- 转床对话框 -->
    <el-dialog v-model="transferDialogVisible" title="转床" width="400px">
      <el-form :model="transferForm" ref="transferFormRef" label-width="80px">
        <el-form-item label="当前床位">
          <el-input :value="currentPatient?.wardName + ' - ' + currentPatient?.bedNo + '床'" disabled />
        </el-form-item>
        <el-form-item label="目标病区">
          <el-select v-model="transferForm.wardId" placeholder="请选择病区" style="width: 100%" @change="handleTransferWardChange">
            <el-option v-for="w in wards" :key="w.id" :label="w.name" :value="w.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="目标床位">
          <el-select v-model="transferForm.bedId" placeholder="请选择床位" style="width: 100%">
            <el-option v-for="b in transferAvailableBeds" :key="b.id" :label="`${b.bedNo}床`" :value="b.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="转床原因">
          <el-input v-model="transferForm.reason" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="transferDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitTransfer">确认转床</el-button>
      </template>
    </el-dialog>

    <!-- 出院对话框 -->
    <el-dialog v-model="dischargeDialogVisible" title="办理出院" width="500px">
      <el-form :model="dischargeForm" ref="dischargeFormRef" label-width="100px">
        <el-form-item label="患者姓名">
          <el-input :value="currentPatient?.patientName" disabled />
        </el-form-item>
        <el-form-item label="住院号">
          <el-input :value="currentPatient?.admissionNo" disabled />
        </el-form-item>
        <el-form-item label="出院日期">
          <el-date-picker v-model="dischargeForm.dischargeDate" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" style="width: 100%" />
        </el-form-item>
        <el-form-item label="出院诊断">
          <el-input v-model="dischargeForm.dischargeDiagnosis" type="textarea" :rows="3" placeholder="请输入出院诊断" />
        </el-form-item>
        <el-form-item label="医嘱">
          <el-input v-model="dischargeForm.advice" type="textarea" :rows="2" placeholder="请输入出院医嘱" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dischargeDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitDischarge">确认出院</el-button>
      </template>
    </el-dialog>

    <!-- 空余床位对话框 -->
    <el-dialog v-model="bedsDialogVisible" title="空余床位" width="800px">
      <el-table :data="allAvailableBeds" border stripe>
        <el-table-column prop="wardName" label="病区" width="120" />
        <el-table-column prop="bedNo" label="床位号" width="100" align="center">
          <template #default="{ row }">
            <el-tag type="success" size="small">{{ row.bedNo }}床</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="bedType" label="床位类型" width="100">
          <template #default="{ row }">
            <el-tag size="small">{{ row.bedType }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="price" label="床位费/天" width="100" align="right">
          <template #default="{ row }">
            <span class="price-text">¥{{ row.price }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default>
            <el-tag type="success" size="small">空闲</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" align="center">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="quickAdmitToBed(row)">安排入院</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="住院详情" width="700px">
      <el-descriptions :column="2" border v-if="currentPatient">
        <el-descriptions-item label="住院号">{{ currentPatient.admissionNo }}</el-descriptions-item>
        <el-descriptions-item label="患者姓名">{{ currentPatient.patientName }}</el-descriptions-item>
        <el-descriptions-item label="性别">{{ currentPatient.gender }}</el-descriptions-item>
        <el-descriptions-item label="年龄">{{ currentPatient.age }}岁</el-descriptions-item>
        <el-descriptions-item label="病区">{{ currentPatient.wardName }}</el-descriptions-item>
        <el-descriptions-item label="床位号">{{ currentPatient.bedNo }}床</el-descriptions-item>
        <el-descriptions-item label="科室">{{ currentPatient.departmentName }}</el-descriptions-item>
        <el-descriptions-item label="主治医生">{{ currentPatient.doctorName }}</el-descriptions-item>
        <el-descriptions-item label="入院日期">{{ currentPatient.admissionDate }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="currentPatient.status === 'in' ? 'success' : 'info'">
            {{ currentPatient.status === 'in' ? '在院' : '已出院' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="入院诊断" :span="2">{{ currentPatient.diagnosis }}</el-descriptions-item>
        <el-descriptions-item label="出院日期" v-if="currentPatient.dischargeDate">{{ currentPatient.dischargeDate }}</el-descriptions-item>
        <el-descriptions-item label="出院诊断" :span="2" v-if="currentPatient.dischargeDiagnosis">{{ currentPatient.dischargeDiagnosis }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

interface Hospitalization {
  id: number
  admissionNo: string
  patientId: number
  patientName: string
  gender: string
  age: number
  wardId: number
  wardName: string
  bedId: number
  bedNo: string
  departmentId: number
  departmentName: string
  doctorId: number
  doctorName: string
  diagnosis: string
  admissionDate: string
  status: string
  dischargeDate?: string
  dischargeDiagnosis?: string
}

const loading = ref(false)
const tableData = ref<Hospitalization[]>([])
const admitDialogVisible = ref(false)
const transferDialogVisible = ref(false)
const dischargeDialogVisible = ref(false)
const bedsDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const admitFormRef = ref()
const currentPatient = ref<Hospitalization | null>(null)

const patients = ref([
  { id: 1, name: '张三', gender: '男', age: 45 },
  { id: 2, name: '李四', gender: '女', age: 32 },
  { id: 3, name: '王五', gender: '男', age: 58 }
])

const departments = ref([
  { id: 1, name: '内科' },
  { id: 2, name: '外科' },
  { id: 3, name: '儿科' },
  { id: 4, name: '妇产科' }
])

const doctors = ref([
  { id: 1, name: '张医生' },
  { id: 2, name: '李医生' },
  { id: 3, name: '王医生' }
])

const wards = ref([
  { id: 1, name: '内科一病区' },
  { id: 2, name: '内科二病区' },
  { id: 3, name: '外科病区' },
  { id: 4, name: '儿科病区' }
])

const allBeds = ref([
  { id: 1, wardId: 1, wardName: '内科一病区', bedNo: '01', bedType: '普通', price: 50, status: 'available' },
  { id: 2, wardId: 1, wardName: '内科一病区', bedNo: '02', bedType: '普通', price: 50, status: 'occupied' },
  { id: 3, wardId: 1, wardName: '内科一病区', bedNo: '03', bedType: 'VIP', price: 200, status: 'available' },
  { id: 4, wardId: 2, wardName: '内科二病区', bedNo: '01', bedType: '普通', price: 50, status: 'available' },
  { id: 5, wardId: 2, wardName: '内科二病区', bedNo: '02', bedType: '普通', price: 50, status: 'available' },
  { id: 6, wardId: 3, wardName: '外科病区', bedNo: '01', bedType: '普通', price: 60, status: 'occupied' },
  { id: 7, wardId: 3, wardName: '外科病区', bedNo: '02', bedType: 'VIP', price: 250, status: 'available' },
  { id: 8, wardId: 4, wardName: '儿科病区', bedNo: '01', bedType: '普通', price: 40, status: 'available' }
])

const searchForm = reactive({
  wardId: null as number | null,
  status: '',
  keyword: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const admitForm = reactive({
  patientId: 0,
  departmentId: 0,
  wardId: 0,
  bedId: 0,
  doctorId: 0,
  admissionDate: new Date().toISOString().split('T')[0],
  diagnosis: '',
  remark: ''
})

const transferForm = reactive({
  wardId: 0,
  bedId: 0,
  reason: ''
})

const dischargeForm = reactive({
  dischargeDate: new Date().toISOString().split('T')[0],
  dischargeDiagnosis: '',
  advice: ''
})

const admitRules = {
  patientId: [{ required: true, message: '请选择患者', trigger: 'change' }],
  departmentId: [{ required: true, message: '请选择科室', trigger: 'change' }],
  wardId: [{ required: true, message: '请选择病区', trigger: 'change' }],
  bedId: [{ required: true, message: '请选择床位', trigger: 'change' }],
  doctorId: [{ required: true, message: '请选择医生', trigger: 'change' }],
  admissionDate: [{ required: true, message: '请选择入院日期', trigger: 'change' }],
  diagnosis: [{ required: true, message: '请输入入院诊断', trigger: 'blur' }]
}

// 统计数据
const stats = computed(() => ({
  total: mockData.filter(h => h.status === 'in').length,
  todayAdmit: 3,
  todayDischarge: 2
}))

// 空余床位数量
const availableBedsCount = computed(() => {
  return allBeds.value.filter(b => b.status === 'available').length
})

// 所有空余床位
const allAvailableBeds = computed(() => {
  return allBeds.value.filter(b => b.status === 'available')
})

// 可用床位（入院选择）
const availableBeds = computed(() => {
  if (!admitForm.wardId) return []
  return allBeds.value.filter(b => b.wardId === admitForm.wardId && b.status === 'available')
})

// 转床可用床位
const transferAvailableBeds = computed(() => {
  if (!transferForm.wardId) return []
  return allBeds.value.filter(b => b.wardId === transferForm.wardId && b.status === 'available')
})

// 模拟数据
const mockData: Hospitalization[] = [
  { id: 1, admissionNo: 'ZY202401150001', patientId: 1, patientName: '张三', gender: '男', age: 45, wardId: 1, wardName: '内科一病区', bedId: 2, bedNo: '02', departmentId: 1, departmentName: '内科', doctorId: 1, doctorName: '张医生', diagnosis: '高血压病', admissionDate: '2024-01-15', status: 'in' },
  { id: 2, admissionNo: 'ZY202401140002', patientId: 2, patientName: '李四', gender: '女', age: 32, wardId: 3, wardName: '外科病区', bedId: 6, bedNo: '01', departmentId: 2, departmentName: '外科', doctorId: 2, doctorName: '李医生', diagnosis: '阑尾炎', admissionDate: '2024-01-14', status: 'in' },
  { id: 3, admissionNo: 'ZY202401100003', patientId: 3, patientName: '王五', gender: '男', age: 58, wardId: 1, wardName: '内科一病区', bedId: 4, bedNo: '04', departmentId: 1, departmentName: '内科', doctorId: 1, doctorName: '张医生', diagnosis: '糖尿病', admissionDate: '2024-01-10', status: 'out', dischargeDate: '2024-01-15', dischargeDiagnosis: '糖尿病（好转）' }
]

const fetchData = () => {
  loading.value = true
  setTimeout(() => {
    let filtered = [...mockData]
    if (searchForm.wardId) {
      filtered = filtered.filter(h => h.wardId === searchForm.wardId)
    }
    if (searchForm.status) {
      filtered = filtered.filter(h => h.status === searchForm.status)
    }
    if (searchForm.keyword) {
      filtered = filtered.filter(h =>
        h.patientName.includes(searchForm.keyword) ||
        h.admissionNo.includes(searchForm.keyword)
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
  searchForm.wardId = null
  searchForm.status = ''
  searchForm.keyword = ''
  pagination.page = 1
  fetchData()
}

const handleWardChange = () => {
  admitForm.bedId = 0
}

const handleTransferWardChange = () => {
  transferForm.bedId = 0
}

const handleAdmit = () => {
  admitForm.patientId = 0
  admitForm.departmentId = 0
  admitForm.wardId = 0
  admitForm.bedId = 0
  admitForm.doctorId = 0
  admitForm.admissionDate = new Date().toISOString().split('T')[0]
  admitForm.diagnosis = ''
  admitForm.remark = ''
  admitDialogVisible.value = true
}

const submitAdmit = async () => {
  const valid = await admitFormRef.value.validate().catch(() => false)
  if (!valid) return

  const patient = patients.value.find(p => p.id === admitForm.patientId)
  const ward = wards.value.find(w => w.id === admitForm.wardId)
  const bed = allBeds.value.find(b => b.id === admitForm.bedId)
  const dept = departments.value.find(d => d.id === admitForm.departmentId)
  const doctor = doctors.value.find(d => d.id === admitForm.doctorId)

  mockData.unshift({
    id: Date.now(),
    admissionNo: `ZY${new Date().toISOString().slice(0, 10).replace(/-/g, '')}${String(mockData.length + 1).padStart(4, '0')}`,
    patientId: admitForm.patientId,
    patientName: patient?.name || '',
    gender: patient?.gender || '',
    age: patient?.age || 0,
    wardId: admitForm.wardId,
    wardName: ward?.name || '',
    bedId: admitForm.bedId,
    bedNo: bed?.bedNo || '',
    departmentId: admitForm.departmentId,
    departmentName: dept?.name || '',
    doctorId: admitForm.doctorId,
    doctorName: doctor?.name || '',
    diagnosis: admitForm.diagnosis,
    admissionDate: admitForm.admissionDate,
    status: 'in'
  })

  // 更新床位状态
  const bedIndex = allBeds.value.findIndex(b => b.id === admitForm.bedId)
  if (bedIndex > -1) {
    allBeds.value[bedIndex].status = 'occupied'
  }

  ElMessage.success('入院办理成功')
  admitDialogVisible.value = false
  fetchData()
}

const handleView = (row: Hospitalization) => {
  currentPatient.value = row
  detailDialogVisible.value = true
}

const handleTransfer = (row: Hospitalization) => {
  currentPatient.value = row
  transferForm.wardId = row.wardId
  transferForm.bedId = 0
  transferForm.reason = ''
  transferDialogVisible.value = true
}

const submitTransfer = () => {
  if (!transferForm.bedId) {
    ElMessage.warning('请选择目标床位')
    return
  }

  const oldBedIndex = allBeds.value.findIndex(b => b.id === currentPatient.value?.bedId)
  if (oldBedIndex > -1) {
    allBeds.value[oldBedIndex].status = 'available'
  }

  const newBedIndex = allBeds.value.findIndex(b => b.id === transferForm.bedId)
  if (newBedIndex > -1) {
    allBeds.value[newBedIndex].status = 'occupied'
  }

  if (currentPatient.value) {
    const patientIndex = mockData.findIndex(h => h.id === currentPatient.value!.id)
    if (patientIndex > -1) {
      const newBed = allBeds.value[newBedIndex]
      mockData[patientIndex].wardId = transferForm.wardId
      mockData[patientIndex].wardName = newBed.wardName
      mockData[patientIndex].bedId = transferForm.bedId
      mockData[patientIndex].bedNo = newBed.bedNo
    }
  }

  ElMessage.success('转床成功')
  transferDialogVisible.value = false
  fetchData()
}

const handleDischarge = (row: Hospitalization) => {
  currentPatient.value = row
  dischargeForm.dischargeDate = new Date().toISOString().split('T')[0]
  dischargeForm.dischargeDiagnosis = row.diagnosis
  dischargeForm.advice = ''
  dischargeDialogVisible.value = true
}

const submitDischarge = () => {
  if (currentPatient.value) {
    const index = mockData.findIndex(h => h.id === currentPatient.value!.id)
    if (index > -1) {
      mockData[index].status = 'out'
      mockData[index].dischargeDate = dischargeForm.dischargeDate
      mockData[index].dischargeDiagnosis = dischargeForm.dischargeDiagnosis
    }

    // 释放床位
    const bedIndex = allBeds.value.findIndex(b => b.id === currentPatient.value.bedId)
    if (bedIndex > -1) {
      allBeds.value[bedIndex].status = 'available'
    }
  }

  ElMessage.success('出院办理成功')
  dischargeDialogVisible.value = false
  fetchData()
}

const showAvailableBeds = () => {
  bedsDialogVisible.value = true
}

const quickAdmitToBed = (bed: any) => {
  bedsDialogVisible.value = false
  admitForm.wardId = bed.wardId
  admitForm.bedId = bed.id
  admitDialogVisible.value = true
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.hospitalization-page {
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
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px dashed #e0e0e0;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.stat-item .iconfont {
  font-size: 28px;
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 20px;
  font-weight: 700;
  color: #1a1a2e;
}

.stat-label {
  font-size: 12px;
  color: #909399;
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

.admission-no {
  font-family: 'Consolas', monospace;
  color: #667eea;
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
