<template>
  <div class="registration-form-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>患者信息登记</span>
          <el-button type="primary" @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置表单
          </el-button>
        </div>
      </template>

      <el-form
        :model="form"
        :rules="rules"
        ref="formRef"
        label-width="100px"
        class="registration-form"
      >
        <el-divider content-position="left">
          <el-icon><User /></el-icon>
          基本信息
        </el-divider>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="姓名" prop="name">
              <el-input v-model="form.name" placeholder="请输入患者姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="性别" prop="gender">
              <el-radio-group v-model="form.gender">
                <el-radio value="男">男</el-radio>
                <el-radio value="女">女</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="年龄" prop="age">
              <el-input-number v-model="form.age" :min="0" :max="150" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="form.phone" placeholder="请输入手机号">
                <template #append>
                  <el-button @click="copyToClipboard(form.phone, '手机号')">
                    <el-icon><DocumentCopy /></el-icon>
                  </el-button>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="身份证号" prop="idCard">
              <el-input v-model="form.idCard" placeholder="请输入身份证号" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="现住地址" prop="address">
          <el-input v-model="form.address" placeholder="请输入现住地址" />
        </el-form-item>

        <el-divider content-position="left">
          <el-icon><FirstAidKit /></el-icon>
          就诊信息
        </el-divider>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="就诊科室" prop="departmentId">
              <el-select v-model="form.departmentId" placeholder="请选择科室" style="width: 100%" @change="handleDepartmentChange">
                <el-option
                  v-for="dept in departments"
                  :key="dept.id"
                  :label="dept.name"
                  :value="dept.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="就诊医生" prop="doctorId">
              <el-select v-model="form.doctorId" placeholder="请选择医生" style="width: 100%">
                <el-option
                  v-for="doc in filteredDoctors"
                  :key="doc.id"
                  :label="`${doc.name} - ${doc.title}`"
                  :value="doc.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="挂号类型" prop="type">
              <el-select v-model="form.type" placeholder="请选择类型" style="width: 100%">
                <el-option label="普通号" value="普通号" />
                <el-option label="专家号" value="专家号" />
                <el-option label="急诊" value="急诊" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="就诊日期" prop="visitDate">
              <el-date-picker
                v-model="form.visitDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                :disabled-date="disabledDate"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="就诊时段" prop="visitTime">
              <el-select v-model="form.visitTime" placeholder="请选择时段" style="width: 100%">
                <el-option label="上午 08:00-12:00" value="上午" />
                <el-option label="下午 14:00-17:30" value="下午" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">
          <el-icon><Document /></el-icon>
          其他信息
        </el-divider>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="过敏史">
              <el-select v-model="form.allergies" multiple placeholder="请选择过敏史" style="width: 100%">
                <el-option label="青霉素" value="青霉素" />
                <el-option label="磺胺类" value="磺胺类" />
                <el-option label="海鲜" value="海鲜" />
                <el-option label="花粉" value="花粉" />
                <el-option label="无" value="无" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="医保类型">
              <el-select v-model="form.insuranceType" placeholder="请选择医保类型" style="width: 100%">
                <el-option label="城镇职工医保" value="城镇职工医保" />
                <el-option label="城乡居民医保" value="城乡居民医保" />
                <el-option label="新农合" value="新农合" />
                <el-option label="自费" value="自费" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="主诉症状">
          <el-input
            v-model="form.symptoms"
            type="textarea"
            :rows="3"
            placeholder="请描述患者主要症状..."
          />
        </el-form-item>

        <el-form-item label="备注">
          <el-input
            v-model="form.remark"
            type="textarea"
            :rows="2"
            placeholder="其他需要说明的信息..."
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" size="large" @click="handleSubmit" :loading="submitting">
            <el-icon><Check /></el-icon>
            提交登记
          </el-button>
          <el-button size="large" @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
          <el-button size="large" @click="handlePrint">
            <el-icon><Printer /></el-icon>
            打印登记表
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 登记成功对话框 -->
    <el-dialog v-model="successDialogVisible" title="登记成功" width="400px" center>
      <div class="success-content">
        <el-icon class="success-icon"><CircleCheckFilled /></el-icon>
        <h3>患者信息登记成功！</h3>
        <p>挂号单号：<strong>{{ registrationNo }}</strong></p>
        <el-button type="primary" @click="copyToClipboard(registrationNo, '挂号单号')">
          复制挂号单号
        </el-button>
      </div>
      <template #footer>
        <el-button @click="successDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="continueRegister">继续登记</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

const formRef = ref()
const submitting = ref(false)
const successDialogVisible = ref(false)
const registrationNo = ref('')

const departments = ref([
  { id: 1, name: '内科' },
  { id: 2, name: '外科' },
  { id: 3, name: '儿科' },
  { id: 4, name: '妇产科' },
  { id: 5, name: '骨科' },
  { id: 6, name: '眼科' },
  { id: 7, name: '口腔科' },
  { id: 8, name: '皮肤科' }
])

const doctors = ref([
  { id: 1, name: '张医生', title: '主任医师', departmentId: 1 },
  { id: 2, name: '李医生', title: '副主任医师', departmentId: 1 },
  { id: 3, name: '王医生', title: '主治医师', departmentId: 2 },
  { id: 4, name: '赵医生', title: '主任医师', departmentId: 3 },
  { id: 5, name: '刘医生', title: '副主任医师', departmentId: 4 },
  { id: 6, name: '陈医生', title: '主治医师', departmentId: 5 }
])

const form = reactive({
  name: '',
  gender: '男',
  age: 30,
  phone: '',
  idCard: '',
  address: '',
  departmentId: null as number | null,
  doctorId: null as number | null,
  type: '普通号',
  visitDate: '',
  visitTime: '',
  allergies: [] as string[],
  insuranceType: '',
  symptoms: '',
  remark: ''
})

const rules = {
  name: [{ required: true, message: '请输入患者姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ],
  departmentId: [{ required: true, message: '请选择就诊科室', trigger: 'change' }],
  visitDate: [{ required: true, message: '请选择就诊日期', trigger: 'change' }]
}

const filteredDoctors = computed(() => {
  if (!form.departmentId) return doctors.value
  return doctors.value.filter(d => d.departmentId === form.departmentId)
})

const handleDepartmentChange = () => {
  form.doctorId = null
}

const disabledDate = (date: Date) => {
  return date.getTime() < Date.now() - 24 * 60 * 60 * 1000
}

const copyToClipboard = (text: string, label: string) => {
  if (!text) {
    ElMessage.warning('暂无内容可复制')
    return
  }
  navigator.clipboard.writeText(text)
  ElMessage.success(`${label}已复制到剪贴板`)
}

const handleSubmit = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  submitting.value = true
  // 模拟提交
  await new Promise(resolve => setTimeout(resolve, 1000))

  registrationNo.value = `REG${Date.now()}`
  successDialogVisible.value = true
  submitting.value = false
}

const handleReset = () => {
  formRef.value?.resetFields()
  form.allergies = []
  form.symptoms = ''
  form.remark = ''
}

const handlePrint = () => {
  ElMessage.info('打印功能开发中...')
}

const continueRegister = () => {
  successDialogVisible.value = false
  handleReset()
}

onMounted(() => {
  form.visitDate = new Date().toISOString().split('T')[0]
})
</script>

<style scoped>
.registration-form-page {
  max-width: 1200px;
  margin: 0 auto;
}

.registration-form-page :deep(.el-card) {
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
  font-size: 18px;
  color: #1a1a2e;
}

.registration-form {
  padding: 20px 40px;
}

.el-divider {
  margin: 35px 0 25px;
}

.el-divider :deep(.el-divider__text) {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
  font-weight: 600;
  color: #667eea;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.el-divider :deep(.el-divider__text .el-icon) {
  color: #667eea;
  -webkit-text-fill-color: #667eea;
}

:deep(.el-form-item__label) {
  font-weight: 500;
  color: #606266;
}

:deep(.el-input__wrapper),
:deep(.el-select__wrapper),
:deep(.el-textarea__inner) {
  border-radius: 8px;
}

:deep(.el-button--primary) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 8px;
  transition: all 0.3s;
}

:deep(.el-button--primary:hover) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

:deep(.el-radio-button__inner) {
  border-radius: 6px !important;
}

.success-content {
  text-align: center;
  padding: 30px 20px;
}

.success-icon {
  font-size: 70px;
  color: #67c23a;
  margin-bottom: 25px;
}

.success-content h3 {
  margin: 0 0 15px;
  color: #1a1a2e;
  font-size: 20px;
}

.success-content p {
  color: #606266;
  margin-bottom: 25px;
  font-size: 15px;
}

.success-content strong {
  color: #667eea;
  font-size: 18px;
}
</style>
