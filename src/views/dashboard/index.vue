<template>
  <div class="dashboard">
    <!-- 欢迎横幅 -->
    <div class="welcome-banner">
      <div class="welcome-content">
        <h1>欢迎使用医疗管理系统</h1>
        <p>高效、安全、智能的医疗信息化解决方案</p>
      </div>
      <div class="welcome-illustration">
        <el-icon class="illustration-icon"><FirstAidKit /></el-icon>
      </div>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-row">
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-icon patient">
            <el-icon><User /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.patientCount }}</div>
            <div class="stat-label">患者总数</div>
          </div>
          <div class="stat-trend up">
            <el-icon><Top /></el-icon>
            <span>12%</span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-icon doctor">
            <el-icon><Avatar /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.doctorCount }}</div>
            <div class="stat-label">医生总数</div>
          </div>
          <div class="stat-trend up">
            <el-icon><Top /></el-icon>
            <span>5%</span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-icon registration">
            <el-icon><Tickets /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.todayRegistration }}</div>
            <div class="stat-label">今日挂号</div>
          </div>
          <div class="stat-trend up">
            <el-icon><Top /></el-icon>
            <span>8%</span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-icon department">
            <el-icon><OfficeBuilding /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.departmentCount }}</div>
            <div class="stat-label">科室数量</div>
          </div>
          <div class="stat-trend stable">
            <el-icon><Minus /></el-icon>
            <span>稳定</span>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card class="quick-entry-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <el-icon><Grid /></el-icon>
              <span>快捷入口</span>
            </div>
          </template>
          <div class="quick-entry">
            <div class="entry-item" @click="$router.push('/patient')">
              <div class="entry-icon patient">
                <el-icon><User /></el-icon>
              </div>
              <span>患者管理</span>
            </div>
            <div class="entry-item" @click="$router.push('/registration')">
              <div class="entry-icon registration">
                <el-icon><Tickets /></el-icon>
              </div>
              <span>挂号管理</span>
            </div>
            <div class="entry-item" @click="$router.push('/medical-record')">
              <div class="entry-icon medical">
                <el-icon><Document /></el-icon>
              </div>
              <span>病历管理</span>
            </div>
            <div class="entry-item" @click="$router.push('/doctor')">
              <div class="entry-icon doctor">
                <el-icon><Avatar /></el-icon>
              </div>
              <span>医生管理</span>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="notice-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <el-icon><Bell /></el-icon>
              <span>系统公告</span>
            </div>
          </template>
          <el-timeline>
            <el-timeline-item timestamp="2024-01-15" placement="top" color="#667eea">
              <div class="timeline-card">
                <h4>系统升级通知</h4>
                <p>系统将于本周六凌晨进行升级维护</p>
              </div>
            </el-timeline-item>
            <el-timeline-item timestamp="2024-01-10" placement="top" color="#764ba2">
              <div class="timeline-card">
                <h4>新功能上线</h4>
                <p>病历管理模块新增批量导出功能</p>
              </div>
            </el-timeline-item>
            <el-timeline-item timestamp="2024-01-05" placement="top" color="#f5576c">
              <div class="timeline-card">
                <h4>安全提醒</h4>
                <p>请定期修改密码，确保账号安全</p>
              </div>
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

/* 欢迎横幅 */
.welcome-banner {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  padding: 30px 40px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  color: #fff;
  position: relative;
  overflow: hidden;
}

.welcome-banner::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -10%;
  width: 300px;
  height: 300px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
}

.welcome-content h1 {
  margin: 0 0 10px;
  font-size: 28px;
  font-weight: 600;
}

.welcome-content p {
  margin: 0;
  opacity: 0.9;
  font-size: 14px;
}

.welcome-illustration {
  position: relative;
  z-index: 1;
}

.illustration-icon {
  font-size: 80px;
  opacity: 0.3;
}

/* 统计卡片 */
.stat-row {
  margin-bottom: 0;
}

.stat-card {
  border-radius: 12px;
  border: none;
  position: relative;
  overflow: hidden;
}

.stat-card :deep(.el-card__body) {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 20px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
  flex-shrink: 0;
}

.stat-icon .el-icon {
  font-size: 28px;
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
  font-weight: 700;
  color: #1a1a2e;
}

.stat-label {
  font-size: 13px;
  color: #909399;
  margin-top: 4px;
}

.stat-trend {
  display: flex;
  align-items: center;
  gap: 2px;
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 20px;
}

.stat-trend.up {
  color: #67c23a;
  background: rgba(103, 194, 58, 0.1);
}

.stat-trend.stable {
  color: #909399;
  background: rgba(144, 147, 153, 0.1);
}

/* 快捷入口卡片 */
.quick-entry-card,
.notice-card {
  border-radius: 12px;
  border: none;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #1a1a2e;
}

.card-header .el-icon {
  color: #667eea;
}

.quick-entry {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
}

.entry-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 15px;
  background: #f5f7fa;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.entry-item:hover {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
}

.entry-item:hover .entry-icon {
  background: rgba(255, 255, 255, 0.2);
}

.entry-item:hover span {
  color: #fff;
}

.entry-icon {
  width: 50px;
  height: 50px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
  transition: all 0.3s;
}

.entry-icon .el-icon {
  font-size: 24px;
  color: #fff;
}

.entry-icon.patient {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.entry-icon.registration {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.entry-icon.medical {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.entry-icon.doctor {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.entry-item span {
  font-size: 13px;
  color: #606266;
  transition: color 0.3s;
}

/* 时间线 */
.timeline-card {
  background: #f5f7fa;
  padding: 12px 15px;
  border-radius: 8px;
}

.timeline-card h4 {
  margin: 0 0 6px;
  font-size: 14px;
  color: #1a1a2e;
}

.timeline-card p {
  margin: 0;
  font-size: 12px;
  color: #909399;
}

.notice-card :deep(.el-timeline-item__wrapper) {
  padding-left: 20px;
}

.notice-card :deep(.el-timeline-item__timestamp) {
  font-size: 12px;
}
</style>
