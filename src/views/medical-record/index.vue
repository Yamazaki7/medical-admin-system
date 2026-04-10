<template>
  <div class="medical-record-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>病历列表</span>
          <el-button type="primary" @click="handleAdd">新增病历</el-button>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="患者/医生/诊断" clearable @keyup.enter="handleSearch" />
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
        <el-table-column prop="diagnosis" label="诊断" min-width="150" show-overflow-tooltip />
        <el-table-column prop="prescription" label="处方" min-width="200" show-overflow-tooltip />
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">查看</el-button>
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

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="700px">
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
            <el-form-item label="医生" prop="doctorId">
              <el-select v-model="form.doctorId" filterable placeholder="请选择医生">
                <el-option v-for="d in doctors" :key="d.id" :label="`${d.name} - ${d.title}`" :value="d.id" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="诊断" prop="diagnosis">
          <el-input v-model="form.diagnosis" type="textarea" :rows="3" placeholder="请输入诊断结果" />
        </el-form-item>
        <el-form-item label="处方" prop="prescription">
          <el-input v-model="form.prescription" type="textarea" :rows="4" placeholder="请输入处方内容" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 查看弹窗 -->
    <el-dialog v-model="viewVisible" title="病历详情" width="600px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="病历ID">{{ viewData.id }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ viewData.createTime }}</el-descriptions-item>
        <el-descriptions-item label="患者姓名">{{ viewData.patientName }}</el-descriptions-item>
        <el-descriptions-item label="医生姓名">{{ viewData.doctorName }}</el-descriptions-item>
        <el-descriptions-item label="科室" :span="2">{{ viewData.departmentName }}</el-descriptions-item>
        <el-descriptions-item label="诊断" :span="2">{{ viewData.diagnosis }}</el-descriptions-item>
        <el-descriptions-item label="处方" :span="2">{{ viewData.prescription }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getMedicalRecordList, addMedicalRecord, updateMedicalRecord, deleteMedicalRecord, getPatientList, getDoctorList } from '@/api'

const loading = ref(false)
const tableData = ref([])
const patients = ref([])
const doctors = ref([])
const dialogVisible = ref(false)
const viewVisible = ref(false)
const dialogTitle = ref('新增病历')
const formRef = ref()

const viewData = ref({
  id: 0,
  patientName: '',
  doctorName: '',
  departmentName: '',
  diagnosis: '',
  prescription: '',
  createTime: ''
})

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
  diagnosis: '',
  prescription: ''
})

const rules = {
  patientId: [{ required: true, message: '请选择患者', trigger: 'change' }],
  doctorId: [{ required: true, message: '请选择医生', trigger: 'change' }],
  diagnosis: [{ required: true, message: '请输入诊断结果', trigger: 'blur' }],
  prescription: [{ required: true, message: '请输入处方内容', trigger: 'blur' }]
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getMedicalRecordList({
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
  const [patientRes, doctorRes] = await Promise.all([
    getPatientList({ page: 1, pageSize: 1000 }),
    getDoctorList({ page: 1, pageSize: 1000 })
  ])
  if (patientRes.code === 200) patients.value = patientRes.data.list
  if (doctorRes.code === 200) doctors.value = doctorRes.data.list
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
  form.diagnosis = ''
  form.prescription = ''
}

const handleAdd = () => {
  resetForm()
  dialogTitle.value = '新增病历'
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  resetForm()
  Object.assign(form, row)
  dialogTitle.value = '编辑病历'
  dialogVisible.value = true
}

const handleView = (row: any) => {
  viewData.value = { ...row }
  viewVisible.value = true
}

const handleSubmit = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  const api = form.id ? updateMedicalRecord : addMedicalRecord
  const res = await api(form)
  if (res.code === 200) {
    ElMessage.success(form.id ? '更新成功' : '添加成功')
    dialogVisible.value = false
    fetchData()
  }
}

const handleDelete = async (row: any) => {
  await ElMessageBox.confirm('确定要删除该病历吗？', '提示', { type: 'warning' })
  const res = await deleteMedicalRecord(row.id)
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
