import Mock from 'mockjs'

const Random = Mock.Random

// 用户数据
const users = [
  {
    id: 1,
    username: 'admin',
    password: '123456',
    name: '系统管理员',
    avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
    role: 'admin',
    permissions: ['*']
  },
  {
    id: 2,
    username: 'doctor',
    password: '123456',
    name: '张医生',
    avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
    role: 'doctor',
    permissions: ['patient', 'medical-record', 'registration']
  },
  {
    id: 3,
    username: 'nurse',
    password: '123456',
    name: '李护士',
    avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
    role: 'nurse',
    permissions: ['patient', 'registration']
  }
]

// 患者数据
const patients = Mock.mock({
  'list|50': [{
    'id|+1': 1,
    'name': '@cname',
    'gender|1': ['男', '女'],
    'age|1-90': 1,
    'phone': /^1[3-9]\d{9}$/,
    'idCard': /\d{17}[\dXx]/,
    'address': '@city(true)',
    'createTime': '@datetime'
  }]
}).list

// 科室数据
const departments = [
  { id: 1, name: '内科', description: '内科门诊', sort: 1, status: 1, createTime: '2024-01-01 10:00:00' },
  { id: 2, name: '外科', description: '外科门诊', sort: 2, status: 1, createTime: '2024-01-01 10:00:00' },
  { id: 3, name: '儿科', description: '儿科门诊', sort: 3, status: 1, createTime: '2024-01-01 10:00:00' },
  { id: 4, name: '妇产科', description: '妇产科门诊', sort: 4, status: 1, createTime: '2024-01-01 10:00:00' },
  { id: 5, name: '骨科', description: '骨科门诊', sort: 5, status: 1, createTime: '2024-01-01 10:00:00' },
  { id: 6, name: '眼科', description: '眼科门诊', sort: 6, status: 1, createTime: '2024-01-01 10:00:00' },
  { id: 7, name: '口腔科', description: '口腔科门诊', sort: 7, status: 1, createTime: '2024-01-01 10:00:00' },
  { id: 8, name: '皮肤科', description: '皮肤科门诊', sort: 8, status: 1, createTime: '2024-01-01 10:00:00' }
]

// 医生数据
const doctors = Mock.mock({
  'list|30': [{
    'id|+1': 1,
    'name': '@cname',
    'gender|1': ['男', '女'],
    'title|1': ['主任医师', '副主任医师', '主治医师', '住院医师'],
    'departmentId|1-8': 1,
    'phone': /^1[3-9]\d{9}$/,
    'status|1': [0, 1],
    'createTime': '@datetime'
  }]
}).list.map((item: any) => {
  item.departmentName = departments.find(d => d.id === item.departmentId)?.name || '未知科室'
  return item
})

// 挂号数据
const registrations = Mock.mock({
  'list|100': [{
    'id|+1': 1,
    'patientId|1-50': 1,
    'doctorId|1-30': 1,
    'departmentId|1-8': 1,
    'registrationDate': '@date',
    'registrationTime|1': ['08:00-08:30', '08:30-09:00', '09:00-09:30', '09:30-10:00', '10:00-10:30', '14:00-14:30', '14:30-15:00'],
    'status|1': [0, 1, 2, 3],
    'fee|10-200': 50,
    'createTime': '@datetime'
  }]
}).list.map((item: any) => {
  const patient = patients.find(p => p.id === item.patientId)
  const doctor = doctors.find(d => d.id === item.doctorId)
  const dept = departments.find(d => d.id === item.departmentId)
  item.patientName = patient?.name || '未知患者'
  item.doctorName = doctor?.name || '未知医生'
  item.departmentName = dept?.name || '未知科室'
  return item
})

// 病历数据
const medicalRecords = Mock.mock({
  'list|80': [{
    'id|+1': 1,
    'patientId|1-50': 1,
    'doctorId|1-30': 1,
    'diagnosis': '@csentence(5, 20)',
    'prescription': '@csentence(10, 50)',
    'createTime': '@datetime'
  }]
}).list.map((item: any) => {
  const patient = patients.find(p => p.id === item.patientId)
  const doctor = doctors.find(d => d.id === item.doctorId)
  const dept = departments.find(d => d.id === doctor?.departmentId)
  item.patientName = patient?.name || '未知患者'
  item.doctorName = doctor?.name || '未知医生'
  item.departmentName = dept?.name || '未知科室'
  return item
})

// 角色数据
const roles = [
  { id: 1, name: '超级管理员', code: 'admin', description: '拥有所有权限', permissions: ['*'], createTime: '2024-01-01 00:00:00' },
  { id: 2, name: '医生', code: 'doctor', description: '医生角色', permissions: ['patient', 'medical-record', 'registration'], createTime: '2024-01-01 00:00:00' },
  { id: 3, name: '护士', code: 'nurse', description: '护士角色', permissions: ['patient', 'registration'], createTime: '2024-01-01 00:00:00' },
  { id: 4, name: '财务', code: 'finance', description: '财务角色', permissions: ['registration'], createTime: '2024-01-01 00:00:00' }
]

// 权限数据
const permissions = [
  { id: 1, name: '患者管理', code: 'patient', type: 'menu', parentId: 0, path: '/patient', icon: 'User', sort: 1 },
  { id: 2, name: '医生管理', code: 'doctor', type: 'menu', parentId: 0, path: '/doctor', icon: 'Avatar', sort: 2 },
  { id: 3, name: '科室管理', code: 'department', type: 'menu', parentId: 0, path: '/department', icon: 'OfficeBuilding', sort: 3 },
  { id: 4, name: '挂号管理', code: 'registration', type: 'menu', parentId: 0, path: '/registration', icon: 'Tickets', sort: 4 },
  { id: 5, name: '病历管理', code: 'medical-record', type: 'menu', parentId: 0, path: '/medical-record', icon: 'Document', sort: 5 },
  { id: 6, name: '字幕工具', code: 'subtitle', type: 'menu', parentId: 0, path: '/subtitle', icon: 'VideoCamera', sort: 6 },
  { id: 7, name: '客服管理', code: 'customer', type: 'menu', parentId: 0, path: '/customer', icon: 'Service', sort: 7 },
  { id: 8, name: '患者登记', code: 'registration-form', type: 'menu', parentId: 0, path: '/registration-form', icon: 'EditPen', sort: 8 },
  { id: 9, name: '用户管理', code: 'user', type: 'menu', parentId: 0, path: '/system/user', icon: 'UserFilled', sort: 9 },
  { id: 10, name: '角色管理', code: 'role', type: 'menu', parentId: 0, path: '/system/role', icon: 'Stamp', sort: 10 },
  { id: 11, name: '权限管理', code: 'permission', type: 'menu', parentId: 0, path: '/system/permission', icon: 'Key', sort: 11 },
  { id: 12, name: '排班管理', code: 'schedule', type: 'menu', parentId: 0, path: '/schedule', icon: 'Calendar', sort: 12 },
  { id: 13, name: '药品管理', code: 'medicine', type: 'menu', parentId: 0, path: '/medicine', icon: 'FirstAidKit', sort: 13 },
  { id: 14, name: '收费管理', code: 'billing', type: 'menu', parentId: 0, path: '/billing', icon: 'Money', sort: 14 }
]

// 模拟延迟
const delay = (time: number = 200) => new Promise(resolve => setTimeout(resolve, time))

export default {
  // 登录
  async login(data: { username: string; password: string }) {
    await delay()
    const user = users.find(u => u.username === data.username && u.password === data.password)
    if (user) {
      return {
        code: 200,
        message: '登录成功',
        data: {
          token: Random.guid(),
          user: { ...user, password: undefined }
        }
      }
    }
    return { code: 401, message: '用户名或密码错误', data: null }
  },

  // 获取用户信息
  async getUserInfo(token: string) {
    await delay()
    return {
      code: 200,
      message: '成功',
      data: users[0]
    }
  },

  // 患者列表
  async getPatientList(params: { page: number; pageSize: number; keyword?: string }) {
    await delay()
    let list = [...patients]
    if (params.keyword) {
      list = list.filter((p: any) => p.name.includes(params.keyword!) || p.phone.includes(params.keyword!))
    }
    const start = (params.page - 1) * params.pageSize
    const pageList = list.slice(start, start + params.pageSize)
    return {
      code: 200,
      message: '成功',
      data: {
        list: pageList,
        total: list.length,
        page: params.page,
        pageSize: params.pageSize
      }
    }
  },

  // 添加患者
  async addPatient(data: any) {
    await delay()
    const newPatient = {
      id: patients.length + 1,
      ...data,
      createTime: Random.datetime()
    }
    patients.push(newPatient as any)
    return { code: 200, message: '添加成功', data: newPatient }
  },

  // 更新患者
  async updatePatient(data: any) {
    await delay()
    const index = patients.findIndex(p => p.id === data.id)
    if (index > -1) {
      patients[index] = { ...patients[index], ...data }
      return { code: 200, message: '更新成功', data: patients[index] }
    }
    return { code: 404, message: '患者不存在', data: null }
  },

  // 删除患者
  async deletePatient(id: number) {
    await delay()
    const index = patients.findIndex(p => p.id === id)
    if (index > -1) {
      patients.splice(index, 1)
      return { code: 200, message: '删除成功', data: null }
    }
    return { code: 404, message: '患者不存在', data: null }
  },

  // 医生列表
  async getDoctorList(params: { page: number; pageSize: number; keyword?: string }) {
    await delay()
    let list = [...doctors]
    if (params.keyword) {
      list = list.filter((d: any) => d.name.includes(params.keyword!))
    }
    const start = (params.page - 1) * params.pageSize
    const pageList = list.slice(start, start + params.pageSize)
    return {
      code: 200,
      message: '成功',
      data: {
        list: pageList,
        total: list.length,
        page: params.page,
        pageSize: params.pageSize
      }
    }
  },

  // 添加医生
  async addDoctor(data: any) {
    await delay()
    const newDoctor = {
      id: doctors.length + 1,
      ...data,
      departmentName: departments.find(d => d.id === data.departmentId)?.name || '',
      createTime: Random.datetime()
    }
    doctors.push(newDoctor as any)
    return { code: 200, message: '添加成功', data: newDoctor }
  },

  // 更新医生
  async updateDoctor(data: any) {
    await delay()
    const index = doctors.findIndex(d => d.id === data.id)
    if (index > -1) {
      doctors[index] = {
        ...doctors[index],
        ...data,
        departmentName: departments.find(d => d.id === data.departmentId)?.name || ''
      }
      return { code: 200, message: '更新成功', data: doctors[index] }
    }
    return { code: 404, message: '医生不存在', data: null }
  },

  // 删除医生
  async deleteDoctor(id: number) {
    await delay()
    const index = doctors.findIndex(d => d.id === id)
    if (index > -1) {
      doctors.splice(index, 1)
      return { code: 200, message: '删除成功', data: null }
    }
    return { code: 404, message: '医生不存在', data: null }
  },

  // 科室列表
  async getDepartmentList(params: { page: number; pageSize: number; keyword?: string }) {
    await delay()
    let list = [...departments]
    if (params.keyword) {
      list = list.filter((d: any) => d.name.includes(params.keyword!))
    }
    const start = (params.page - 1) * params.pageSize
    const pageList = list.slice(start, start + params.pageSize)
    return {
      code: 200,
      message: '成功',
      data: {
        list: pageList,
        total: list.length,
        page: params.page,
        pageSize: params.pageSize
      }
    }
  },

  // 所有科室（下拉用）
  async getAllDepartments() {
    await delay()
    return { code: 200, message: '成功', data: departments }
  },

  // 添加科室
  async addDepartment(data: any) {
    await delay()
    const newDept = {
      id: departments.length + 1,
      ...data,
      createTime: Random.datetime()
    }
    departments.push(newDept as any)
    return { code: 200, message: '添加成功', data: newDept }
  },

  // 更新科室
  async updateDepartment(data: any) {
    await delay()
    const index = departments.findIndex(d => d.id === data.id)
    if (index > -1) {
      departments[index] = { ...departments[index], ...data }
      return { code: 200, message: '更新成功', data: departments[index] }
    }
    return { code: 404, message: '科室不存在', data: null }
  },

  // 删除科室
  async deleteDepartment(id: number) {
    await delay()
    const index = departments.findIndex(d => d.id === id)
    if (index > -1) {
      departments.splice(index, 1)
      return { code: 200, message: '删除成功', data: null }
    }
    return { code: 404, message: '科室不存在', data: null }
  },

  // 挂号列表
  async getRegistrationList(params: { page: number; pageSize: number; keyword?: string }) {
    await delay()
    let list = [...registrations]
    if (params.keyword) {
      list = list.filter((r: any) =>
        r.patientName.includes(params.keyword!) ||
        r.doctorName.includes(params.keyword!) ||
        r.departmentName.includes(params.keyword!)
      )
    }
    const start = (params.page - 1) * params.pageSize
    const pageList = list.slice(start, start + params.pageSize)
    return {
      code: 200,
      message: '成功',
      data: {
        list: pageList,
        total: list.length,
        page: params.page,
        pageSize: params.pageSize
      }
    }
  },

  // 添加挂号
  async addRegistration(data: any) {
    await delay()
    const patient = patients.find(p => p.id === data.patientId)
    const doctor = doctors.find(d => d.id === data.doctorId)
    const dept = departments.find(d => d.id === data.departmentId)
    const newReg = {
      id: registrations.length + 1,
      ...data,
      patientName: patient?.name || '',
      doctorName: doctor?.name || '',
      departmentName: dept?.name || '',
      createTime: Random.datetime()
    }
    registrations.push(newReg as any)
    return { code: 200, message: '添加成功', data: newReg }
  },

  // 更新挂号
  async updateRegistration(data: any) {
    await delay()
    const index = registrations.findIndex(r => r.id === data.id)
    if (index > -1) {
      const patient = patients.find(p => p.id === data.patientId)
      const doctor = doctors.find(d => d.id === data.doctorId)
      const dept = departments.find(d => d.id === data.departmentId)
      registrations[index] = {
        ...registrations[index],
        ...data,
        patientName: patient?.name || '',
        doctorName: doctor?.name || '',
        departmentName: dept?.name || ''
      }
      return { code: 200, message: '更新成功', data: registrations[index] }
    }
    return { code: 404, message: '挂号不存在', data: null }
  },

  // 删除挂号
  async deleteRegistration(id: number) {
    await delay()
    const index = registrations.findIndex(r => r.id === id)
    if (index > -1) {
      registrations.splice(index, 1)
      return { code: 200, message: '删除成功', data: null }
    }
    return { code: 404, message: '挂号不存在', data: null }
  },

  // 病历列表
  async getMedicalRecordList(params: { page: number; pageSize: number; keyword?: string }) {
    await delay()
    let list = [...medicalRecords]
    if (params.keyword) {
      list = list.filter((m: any) =>
        m.patientName.includes(params.keyword!) ||
        m.doctorName.includes(params.keyword!) ||
        m.diagnosis.includes(params.keyword!)
      )
    }
    const start = (params.page - 1) * params.pageSize
    const pageList = list.slice(start, start + params.pageSize)
    return {
      code: 200,
      message: '成功',
      data: {
        list: pageList,
        total: list.length,
        page: params.page,
        pageSize: params.pageSize
      }
    }
  },

  // 添加病历
  async addMedicalRecord(data: any) {
    await delay()
    const patient = patients.find(p => p.id === data.patientId)
    const doctor = doctors.find(d => d.id === data.doctorId)
    const dept = departments.find(d => d.id === doctor?.departmentId)
    const newRecord = {
      id: medicalRecords.length + 1,
      ...data,
      patientName: patient?.name || '',
      doctorName: doctor?.name || '',
      departmentName: dept?.name || '',
      createTime: Random.datetime()
    }
    medicalRecords.push(newRecord as any)
    return { code: 200, message: '添加成功', data: newRecord }
  },

  // 更新病历
  async updateMedicalRecord(data: any) {
    await delay()
    const index = medicalRecords.findIndex(m => m.id === data.id)
    if (index > -1) {
      const patient = patients.find(p => p.id === data.patientId)
      const doctor = doctors.find(d => d.id === data.doctorId)
      const dept = departments.find(d => d.id === doctor?.departmentId)
      medicalRecords[index] = {
        ...medicalRecords[index],
        ...data,
        patientName: patient?.name || '',
        doctorName: doctor?.name || '',
        departmentName: dept?.name || ''
      }
      return { code: 200, message: '更新成功', data: medicalRecords[index] }
    }
    return { code: 404, message: '病历不存在', data: null }
  },

  // 删除病历
  async deleteMedicalRecord(id: number) {
    await delay()
    const index = medicalRecords.findIndex(m => m.id === id)
    if (index > -1) {
      medicalRecords.splice(index, 1)
      return { code: 200, message: '删除成功', data: null }
    }
    return { code: 404, message: '病历不存在', data: null }
  },

  // 角色列表
  async getRoleList(params: { page: number; pageSize: number; keyword?: string }) {
    await delay()
    let list = [...roles]
    if (params.keyword) {
      list = list.filter((r: any) => r.name.includes(params.keyword!) || r.code.includes(params.keyword!))
    }
    const start = (params.page - 1) * params.pageSize
    const pageList = list.slice(start, start + params.pageSize)
    return {
      code: 200,
      message: '成功',
      data: {
        list: pageList,
        total: list.length,
        page: params.page,
        pageSize: params.pageSize
      }
    }
  },

  // 所有角色（下拉用）
  async getAllRoles() {
    await delay()
    return { code: 200, message: '成功', data: roles }
  },

  // 添加角色
  async addRole(data: any) {
    await delay()
    const newRole = {
      id: roles.length + 1,
      ...data,
      createTime: Random.datetime()
    }
    roles.push(newRole as any)
    return { code: 200, message: '添加成功', data: newRole }
  },

  // 更新角色
  async updateRole(data: any) {
    await delay()
    const index = roles.findIndex(r => r.id === data.id)
    if (index > -1) {
      roles[index] = { ...roles[index], ...data }
      return { code: 200, message: '更新成功', data: roles[index] }
    }
    return { code: 404, message: '角色不存在', data: null }
  },

  // 删除角色
  async deleteRole(id: number) {
    await delay()
    const index = roles.findIndex(r => r.id === id)
    if (index > -1) {
      roles.splice(index, 1)
      return { code: 200, message: '删除成功', data: null }
    }
    return { code: 404, message: '角色不存在', data: null }
  },

  // 权限列表
  async getPermissionList() {
    await delay()
    return { code: 200, message: '成功', data: permissions }
  },

  // 所有权限（下拉用）
  async getAllPermissions() {
    await delay()
    return { code: 200, message: '成功', data: permissions }
  },

  // 用户列表
  async getUserList(params: { page: number; pageSize: number; keyword?: string }) {
    await delay()
    let list = [...users]
    if (params.keyword) {
      list = list.filter((u: any) => u.username.includes(params.keyword!) || u.name.includes(params.keyword!))
    }
    const start = (params.page - 1) * params.pageSize
    const pageList = list.slice(start, start + params.pageSize)
    return {
      code: 200,
      message: '成功',
      data: {
        list: pageList,
        total: list.length,
        page: params.page,
        pageSize: params.pageSize
      }
    }
  },

  // 获取菜单
  async getMenus(role: string) {
    await delay()
    const allMenus = [
      { path: '/dashboard', name: '首页', icon: 'HomeFilled' },
      { path: '/registration-form', name: '患者登记', icon: 'EditPen' },
      { path: '/customer', name: '客服管理', icon: 'Service' },
      { path: '/patient', name: '患者管理', icon: 'User' },
      { path: '/doctor', name: '医生管理', icon: 'Avatar' },
      { path: '/department', name: '科室管理', icon: 'OfficeBuilding' },
      { path: '/registration', name: '挂号管理', icon: 'Tickets' },
      { path: '/medical-record', name: '病历管理', icon: 'Document' },
      { path: '/schedule', name: '排班管理', icon: 'Calendar' },
      { path: '/medicine', name: '药品管理', icon: 'FirstAidKit' },
      { path: '/billing', name: '收费管理', icon: 'Money' },
      { path: '/hospitalization', name: '住院管理', icon: 'House' },
      { path: '/checkup', name: '体检管理', icon: 'DocumentChecked' },
      { path: '/message', name: '消息中心', icon: 'Bell' },
      { path: '/subtitle', name: '字幕工具', icon: 'VideoCamera' },
      {
        path: '/system',
        name: '系统管理',
        icon: 'Setting',
        children: [
          { path: '/system/user', name: '用户管理', icon: 'UserFilled' },
          { path: '/system/role', name: '角色管理', icon: 'Stamp' },
          { path: '/system/permission', name: '权限管理', icon: 'Key' }
        ]
      }
    ]

    if (role === 'admin') {
      return { code: 200, message: '成功', data: allMenus }
    }

    const rolePermissions = users.find(u => u.role === role)?.permissions || []
    if (rolePermissions.includes('*')) {
      return { code: 200, message: '成功', data: allMenus }
    }

    const filterMenus = (menus: any[]) => {
      return menus.filter(menu => {
        if (menu.children) {
          menu.children = filterMenus(menu.children)
          return menu.children.length > 0
        }
        const menuCode = menu.path.replace('/', '').replace('/system/', '')
        return rolePermissions.includes(menuCode) || menu.path === '/dashboard'
      })
    }

    return { code: 200, message: '成功', data: filterMenus(allMenus) }
  },

  // 添加用户
  async addUser(data: any) {
    await delay()
    const newUser = {
      id: users.length + 1,
      ...data,
      avatar: data.avatar || 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png'
    }
    users.push(newUser as any)
    return { code: 200, message: '添加成功', data: { ...newUser, password: undefined } }
  },

  // 更新用户
  async updateUser(data: any) {
    await delay()
    const index = users.findIndex(u => u.id === data.id)
    if (index > -1) {
      users[index] = { ...users[index], ...data }
      return { code: 200, message: '更新成功', data: { ...users[index], password: undefined } }
    }
    return { code: 404, message: '用户不存在', data: null }
  },

  // 删除用户
  async deleteUser(id: number) {
    await delay()
    const index = users.findIndex(u => u.id === id)
    if (index > -1) {
      users.splice(index, 1)
      return { code: 200, message: '删除成功', data: null }
    }
    return { code: 404, message: '用户不存在', data: null }
  },

  // 添加权限
  async addPermission(data: any) {
    await delay()
    const newPermission = {
      id: permissions.length + 1,
      ...data
    }
    permissions.push(newPermission as any)
    return { code: 200, message: '添加成功', data: newPermission }
  },

  // 更新权限
  async updatePermission(data: any) {
    await delay()
    const index = permissions.findIndex(p => p.id === data.id)
    if (index > -1) {
      permissions[index] = { ...permissions[index], ...data }
      return { code: 200, message: '更新成功', data: permissions[index] }
    }
    return { code: 404, message: '权限不存在', data: null }
  },

  // 删除权限
  async deletePermission(id: number) {
    await delay()
    const index = permissions.findIndex(p => p.id === id)
    if (index > -1) {
      permissions.splice(index, 1)
      return { code: 200, message: '删除成功', data: null }
    }
    return { code: 404, message: '权限不存在', data: null }
  }
}
