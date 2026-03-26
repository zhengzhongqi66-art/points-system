# KIE Billing 逆向分析 PRD v1

## 1. 文档说明

- 文档类型：逆向分析 PRD
- 分析对象：[https://kie.ai/zh-CN/billing](https://kie.ai/zh-CN/billing)
- 产出目的：将已完成的公开前端逆向结果沉淀为产品与技术一体化文档，供仿制实现、架构设计、支付系统拆解、研发排期与后续二次分析使用
- 分析边界：本文件基于公开页面 HTML、前端 bundle、构建清单、页面行为与已暴露字段进行逆向推断，不包含对方私有后端源码、数据库、管理后台与支付配置面板的直接访问
- 可信度分层：
  - 高：页面 HTML、构建产物、明文字段、已出现的函数名/路由名
  - 中：由页面行为、命名习惯、对象结构反推出的接口或模块
  - 低：只能通过业务常识与集成方式推断的实现细节

## 2. 分析结论摘要

`kie.ai` 的账单页不是传统 SSR 内容页，而是一个基于 Next.js Pages Router 的控制台型客户端应用页面。`/billing` 以静态页面壳输出，再由客户端 hydration 后接管，前端负责组合用户状态、地区识别、套餐映射、支付方式切换、绑卡复用、订单状态轮询与结果展示。后端更像统一的 BFF 与支付编排层，围绕 `tradeId` 维护统一交易状态机，再映射到多个不同 PSP。

该站点的账单系统核心能力不是“价格展示”，而是“多支付网关编排”。从已暴露内容看，其支付层至少聚合了 PayPal、Adyen、Checkout.com、WeChat、NOWPayments、Digiseller、FreeKassa 等通道，并通过前端硬编码的 `priceId`、地区分流逻辑、已保存卡片和付款方式选择器来决定下单路径。

## 3. 产品目标

### 3.1 业务目标

- 支持用户为 AI 平台账户购买 credits 或套餐
- 支持国际支付与中国用户支付入口分流
- 支持多 PSP 并行接入，降低单通道失败率
- 支持支付成功后实时刷新账户余额和用户态
- 支持保存支付卡片并进行复用
- 支持低余额提醒阈值配置
- 支持企业级套餐或受限套餐购买引导

### 3.2 用户目标

- 快速完成充值或订阅
- 自动看到适合自己地区与通道的支付方式
- 失败后可以无感切换其他支付通道
- 支付完成后立即看到 credits 到账

## 4. 用户角色

- 游客：可访问账单页页面壳，但无法完成支付主流程
- 已登录普通用户：可购买 credits、查看余额、管理已保存卡片
- 折扣用户：可获取个性化优惠
- 企业/特殊套餐用户：可能拥有额外套餐或购买限制
- 多地区用户：根据 IP 或 locale 触发不同支付入口

## 5. 页面与体验定位

该页面定位是“控制台内的购买工作台”，不是纯营销落地页。

关键体验特征：

- 页面服务端只输出壳，不输出真实账单数据
- 用户信息、折扣、地区、支付能力全部在客户端拉取
- 前端强参与业务决策，不只是渲染接口返回值
- 支付流程既支持 SDK 型，也支持 `iframe/paymentUrl` 型

## 6. 已确认技术栈

### 6.1 前端

- 框架：Next.js
- 路由：Pages Router
- 渲染方式：`/billing` 为 SSG 页面壳，客户端接管
- HTTP：Axios 1.8.x
- 国际化：多 namespace 动态加载 JSON，风格接近 `next-i18next/react-i18next`
- UI：React 组件封装 + Tailwind 风格 utility class
- 动效/主题/浮层：存在 Framer Motion、toast、theme、overlay/focus scope 一类能力

### 6.2 边缘与外部能力

- CDN / Edge：Cloudflare
- 风控：Cloudflare Turnstile
- 分析与埋点：Google Tag Manager、Microsoft Clarity、stats.kie.ai、CookieYes

## 7. 页面级逆向结果

### 7.1 `/billing` 页面行为

- 页面返回标准 Next.js `__NEXT_DATA__`
- 可见 `__N_SSG: true`
- HTML 初始内容不含真实账单主数据
- `<main>` 在初始渲染时接近空白，由 hydration 后填充
- 页面主逻辑位于 `billing-09022c8e5685dcc9.js`

### 7.2 已识别的客户端函数与动作

- `loadUserInfo()`
- `getIpAddress()`
- `getUserDiscount()`
- `setCreditThreshold()`

由此可确认账单页首屏至少依赖以下三类数据：

- 当前用户资料与余额
- 地区/IP 信息
- 当前用户折扣与套餐相关规则

## 8. 前端模块拆解

### 8.1 模块结构

1. 页面壳与控制台框架
2. 国际化资源加载层
3. 用户状态层
4. 套餐/价格映射层
5. 支付方式选择层
6. 账单信息收集层
7. 已保存卡片层
8. 支付会话与弹窗层
9. 订单状态确认层
10. 埋点与风控层

### 8.2 模块图

```mermaid
flowchart TD
    A["Cloudflare CDN / Edge"] --> B["Next.js Pages Router"]
    B --> C["SSG 页面壳 /billing"]
    C --> D["React Hydration"]
    D --> E["Dashboard Layout"]
    D --> F["i18n Loader"]
    D --> G["userStore / billingStore"]
    D --> H["Billing Page"]
    G --> I["用户资料 / 余额 / 地区 / 折扣"]
    H --> J["套餐配置与 priceId 映射"]
    H --> K["支付方式选择器"]
    H --> L["账单地址表单"]
    H --> M["已保存卡片"]
    H --> N["支付 iframe / SDK 容器"]
    H --> O["tradeId 状态轮询"]
    D --> P["Turnstile / GTM / Clarity / stats"]
```

## 9. 支付系统逆向结论

### 9.1 支付网关聚合

账单页可见的支付类型和通道足以说明该系统采用“聚合式支付编排”，而不是绑定单一 PSP。

已识别的支付相关关键字包括：

- `BANK_CARD`
- `PAYPAL`
- `WECHAT`
- `DIGISELLER`
- `FREEKASSA`
- `NOWPAYMENTS`
- `ADYEN_CARD`
- `APPLE_PAY`
- `GOOGLE_PAY`
- `CASH_APP_PAY`

已识别的前端价格/通道映射字段包括：

- `payProPriceId`
- `creemPriceId`
- `paypalPriceId`
- `wechatPriceId`
- `digisellerPriceId`
- `freekassaPriceId`
- `nowpaymentsPriceId`
- `checkoutComPriceId`
- `adyenPriceId`

这意味着前端维护了通道级价格映射，不只是套餐名称展示。

### 9.2 支付交互模式

支付流程至少包含三种模式：

1. SDK 模式  
   典型如 PayPal，前端完成 `createOrder/onApprove`

2. 跳转/嵌入式模式  
   后端返回 `paymentUrl`，前端以 `iframe` 或新容器承载支付页

3. 保存卡片复用模式  
   对已绑定卡片进行删除、复用支付或再次确认

### 9.3 状态机判断

系统核心统一对象大概率为内部交易单 `tradeId`。

推荐还原状态机如下：

```mermaid
stateDiagram-v2
    [*] --> created
    created --> pending
    pending --> processing
    processing --> success
    processing --> failed
    pending --> cancelled
    failed --> pending: retry with another gateway
```

## 10. 交易主流程

### 10.1 首屏流程

1. 打开 `/billing`
2. 页面 hydration
3. 调用 `loadUserInfo()`
4. 调用 `getIpAddress()`
5. 调用 `getUserDiscount()`
6. 计算可见套餐、价格、地区支付方式

### 10.2 购买流程

1. 用户选择套餐
2. 用户选择支付方式
3. 用户填写或确认 `billingInfo`
4. 前端按套餐和网关选择对应 `priceId`
5. 调用后端创建订单，生成 `tradeId`
6. 调用支付会话接口，返回 `paymentUrl` 或 SDK 所需参数
7. 用户完成外部支付
8. 前端轮询/确认 `tradeId` 状态
9. 成功后重新 `loadUserInfo()`
10. 更新 credits、卡片状态与界面提示

### 10.3 时序图

```mermaid
sequenceDiagram
    participant U as User
    participant P as Billing Page
    participant S as Store
    participant A as Billing API
    participant O as Payment Orchestrator
    participant G as PSP Gateway
    participant W as Webhook / Trade Service

    U->>P: Open /billing
    P->>S: loadUserInfo()
    P->>S: getIpAddress()
    P->>A: getUserDiscount()
    A-->>P: user / geo / discount
    U->>P: Select package and gateway
    P->>A: createOrder()
    A->>O: create internal trade
    O-->>A: tradeId + gateway
    P->>A: createSession()
    A->>G: create PSP session
    G-->>P: paymentUrl or client token
    U->>G: Complete payment
    G-->>W: webhook callback
    P->>A: query trade status
    A-->>P: success / failed / pending
    P->>S: loadUserInfo()
```

## 11. 数据对象逆向

### 11.1 已确认或高拟合对象

#### BillingInfo

```json
{
  "country": "CN",
  "zipCode": "200000",
  "email": "user@example.com",
  "userId": "u_xxx"
}
```

#### Trade

```json
{
  "tradeId": "t_xxx",
  "paymentUrl": "https://...",
  "status": "pending"
}
```

#### SavedCard

```json
{
  "id": "card_xxx",
  "scheme": "visa",
  "last4": "4242",
  "paymentType": "Unscheduled"
}
```

### 11.2 页面上下文中的用户数据

从控制台公共层可以观察到用户对象至少承载：

- `nickname`
- `email`
- `avatar`
- `vipChannelType`
- `vipChannelStatus`

## 12. API 逆向草案

### 12.1 已确认明文接口

高置信度已确认的真实接口：

- `POST /client/v1/user/getVipChannelUrl`

请求体：

```json
{
  "vipChannelType": "discord"
}
```

返回结构推断：

```json
{
  "code": 200,
  "msg": "ok",
  "data": "https://..."
}
```

该接口说明其业务 API 命名风格高度可能为：

- `/client/v1/{domain}/{action}`

### 12.2 Billing 相关接口草案

下列接口未全部在 bundle 中以明文 URL 出现，但与页面函数名和行为高度吻合，可视为高拟合设计草案。

| 接口 | 方法 | 置信度 | 作用 |
|---|---|---:|---|
| `/client/v1/user/loadUserInfo` | `POST` | 中 | 获取当前用户资料、余额、卡片、VIP 信息 |
| `/client/v1/user/getIpAddress` | `POST` | 中 | 获取 IP 国家和地区信息 |
| `/client/v1/billing/getUserDiscount` | `POST` | 中 | 获取折扣和套餐规则 |
| `/client/v1/billing/setCreditThreshold` | `POST` | 中 | 设置低余额提醒阈值 |
| `/client/v1/payment/createOrder` | `POST` | 中 | 创建内部交易单 |
| `/client/v1/payment/createSession` | `POST` | 中 | 创建 PSP 会话 |
| `/client/v1/payment/confirmPaypal` | `POST` | 低-中 | PayPal 授权后确认支付 |
| `/client/v1/trade/queryStatus` | `POST` | 中 | 查询交易状态 |
| `/client/v1/card/list` | `POST` | 低-中 | 获取保存卡片列表 |
| `/client/v1/card/delete` | `POST` | 低-中 | 删除已保存卡片 |
| `/client/v1/card/pay` | `POST` | 低 | 使用已保存卡片支付 |

### 12.3 OpenAPI 风格模型

建议对外接口统一使用信封结构：

```json
{
  "code": 200,
  "msg": "ok",
  "data": {}
}
```

## 13. 后端架构还原

### 13.1 后端角色判断

该站点后端更像以下组合：

1. BFF / 统一 API 层  
   对前端暴露 `/client/v1/...`

2. Payment Orchestrator  
   负责 PSP 选择、创建会话、确认支付、重试路由

3. Trade Service  
   维护 `tradeId` 状态机

4. Credit Service  
   支付成功后给账户增加积分

5. Webhook Service  
   处理各 PSP 回调，保证幂等

### 13.2 后端模块图

```mermaid
flowchart LR
    A["Frontend Billing Page"] --> B["BFF / client/v1"]
    B --> C["User Service"]
    B --> D["Billing Service"]
    B --> E["Payment Orchestrator"]
    E --> F["PayPal Adapter"]
    E --> G["Adyen Adapter"]
    E --> H["Checkout Adapter"]
    E --> I["WeChat Adapter"]
    E --> J["Crypto / Other PSP Adapter"]
    F --> K["Webhook Service"]
    G --> K
    H --> K
    I --> K
    J --> K
    K --> L["Trade Service"]
    L --> M["Credit Service"]
```

## 14. 数据库与核心表设计建议

### 14.1 推荐核心表

- `users`
- `trades`
- `saved_cards`
- `credit_ledgers`
- `payment_webhook_logs`

### 14.2 `trades` 表建议字段

| 字段 | 说明 |
|---|---|
| `trade_id` | 内部统一交易号 |
| `user_id` | 用户 ID |
| `package_id` | 套餐 ID |
| `price_id` | 外部价格映射 ID |
| `payment_type` | 支付方式 |
| `gateway` | 实际网关 |
| `amount` | 订单金额 |
| `currency` | 币种 |
| `credits` | 对应积分 |
| `status` | 交易状态 |
| `billing_info` | 账单信息 JSON |
| `gateway_session_id` | PSP 会话 ID |
| `gateway_order_id` | PSP 订单 ID |
| `gateway_payload` | 网关原始响应 |
| `paid_at` | 支付完成时间 |

## 15. 前端实现蓝图

### 15.1 推荐目录

```text
frontend/
  pages/
    billing.tsx
  stores/
    userStore.ts
    billingStore.ts
    paymentStore.ts
  services/
    userService.ts
    billingService.ts
    paymentService.ts
    cardService.ts
    tradeService.ts
  components/
    billing/
      PackageGrid.tsx
      PaymentMethodSelector.tsx
      BillingAddressForm.tsx
      SavedCardList.tsx
      PaymentIframeModal.tsx
      TradeStatusModal.tsx
```

### 15.2 前端初始化逻辑

```ts
Promise.all([
  userStore.loadUserInfo(),
  userStore.getIpAddress(),
  billingStore.getUserDiscount(),
]);
```

### 15.3 支付提交逻辑

```ts
const order = await paymentService.createOrder({
  packageId,
  priceId,
  paymentType,
  billingInfo,
  savedCardId,
});

const session = await paymentService.createSession({
  tradeId: order.tradeId,
  gateway: order.gateway,
});
```

### 15.4 成功后统一刷新逻辑

```ts
const result = await tradeService.queryStatus({ tradeId });
if (result.status === "success") {
  await userStore.loadUserInfo();
}
```

## 16. 套餐与网关编排逻辑

### 16.1 前端价格配置特征

从 bundle 判断，前端存在套餐配置与 `priceId` 映射表，类似：

- 基础套餐 -> 多网关 priceId
- 中国区套餐 -> 微信/银行卡专用 priceId
- 国际区套餐 -> PayPal/Checkout/Adyen 专用 priceId
- 企业/高级套餐 -> 独立 priceId 或特殊入口

### 16.2 推荐决策逻辑

输入参数：

- `country`
- `locale`
- `paymentType`
- `hasSavedCard`
- `packageId`
- `userTier`

输出结果：

- `gateway`
- `priceId`
- `paymentMode`
- `needBillingInfo`

## 17. 风控与埋点策略

### 17.1 已识别能力

- Cloudflare Turnstile
- Google Tag Manager
- Microsoft Clarity
- stats.kie.ai
- CookieYes

### 17.2 推断用途

- 防机器注册/支付刷单
- 转化漏斗分析
- 支付页异常排查
- 页面行为回放
- Cookie 合规与地区策略

## 18. 产品非功能要求

### 18.1 稳定性

- 多支付网关切换
- webhook 重试与幂等
- 查询状态优先于前端本地回调结果

### 18.2 安全性

- 不信任前端支付成功状态
- 所有 credits 入账必须依赖后端最终确认
- 卡片信息不应直接落前端业务库

### 18.3 性能

- 首屏页面壳静态化
- 真实账单数据客户端按需拉取
- 支付组件按需加载，降低控制台首页体积

## 19. 风险与逆向局限

### 19.1 已知局限

- 未拿到真实私有仓库源码
- 未拿到真实后端接口表
- 未观测到完整 PSP webhook 定义
- 未确认数据库结构与管理后台能力

### 19.2 已知风险

- 部分函数名可见但 URL 被压缩或包裹，无法百分百确认 endpoint
- 前端 bundle 暴露的 priceId 不代表全部商品配置来源
- 真实网关切换策略可能依赖服务端风控规则，而不止前端分流

## 20. 可复刻实现建议

### 20.1 第一阶段

- 先实现统一 `tradeId` 状态机
- 接入 2 个支付网关做最小闭环
- 完成 `loadUserInfo / getUserDiscount / createOrder / queryStatus`

### 20.2 第二阶段

- 加入已保存卡片能力
- 加入低余额提醒阈值
- 加入地区分流和多 priceId 映射

### 20.3 第三阶段

- 补齐 webhook 幂等体系
- 加入埋点、风控、企业套餐
- 做通道失败自动切换

## 21. 研发交付清单建议

- 前端账单页
- 用户状态 store
- 账单服务层
- 支付编排服务
- 交易状态服务
- webhook 服务
- credit ledger
- 套餐配置中心
- 支付失败重试策略

## 22. 后续可继续补充的专题

- 接口字典 v2：继续深挖 bundle 以获取更多明文 URL
- 数据库设计 v2：补齐 credit ledger 与 webhook log 结构
- 前端原型 v1：按当前 PRD 生成 Next.js 页面和流程稿
- 后端骨架 v1：按本 PRD 输出 Node.js/TypeScript 可运行模板

## 23. 证据来源

- [账单页 HTML](https://kie.ai/zh-CN/billing)
- [账单页 bundle](https://kie.ai/_next/static/chunks/pages/billing-09022c8e5685dcc9.js)
- [App bundle](https://kie.ai/_next/static/chunks/pages/_app-aa659d01d6911606.js)
- [公共 chunk](https://kie.ai/_next/static/chunks/7648-4674813d3a2b3db2.js)
- [构建清单](https://kie.ai/_next/static/Z4Bn1VhVyIkEaAGT3RnIK/_buildManifest.js)

## 24. 附录：一句话结论

`kie.ai /billing` 本质上是一个基于 Next.js 控制台前端实现的多语言、多网关、重客户端支付编排工作台；前端掌管套餐映射与通道路由，后端围绕 `tradeId` 统一管理订单、支付确认和 credits 入账。
