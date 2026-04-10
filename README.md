# 医疗后台管理系统

基于 Tauri + Vue 3 + TypeScript 构建的桌面端医疗管理系统。

## 功能特性

- **患者管理** - 患者信息的增删改查
- **医生管理** - 医生信息的增删改查
- **科室管理** - 科室信息的增删改查
- **挂号管理** - 挂号记录的增删改查
- **病历管理** - 病历信息的增删改查
- **字幕工具** - 视频字幕转写工具
- **用户管理** - 系统用户的增删改查
- **角色管理** - 角色权限配置
- **权限管理** - 权限的增删改查
- **标签页系统** - 多页面切换和关闭
- **角色权限控制** - 基于角色的路由和菜单权限

## 技术栈

- **前端**: Vue 3 + TypeScript + Vite
- **UI 框架**: Element Plus
- **状态管理**: Pinia
- **路由**: Vue Router
- **桌面框架**: Tauri 2.x (Rust)
- **Mock 数据**: MockJS

## 开发环境要求

- Node.js 18+
- Rust 1.70+
- Visual Studio Build Tools (Windows)

## 安装与运行

```bash
# 安装依赖
npm install

# 开发模式运行
npm run tauri dev

# 构建生产版本
npm run tauri build
```

## 测试账号

| 用户名 | 密码 | 角色 |
|--------|------|------|
| admin | 123456 | 超级管理员 |
| doctor | 123456 | 医生 |
| nurse | 123456 | 护士 |

## 项目结构

```
src/
├── views/           # 页面组件
│   ├── dashboard/   # 首页
│   ├── patient/     # 患者管理
│   ├── doctor/      # 医生管理
│   ├── department/  # 科室管理
│   ├── registration/# 挂号管理
│   ├── medical-record/ # 病历管理
│   ├── subtitle/    # 字幕工具
│   ├── system/      # 系统管理
│   ├── login/       # 登录页
│   └── layout/      # 布局组件
├── store/           # 状态管理
├── router/          # 路由配置
├── api/             # API 接口
├── mock/            # Mock 数据
├── types/           # TypeScript 类型
└── assets/          # 静态资源
```

## 推荐开发工具

- [VS Code](https://code.visualstudio.com/)
- [Vue - Official](https://marketplace.visualstudio.com/items?itemName=Vue.volar)
- [Tauri](https://marketplace.visualstudio.com/items?itemName=tauri-apps.tauri-vscode)
- [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer)

## License

MIT
