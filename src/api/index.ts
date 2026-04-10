import mockApi from '@/mock'

// 统一响应类型
interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

// 登录
export const login = (data: { username: string; password: string }) =>
  mockApi.login(data) as Promise<ApiResponse>

// 获取用户信息
export const getUserInfo = (token: string) =>
  mockApi.getUserInfo(token) as Promise<ApiResponse>

// 获取菜单
export const getMenus = (role: string) =>
  mockApi.getMenus(role) as Promise<ApiResponse>

// 患者相关
export const getPatientList = (params: { page: number; pageSize: number; keyword?: string }) =>
  mockApi.getPatientList(params) as Promise<ApiResponse>

export const addPatient = (data: any) =>
  mockApi.addPatient(data) as Promise<ApiResponse>

export const updatePatient = (data: any) =>
  mockApi.updatePatient(data) as Promise<ApiResponse>

export const deletePatient = (id: number) =>
  mockApi.deletePatient(id) as Promise<ApiResponse>

// 医生相关
export const getDoctorList = (params: { page: number; pageSize: number; keyword?: string }) =>
  mockApi.getDoctorList(params) as Promise<ApiResponse>

export const addDoctor = (data: any) =>
  mockApi.addDoctor(data) as Promise<ApiResponse>

export const updateDoctor = (data: any) =>
  mockApi.updateDoctor(data) as Promise<ApiResponse>

export const deleteDoctor = (id: number) =>
  mockApi.deleteDoctor(id) as Promise<ApiResponse>

// 科室相关
export const getDepartmentList = (params: { page: number; pageSize: number; keyword?: string }) =>
  mockApi.getDepartmentList(params) as Promise<ApiResponse>

export const getAllDepartments = () =>
  mockApi.getAllDepartments() as Promise<ApiResponse>

export const addDepartment = (data: any) =>
  mockApi.addDepartment(data) as Promise<ApiResponse>

export const updateDepartment = (data: any) =>
  mockApi.updateDepartment(data) as Promise<ApiResponse>

export const deleteDepartment = (id: number) =>
  mockApi.deleteDepartment(id) as Promise<ApiResponse>

// 挂号相关
export const getRegistrationList = (params: { page: number; pageSize: number; keyword?: string }) =>
  mockApi.getRegistrationList(params) as Promise<ApiResponse>

export const addRegistration = (data: any) =>
  mockApi.addRegistration(data) as Promise<ApiResponse>

export const updateRegistration = (data: any) =>
  mockApi.updateRegistration(data) as Promise<ApiResponse>

export const deleteRegistration = (id: number) =>
  mockApi.deleteRegistration(id) as Promise<ApiResponse>

// 病历相关
export const getMedicalRecordList = (params: { page: number; pageSize: number; keyword?: string }) =>
  mockApi.getMedicalRecordList(params) as Promise<ApiResponse>

export const addMedicalRecord = (data: any) =>
  mockApi.addMedicalRecord(data) as Promise<ApiResponse>

export const updateMedicalRecord = (data: any) =>
  mockApi.updateMedicalRecord(data) as Promise<ApiResponse>

export const deleteMedicalRecord = (id: number) =>
  mockApi.deleteMedicalRecord(id) as Promise<ApiResponse>

// 角色相关
export const getRoleList = (params: { page: number; pageSize: number; keyword?: string }) =>
  mockApi.getRoleList(params) as Promise<ApiResponse>

export const getAllRoles = () =>
  mockApi.getAllRoles() as Promise<ApiResponse>

export const addRole = (data: any) =>
  mockApi.addRole(data) as Promise<ApiResponse>

export const updateRole = (data: any) =>
  mockApi.updateRole(data) as Promise<ApiResponse>

export const deleteRole = (id: number) =>
  mockApi.deleteRole(id) as Promise<ApiResponse>

// 权限相关
export const getPermissionList = () =>
  mockApi.getPermissionList() as Promise<ApiResponse>

export const getAllPermissions = () =>
  mockApi.getAllPermissions() as Promise<ApiResponse>

// 用户相关
export const getUserList = (params: { page: number; pageSize: number; keyword?: string }) =>
  mockApi.getUserList(params) as Promise<ApiResponse>

export const addUser = (data: any) =>
  mockApi.addUser(data) as Promise<ApiResponse>

export const updateUser = (data: any) =>
  mockApi.updateUser(data) as Promise<ApiResponse>

export const deleteUser = (id: number) =>
  mockApi.deleteUser(id) as Promise<ApiResponse>

// 权限管理相关
export const addPermission = (data: any) =>
  mockApi.addPermission(data) as Promise<ApiResponse>

export const updatePermission = (data: any) =>
  mockApi.updatePermission(data) as Promise<ApiResponse>

export const deletePermission = (id: number) =>
  mockApi.deletePermission(id) as Promise<ApiResponse>
