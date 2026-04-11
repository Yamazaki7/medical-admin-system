<template>
  <div class="dashboard">
    <!-- 欢迎横幅 -->
    <div class="welcome-banner">
      <div class="welcome-content">
        <h1>欢迎使用医疗管理系统</h1>
        <p>高效、安全、智能的医疗信息化解决方案</p>
      </div>
      <div class="welcome-illustration">
        <i class="iconfont icon-yiyuan illustration-icon"></i>
      </div>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-row">
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-icon patient">
            <i class="iconfont icon-huanzhe"></i>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.patientCount }}</div>
            <div class="stat-label">患者总数</div>
          </div>
          <div class="stat-trend up">
            <i class="iconfont icon-shangsheng"></i>
            <span>12%</span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-icon doctor">
            <i class="iconfont icon-yisheng"></i>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.doctorCount }}</div>
            <div class="stat-label">医生总数</div>
          </div>
          <div class="stat-trend up">
            <i class="iconfont icon-shangsheng"></i>
            <span>5%</span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-icon registration">
            <i class="iconfont icon-guahao"></i>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.todayRegistration }}</div>
            <div class="stat-label">今日挂号</div>
          </div>
          <div class="stat-trend up">
            <i class="iconfont icon-shangsheng"></i>
            <span>8%</span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-icon department">
            <i class="iconfont icon-keshi"></i>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.departmentCount }}</div>
            <div class="stat-label">科室数量</div>
          </div>
          <div class="stat-trend stable">
            <i class="iconfont icon-wending"></i>
            <span>稳定</span>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="16">
        <el-card class="chart-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <div class="header-left">
                <el-icon><TrendCharts /></el-icon>
                <span>挂号趋势</span>
              </div>
              <el-radio-group v-model="chartPeriod" size="small">
                <el-radio-button value="week">近7天</el-radio-button>
                <el-radio-button value="month">近30天</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="lineChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="chart-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <el-icon><PieChart /></el-icon>
              <span>科室挂号分布</span>
            </div>
          </template>
          <div ref="pieChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card class="chart-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <el-icon><BarChart /></el-icon>
              <span>医生接诊排行</span>
            </div>
          </template>
          <div ref="barChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="quick-entry-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <i class="iconfont icon-kuaijie" style="color: #667eea;"></i>
              <span>快捷入口</span>
            </div>
          </template>
          <div class="quick-entry">
            <div class="entry-item" @click="$router.push('/patient')">
              <div class="entry-icon patient">
                <i class="iconfont icon-huanzhe"></i>
              </div>
              <span>患者管理</span>
            </div>
            <div class="entry-item" @click="$router.push('/registration')">
              <div class="entry-icon registration">
                <i class="iconfont icon-guahao"></i>
              </div>
              <span>挂号管理</span>
            </div>
            <div class="entry-item" @click="$router.push('/medical-record')">
              <div class="entry-icon medical">
                <i class="iconfont icon-bingli"></i>
              </div>
              <span>病历管理</span>
            </div>
            <div class="entry-item" @click="$router.push('/doctor')">
              <div class="entry-icon doctor">
                <i class="iconfont icon-yisheng"></i>
              </div>
              <span>医生管理</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'
import { getPatientList, getDoctorList, getDepartmentList, getRegistrationList } from '@/api'

const stats = ref({
  patientCount: 0,
  doctorCount: 0,
  todayRegistration: 0,
  departmentCount: 0
})

const chartPeriod = ref('week')
const lineChartRef = ref<HTMLElement>()
const pieChartRef = ref<HTMLElement>()
const barChartRef = ref<HTMLElement>()

let lineChart: echarts.ECharts | null = null
let pieChart: echarts.ECharts | null = null
let barChart: echarts.ECharts | null = null

// 生成模拟数据
const generateWeekData = () => {
  const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
  return days.map(() => Math.floor(Math.random() * 50) + 20)
}

const generateMonthData = () => {
  const data = []
  for (let i = 1; i <= 30; i++) {
    data.push(Math.floor(Math.random() * 80) + 30)
  }
  return data
}

// 初始化折线图
const initLineChart = () => {
  if (!lineChartRef.value) return

  lineChart = echarts.init(lineChartRef.value)

  const xData = chartPeriod.value === 'week'
    ? ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    : Array.from({ length: 30 }, (_, i) => `${i + 1}日`)

  const yData = chartPeriod.value === 'week' ? generateWeekData() : generateMonthData()

  const option = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#eee',
      borderWidth: 1,
      textStyle: { color: '#333' },
      axisPointer: {
        type: 'shadow',
        shadowStyle: { color: 'rgba(102, 126, 234, 0.1)' }
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: xData,
      axisLine: { lineStyle: { color: '#e0e0e0' } },
      axisLabel: { color: '#666' }
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: '#f0f0f0' } },
      axisLabel: { color: '#666' }
    },
    series: [{
      name: '挂号人数',
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 8,
      data: yData,
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(102, 126, 234, 0.3)' },
          { offset: 1, color: 'rgba(102, 126, 234, 0.05)' }
        ])
      },
      lineStyle: {
        width: 3,
        color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
          { offset: 0, color: '#667eea' },
          { offset: 1, color: '#764ba2' }
        ])
      },
      itemStyle: { color: '#667eea' }
    }]
  }

  lineChart.setOption(option)
}

// 初始化饼图
const initPieChart = () => {
  if (!pieChartRef.value) return

  pieChart = echarts.init(pieChartRef.value)

  const option = {
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#eee',
      borderWidth: 1,
      textStyle: { color: '#333' },
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center',
      itemWidth: 10,
      itemHeight: 10,
      textStyle: { color: '#666', fontSize: 12 }
    },
    series: [{
      type: 'pie',
      radius: ['45%', '70%'],
      center: ['35%', '50%'],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 6,
        borderColor: '#fff',
        borderWidth: 2
      },
      label: { show: false },
      emphasis: {
        label: {
          show: true,
          fontSize: 14,
          fontWeight: 'bold'
        },
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.2)'
        }
      },
      data: [
        { value: 235, name: '内科', itemStyle: { color: '#667eea' } },
        { value: 185, name: '外科', itemStyle: { color: '#764ba2' } },
        { value: 156, name: '儿科', itemStyle: { color: '#f5576c' } },
        { value: 128, name: '妇产科', itemStyle: { color: '#4facfe' } },
        { value: 98, name: '骨科', itemStyle: { color: '#43e97b' } },
        { value: 76, name: '其他', itemStyle: { color: '#f093fb' } }
      ]
    }]
  }

  pieChart.setOption(option)
}

// 初始化柱状图
const initBarChart = () => {
  if (!barChartRef.value) return

  barChart = echarts.init(barChartRef.value)

  const option = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#eee',
      borderWidth: 1,
      textStyle: { color: '#333' },
      axisPointer: { type: 'shadow' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: '#f0f0f0' } },
      axisLabel: { color: '#666' }
    },
    yAxis: {
      type: 'category',
      data: ['张医生', '李医生', '王医生', '赵医生', '刘医生'],
      axisLine: { lineStyle: { color: '#e0e0e0' } },
      axisLabel: { color: '#666' }
    },
    series: [{
      name: '接诊人数',
      type: 'bar',
      data: [156, 142, 128, 115, 98],
      barWidth: 20,
      itemStyle: {
        borderRadius: [0, 6, 6, 0],
        color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
          { offset: 0, color: '#667eea' },
          { offset: 1, color: '#764ba2' }
        ])
      }
    }]
  }

  barChart.setOption(option)
}

// 窗口大小变化时重新渲染图表
const handleResize = () => {
  lineChart?.resize()
  pieChart?.resize()
  barChart?.resize()
}

// 监听周期变化
watch(chartPeriod, () => {
  initLineChart()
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

  // 初始化图表
  setTimeout(() => {
    initLineChart()
    initPieChart()
    initBarChart()
  }, 100)

  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  lineChart?.dispose()
  pieChart?.dispose()
  barChart?.dispose()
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
  color: #fff;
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

.stat-icon .iconfont {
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
  gap: 4px;
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 20px;
}

.stat-trend .iconfont {
  font-size: 14px;
}

.stat-trend.up {
  color: #67c23a;
  background: rgba(103, 194, 58, 0.1);
}

.stat-trend.up .iconfont {
  color: #67c23a;
}

.stat-trend.stable {
  color: #909399;
  background: rgba(144, 147, 153, 0.1);
}

.stat-trend.stable .iconfont {
  color: #909399;
}

/* 图表卡片 */
.chart-card {
  border-radius: 12px;
  border: none;
}

.chart-card :deep(.el-card__header) {
  padding: 15px 20px;
  border-bottom: 1px solid #f0f0f0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #1a1a2e;
}

.card-header .el-icon {
  color: #667eea;
}

.chart-container {
  height: 300px;
}

/* 快捷入口卡片 */
.quick-entry-card {
  border-radius: 12px;
  border: none;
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

.entry-icon .iconfont {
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
</style>
