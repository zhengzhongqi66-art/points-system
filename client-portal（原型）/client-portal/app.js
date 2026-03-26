const accountSummary = {
  availablePoints: 6284,
  frozenPoints: 48,
  todayRuns: 19,
  todaySpent: 74,
};

const workflows = [
  {
    code: "WF-001",
    name: "Python 单线程测试流",
    status: "测试中",
    mode: "固定积分",
    price: "1 积分 / 次",
    description: "用于基础链路验证和能力展示，适合作为轻量入口或内部测试流。",
  },
  {
    code: "WF-002",
    name: "n8n Webhook 单线程流",
    status: "已运行",
    mode: "固定积分",
    price: "10 积分 / 次",
    description: "面向纯 Webhook 触发链路，强调中台登记、执行回写和结果沉淀。",
  },
  {
    code: "WF-003",
    name: "n8n 图生图工作流",
    status: "已运行",
    mode: "按结果计量",
    price: "3 积分 / 张",
    description: "根据预估张数冻结积分，任务结束后按实际生成张数重新结算。",
  },
];

const runRecords = [
  {
    id: "RUN-20260325-001",
    workflow: "WF-003 图生图",
    status: "success",
    metric: "生成 6 张图 / 扣 18 积分",
    result: "已回写结果链接",
    time: "2026-03-25 21:36",
  },
  {
    id: "RUN-20260325-002",
    workflow: "WF-002 Webhook",
    status: "running",
    metric: "已冻结 10 积分",
    result: "等待 n8n 回写",
    time: "2026-03-25 21:18",
  },
  {
    id: "RUN-20260325-003",
    workflow: "WF-001 测试流",
    status: "success",
    metric: "扣 1 积分",
    result: "执行完成",
    time: "2026-03-25 20:54",
  },
  {
    id: "RUN-20260325-004",
    workflow: "WF-003 图生图",
    status: "failed",
    metric: "冻结 24 积分 / 已回滚",
    result: "第三方任务异常终止",
    time: "2026-03-25 19:42",
  },
];

const ledgerEntries = [
  {
    title: "图生图任务结算",
    change: -18,
    detail: "WF-003 实际生成 6 张图，按结果数量扣减积分。",
    time: "2026-03-25 21:36",
  },
  {
    title: "异常任务回滚",
    change: 24,
    detail: "WF-003 执行失败，系统自动解冻并回退积分。",
    time: "2026-03-25 19:43",
  },
  {
    title: "后台补积分",
    change: 100,
    detail: "运营后台手工补积分，用于体验账户测试。",
    time: "2026-03-24 18:20",
  },
  {
    title: "Webhook 流程执行",
    change: -10,
    detail: "WF-002 固定积分扣减。",
    time: "2026-03-24 15:52",
  },
];

const statusTextMap = {
  success: "成功",
  running: "执行中",
  failed: "失败",
};

function setText(id, value) {
  document.getElementById(id).textContent = value;
}

setText("availablePoints", accountSummary.availablePoints.toLocaleString());
setText("frozenPoints", accountSummary.frozenPoints);
setText("todayRuns", accountSummary.todayRuns);
setText("todaySpent", `${accountSummary.todaySpent} 积分`);
setText("sidebarAvailablePoints", accountSummary.availablePoints.toLocaleString());
setText("sidebarFrozenPoints", accountSummary.frozenPoints);
setText("sidebarTodayRuns", accountSummary.todayRuns);
setText("sidebarTodaySpent", `${accountSummary.todaySpent} 积分`);
setText("mobileAvailablePoints", accountSummary.availablePoints.toLocaleString());
setText("mobileTodayRuns", accountSummary.todayRuns);
setText("mobileTodaySpent", `${accountSummary.todaySpent} 积分`);

const workflowGrid = document.getElementById("workflowGrid");
workflowGrid.innerHTML = workflows
  .map(
    (workflow) => `
      <article class="workflow-card">
        <div class="workflow-header">
          <div>
            <p class="eyebrow">${workflow.code}</p>
            <h4>${workflow.name}</h4>
          </div>
          <span class="workflow-status">${workflow.status}</span>
        </div>
        <p class="workflow-description">${workflow.description}</p>
        <div class="workflow-meta">
          <p>计量方式：<span>${workflow.mode}</span></p>
          <p>计费口径：<span>${workflow.price}</span></p>
        </div>
        <div class="workflow-footer">
          <p class="status-line">进入业务页前，先由中台完成登记、校验和积分冻结。</p>
          <button class="primary-button" type="button">进入</button>
        </div>
      </article>
    `,
  )
  .join("");

const recordsBody = document.getElementById("recordsBody");
const mobileRecords = document.getElementById("mobileRecords");

function renderRecords(filter) {
  const rows = runRecords.filter((record) => filter === "all" || record.status === filter);

  recordsBody.innerHTML = rows
    .map(
      (record) => `
        <tr>
          <td>${record.id}</td>
          <td>${record.workflow}</td>
          <td>
            <span class="status-pill status-${record.status}">
              ${statusTextMap[record.status]}
            </span>
          </td>
          <td>${record.metric}</td>
          <td>${record.result}</td>
          <td>${record.time}</td>
        </tr>
      `,
    )
    .join("");

  mobileRecords.innerHTML = rows
    .map(
      (record) => `
        <article class="mobile-record-card">
          <div class="mobile-record-top">
            <strong>${record.workflow}</strong>
            <span class="status-pill status-${record.status}">
              ${statusTextMap[record.status]}
            </span>
          </div>
          <div class="mobile-record-main">
            <p>${record.result}</p>
          </div>
          <div class="mobile-record-meta">
            <span><strong>Run ID</strong> ${record.id}</span>
            <span><strong>计量</strong> ${record.metric}</span>
          </div>
          <span class="mobile-record-time">${record.time}</span>
        </article>
      `,
    )
    .join("");
}

renderRecords("all");

document.getElementById("recordFilters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) {
    return;
  }

  document.querySelectorAll(".chip").forEach((chip) => chip.classList.remove("is-active"));
  button.classList.add("is-active");
  renderRecords(button.dataset.filter);
});

const ledgerList = document.getElementById("ledgerList");
ledgerList.innerHTML = ledgerEntries
  .map(
    (entry) => `
      <article class="ledger-item">
        <div class="ledger-top">
          <strong>${entry.title}</strong>
          <strong class="ledger-change ${entry.change > 0 ? "positive" : "negative"}">
            ${entry.change > 0 ? "+" : ""}${entry.change} 积分
          </strong>
        </div>
        <p>${entry.detail}</p>
        <span>${entry.time}</span>
      </article>
    `,
  )
  .join("");
