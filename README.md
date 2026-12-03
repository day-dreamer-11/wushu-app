# 武影 · 武承视界

## 视觉识别更新

已加入本地 MediaPipe Pose Landmarker（33 点人体姿态模型），支持前置摄像头和导入视频的实时骨架、左右肘膝角度与遮挡提示。前置摄像头通过 `facingMode: exact user` 强制请求；SDK、WASM 和模型均随应用提供，视频无需上传。模型使用 CPU 推理，约每 90ms 最多分析一帧。角度属于模型估计，不是专业武术评分；OpenPose 与标准动作质量评估仍未实现。视觉依赖来源为 Google MediaPipe 与 jsDelivr，版本固定为 0.10.22-rc.20250304。

## AI 动作分析

已加入“AI动作分析”按钮。浏览器先在本地提取关节角度，再通过 `POST /api/analyze` 发送结构化数据给服务器代理，服务器调用 DeepSeek Chat Completions 并返回 summary、issues、suggestions、safety。默认模型是官方当前推荐名称 `deepseek-flash`；可用 `DEEPSEEK_MODEL` 改成兼容名称。API Key 只放服务器环境变量 `DEEPSEEK_API_KEY`，不能放进 APK。APK 内的视觉分析可离线运行；要使用 DeepSeek，需要把 `server.js` 部署到 HTTPS 服务器，并把 App 的代理地址改成该服务器地址。

### 部署代理

在一台有公网 HTTPS 域名的 Node.js 服务器上，把 `app` 目录复制上去，设置 `DEEPSEEK_API_KEY`、可选的 `DEEPSEEK_MODEL=deepseek-flash` 和 `PORT`，执行 `powershell -ExecutionPolicy Bypass -File deploy.ps1`。用浏览器访问 `https://你的域名/api/health`，确认返回 `ok: true` 和 `aiConfigured: true`。然后在 App 的 AI 分析失败提示中点击“配置 AI 代理地址”，填入 `https://你的域名`。

不要把 `.env.example` 改名后打进 APK，也不要把 API Key 填到 `app.js`、`ai.js`、Android 代码或任何公开仓库。

### GitHub + Render

把工程上传到 GitHub 私有仓库，Render 选择 `New → Web Service`，连接该仓库；如果使用根目录的 `render.yaml`，Render 会自动使用 `app` 作为服务目录。首次部署时在 Render 的 Environment 中填入 `DEEPSEEK_API_KEY`，保存并重新部署。Render 会提供 `https://wuying-ai-proxy.onrender.com` 形式的 HTTPS 地址，把这个地址填入 App 的“配置 AI 代理地址”。免费实例适合测试，但长时间无请求会休眠，首次请求可能需要等待启动。

依据 ZIP 中《武承视界——基于视觉识别的武术教学平台》第 4.1 节重新开发的独立响应式 PWA。本目录不依赖原墨刀、速应用项目。

运行：在本目录执行 `npm start`，打开 http://localhost:4173 。支持手机宽度、桌面和浏览器安装。手机远程使用摄像头需部署 HTTPS；localhost 可直接使用。无需安装依赖。

已实现：课程搜索、流派筛选、收藏、文字课程进度、偏好推荐、摄像头预览、本地视频导入、练习时长日志、知识检索、本地心得、每日签到、档案编辑、学习数据导出、离线应用壳。

边界：ZIP 是商业计划与介绍材料，没有源代码、授权教学视频、OpenPose 模型权重、标准动作数据或训练数据。本版不伪造 AI 分数。实时推理、量化纠错、深度学习推荐、多人社区、账户同步、支付、3D 小武捏脸尚待开发接入。现有推荐依据兴趣规则，小武提供本地导航。本版是可运行的第一版，不是全部商业计划功能的生产系统，也未生成 Android APK/iOS 签名包。

所有用户数据保存在浏览器 localStorage。清除浏览器数据会丢失记录，可通过个人中心导出备份。视频只在本地预览，不上传、保存或自动分析。
