# 知阅图书管理系统

知阅是一个基于 FastAPI、Vue 3 和 MySQL 8 的前后端分离图书管理系统。项目围绕图书馆藏、读者账号和借阅记录组织业务，支持读者申请借阅、管理员审批借出及确认归还，并提供按角色划分的数据统计页面。

## 目录

- [功能说明](#功能说明)
- [技术栈](#技术栈)
- [项目结构](#项目结构)
- [本地开发](#本地开发)
- [配置说明](#配置说明)
- [业务规则](#业务规则)
- [接口约定](#接口约定)
- [测试与构建](#测试与构建)
- [部署说明](#部署说明)
- [开发约定](#开发约定)
- [常见问题](#常见问题)

## 功能说明

| 模块     | 管理员                                       | 读者                                   |
| -------- | -------------------------------------------- | -------------------------------------- |
| 首页统计 | 查看全馆统计、借阅趋势、馆藏分类和归还提醒   | 查看个人借阅统计、阅读分类和归还提醒   |
| 图书馆藏 | 搜索、新增、编辑、删除或下架图书，上传封面   | 搜索图书、筛选分类、查看详情、申请借阅 |
| 分类管理 | 创建、编辑和删除分类                         | 通过分类筛选图书                       |
| 读者管理 | 创建、编辑、启停账号，重置读者密码           | 不开放访问                             |
| 借阅管理 | 审批、驳回申请，确认借出和归还，筛选逾期记录 | 查看本人记录、取消本人待审批申请       |
| 个人中心 | 修改本人资料和密码                           | 修改本人资料和密码                     |

系统不开放自主注册，读者账号由管理员创建。当前不包含预约、续借、罚金、公告、数据导出和实体图书条码管理。

## 技术栈

| 层级       | 技术                     | 用途                                    |
| ---------- | ------------------------ | --------------------------------------- |
| 后端       | FastAPI、Uvicorn         | HTTP 接口、参数校验、接口文档和应用运行 |
| 数据访问   | SQLAlchemy、PyMySQL      | ORM、数据库连接和事务处理               |
| 认证       | PyJWT                    | JWT 登录认证和服务端权限校验            |
| 配置       | pydantic-settings        | 环境变量与 `.env` 配置读取              |
| 文件处理   | Pillow、python-multipart | 封面接收、图像校验和重新编码            |
| 前端       | Vue 3、Vue Router、Pinia | 页面渲染、路由和登录状态管理            |
| 界面与图表 | Element Plus、ECharts    | 交互组件与统计图表                      |
| 网络请求   | Axios                    | 接口请求、认证头和统一错误处理          |
| 数据库     | MySQL 8                  | 业务数据持久化                          |
| 构建与测试 | Vite、pytest、HTTPX      | 前端构建和后端集成测试                  |

后端依赖范围见 [requirements.txt](backend/requirements.txt)，前端依赖及锁定版本见 [package.json](frontend/package.json) 和 [package-lock.json](frontend/package-lock.json)。

## 项目结构

```text
library-management/
├── backend/
│   ├── app/
│   │   ├── config.py          # 配置读取及项目资源路径
│   │   ├── database.py        # 数据库引擎和请求级会话
│   │   ├── models.py          # 用户、分类、图书和借阅模型
│   │   ├── schemas.py         # 请求结构和字段校验
│   │   ├── auth.py            # JWT 认证及角色校验
│   │   ├── routes.py          # 业务接口
│   │   ├── services.py        # 借阅状态转换及库存事务
│   │   └── statistics.py      # 首页统计聚合
│   ├── scripts/
│   │   ├── init_db.py         # 数据库初始化入口
│   │   └── generate_seed.py   # 初始数据 SQL 生成工具
│   ├── sql/
│   │   ├── schema.sql         # 建库建表脚本
│   │   └── seed.sql           # 初始数据脚本
│   ├── tests/                # MySQL 集成及并发测试
│   ├── .env.example          # 环境变量示例
│   ├── requirements.txt      # Python 依赖
│   ├── test_main.http        # 手动接口调试示例
│   └── main.py               # FastAPI 应用入口
├── frontend/
│   ├── public/               # 公共静态资源
│   ├── src/
│   │   ├── components/       # 公共组件
│   │   ├── stores/           # 登录状态管理
│   │   ├── views/            # 业务页面
│   │   ├── api.js            # Axios 实例和拦截器
│   │   ├── router.js         # 路由及角色守卫
│   │   ├── App.vue           # 应用主布局
│   │   └── style.css         # 全局样式和响应式布局
│   ├── package.json
│   └── vite.config.js        # 开发代理和构建配置
├── uploads/                  # 上传文件目录
├── docs/                     # 页面截图和验收记录
└── README.md
```

## 本地开发

### 环境要求

- Python 3.10 或更高版本，已使用 Python 3.12 验证。
- Node.js 22.12 或更高版本，已使用 Node.js 24 验证。
- MySQL 8，客户端能够访问配置的数据库地址。
- npm，用于安装前端依赖和运行 Vite。

以下命令使用 Windows PowerShell，均注明执行目录。Linux 或 macOS 使用虚拟环境中的 `bin/python` 替换 `Scripts/python.exe`，并采用对应的文件复制命令。

### 1. 安装后端依赖

在项目根目录执行：

```powershell
python -m venv backend/.venv
backend/.venv/Scripts/python.exe -m pip install -r backend/requirements.txt
Copy-Item backend/.env.example backend/.env
```

已有 `backend/.env` 时保留现有配置，无需再次复制。

### 2. 配置数据库

编辑 `backend/.env`，当前数据库连接配置为：

```dotenv
MYSQL_HOST=10.80.31.1
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=
MYSQL_DATABASE=library_management
```

`MYSQL_PASSWORD=` 表示空密码。初始化账号需要具备建库、建表及读写权限。后端从 `backend/.env` 加载配置，同名进程环境变量具有更高优先级。

### 3. 初始化数据库

在项目根目录执行：

```powershell
backend/.venv/Scripts/python.exe backend/scripts/init_db.py
```

初始化脚本创建 `library_management` 数据库及缺失的业务表。仅在 `users`、`categories`、`books` 和 `loans` 四张表均为空时导入初始数据；检测到已有业务记录时停止导入。后端启动不会自动建表或导入数据。当前初始化脚本固定使用 `library_management` 库名。

初始数据包含 1 个管理员、10 个读者、8 个分类、30 种图书和 36 条借阅记录。每种图书共 5 册，可借库存按在借记录计算。借阅日期相对于导入时间生成，覆盖待审批、借阅中、已归还、已驳回、已取消及逾期场景。出版信息与 ISBN 用于功能测试。

也可以在 MySQL 客户端中依次导入 [schema.sql](backend/sql/schema.sql) 和 [seed.sql](backend/sql/seed.sql)。`seed.sql` 仅用于空表，不支持重复导入。

### 4. 启动后端

在项目根目录打开终端，执行：

```powershell
Set-Location backend
.venv/Scripts/python.exe -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

| 地址                                               | 说明                           |
| -------------------------------------------------- | ------------------------------ |
| [Swagger UI](http://127.0.0.1:8000/docs)           | 查看接口结构并调试请求         |
| [OpenAPI JSON](http://127.0.0.1:8000/openapi.json) | 获取接口定义                   |
| [健康检查](http://127.0.0.1:8000/api/health)       | 检查数据库连接及用户表是否就绪 |

### 5. 启动前端

在项目根目录另开终端，执行：

```powershell
Set-Location frontend
npm ci --cache .npm-cache
npm run dev
```

访问 [本地系统](http://127.0.0.1:5173)。开发服务器将 `/api` 和 `/uploads` 请求转发到 `http://127.0.0.1:8000`。

### 初始账号

| 角色   | 账号                     | 密码     |
| ------ | ------------------------ | -------- |
| 管理员 | `admin`                  | `123456` |
| 读者   | `reader01` 至 `reader10` | `123456` |

管理员创建读者或重置读者密码时，默认密码为 `123456`。当前实现按项目约定明文存储用户密码。

## 配置说明

| 环境变量           | 默认值                                           | 说明                               |
| ------------------ | ------------------------------------------------ | ---------------------------------- |
| `MYSQL_HOST`       | `10.80.31.1`                                     | MySQL 地址                         |
| `MYSQL_PORT`       | `3306`                                           | MySQL 端口                         |
| `MYSQL_USER`       | `root`                                           | 数据库用户名                       |
| `MYSQL_PASSWORD`   | 空字符串                                         | 数据库密码                         |
| `MYSQL_DATABASE`   | `library_management`                             | 应用数据库名                       |
| `JWT_SECRET`       | 见 `backend/.env.example`                        | JWT 签名密钥                       |
| `JWT_EXPIRE_HOURS` | `8`                                              | 登录令牌有效时长，单位为小时       |
| `CORS_ORIGINS`     | `http://localhost:5173`、`http://127.0.0.1:5173` | 允许的跨域来源，使用 JSON 数组配置 |

上传目录由项目根路径确定，不依赖启动时的工作目录。封面保存到 `uploads`，数据库记录 `/uploads/<文件名>` 相对访问路径，由 FastAPI 提供静态访问。

## 业务规则

### 借阅与状态转换

- 每位读者最多同时占用 5 个名额，待审批和借阅中的记录均计入。
- 同一读者对同一书目不能同时存在多条待审批或借阅中记录。
- 提交申请不扣库存；管理员确认借出时扣减库存，并从确认时间起计算 30 天借期。
- 库存不足、图书下架或读者停用时不能确认借出，原申请保留待审批状态。
- 读者只能取消自己的待审批申请，管理员负责驳回、确认借出和确认归还。
- 确认归还后恢复库存；重复审批或重复归还不会再次修改库存。
- 逾期由当前时间与应还时间动态计算，仅作提示，不收取罚金，也不额外禁止申请。

| 当前状态             | 操作                   | 执行角色 | 目标状态              |
| -------------------- | ---------------------- | -------- | --------------------- |
| `pending`（待审批）  | `approve`              | 管理员   | `borrowed`（借阅中）  |
| `pending`（待审批）  | `reject`，必须填写原因 | 管理员   | `rejected`（已驳回）  |
| `pending`（待审批）  | `cancel`               | 申请人   | `cancelled`（已取消） |
| `borrowed`（借阅中） | `return`               | 管理员   | `returned`（已归还）  |

已归还、已驳回及已取消的记录保留为历史，读者可以重新申请同一书目。

### 库存与关联数据

图书按书目维护总册数及可借册数，不区分单册条码。总册数不得小于当前在借册数。有借阅历史的图书执行删除操作时改为下架，无历史记录时删除书目；已被图书引用的分类不能删除。

数据库连接使用 `READ COMMITTED` 隔离级别。借阅服务按读者、图书、借阅记录的顺序加行锁，在事务内重新校验名额、状态和库存，提交时同步更新业务数据。

停用账号不能登录或提交新申请，已签发令牌在后续认证时也会被拒绝。管理员仍可为停用读者办理归还。

### 封面上传

封面支持 JPEG、PNG 和 WebP，单文件最大 5 MB。后端校验实际图像格式和分辨率，重新编码后使用唯一文件名保存。未上传封面时，前端显示本地装帧占位样式。

## 接口约定

所有业务接口使用 `/api` 前缀。除登录和健康检查外，接口需要携带认证头：

```http
Authorization: Bearer <token>
```

### 接口分组

下表中的路径均包含完整前缀；请求字段及权限以 [Swagger UI](http://127.0.0.1:8000/docs) 为准。

| 方法                   | 路径                                      | 说明                                |
| ---------------------- | ----------------------------------------- | ----------------------------------- |
| `POST`                 | `/api/auth/login`                         | 登录，返回令牌与用户资料            |
| `GET`                  | `/api/auth/me`                            | 获取当前用户资料                    |
| `PUT`                  | `/api/auth/profile`、`/api/auth/password` | 修改本人资料或密码                  |
| `GET`、`POST`          | `/api/users`                              | 查询或创建读者                      |
| `PUT`                  | `/api/users/{id}`                         | 编辑读者资料及启停状态              |
| `POST`                 | `/api/users/{id}/reset-password`          | 重置读者密码                        |
| `GET`、`POST`          | `/api/categories`                         | 查询或创建分类                      |
| `PUT`、`DELETE`        | `/api/categories/{id}`                    | 编辑或删除分类                      |
| `GET`、`POST`          | `/api/books`                              | 查询或创建图书                      |
| `GET`、`PUT`、`DELETE` | `/api/books/{id}`                         | 获取详情、编辑或删除图书            |
| `GET`、`POST`          | `/api/loans`                              | 查询借阅记录或提交申请              |
| `POST`                 | `/api/loans/{id}/actions`                 | 执行借阅状态转换                    |
| `GET`                  | `/api/statistics`                         | 获取当前角色可见的首页统计          |
| `POST`                 | `/api/uploads`                            | 上传封面，multipart 字段名为 `file` |
| `GET`                  | `/api/health`                             | 检查数据库就绪状态                  |

### 分页与筛选

图书、读者和借阅列表支持 `page`、`page_size` 分页，页码从 1 开始。列表响应结构如下：

```json
{
  "items": [],
  "total": 0,
  "page": 1,
  "page_size": 10
}
```

关键词参数为 `q`。图书列表支持 `category_id` 和管理员使用的 `active` 筛选；借阅列表支持 `status` 与 `overdue` 筛选。读者请求始终由后端限制为本人记录。

### 错误响应

接口使用 HTTP 状态码表示失败原因，响应体通过 `detail` 返回中文提示：

```json
{
  "detail": "库存不足，申请仍保留待审批状态"
}
```

| 状态码 | 含义                               |
| ------ | ---------------------------------- |
| `400`  | 请求不符合业务要求                 |
| `401`  | 登录失败、令牌失效或账号已停用     |
| `403`  | 无操作权限，或登录账号被停用       |
| `404`  | 记录不存在或对当前角色不可见       |
| `409`  | 唯一约束、库存、借阅名额或状态冲突 |
| `422`  | 请求字段校验失败                   |
| `503`  | 数据库连接或查询不可用             |

手动调试示例见 [test_main.http](backend/test_main.http)。

## 测试与构建

### 后端测试

在项目根目录执行：

```powershell
backend/.venv/Scripts/python.exe -m pytest backend/tests -q
```

集成测试使用配置的真实 MySQL，自动创建 `library_test_<随机值>` 独立测试库，测试结束后删除该库。数据库账号需要具备创建及删除测试库的权限。测试数据清理不会作用于 `library_management`。

测试覆盖认证和角色权限、个人数据隔离、账号启停、资料及密码维护、分类与书目约束、借还状态流转、逾期统计、封面上传和初始 SQL 一致性。并发场景包括库存竞争、个人名额竞争、重复申请、重复归还及不同读者同时申请不同书目。

### 前端构建

在项目根目录执行：

```powershell
Set-Location frontend
npm run build
```

构建产物位于 `frontend/dist`。执行 `npm run preview` 可在本地预览构建结果；当前 Vite 配置下，预览服务继承开发服务器的后端代理，仍需启动 FastAPI。该命令仅用于本地验证，正式部署应配置独立的 Web 服务器和反向代理。

## 部署说明

后端以 Uvicorn 运行，前端构建产物由 Web 服务器托管。部署时需配置以下路径：

| 路径         | 处理方式                                      |
| ------------ | --------------------------------------------- |
| `/api`       | 反向代理到 FastAPI                            |
| `/uploads`   | 反向代理到 FastAPI 静态资源服务               |
| 其他前端路由 | 提供静态文件，未匹配文件时回退到 `index.html` |

Vue Router 使用 history 模式，需要配置页面刷新回退。Vite 中的 `server.proxy` 仅用于开发环境，不能替代部署配置。上传文件保存在根目录 `uploads`，迁移应用时需要同时保留数据库和该目录。

## 开发约定

- 后端路由负责接收请求和检查权限，借阅状态及库存事务集中在 `services.py`。
- 新增或调整请求字段时同步更新 Pydantic 结构；调整持久化字段时同步维护 ORM 模型与建表 SQL。
- 前端请求统一通过 `src/api.js`，登录状态统一由 Pinia 管理。
- 前端路由守卫用于控制页面入口，后端独立校验角色及记录归属。
- 类、函数和关键业务逻辑使用中文说明，界面提示与接口错误信息保持一致。
- `.env`、虚拟环境、前端依赖、上传文件和构建产物不纳入版本管理。

页面预览见 [管理员首页](docs/screenshots/home.png) 和 [平板布局](docs/screenshots/tablet.png)，验证情况见 [验收记录](docs/验收记录.md)。

## 常见问题

### MySQL 返回错误 1130

MySQL 未允许当前客户端来源主机连接。检查服务器端账号的来源主机限制，并为实际客户端配置对应访问权限。

### 接口返回 503

检查数据库地址、端口、账号、密码及业务表初始化情况，再调用 `/api/health`。启动日志中的连接检查失败不会自动执行初始化脚本。

### 初始化提示数据库已有业务数据

脚本检测到至少一张业务表已有记录，因此停止导入。若数据库已正确初始化，可以直接启动应用；对于部分导入或结构异常的数据库，需要先检查现有表和数据，不应直接重复导入种子 SQL。

### 前端提示网络异常

确认后端运行于 `127.0.0.1:8000`，并检查 `frontend/vite.config.js` 中的代理配置。前端 5173 端口被占用时，先释放该端口，或同步调整访问地址及跨域配置。

### PowerShell 中文输出乱码

在当前终端设置 Python 输出编码后重新运行命令：

```powershell
$env:PYTHONIOENCODING = 'utf-8'
```
