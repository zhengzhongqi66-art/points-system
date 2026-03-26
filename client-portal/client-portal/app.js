const pointAccount = {
  user_id: "user_demo_001",
  available_points: 6284,
  frozen_points: 48,
  total_recharged_points: 8420,
  total_consumed_points: 2136,
  today_runs: 19,
  today_spent_points: 74,
  user_discount_rate: 0.9,
  package_status: "normal",
  last_manual_recharge_at: "2026-03-24",
};

const workflows = [
  {
    workflow_code: "WF-001",
    workflow_name: "Python 单线程测试流",
    current_status: "测试中",
    metering_mode: "fixed_points",
    base_points: 1,
    unit_points: null,
    description: "用于基础链路验证和能力展示，当前作为 Python 执行链路纳管样板。",
    access_type: "命令行",
    trigger_type: "PowerShell 命令触发",
    frontend_entry: "无",
    executor_type: "Python",
    current_billing_enabled: false,
    future_billing_enabled: false,
  },
  {
    workflow_code: "WF-002",
    workflow_name: "n8n Webhook 单线程流",
    current_status: "已运行",
    metering_mode: "fixed_points",
    base_points: 10,
    unit_points: null,
    description: "面向 Webhook 触发链路，重点验证登记、冻结、回写与结果沉淀。",
    access_type: "Webhook",
    trigger_type: "PowerShell 请求 Webhook",
    frontend_entry: "无",
    executor_type: "n8n",
    current_billing_enabled: false,
    future_billing_enabled: false,
  },
  {
    workflow_code: "WF-003",
    workflow_name: "n8n 图生图工作流",
    current_status: "已运行",
    metering_mode: "result_count",
    base_points: null,
    unit_points: 3,
    description: "图生图按实际生成张数结算，调用前按预估张数冻结积分，结束后正式结算。",
    access_type: "前端页面 + Webhook",
    trigger_type: "H5 页面触发",
    frontend_entry: "index 页面",
    executor_type: "n8n",
    current_billing_enabled: false,
    future_billing_enabled: true,
  },
];

const workflowRuns = [
  {
    run_id: "run_20260325_000001",
    workflow_code: "WF-003",
    workflow_name: "n8n 图生图工作流",
    status: "success",
    billing_status: "charged",
    estimated_frozen_points: 18,
    final_charge_points: 18,
    refund_points: 0,
    estimated_count: 6,
    actual_completed_count: 6,
    result_url: "https://example.com/result/run_20260325_000001",
    result_summary: "已回写 6 张结果图片链接",
    started_at: "2026-03-25 21:31",
    finished_at: "2026-03-25 21:36",
  },
  {
    run_id: "run_20260325_000002",
    workflow_code: "WF-002",
    workflow_name: "n8n Webhook 单线程流",
    status: "running",
    billing_status: "frozen",
    estimated_frozen_points: 10,
    final_charge_points: 0,
    refund_points: 0,
    estimated_count: null,
    actual_completed_count: null,
    result_url: "",
    result_summary: "等待 n8n 回写执行结果",
    started_at: "2026-03-25 21:18",
    finished_at: "-",
  },
  {
    run_id: "run_20260325_000003",
    workflow_code: "WF-001",
    workflow_name: "Python 单线程测试流",
    status: "success",
    billing_status: "charged",
    estimated_frozen_points: 1,
    final_charge_points: 1,
    refund_points: 0,
    estimated_count: null,
    actual_completed_count: null,
    result_url: "https://example.com/result/run_20260325_000003",
    result_summary: "执行完成，链路校验通过",
    started_at: "2026-03-25 20:52",
    finished_at: "2026-03-25 20:54",
  },
  {
    run_id: "run_20260325_000004",
    workflow_code: "WF-003",
    workflow_name: "n8n 图生图工作流",
    status: "failed",
    billing_status: "refunded",
    estimated_frozen_points: 24,
    final_charge_points: 0,
    refund_points: 24,
    estimated_count: 8,
    actual_completed_count: 0,
    result_url: "",
    result_summary: "第三方任务异常终止，已执行全额回滚",
    started_at: "2026-03-25 19:36",
    finished_at: "2026-03-25 19:42",
  },
];

const pointLedgers = [
  {
    ledger_no: "PL-20260325-0001",
    ledger_type: "charge",
    change_points: -18,
    run_id: "run_20260325_000001",
    workflow_code: "WF-003",
    remark: "WF-003 实际生成 6 张图，按 3 积分 / 张正式扣减。",
    created_at: "2026-03-25 21:36",
  },
  {
    ledger_no: "PL-20260325-0002",
    ledger_type: "refund",
    change_points: 24,
    run_id: "run_20260325_000004",
    workflow_code: "WF-003",
    remark: "WF-003 执行失败，系统自动解冻并回退冻结积分。",
    created_at: "2026-03-25 19:43",
  },
  {
    ledger_no: "PL-20260324-0003",
    ledger_type: "manual_recharge",
    change_points: 100,
    run_id: "-",
    workflow_code: "-",
    remark: "运营后台手工补积分，用于体验账户测试。",
    created_at: "2026-03-24 18:20",
  },
  {
    ledger_no: "PL-20260324-0004",
    ledger_type: "charge",
    change_points: -10,
    run_id: "run_20260324_000031",
    workflow_code: "WF-002",
    remark: "WF-002 固定积分工作流执行完成，正式扣减 10 积分。",
    created_at: "2026-03-24 15:52",
  },
];

const apiContracts = [
  {
    endpoint: "GET /api/v1/workflows",
    purpose: "工作流入口展示",
    fields: [
      "workflow_code",
      "workflow_name",
      "current_status",
      "metering_mode",
      "base_points",
      "unit_points",
      "description",
    ],
  },
  {
    endpoint: "GET /api/v1/point-accounts/me",
    purpose: "我的积分账户",
    fields: [
      "user_id",
      "available_points",
      "frozen_points",
      "total_recharged_points",
      "total_consumed_points",
    ],
  },
  {
    endpoint: "GET /api/v1/workflow-runs",
    purpose: "我的调用记录",
    fields: [
      "run_id",
      "workflow_code",
      "workflow_name",
      "status",
      "billing_status",
      "estimated_frozen_points",
      "final_charge_points",
      "started_at",
      "finished_at",
      "result_url",
    ],
  },
  {
    endpoint: "GET /api/v1/point-ledgers",
    purpose: "积分流水",
    fields: [
      "ledger_no",
      "ledger_type",
      "change_points",
      "run_id",
      "workflow_code",
      "remark",
      "created_at",
    ],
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

setText("availablePoints", pointAccount.available_points.toLocaleString());
setText("frozenPoints", pointAccount.frozen_points);
setText("todayRuns", pointAccount.today_runs);
setText("todaySpent", `${pointAccount.today_spent_points} 积分`);
setText("sidebarAvailablePoints", pointAccount.available_points.toLocaleString());
setText("sidebarFrozenPoints", pointAccount.frozen_points);
setText("sidebarTodayRuns", pointAccount.today_runs);
setText("sidebarTodaySpent", `${pointAccount.today_spent_points} 积分`);
setText("mobileAvailablePoints", pointAccount.available_points.toLocaleString());
setText("mobileTodayRuns", pointAccount.today_runs);
setText("mobileTodaySpent", `${pointAccount.today_spent_points} 积分`);
setText("userId", pointAccount.user_id);
setText("accountDiscount", pointAccount.user_discount_rate.toFixed(2));
setText("lastRechargeAt", pointAccount.last_manual_recharge_at);
setText("totalRechargedPoints", pointAccount.total_recharged_points.toLocaleString());
setText("totalConsumedPoints", pointAccount.total_consumed_points.toLocaleString());
setText("availablePointsMirror", pointAccount.available_points.toLocaleString());
setText("frozenPointsMirror", pointAccount.frozen_points);

const workflowGrid = document.getElementById("workflowGrid");
workflowGrid.innerHTML = workflows
  .map(
    (workflow) => `
      <article class="workflow-card">
        <div class="workflow-header">
          <div>
            <p class="eyebrow">${workflow.workflow_code}</p>
            <h4>${workflow.workflow_name}</h4>
          </div>
          <span class="workflow-status">${workflow.current_status}</span>
        </div>
        <p class="workflow-description">${workflow.description}</p>
        <div class="workflow-meta">
          <p>metering_mode：<span>${workflow.metering_mode}</span></p>
          <p>base_points：<span>${workflow.base_points ?? "-"}</span></p>
          <p>unit_points：<span>${workflow.unit_points ?? "-"}</span></p>
          <p>executor_type：<span>${workflow.executor_type}</span></p>
          <p>frontend_entry：<span>${workflow.frontend_entry}</span></p>
        </div>
        <div class="workflow-footer">
          <p class="status-line">调用前统一经过 `register`，执行完成后由工作流主动 `callback` 回写。</p>
          <button class="primary-button" type="button">进入</button>
        </div>
      </article>
    `,
  )
  .join("");

const recordsBody = document.getElementById("recordsBody");
const mobileRecords = document.getElementById("mobileRecords");

function renderRecords(filter) {
  const rows = workflowRuns.filter((record) => filter === "all" || record.status === filter);

  recordsBody.innerHTML = rows
    .map(
      (record) => `
        <tr>
          <td>${record.run_id}</td>
          <td>${record.workflow_code}<br /><span class="table-subtext">${record.workflow_name}</span></td>
          <td>
            <span class="status-pill status-${record.status}">
              ${statusTextMap[record.status]}
            </span>
          </td>
          <td>${record.billing_status}</td>
          <td>${record.estimated_frozen_points}</td>
          <td>${record.final_charge_points}</td>
          <td>${record.result_summary}</td>
          <td>${record.finished_at}</td>
        </tr>
      `,
    )
    .join("");

  mobileRecords.innerHTML = rows
    .map(
      (record) => `
        <article class="mobile-record-card">
          <div class="mobile-record-top">
            <strong>${record.workflow_code}</strong>
            <span class="status-pill status-${record.status}">
              ${statusTextMap[record.status]}
            </span>
          </div>
          <div class="mobile-record-main">
            <p>${record.result_summary}</p>
          </div>
          <div class="mobile-record-meta">
            <span><strong>run_id</strong> ${record.run_id}</span>
            <span><strong>billing_status</strong> ${record.billing_status}</span>
            <span><strong>estimated_frozen_points</strong> ${record.estimated_frozen_points}</span>
            <span><strong>final_charge_points</strong> ${record.final_charge_points}</span>
          </div>
          <span class="mobile-record-time">${record.finished_at}</span>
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
ledgerList.innerHTML = pointLedgers
  .map(
    (entry) => `
      <article class="ledger-item">
        <div class="ledger-top">
          <strong>${entry.ledger_no}</strong>
          <strong class="ledger-change ${entry.change_points > 0 ? "positive" : "negative"}">
            ${entry.change_points > 0 ? "+" : ""}${entry.change_points} 积分
          </strong>
        </div>
        <p>${entry.remark}</p>
        <span>${entry.ledger_type} · ${entry.workflow_code} · ${entry.created_at}</span>
      </article>
    `,
  )
  .join("");

const apiContractList = document.getElementById("apiContractList");
apiContractList.innerHTML = apiContracts
  .map(
    (contract) => `
      <article class="contract-card">
        <div class="contract-head">
          <strong>${contract.endpoint}</strong>
          <span>${contract.purpose}</span>
        </div>
        <div class="field-chip-list">
          ${contract.fields.map((field) => `<span class="field-chip">${field}</span>`).join("")}
        </div>
      </article>
    `,
  )
  .join("");
