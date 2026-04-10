<template>
  <div class="registration-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>挂号列表</span>
          <el-button type="primary" @click="handleAdd">新增挂号</el-button>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="患者/医生/科室" clearable @keyup.enter="handleSearch" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="patientName" label="患者姓名" width="100" />
        <el-table-column prop="doctorName" label="医生姓名" width="100" />
        <el-table-column prop="departmentName" label="科室" width="100" />
        <el-table-column prop="registrationDate" label="挂号日期" width="120" />
        <el-table-column prop="registrationTime" label="时间段" width="120" />
        <el-table-column prop="fee" label="挂号费" width="100">
          <template #default="{ row }">
            ¥{{ row.fee }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status].type">{{ statusMap[row.status].label }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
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

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="患者" prop="patientId">
              <el-select v-model="form.patientId" filterable placeholder="请选择患者">
                <el-option v-for="p in patients" :key="p.id" :label="p.name" :value="p.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="科室" prop="departmentId">
              <el-select v-model="form.departmentId" placeholder="请选择科室" @change="handleDeptChange">
                <el-option v-for="d in departments" :key="d.id" :label="d.name" :value="d.id" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="医生" prop="doctorId">
              <el-select v-model="form.doctorId" filterable placeholder="请选择医生">
                <el-option v-for="d in filteredDoctors" :key="d.id" :label="`${d.name} - ${d.title}`" :value="d.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="挂号费" prop="fee">
              <el-input-number v-model="form.fee" :min="0" :precision="2" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="挂号日期" prop="registrationDate">
              <el-date-picker v-model="form.registrationDate" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="时间段" prop="registrationTime">
              <el-select v-model="form.registrationTime" placeholder="请选择时间段">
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
            <el-radio :label="0">待就诊</el-radio>
            <el-radio :label="1">就诊中</el-radio>
            <el-radio :label="2">已完成</el-radio>
            <el-radio :label="3">已取消</el-radio>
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
import { getRegistrationList, addRegistration, updateRegistration, deleteRegistration, getPatientList, getDoctorList, getAllDepartments } from '@/api'

const loading = ref(false)
const tableData = ref([])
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

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getRegistrationList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword
    })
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

onMounted(() => {
  fetchData()
  fetchOptions()
})
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
}
</style>
