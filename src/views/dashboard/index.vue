<template>
  <div class="dashboard">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon patient">
            <el-icon><User /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.patientCount }}</div>
            <div class="stat-label">患者总数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon doctor">
            <el-icon><Avatar /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.doctorCount }}</div>
            <div class="stat-label">医生总数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon registration">
            <el-icon><Tickets /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.todayRegistration }}</div>
            <div class="stat-label">今日挂号</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon department">
            <el-icon><OfficeBuilding /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.departmentCount }}</div>
            <div class="stat-label">科室数量</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>快捷入口</span>
          </template>
          <div class="quick-entry">
            <div class="entry-item" @click="$router.push('/patient')">
              <el-icon><User /></el-icon>
              <span>患者管理</span>
            </div>
            <div class="entry-item" @click="$router.push('/registration')">
              <el-icon><Tickets /></el-icon>
              <span>挂号管理</span>
            </div>
            <div class="entry-item" @click="$router.push('/medical-record')">
              <el-icon><Document /></el-icon>
              <span>病历管理</span>
            </div>
            <div class="entry-item" @click="$router.push('/doctor')">
              <el-icon><Avatar /></el-icon>
              <span>医生管理</span>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>系统公告</span>
          </template>
          <el-timeline>
            <el-timeline-item timestamp="2024-01-15" placement="top">
              <el-card>
                <h4>系统升级通知</h4>
                <p>系统将于本周六凌晨进行升级维护</p>
              </el-card>
            </el-timeline-item>
            <el-timeline-item timestamp="2024-01-10" placement="top">
              <el-card>
                <h4>新功能上线</h4>
                <p>病历管理模块新增批量导出功能</p>
              </el-card>
            </el-timeline-item>
            <el-timeline-item timestamp="2024-01-05" placement="top">
              <el-card>
                <h4>安全提醒</h4>
                <p>请定期修改密码，确保账号安全</p>
              </el-card>
            </el-timeline-item>
          </el-timeline>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getPatientList, getDoctorList, getDepartmentList, getRegistrationList } from '@/api'

const stats = ref({
  patientCount: 0,
  doctorCount: 0,
  todayRegistration: 0,
  departmentCount: 0
})

onMounted(async () => {
  const [patientRes, doctorRes, deptRes, regRes] = await Promise.all([
    getPatientList({ page: 1, pageSize: 1 }),
    getDoctorList({ page: 1, pageSize: 1 }),
    getDepartmentList({ page: 1, pageSize: 1 }),
    getRegistrationList({ page: 1, pageSize: 1 })
  ])

  stats.value = {
    patientCount: patientRes.data.total,
    doctorCount: doctorRes.data.total,
    todayRegistration: regRes.data.total,
    departmentCount: deptRes.data.total
  }
})
</script>

<style scoped>
.dashboard {
  padding: 0;
}

.stat-card {
  display: flex;
  align-items: center;
}

.stat-card :deep(.el-card__body) {
  display: flex;
  align-items: center;
  width: 100%;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
}

.stat-icon .el-icon {
  font-size: 30px;
  color: #fff;
}

.stat-icon.patient {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.doctor {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.registration {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-icon.department {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
}

.stat-label {
  font-size: 14px;
  color: #999;
  margin-top: 5px;
}

.quick-entry {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.entry-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  background: #f5f7fa;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.entry-item:hover {
  background: #409EFF;
  color: #fff;
}

.entry-item .el-icon {
  font-size: 30px;
  margin-bottom: 10px;
}
</style>
