// 用户相关类型
export interface User {
  id: number
  username: string
  password: string
  name: string
  avatar: string
  role: string
  permissions: string[]
}

// 登录请求
export interface LoginRequest {
  username: string
  password: string
}

// 登录响应
export interface LoginResponse {
  token: string
  user: User
}

// 菜单项
export interface MenuItem {
  path: string
  name: string
  icon?: string
  children?: MenuItem[]
}

// 患者信息
export interface Patient {
  id: number
  name: string
  gender: string
  age: number
  phone: string
  idCard: string
  address: string
  createTime: string
}

// 医生信息
export interface Doctor {
  id: number
  name: string
  gender: string
  title: string
  departmentId: number
  departmentName: string
  phone: string
  status: number
  createTime: string
}

// 科室信息
export interface Department {
  id: number
  name: string
  description: string
  sort: number
  status: number
  createTime: string
}

// 挂号信息
export interface Registration {
  id: number
  patientId: number
  patientName: string
  doctorId: number
  doctorName: string
  departmentId: number
  departmentName: string
  registrationDate: string
  registrationTime: string
  status: number
  fee: number
  createTime: string
}

// 病历信息
export interface MedicalRecord {
  id: number
  patientId: number
  patientName: string
  doctorId: number
  doctorName: string
  departmentName: string
  diagnosis: string
  prescription: string
  createTime: string
}

// 角色信息
export interface Role {
  id: number
  name: string
  code: string
  description: string
  permissions: string[]
  createTime: string
}

// 权限信息
export interface Permission {
  id: number
  name: string
  code: string
  type: string
  parentId: number
  path: string
  icon: string
  sort: number
}

// 分页请求
export interface PageRequest {
  page: number
  pageSize: number
  keyword?: string
}

// 分页响应
export interface PageResponse<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}
