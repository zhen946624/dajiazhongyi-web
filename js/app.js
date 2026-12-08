(function () {
  const D = window.DATA;
  const app = document.getElementById("app");
  const blankHerbs = () => [
    { name: "炒僵蚕", dose: 30, decoct: "" },
    { name: "生山药", dose: 30, decoct: "" },
    { name: "艾叶", dose: 29, decoct: "", float: 27 },
    { name: "黄连", dose: 30, decoct: "" }
  ];
  const S = {
    authed: sessionStorage.getItem("djzy-proto") === "1",
    login: { mode: "sms", cc: "+86", phone: "", code: "", agree: false },
    userOpen: false,
    toast: "",
    modal: null,
    range: "月",
    consult: {
      tab: "all",
      q: "",
      id: "p1",
      draft: "",
      right: "profile",
      flags: { p1: "reply", p2: "rx", p3: "reply", p5: "video" },
      msgs: {
        p1: [
          { me: false, text: "医生您好，最近很难入睡，睡着也容易醒。", time: "09:12" },
          { me: true, text: "先看一下舌苔和舌底照片，白天是否心慌乏力？", time: "09:18" },
          { me: false, text: "舌淡有齿痕，白天没力气，饭量也少。", time: "09:21" }
        ],
        p2: [
          { me: false, text: "胃还是胀，吃完更明显。", time: "昨天" },
          { me: true, text: "上次的方子先按这个节奏吃完，我再给你调整。", time: "昨天" }
        ],
        p3: [{ me: false, text: "这个月月经又推迟了。", time: "周一" }],
        p4: [{ me: true, text: "膝部注意保暖，怕冷加重就告诉我。", time: "上周" }],
        p5: [{ me: false, text: "今天下午方便视频吗？", time: "10:02" }]
      }
    },
    solution: {
      patientId: "",
      name: "",
      gender: "",
      age: "",
      disease: "",
      diseases: [],
      syndrome: "",
      form: "中药饮片",
      pharmacy: "tj",
      usage: "内服",
      decoct: "皆可",
      perDay: 1,
      times: 2,
      posts: 7,
      fee: "免费",
      feeCustom: "",
      note: "",
      pharmacyMsg: "",
      herbs: blankHerbs(),
      herbQ: "",
      visible: "皆可见",
      visibleLabel: "购药前后药材和克数皆可见",
      record: "",
      spec: "150ml/包",
      follow: "药用完当天",
      priceTier: "默认价(86折)",
      menu: "",
      continueTab: "最近患者"
    },
    solQ: "",
    solDisease: "",
    solForm: "",
    solStatus: "",
    solSource: "",
    solRange: "",
    solDrawer: null,
    historyAll: false,
    commonCat: "我的",
    commonTab: "全部",
    clinicTab: "recent",
    caseQ: "",
    caseTag: "全部",
    caseSort: "最近更新",
    folderQ: "",
    draftCase: null,
    classicQ: "",
    teamTab: "home",
    team: JSON.parse(JSON.stringify(D.team)),
    cases: D.cases.map((c) => ({ ...c, visits: [{ symptom: c.symptom, rx: c.rx, summary: c.summary }] })),
    folders: D.folders.map((f) => ({ ...f })),
    tags: D.tags.slice(),
    solutions: D.solutions.map((s) => ({ ...s })),
    appointments: D.appointments.map((a) => ({ ...a })),
    agents: [
      { id: "xiaojia", name: "小家", intro: "默认辨证助手，结合经典和本次问诊上下文。", system: true },
      { id: "mine", name: "我的安神助手", intro: "偏重心脾两虚、肝郁不寐的问诊追问。", system: false }
    ],
    ai: {
      id: "xiaojia",
      draft: "",
      msgs: [
        { me: false, text: "我是小家。可以说说主诉、舌象和已经用过的方，我帮你整理辨证要点。" }
      ]
    }
  };

  const NAV = [
    ["index", "首页", "/dashboard/analysis", "M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z"],
    ["solution", "开方", "/solution/create", "M8 3h8v4h4v14H4V7h4zm2 0v4h4V3"],
    ["chat", "咨询", "/consult", "M5 6h14v9H8l-3 3z"],
    ["appointment", "门诊预约", "/clinic/list", "M7 3v2M17 3v2M4 8h16M5 5h14v15H5z"],
    ["solutionList", "方案管理", "/solutionManage/list", "M6 4h12v16H6zm3 4h6M9 12h6M9 16h4"],
    ["Classic", "经典", "/classical/index/drugs", "M6 4h9l3 3v13H6z"],
    ["medicalCase", "医案", "/medical-case/list", "M8 4h8v3a4 4 0 0 1-8 0zm-2 6h12v10H6z"],
    ["CooperateClinic", "我的团队", "/cooperateClinic/index", "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm8 1a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM3 19c.6-2.4 2.6-4 5-4s4.4 1.6 5 4m2-3c1.6.3 3 1.4 3.6 3"],
    ["AiAgent", "AI助手", "/aiAgent/index", "M12 3l1.6 4.2L18 9l-4.4 1.8L12 15l-1.6-4.2L6 9l4.4-1.8z"]
  ];

  function patient(id) {
    return (
      D.patients.find((p) => p.id === (id || S.solution.patientId)) || {
        name: S.solution.name,
        gender: S.solution.gender,
        age: S.solution.age,
        diabetes: false,
        disease: S.solution.disease,
        syndrome: S.solution.syndrome,
        phone: "",
        complaint: ""
      }
    );
  }
  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function route() {
    const raw = (location.hash || "#/login").slice(1);
    const [path, query] = raw.split("?");
    const p = (path || "/login").split("/").filter(Boolean);
    return { path: path || "/login", p, q: new URLSearchParams(query || "") };
  }
  function go(hash) {
    location.hash = hash;
  }
  function toast(msg) {
    S.toast = msg;
    render();
    setTimeout(() => {
      if (S.toast === msg) {
        S.toast = "";
        const el = document.querySelector(".app-toast");
        if (el) el.remove();
      }
    }, 2200);
  }
  function closeModal() {
    S.modal = null;
    S.userOpen = false;
    render();
  }
  function modal(title, body, footer, wide) {
    S.modal = { title, body, footer: footer || "", wide: !!wide };
    S.userOpen = false;
    render();
  }
  function authedPath(p) {
    return !["login", "agreement", "privacy"].includes(p[0]);
  }
  function active(id) {
    const p = route().p;
    const map = {
      index: p[0] === "dashboard",
      solution: p[0] === "solution",
      chat: p[0] === "consult",
      appointment: p[0] === "clinic",
      solutionList: p[0] === "solutionManage",
      Classic: p[0] === "classical",
      medicalCase: p[0] === "medical-case",
      CooperateClinic: p[0] === "cooperateClinic",
      AiAgent: p[0] === "aiAgent"
    };
    return map[id];
  }
  function waitCount(flag) {
    return Object.values(S.consult.flags).filter((f) => (flag ? f === flag : f === "reply")).length;
  }
  function sider() {
    return `<aside class="sider"><a class="sider-logo" href="#/dashboard/analysis" title="仲圣中医">仲圣</a>${NAV.map(
      ([id, name, href, d]) =>
        `<a class="nav-item${active(id) ? " on active" : ""}" href="#${href}">${
          id === "chat" && waitCount() ? `<i class="nav-badge">${waitCount()}</i>` : ""
        }<svg viewBox="0 0 24 24"><path d="${d}"/></svg>${name}</a>`
    ).join("")}</aside>`;
  }
  function shell(title, note, content, fill) {
    const doc = D.doctor;
    return `<div class="layout">${sider()}<section class="main"><header class="topbar"><div class="crumb">${esc(
      title
    )}${note ? `<small>${esc(note)}</small>` : ""}</div><div class="top-actions"><span class="level-tag">${esc(
      doc.level
    )}工作室</span><button class="user-btn" data-act="user"><span class="avatar">${esc(
      doc.name.slice(0, 1)
    )}</span>${esc(doc.name)}</button>${
      S.userOpen
        ? `<div class="menu"><button data-go="/agreement">服务协议</button><button data-go="/privacy">隐私政策</button><button data-go="/assistant/selection">选择医生</button><button data-act="logout">退出登录</button></div>`
        : ""
    }</div></header><div class="page${fill ? " fill" : ""}">${content}</div></section></div>${overlay()}`;
  }
  function overlay() {
    const toastHtml = S.toast ? `<div class="app-toast">${esc(S.toast)}</div>` : "";
    if (!S.modal) return toastHtml;
    const m = S.modal;
    return `${toastHtml}<div class="modal-mask" data-act="mask"><div class="modal${
      m.wide ? " wide" : ""
    }" data-stop><header><span>${esc(m.title)}</span><button class="x" data-act="close">×</button></header><div class="body">${
      m.body
    }</div>${m.footer ? `<footer>${m.footer}</footer>` : ""}</div></div>`;
  }
  function brandBar() {
    return `<header class="login-top"><span class="brand-mark">仲圣</span><span>仲圣中医网页版</span></header>`;
  }
  function loginScene() {
    return `<div class="scene" aria-hidden="true"><svg viewBox="0 0 520 360" fill="none">
      <rect x="70" y="48" width="250" height="150" rx="8" fill="#fff6ef" stroke="#f0d2c4"/>
      <path d="M150 70h90c18 28 18 70 0 98H150c-8-30-8-68 0-98z" fill="#fff" stroke="#e7b7a4"/>
      <path d="M168 78h54" stroke="#e7b7a4" stroke-width="3"/>
      <path d="M168 96h40" stroke="#f3d5c8" stroke-width="3"/>
      <rect x="118" y="168" width="210" height="16" rx="3" fill="#d2553f"/>
      <rect x="108" y="184" width="230" height="78" rx="4" fill="#8c4a32"/>
      <rect x="126" y="198" width="70" height="8" rx="2" fill="#c47a55"/>
      <circle cx="168" cy="132" r="16" fill="#f2c7a5"/>
      <path d="M150 150h36l8 34h-52z" fill="#fff"/>
      <path d="M156 184h24v78h-24z" fill="#3d4a88"/>
      <circle cx="250" cy="150" r="15" fill="#f2c7a5"/>
      <path d="M232 168h36l6 30h-48z" fill="#e7b15a"/>
      <path d="M238 198h24v64h-24z" fill="#355c86"/>
      <circle cx="318" cy="126" r="16" fill="#f2c7a5"/>
      <path d="M300 146h36v40h-36z" fill="#f7f7f7" stroke="#e6e6e6"/>
      <path d="M308 186h20v76h-20z" fill="#4a5568"/>
      <ellipse cx="150" cy="286" rx="28" ry="8" fill="#d7ebe0"/>
      <rect x="138" y="250" width="8" height="36" fill="#6b8f71"/>
      <circle cx="142" cy="246" r="16" fill="#2f6b45"/>
      <rect x="300" y="250" width="46" height="34" rx="3" fill="#f4e2cf" stroke="#e7cbb4"/>
    </svg></div>`;
  }
  function loginView() {
    const L = S.login;
    const qr = L.mode === "qr";
    const herbs = ["麻黄", "桂枝", "人参", "半夏", "白术", "葛根", "陈皮", "当归", "柴胡", "甘草", "茯苓", "黄芩", "玄参", "防风", "天麻", "山楂"];
    const corner = qr
      ? `<button class="corner-switch" data-act="login-mode" data-mode="sms" aria-label="短信登录"><i class="ribbon"></i><span class="cap">短信登录</span><svg viewBox="0 0 24 24" fill="#fff"><rect x="3" y="5" width="18" height="12" rx="2" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M3 7l9 6 9-6" fill="none" stroke="#fff" stroke-width="1.6"/></svg></button>`
      : `<button class="corner-switch" data-act="login-mode" data-mode="qr" aria-label="扫二维码登录"><i class="ribbon"></i><span class="cap">扫二维码登录</span><svg viewBox="0 0 24 24" fill="#fff"><path d="M4 4h6v6H4zm2 2v2h2V6zm8-2h6v6h-6zm2 2v2h2V6zM4 14h6v6H4zm2 2v2h2v-2zm8-2h2v2h-2zm4 0h2v2h-2zm-4 4h2v2h-2zm4 0h2v2h-2z"/></svg></button>`;
    const body = qr
      ? `<h1>欢迎来到仲圣中医</h1><div class="login-label">二维码登录</div><div class="qr-box"><button class="qr" data-act="login-ok" title="原型环境点击二维码进入" style="border:none;padding:0;cursor:pointer"></button><div class="qr-caption"><svg class="scan-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 8V5h3M16 5h3v3M20 16v3h-3M8 20H5v-3"/><path d="M7 12h10"/></svg>打开仲圣中医APP扫码登录</div></div>`
      : `<h1>欢迎来到仲圣中医</h1><div class="login-label">短信登录</div><div class="field"><select class="cc control" data-bind="login.cc">${["+86", "+852", "+853", "+886"]
          .map((c) => `<option${L.cc === c ? " selected" : ""}>${c}</option>`)
          .join("")}</select><input class="grow" data-bind="login.phone" placeholder="手机号" value="${esc(
          L.phone
        )}" /></div><div class="field code-row"><input class="grow" data-bind="login.code" placeholder="请输入验证码" value="${esc(
          L.code
        )}" /><button class="btn-code" data-act="send-code">${L.sent ? "已发送" : "发送验证码"}</button></div><label class="agree"><input type="checkbox" data-bind="login.agree" ${
          L.agree ? "checked" : ""
        }/>已阅读并同意<a href="#/agreement">《服务协议》</a><a href="#/privacy">《隐私政策》</a></label><button class="btn btn-primary btn-block" data-act="login-ok" ${
          L.agree ? "" : "disabled"
        }>确定</button><p class="login-hint"><a href="#/assistant/selection">以助理身份进入</a></p>`;
    return `<div class="login-page">${brandBar()}<div class="login-stage"><div class="herb-bg">${herbs
      .map((w) => `<span>${w}</span>`)
      .join("")}</div>${loginScene()}<div class="login-card">${corner}${body}</div></div></div>${overlay()}`;
  }
  function docView(title, paras) {
    return `<div class="login-page">${brandBar()}<article class="doc-page"><a href="#/${
      S.authed ? "dashboard/analysis" : "login"
    }">返回</a><h1>${esc(title)}</h1>${paras.map((p) => `<p>${esc(p)}</p>`).join("")}<p class="note">本页是原型说明，不是线上协议原文。</p></article></div>`;
  }
  function stats() {
    return D.ranges[S.range];
  }
  function viewDashboard() {
    const n = stats();
    const max = Math.max(...n.dist);
    const days = ["一", "二", "三", "四", "五"];
    return `<div class="card pad" style="margin-bottom:12px"><div class="between"><div><h2 class="h1">感谢患者选择${esc(
      D.doctor.studio
    )}</h2><p class="sub" style="margin:6px 0 0">${esc(D.doctor.org)} · ${esc(D.doctor.title)}</p></div><div class="seg">${[
      "日",
      "周",
      "月",
      "年",
      "所有时间"
    ]
      .map((k) => `<button class="${S.range === k ? "on" : ""}" data-act="range" data-k="${k}">${k}</button>`)
      .join("")}</div></div><div class="flow"><a href="#/consult"><em>问诊</em><strong>${n.consult}</strong></a><a href="#/solution/create"><em>开方</em><strong>${
      n.solution
    }</strong></a><a href="#/solutionManage/list"><em>购药</em><strong>${n.drug}</strong></a><a href="#/consult"><em>随访</em><strong>${Math.round(
      n.solution * 0.72
    )}</strong></a></div></div><div class="grid-6" style="margin-bottom:12px">${[
      ["新增患者", n.patientsNew, "/consult"],
      ["患者总数", n.patients, "/consult"],
      ["咨询总数", n.consult, "/consult"],
      ["开方总数", n.solution, "/solutionManage/list"],
      ["购药总数", n.drug, "/solutionManage/list"],
      ["总收入", "¥" + n.income.toLocaleString("zh-CN"), "/dashboard/analysis"]
    ]
      .map(
        ([k, v, href]) =>
          `<a class="card stat click" href="#${href}"><span>${k}</span><b>${v}</b></a>`
      )
      .join("")}</div><div class="grid-3"><div class="card pad"><strong>咨询分布</strong><div class="bars">${n.dist
      .map((v) => `<div class="bar" style="height:${Math.round((v / max) * 120)}px"><i>${v}</i></div>`)
      .join("")}</div><div class="bar-label">${days.map((d) => `<span>周${d}</span>`).join("")}</div></div><div class="card pad"><strong>患者情况</strong><div class="kv"><span>首次问诊</span><b>${Math.round(
      n.patientsNew * 0.62
    )}</b></div><div class="kv"><span>复诊</span><b>${Math.round(n.patientsNew * 0.38)}</b></div><div class="kv"><span>关注来源 · 工作室码</span><b>46%</b></div><div class="kv"><span>关注来源 · 门诊复诊</span><b>31%</b></div><div class="kv"><span>关注来源 · 好友分享</span><b>23%</b></div></div><div class="card pad"><strong>首次回复时长</strong><b style="font-size:28px;display:block;margin:12px 0">${
      n.reply
    }</b><p class="sub">当前时间范围的平均首次回复</p><div class="meter" style="margin-top:16px"><span style="width:72%"></span></div></div></div><div class="grid-3" style="margin-top:12px"><div class="card pad"><strong>问诊评价</strong>${[
      ["非常满意", 68],
      ["满意", 18],
      ["比较满意", 8],
      ["还可以", 4],
      ["待提高", 2]
    ]
      .map(
        ([k, v]) =>
          `<div class="kv"><span>${k}</span><span style="width:120px"><span class="meter"><span style="width:${v}%"></span></span></span><b>${v}%</b></div>`
      )
      .join("")}</div><div class="card pad"><strong>剂型分布</strong>${[
      ["中药饮片", 42],
      ["免煎颗粒", 24],
      ["水丸", 12],
      ["切片膏", 9],
      ["散剂", 8],
      ["其他", 5]
    ]
      .map(
        ([k, v]) =>
          `<div class="kv"><span>${k}</span><span style="width:140px"><span class="meter"><span style="width:${v * 2}%"></span></span></span><b>${v}%</b></div>`
      )
      .join("")}</div><div class="card pad"><strong>收入分布</strong><div class="kv"><span>问诊收入</span><b>¥${Math.round(
      n.income * 0.18
    ).toLocaleString("zh-CN")}</b></div><div class="kv"><span>方案诊金</span><b>¥${Math.round(n.income * 0.22).toLocaleString(
      "zh-CN"
    )}</b></div><div class="kv"><span>购药相关</span><b>¥${Math.round(n.income * 0.6).toLocaleString(
      "zh-CN"
    )}</b></div><p class="note" style="margin-top:8px">订单剂型分布与收入按所选时间汇总，数据为原型示例。</p></div></div>`;
  }
  function herbCost() {
    return S.solution.herbs.reduce((sum, h) => {
      const item = D.catalog.find((c) => c.name === h.name);
      return sum + (item ? item.price : 0.3) * h.dose;
    }, 0);
  }
  function lackNames() {
    return S.solution.herbs.filter((h) => h.lack || (S.solution.form === "免煎颗粒" && h.name === "半夏")).map((h) => h.name);
  }
  const FORM_MENU = [
    { key: "免煎颗粒", label: "免煎颗粒" },
    { key: "中药饮片", label: "中药饮片" },
    { key: "protocol", label: "明医好方", go: "/solution/createProtocol" },
    { key: "丸剂", label: "丸剂", children: ["水丸", "大蜜丸", "小蜜丸", "浓缩丸"] },
    { key: "散剂", label: "散剂", children: ["散剂"] },
    { key: "膏方", label: "膏方", badge: "膏方节", children: ["切片膏", "流浸膏"] },
    { key: "特色剂型", label: "特色剂型", children: ["中成药", "外治及其他"] }
  ];
  const VISIBLE_OPTS = [
    ["皆可见", "购药前后药材和克数皆可见"],
    ["购药前克数不可见", "购药前克数不可见，购药后皆可见"],
    ["购药前皆不可见", "购药前皆不可见，购药后皆可见"],
    ["购药后克数不可见", "购药前皆不可见，购药后克数不可见"],
    ["仅药材可见", "购药前后仅药材可见，克数不可见"]
  ];
  const FOLLOW_OPTS = ["关闭随访", "药用完当天", "药用完前1天", "药用完前3天", "药用完前7天"];
  const FEE_OPTS = ["免费", "¥50", "¥100", "¥200", "自定义"];
  const TIER_OPTS = [
    ["亲友价", "诊后服务 ¥0"],
    ["帮扶价", "诊后服务 ¥9"],
    ["帮扶价", "诊后服务 ¥14"],
    ["帮扶价", "诊后服务 ¥19"],
    ["帮扶价", "诊后服务 ¥25"],
    ["帮扶价", "诊后服务 ¥30"],
    ["默认价(86折)", ""]
  ];
  const SPEC_OPTS = ["默认 14岁以下 100ml/包，14岁及以上 150ml/包", "100ml/包", "150ml/包", "200ml/包", "250ml/包"];
  const DECOCT_OPTS = ["皆可", "推荐代煎", "推荐自煎", "仅能自煎", "仅能代煎"];
  const PHRASES = ["忌生冷油腻，饭后温服。", "忌辛辣油腻。", "饭前温服。", "外用，忌内服。", "孕妇慎用。"];

  function pharmacy() {
    return D.pharmacies.find((x) => x.id === S.solution.pharmacy) || D.pharmacies[0];
  }
  function gramTotal() {
    return S.solution.herbs.reduce((sum, h) => sum + Number(h.dose || 0), 0);
  }
  function feeAmount() {
    if (S.solution.fee === "免费") return 0;
    if (S.solution.fee === "自定义") return Number(S.solution.feeCustom || 0);
    return Number(String(S.solution.fee).replace(/[^\d.]/g, "")) || 0;
  }
  function schemeTotal() {
    return (pharmacy().unit || 0) * Number(S.solution.posts || 0) + feeAmount();
  }
  function money(n) {
    return (Math.round(Number(n) * 100) / 100).toFixed(2);
  }
  function unitText(n) {
    const text = String(n);
    const dig = text.includes(".") ? text.split(".")[1].length : 0;
    return Number(n).toFixed(dig > 1 ? 2 : 1);
  }
  function radios(act, value, options) {
    return options
      .map(
        (op) =>
          `<button type="button" class="kf-radio${value === op ? " on" : ""}" data-act="${act}" data-v="${esc(op)}"><i></i>${esc(op)}</button>`
      )
      .join("");
  }
  function selectBox(menu, label, options, current, act) {
    const open = S.solution.menu === menu;
    return `<div class="kf-select-wrap"><button type="button" class="kf-select${open ? " open" : ""}" data-act="toggle-menu" data-menu="${menu}"><span>${esc(
      label
    )}</span><i class="caret"></i></button>${
      open
        ? `<div class="kf-drop">${options
            .map((op) => {
              const value = Array.isArray(op) ? op[0] : op;
              const extra = Array.isArray(op) ? op[1] : "";
              const key = extra ? value + " " + extra : value;
              const on = current === key || current === value;
              return `<button type="button" class="kf-opt${on ? " on" : ""}" data-act="${act}" data-v="${esc(key)}" data-extra="${esc(
                extra
              )}"><span>${esc(value)}</span>${extra ? `<em>${esc(extra)}</em>` : ""}</button>`;
            })
            .join("")}</div>`
        : ""
    }</div>`;
  }
  function formMenu(active) {
    const openSub = String(S.solution.menu || "");
    return `<div class="kf-form-menu">${FORM_MENU.map((item) => {
      if (item.go) return `<a class="kf-form-item" href="#${item.go}">${item.label}</a>`;
      if (item.children) {
        const open = openSub === "sub-" + item.key;
        return `<button type="button" class="kf-form-item${open ? " on" : ""}" data-act="toggle-menu" data-menu="sub-${item.key}">${
          item.label
        }${item.badge ? `<em class="season">${item.badge}</em>` : ""}<i class="arrow">›</i></button>${
          open
            ? `<div class="kf-sub">${item.children
                .map(
                  (c) =>
                    `<button type="button" class="${active === c ? "on" : ""}" data-act="set-form" data-v="${esc(c)}">${esc(c)}</button>`
                )
                .join("")}</div>`
            : ""
        }`;
      }
      return `<button type="button" class="kf-form-item${active === item.key ? " on" : ""}" data-act="set-form" data-v="${esc(
        item.key
      )}">${item.label}</button>`;
    }).join("")}</div>`;
  }

  function viewSolution() {
    const s = S.solution;
    const ph = pharmacy();
    const grams = gramTotal();
    const total = schemeTotal();
    const formOpen = s.menu === "form" || String(s.menu).startsWith("sub-");
    const tabs = ["最近患者", "待接诊", "待通话", "待视频", "待开方"];
    const queue = D.queue.filter((q) => s.continueTab === "最近患者" || q.tab === s.continueTab);
    const diseases = s.diseases
      .map(
        (d, i) =>
          `<span class="disease-tag">${esc(d)}<button type="button" data-act="drop-disease" data-i="${i}">×</button></span>`
      )
      .join("");
    return `<div class="kf"><div class="kf-main"><section class="kf-card"><div class="kf-card-h"><b>患者信息</b><span><button class="btn btn-ghost kf-mini" data-act="open-history">调用历史方案</button><button class="btn btn-ghost kf-mini" data-act="clear-patient">清空</button></span></div><div class="kf-grid-4"><label class="kf-field"><span><i>*</i>姓名</span><input class="control" data-bind="solution.name" placeholder="请输入" value="${esc(
      s.name
    )}"/></label><label class="kf-field"><span><i>*</i>性别</span>${selectBox(
      "gender",
      s.gender || "请选择",
      ["男", "女"],
      s.gender,
      "set-gender"
    )}</label><label class="kf-field"><span><i>*</i>年龄</span><span class="kf-age"><input class="control" data-bind="solution.age" placeholder="请输入" value="${esc(
      s.age
    )}"/><em>岁</em></span></label><label class="kf-field"><span><i>*</i>辨病</span><span class="kf-add-disease">${diseases}<input class="control" data-bind="solution.disease" placeholder="请输入" value="${esc(
      s.disease
    )}"/><button type="button" data-act="add-disease">+ 添加</button></span></label></div><div class="kf-grid-2"><label class="kf-field"><span>辨证</span><input class="control" data-bind="solution.syndrome" placeholder="选填，请输入辨证" value="${esc(
      s.syndrome
    )}"/></label><label class="kf-field"><span>问诊记录</span><span class="kf-more"><input class="control" data-bind="solution.record" placeholder="选填，患者不可见" value="${esc(
      s.record
    )}"/><button type="button" class="btn btn-text" data-act="open-record">更多 ›</button></span></label></div></section><section class="kf-card"><div class="kf-card-h"><b>选择剂型和药房</b></div><div class="kf-grid-2 pharmacy-pick"><label class="kf-field"><span><i>*</i>剂型</span><div class="kf-select-wrap"><button type="button" class="kf-select${
      formOpen ? " open" : ""
    }" data-act="toggle-menu" data-menu="form"><span>${esc(s.form)}</span><i class="caret"></i></button>${
      formOpen ? formMenu(s.form) : ""
    }</div></label><label class="kf-field"><span><i>*</i>药房</span><span class="ph-row"><button type="button" class="ph-current" data-act="more-pharmacy"><i class="ph-logo" style="background:${
      ph.tone
    }">${esc(ph.mark || "药")}</i><b>${esc(ph.name)}</b></button><em class="ph-price">¥${unitText(
      ph.unit
    )}/帖</em><button type="button" class="btn btn-text" data-act="toggle-menu" data-menu="regions">查看代煎区域</button></span>${
      s.menu === "regions" ? `<div class="kf-pop"><b>代煎区域</b><p>${esc(ph.regions || "全国")}</p></div>` : ""
    }</label></div></section><section class="kf-card"><div class="kf-card-h"><b>RP</b><span class="kf-tools"><button class="btn btn-ghost kf-mini" data-act="open-common">调用常用方</button><button class="btn btn-ghost kf-mini" data-act="open-history">调用历史方</button><button class="btn btn-ghost kf-mini" data-act="save-common">存为常用方</button><button class="btn btn-ghost kf-mini" data-act="open-times">按倍改量</button><button class="btn btn-ghost kf-mini" data-act="open-compare">对比处方</button><button class="btn btn-ghost kf-mini" data-act="open-recognize">快捷识方</button><button class="btn btn-ghost kf-mini" data-act="clear-herbs">清空药材</button></span></div><div class="herb-line">${s.herbs
      .map(
        (h, i) =>
          `<div class="herb-pill"><i class="herb-dot"></i><b>${esc(h.name)}</b>${
            h.float ? `<em class="herb-up">上浮${h.float}g</em>` : ""
          }<input data-bind="solution.herbs.${i}.dose" data-render="1" value="${esc(h.dose)}"/><span>g</span><button type="button" class="herb-x" data-act="del-herb" data-i="${i}">×</button></div>`
      )
      .join(
        ""
      )}</div><div class="add-wrap"><button type="button" class="add-dash" data-act="toggle-menu" data-menu="add">+ 添加药材</button>${
      s.menu === "add"
        ? `<div class="kf-drop add-drop"><input class="control" data-bind="solution.herbQ" data-render="1" placeholder="请输入药材" value="${esc(
            s.herbQ
          )}"/>${D.catalog
            .filter((c) => !s.herbQ || c.name.includes(s.herbQ))
            .slice(0, 8)
            .map((c) => `<button type="button" data-act="pick-herb" data-name="${esc(c.name)}">${esc(c.name)}</button>`)
            .join("") || `<div class="empty">没有找到相关药材</div>`}</div>`
        : ""
    }</div><p class="herb-sum">共${s.herbs.length}味药材，${grams}g，¥${unitText(
      ph.unit
    )}/帖 <button type="button" class="btn btn-text" data-act="open-detail-price">查看明细</button></p><div class="kf-line"><span>用药方式</span>${radios(
      "usage",
      s.usage,
      ["内服", "外用"]
    )}<span class="gap">代煎偏好</span>${radios("decoct", s.decoct, DECOCT_OPTS)}</div><div class="kf-line"><span>选择规格</span>${selectBox(
      "spec",
      s.spec,
      SPEC_OPTS,
      s.spec,
      "set-spec"
    )}<em class="hint">患者选择代煎时使用此规格</em></div><div class="kf-line dose-line"><span>用量</span><span>共</span><input class="control tiny" data-bind="solution.posts" data-render="1" value="${esc(
      s.posts
    )}"/><span>帖，每日</span><input class="control tiny" data-bind="solution.perDay" data-render="1" value="${esc(
      s.perDay
    )}"/><span>帖，1帖分</span><input class="control tiny" data-bind="solution.times" data-render="1" value="${esc(
      s.times
    )}"/><span>次服用</span></div><div class="kf-grid-2 advise"><label class="kf-field"><span>医嘱 <button type="button" class="btn btn-text" data-act="toggle-menu" data-menu="phrase">常用医嘱</button></span><textarea class="control" data-bind="solution.note" data-count="1000" placeholder="请输入内容">${esc(
      s.note
    )}</textarea><em class="kf-count">${(s.note || "").length}/1000</em>${
      s.menu === "phrase"
        ? `<div class="kf-drop">${PHRASES.map(
            (p) => `<button type="button" class="kf-opt" data-act="use-phrase" data-v="${esc(p)}">${esc(p)}</button>`
          ).join("")}</div>`
        : ""
    }</label><label class="kf-field"><span>药房留言</span><textarea class="control" disabled placeholder="不支持药房留言，可在医嘱中补充"></textarea><em class="kf-count">0/200</em></label></div><div class="kf-card-h setting-h"><b>方案设置</b></div><div class="kf-grid-4 setting"><label class="kf-field"><span>设置诊金 <em>收 ￥</em></span>${selectBox(
      "fee",
      s.fee,
      FEE_OPTS,
      s.fee,
      "set-fee"
    )}${
      s.fee === "自定义"
        ? `<input class="control" data-bind="solution.feeCustom" data-render="1" placeholder="请输入金额" value="${esc(s.feeCustom)}"/>`
        : ""
    }</label><label class="kf-field"><span>患者在线查看方案</span>${selectBox(
      "visible",
      s.visible,
      VISIBLE_OPTS.map((pair) => pair[0]),
      s.visible,
      "set-visible"
    )}</label><label class="kf-field"><span>随访时间</span>${selectBox(
      "follow",
      s.follow,
      FOLLOW_OPTS,
      s.follow,
      "set-follow"
    )}</label><label class="kf-field"><span>其他设置</span>${selectBox(
      "tier",
      s.priceTier,
      TIER_OPTS,
      s.priceTier,
      "set-tier"
    )}</label></div><div class="kf-total"><div><span>总计</span><b>¥${money(total)}</b><button type="button" class="btn btn-text" data-act="open-detail-price">查看明细</button>${
      (ph.unit || 0) * Number(s.posts || 0) >= 80 ? `<em class="ship">药价满80已包邮</em>` : ""
    }</div><span><button class="btn btn-ghost" data-act="save-draft">存为草稿</button><button class="btn btn-primary" data-act="send-solution">确认并发送给患者</button></span></div></section></div><aside class="kf-side"><div class="kf-card-h"><b>继续开方</b></div><div class="kf-tabs">${tabs
      .map(
        (t) =>
          `<button type="button" class="${s.continueTab === t ? "on" : ""}" data-act="continue-tab" data-v="${t}">${t}</button>`
      )
      .join("")}</div><div class="kf-queue">${
      queue.length
        ? queue
            .map((q) => {
              const i = D.queue.indexOf(q);
              return `<div class="q-item"><i class="q-avatar">${esc(q.name.slice(0, 1))}</i><div><b>${esc(
                q.name
              )}</b><span>${esc(q.phone)}</span><em>${esc(q.date)} ${esc(q.tag)}</em><small>${esc(q.gender)} ${q.age}岁</small></div><button class="btn btn-ghost kf-mini" data-act="fill-queue" data-i="${i}">开方</button></div>`;
            })
            .join("")
        : `<div class="empty">暂无患者</div>`
    }</div></aside></div>`;
  }

  function suggestHerbs() {
    const q = (S.solution.herbQ || "").trim();
    if (!q) return "";
    const list = D.catalog.filter((c) => c.name.includes(q)).slice(0, 6);
    if (!list.length) return `<p class="note">没有找到相关药材</p>`;
    return `<div class="row" style="flex-wrap:wrap">${list
      .map((c) => `<button class="btn btn-ghost" data-act="pick-herb" data-name="${esc(c.name)}">${esc(c.name)}</button>`)
      .join("")}</div>`;
  }
  function viewProtocol() {
    return `<div class="card pad"><div class="between"><div><strong>选择明医好方</strong><p class="sub">团队模式下原型仍可预览。加入后回到普通开方。</p></div><a class="btn btn-ghost" href="#/solution/create">去开普通方</a></div>${D.protocols
      .map(
        (m) =>
          `<div class="entry"><div><b>${esc(m.name)}</b><p class="sub">${esc(m.author)} · ${esc(m.form)} · ${esc(
            m.count
          )}</p><p class="sub">${esc(m.intro)}</p></div><button class="btn btn-primary" data-act="use-protocol" data-id="${
            m.id
          }">加入处方</button></div>`
      )
      .join("")}</div>`;
  }
  function viewConsult() {
    const c = S.consult;
    const list = D.patients.filter((p) => {
      const flag = c.flags[p.id];
      if (c.tab === "reply" && flag !== "reply") return false;
      if (c.tab === "video" && flag !== "video") return false;
      if (c.tab === "rx" && flag !== "rx") return false;
      if (c.q && !(p.name + p.phone + p.complaint).includes(c.q)) return false;
      return true;
    });
    const cur = D.patients.find((p) => p.id === c.id) || list[0];
    const msgs = (cur && c.msgs[cur.id]) || [];
    const tabs = [
      ["all", "全部"],
      ["reply", "待回复"],
      ["video", "待视频"],
      ["rx", "待开方"]
    ];
    return `<div class="split"><div class="side"><div class="pad" style="padding-bottom:8px"><input class="control" placeholder="搜索患者、会话、病历" data-bind="consult.q" data-render="1" value="${esc(
      c.q
    )}"/></div><div class="tabs">${tabs
      .map(([k, n]) => `<button class="${c.tab === k ? "on" : ""}" data-act="ctab" data-k="${k}">${n}</button>`)
      .join("")}</div><div style="overflow:auto">${
      list.length
        ? list
            .map(
              (p) =>
                `<button class="list-item${cur && cur.id === p.id ? " on" : ""}" data-act="cpick" data-id="${p.id}"><b>${esc(
                  p.name
                )}</b> <span class="tag">${esc(p.gender)}${p.age}</span>${
                  c.flags[p.id] === "reply" ? `<span class="tag brand">待回复</span>` : c.flags[p.id] === "video" ? `<span class="tag warn">待视频</span>` : c.flags[p.id] === "rx" ? `<span class="tag">待开方</span>` : ""
                }<div class="sub">${esc(p.complaint)}</div></button>`
            )
            .join("")
        : `<div class="empty">暂无会话</div>`
    }</div></div><div class="chat">${
      cur
        ? `<div class="between" style="background:#fff;padding:10px 14px;border-bottom:1px solid var(--line)"><div><b>${esc(
            cur.name
          )}</b> <span class="sub">${esc(cur.gender)} · ${cur.age}岁 · ${esc(cur.disease)}</span></div><button class="btn btn-ghost" data-act="end-consult">结束问诊</button></div><div class="stream">${msgs
            .map((m) => `<div class="bubble${m.me ? " me" : ""}">${esc(m.text)}<span class="time">${esc(m.time)}</span></div>`)
            .join(
              ""
            )}</div><div class="composer"><div class="tools">${[
            ["问诊单", "inquiry"],
            ["线上开方", "rx"],
            ["电话沟通", "phone"],
            ["视频沟通", "video"],
            ["随访单", "follow"],
            ["赠送消息", "gift"],
            ["图片", "image"],
            ["常用语", "phrase"],
            ["优惠券", "coupon"],
            ["诊金", "fee"]
          ]
            .map(([n, k]) => `<button class="btn btn-ghost" data-act="ctool" data-k="${k}">${n}</button>`)
            .join(
              ""
            )}</div><textarea data-bind="consult.draft" placeholder="输入消息，Enter 发送">${esc(
            c.draft
          )}</textarea><div class="sendline"><button class="btn btn-primary" data-act="send-msg">发送</button></div></div>`
        : `<div class="empty">选择左侧患者后，将展示聊天内容、患者资料、历史病历。</div>`
    }</div><div class="right">${cur ? consultRight(cur) : ""}</div></div>`;
  }
  function consultRight(p) {
    const tab = S.consult.right;
    const tabs = [
      ["profile", "资料"],
      ["record", "病历"],
      ["solution", "方案"],
      ["sheet", "问诊单"]
    ];
    let body = "";
    if (tab === "profile") {
      body = `<div class="kv"><span>姓名</span><b>${esc(p.name)}</b></div><div class="kv"><span>性别年龄</span><b>${p.gender} · ${
        p.age
      }岁</b></div><div class="kv"><span>手机</span><b>${esc(p.phone)}</b></div><div class="kv"><span>主诉</span><b>${esc(
        p.complaint
      )}</b></div><div class="kv"><span>关注来源</span><b>${esc(p.source)}</b></div><div class="row" style="margin-top:12px">${p.tags
        .map((t) => `<span class="tag">${esc(t)}</span>`)
        .join("")}</div>`;
    } else if (tab === "record") {
      body = `<p><b>主诉</b></p><p class="sub">${esc(p.complaint)}</p><p><b>现病史</b></p><p class="sub">症状反复，伴随乏力，纳差。</p><p><b>过敏病史</b></p><p class="sub">未填写</p><button class="btn btn-ghost" data-act="add-record">补充病历</button>`;
    } else if (tab === "solution") {
      const list = S.solutions.filter((s) => s.patient === p.name);
      body = list.length
        ? list
            .map(
              (s) =>
                `<div class="entry"><div><b>${esc(s.disease)}</b><div class="sub">${esc(s.time)} · ${esc(s.status)}</div></div><a href="#/solutionManage/list">查看</a></div>`
            )
            .join("")
        : `<div class="empty">暂无方案</div>`;
    } else {
      body = `<p><b>专病问诊单 · ${esc(p.disease)}</b></p><p class="sub">睡眠、饮食、二便、舌象、既往治疗。</p><button class="btn btn-primary" data-act="ctool" data-k="inquiry">发送默认问诊单</button>`;
    }
    return `<div class="tabs">${tabs
      .map(([k, n]) => `<button class="${tab === k ? "on" : ""}" data-act="cright" data-k="${k}">${n}</button>`)
      .join("")}</div><div class="pad">${body}</div>`;
  }
  function viewClinic() {
    const recent = S.clinicTab === "recent";
    const rows = S.appointments.filter((a) => a.recent === recent);
    return `<div class="card"><div class="tabs"><button class="${recent ? "on" : ""}" data-act="clinic-tab" data-k="recent">最近预约</button><button class="${
      recent ? "" : "on"
    }" data-act="clinic-tab" data-k="history">历史预约</button></div><table class="table"><thead><tr><th>序号</th><th>预约时间</th><th>预约人</th><th>主诉</th><th>状态</th><th>操作</th></tr></thead><tbody>${
      rows.length
        ? rows
            .map((a, i) => {
              const real = S.appointments.indexOf(a);
              return `<tr><td>${i + 1}</td><td>${esc(a.when)}</td><td>${esc(a.who)}</td><td>${esc(
                a.complaint
              )}</td><td>${statusTag(a.status)}</td><td><a href="#/clinic/detail/${real}">查看</a>${
                a.status === "已约" ? ` · <button class="btn btn-text" data-act="cancel-apt" data-i="${real}">取消预约</button>` : ""
              }</td></tr>`;
            })
            .join("")
        : `<tr><td colspan="6"><div class="empty">暂无预约</div></td></tr>`
    }</tbody></table><div class="pad note">共 ${rows.length} 条</div></div>`;
  }
  function statusTag(status) {
    const cls = status === "已约" || status === "已购药" || status === "已支付" || status === "接诊中" ? "ok" : status === "未就诊" || status === "药房已拒单" || status === "已取消" ? "danger" : "warn";
    return `<span class="tag ${cls}">${esc(status)}</span>`;
  }
  function viewClinicDetail(i) {
    const a = S.appointments[i];
    if (!a) return `<div class="empty">预约不存在</div>`;
    const p = D.patients.find((x) => x.name === a.who);
    return `<div class="card pad"><a href="#/clinic/list">返回列表</a><h2 class="h1" style="margin:12px 0">预约详情</h2><div class="kv"><span>就诊机构</span><b>${esc(
      a.org
    )}</b></div><div class="kv"><span>挂号费用</span><b>${esc(a.fee)}</b></div><div class="kv"><span>预约时间</span><b>${esc(
      a.when
    )}</b></div><div class="kv"><span>患者</span><b>${esc(a.who)}</b></div><div class="kv"><span>主诉</span><b>${esc(
      a.complaint
    )}</b></div><div class="kv"><span>病历资料</span><b>实体医疗机构病历资料、检查报告或化验单</b></div><div class="kv"><span>状态</span><b>${statusTag(
      a.status
    )}</b></div><div class="row" style="margin-top:16px">${
      a.status === "已约"
        ? `<button class="btn btn-danger" data-act="cancel-apt" data-i="${i}">取消预约</button><button class="btn btn-ghost" data-act="noshow" data-i="${i}">标记未就诊</button>`
        : ""
    }<button class="btn btn-primary" data-act="rx-for" data-name="${esc(a.who)}">为TA开方</button></div>${
      p ? `<p class="note">手机 ${esc(p.phone)}</p>` : ""
    }</div>`;
  }
  function viewSolutions() {
    const rows = S.solutions.filter((s) => {
      if (S.solStatus && s.status !== S.solStatus) return false;
      if (S.solSource && s.source !== S.solSource) return false;
      if (S.solForm && s.form !== S.solForm) return false;
      if (S.solDisease && !(s.disease || "").includes(S.solDisease)) return false;
      if (S.solQ && !(s.patient + s.disease + (s.rxBrief || "")).includes(S.solQ)) return false;
      if (S.solRange === "今天" && !String(s.time).startsWith("2026-12-08")) return false;
      if (S.solRange === "昨天" && !String(s.time).startsWith("2026-12-07")) return false;
      if (S.solRange === "近7天" && String(s.time) < "2026-12-01") return false;
      if (S.solRange === "本月" && !String(s.time).startsWith("2026-12")) return false;
      return true;
    });
    const ranges = ["今天", "昨天", "近7天", "本月"];
    const forms = ["", "中药饮片", "免煎颗粒", "水丸", "散剂", "切片膏"];
    const types = ["", "个人工作室", "明医好方"];
    const statuses = ["", "已购药", "未购药", "药房已拒单", "待发药"];
    return `<div class="sm-page"><div class="sm-card"><div class="sm-search"><input class="control" data-bind="solQ" placeholder="请搜索患者姓名、诊断、药材名" value="${esc(
      S.solQ
    )}"/><button class="btn btn-primary" data-act="render">搜索</button><button class="btn btn-ghost" data-act="reset-sol">重置</button></div><div class="sm-filters"><label>辨病<input class="control" data-bind="solDisease" placeholder="请输入内容" value="${esc(
      S.solDisease
    )}"/></label><label>剂型<select class="control" data-bind="solForm" data-render="1">${forms
      .map((f) => `<option value="${f}"${S.solForm === f ? " selected" : ""}>${f || "请选择剂型"}</option>`)
      .join("")}</select></label><label>方案类型<select class="control" data-bind="solSource" data-render="1">${types
      .map((f) => `<option value="${f}"${S.solSource === f ? " selected" : ""}>${f || "请选择类型"}</option>`)
      .join("")}</select></label><label>方案状态<select class="control" data-bind="solStatus" data-render="1">${statuses
      .map((f) => `<option value="${f}"${S.solStatus === f ? " selected" : ""}>${f || "请选择状态"}</option>`)
      .join(
        ""
      )}</select></label></div><div class="sm-time"><span>开方时间</span><input class="control" placeholder="开始日期" /><span>-</span><input class="control" placeholder="结束日期" />${ranges
      .map((r) => `<button type="button" class="btn btn-ghost kf-mini${S.solRange === r ? " on" : ""}" data-act="sol-range" data-v="${r}">${r}</button>`)
      .join("")}</div><table class="table sm-table"><thead><tr><th>开方时间</th><th>患者</th><th>诊断</th><th>处方</th><th>方案来源</th><th>方案状态</th><th>诊金</th><th>操作</th></tr></thead><tbody>${
      rows.length
        ? rows
            .map((s) => {
              const i = S.solutions.indexOf(s);
              return `<tr><td>${esc(s.time)}</td><td>${esc(s.patient)}<div class="sub">${esc(s.gender || "")} ${esc(
                s.age || ""
              )}岁</div></td><td>${esc(s.disease)}</td><td>${esc(s.rxBrief || s.form)}</td><td>${esc(
                s.source
              )}</td><td><i class="dot ok"></i>${esc(s.status)}</td><td>${s.fee ? "¥" + s.fee : "免费"}</td><td><button class="btn btn-text" data-act="copy-sol" data-i="${i}">复制方案</button><button class="btn btn-text" data-act="view-sol" data-i="${i}">查看</button></td></tr>`;
            })
            .join("")
        : `<tr><td colspan="8"><div class="empty">还没有方案</div></td></tr>`
    }</tbody></table><div class="sm-pager"><span>共 ${rows.length} 条</span><span>20条/页</span><button class="on">1</button><button disabled>‹</button><button disabled>›</button></div></div>${
      S.solDrawer != null ? solDrawer(S.solDrawer) : ""
    }</div>`;
  }
  function solDrawer(i) {
    const s = S.solutions[i];
    if (!s) return "";
    const herbs = s.herbs || [];
    const cells = herbs
      .map((h) => `<span>${esc(h[0])} ${h[1]}g</span>`)
      .join("");
    return `<div class="sol-mask" data-act="close-drawer"></div><aside class="sol-drawer"><header><b>方案</b><button class="x" data-act="close-drawer">×</button></header><div class="sol-status"><b>${esc(
      s.sign || s.status
    )}</b><p>*${esc(s.visible || "购药前后药材和克数皆可见")}</p><button class="btn btn-text" data-act="toast-ok" data-msg="订单详情为原型示例">查看订单</button></div><section><div class="between"><b>方案</b><span><button class="btn btn-text" data-act="toast-ok" data-msg="已发送到打印">打印</button><button class="btn btn-text" data-act="copy-sol" data-i="${i}">复制方案</button></span></div><p class="sub">开方时间：${esc(
      s.time
    )}</p><div class="kv"><span>科室</span><b>${esc(s.dept || "中医科")}</b></div><div class="sol-person"><span>姓名<br/>${esc(
      s.patient
    )}</span><span>年龄<br/>${esc(s.age)}岁</span><span>性别<br/>${esc(s.gender)}</span></div><p>临床诊断</p><p>${esc(
      s.disease
    )}</p><h3>Rp · ${esc(s.form)}</h3><div class="rp-grid">${cells}</div><p class="usage-line">用法（${esc(
      s.usage || "内服"
    )}）<br/>共${s.posts || 7}帖，每日${s.perDay || 1}帖，1帖分${s.times || 2}次服用</p><p>代煎标准(${esc(
      s.decoct || "推荐代煎"
    )})：默认（${esc(s.spec || "150ml/包")}）</p><button class="btn btn-text" data-act="save-from-sol" data-i="${i}">存为常用方</button><div class="kv"><span>药房</span><b>${esc(
      s.pharmacy
    )}</b></div><div class="kv"><span>患者</span><b>${esc(s.patient)} ${esc(s.gender)} ${esc(s.age)}岁</b></div><div class="kv"><span>订单费用</span><b>¥${Number(
      s.drug
    ).toFixed(2)}</b></div><button class="record-fold" data-act="toast-ok" data-msg="病案记录患者不可见">病案记录 <em>患者不可见</em><span>展开</span></button></section></aside>`;
  }

  function viewClassical() {
    const r = route();
    const type = r.p[2] || "drugs";
    const id = r.p[3];
    const meta = D.classicalTypes.find((t) => t.id === type) || D.classicalTypes[0];
    const q = S.classicQ.trim();
    let main = "";
    if (type === "wuyun") {
      const colors = ["#c4a35a", "#3d8c5a", "#3d7ea6", "#cc5641", "#8a6a4b"];
      const names = ["金", "木", "水", "火", "土"];
      main = `<h2 class="h1">五运六气</h2><p class="sub">选择年份查看运气示意。此图仅作原型，不作为临床依据。</p><div class="row" style="margin:12px 0"><span>年份</span><select class="control" style="width:120px" data-bind="wuyunYear" data-render="1">${[2024, 2025, 2026, 2027]
        .map((y) => `<option${(S.wuyunYear || 2026) == y ? " selected" : ""}>${y}</option>`)
        .join("")}</select></div><div class="wuyun">${names
        .map((n, i) => `<div style="background:${colors[i]}"><b>${n}</b><div>${(Number(S.wuyunYear || 2026) + i) % 10}</div></div>`)
        .join("")}</div><div class="card pad" style="margin-top:12px"><div class="kv"><span>司天</span><b>少阴君火（示意）</b></div><div class="kv"><span>在泉</span><b>阳明燥金（示意）</b></div></div>`;
    } else if (type === "book" && id) {
      const book = D.classical.book.find((b) => b.id === id);
      const ch = Number(r.q.get("ch") || 0);
      main = book
        ? `<a href="#/classical/index/book">返回书架</a><h2 class="h1">${esc(book.name)}</h2><p class="sub">${esc(
            book.author
          )}</p><div class="grid-2"><div>${book.chapters
            .map(
              (c, i) =>
                `<a class="entry" href="#/classical/index/book/${book.id}?ch=${i}"><b>${esc(c)}</b></a>`
            )
            .join("")}</div><div class="card pad"><strong>章节目录 · ${esc(
            book.chapters[ch] || book.chapters[0]
          )}</strong><p class="sub">这里展示章节结构。原型不收录医书原文，阅读时以正式出版物为准。</p></div></div>`
        : `<div class="empty">未找到书籍</div>`;
    } else if (id) {
      const item = (D.classical[type] || []).find((x) => x.id === id);
      main = item
        ? `<a href="#/classical/index/${type}">返回${esc(meta.name)}</a><h2 class="h1">${esc(item.name)}</h2>${
            item.doctor ? `<p class="sub">${esc(item.doctor)}</p>` : ""
          }<p>${esc(item.brief || "")}</p>${
            item.ancient ? `<div class="kv"><span>古代剂量</span><b>${esc(item.ancient)}</b></div><div class="kv"><span>现代剂量（仅供参考）</span><b>${esc(item.modern)}</b></div>` : ""
          }${
            type === "formula" || type === "case"
              ? `<button class="btn btn-primary" data-act="classic-to-rx" data-name="${esc(item.name)}">加入处方</button>`
              : ""
          }`
        : `<div class="empty">暂无内容</div>`;
    } else {
      let items = D.classical[type] || [];
      if (q) items = items.filter((it) => (it.name + (it.brief || "") + (it.author || "") + (it.doctor || "")).includes(q));
      main = `<div class="between"><h2 class="h1">${esc(meta.name)}</h2><input class="control" style="width:260px" placeholder="搜索${esc(
        meta.name
      )}" data-bind="classicQ" data-render="1" value="${esc(S.classicQ)}"/></div>${
        items.length
          ? items
              .map(
                (it) =>
                  `<a class="entry" href="#/classical/index/${type}/${it.id}"><div><b>${esc(it.name)}</b><div class="sub">${esc(
                    it.brief || it.author || ""
                  )}</div></div><span>查看</span></a>`
              )
              .join("")
          : `<div class="empty">暂无搜索结果</div>`
      }`;
    }
    return `<div class="classic"><nav>${D.classicalTypes
      .map(
        (t) =>
          `<a class="${t.id === type ? "on" : ""}" href="#/classical/index/${t.id}">${esc(t.name)}</a>`
      )
      .join("")}</nav><div class="pad" style="overflow:auto">${main}</div></div>`;
  }
  function caseShell(inner) {
    const p = route().path;
    const tab = p.includes("folders") ? "folders" : "list";
    return `<div class="card" style="margin-bottom:12px"><div class="tabs"><a class="${
      tab === "list" ? "on" : ""
    }" href="#/medical-case/list">个人医案</a><a class="${tab === "folders" ? "on" : ""}" href="#/medical-case/folders">医案夹</a><span style="flex:1"></span><a class="btn btn-primary" style="margin:6px 12px" href="#/medical-case/create">新建医案</a></div></div>${inner}`;
  }
  function viewCaseList() {
    const rows = S.cases.filter((c) => {
      if (S.caseTag !== "全部" && !(c.tags || []).includes(S.caseTag)) return false;
      if (S.caseQ && !(c.name + c.patient + (c.tags || []).join("")).includes(S.caseQ)) return false;
      return true;
    });
    return caseShell(`<div class="card pad"><div class="filters"><input class="control" placeholder="搜索医案名，标签等" data-bind="caseQ" data-render="1" value="${esc(
      S.caseQ
    )}"/><select class="control" data-bind="caseSort" data-render="1"><option${
      S.caseSort === "最近更新" ? " selected" : ""
    }>最近更新</option><option${S.caseSort === "最近就诊" ? " selected" : ""}>最近就诊</option></select><button class="btn btn-ghost" data-act="manage-tags">管理标签</button></div><div class="row" style="flex-wrap:wrap;margin-bottom:8px"><button class="btn btn-ghost${
      S.caseTag === "全部" ? " active" : ""
    }" data-act="case-tag" data-t="全部">全部</button>${S.tags
      .map(
        (t) =>
          `<button class="btn btn-ghost${S.caseTag === t ? " active" : ""}" data-act="case-tag" data-t="${esc(t)}">${esc(t)}</button>`
      )
      .join("")}</div>${
      rows.length
        ? rows
            .map((c) => {
              const i = S.cases.indexOf(c);
              return `<a class="entry" href="#/medical-case/${i}"><div><b>${esc(c.name)}</b><div class="sub">${esc(
                c.patient
              )} · ${esc(c.gender)} · ${c.age}岁 · ${esc(c.date)} · ${esc(c.folder)}</div><div class="row">${(c.tags || [])
                .map((t) => `<span class="tag">${esc(t)}</span>`)
                .join("")}</div></div><span>查看</span></a>`;
            })
            .join("")
        : `<div class="empty">暂无医案</div>`
    }</div>`);
  }
  function ensureDraft(fromId) {
    if (fromId != null) {
      const c = S.cases[fromId];
      if (!c) return;
      if (!S.draftCase || S.draftCase._from !== fromId) S.draftCase = { ...JSON.parse(JSON.stringify(c)), _from: fromId };
      return;
    }
    if (!S.draftCase || S.draftCase._from != null) {
      S.draftCase = {
        _from: null,
        name: "",
        patient: "",
        gender: "女",
        age: "",
        folder: S.folders[0] ? S.folders[0].name : "默认医案夹",
        tags: [],
        date: "2026-12-07",
        visits: [{ symptom: "", rx: "", summary: "" }]
      };
    }
  }
  function viewCaseForm(editId) {
    ensureDraft(editId);
    const c = S.draftCase;
    const v = c.visits[0] || { symptom: "", rx: "", summary: "" };
    return `<div class="card pad"><div class="between"><a href="#/medical-case/list">返回</a><div class="row"><button class="btn btn-ghost" data-act="add-visit">添加复诊</button><button class="btn btn-primary" data-act="save-case">保存</button></div></div><div class="grid-2" style="margin-top:12px"><div><label class="sub">医案名</label><input class="control" data-bind="draftCase.name" value="${esc(
      c.name
    )}" placeholder="请填写医案名" style="margin:6px 0 10px"/><label class="sub">患者姓名</label><input class="control" data-bind="draftCase.patient" value="${esc(
      c.patient
    )}" placeholder="请填写患者姓名" style="margin:6px 0 10px"/><div class="row"><select class="control" data-bind="draftCase.gender">${["女", "男"]
      .map((g) => `<option${c.gender === g ? " selected" : ""}>${g}</option>`)
      .join("")}</select><input class="control" data-bind="draftCase.age" value="${esc(
      c.age
    )}" placeholder="年龄"/></div><label class="sub">医案夹</label><select class="control" data-bind="draftCase.folder" style="margin-top:6px">${S.folders
      .map((f) => `<option${c.folder === f.name ? " selected" : ""}>${esc(f.name)}</option>`)
      .join("")}</select><label class="sub">就诊日期</label><input class="control" data-bind="draftCase.date" value="${esc(
      c.date
    )}" style="margin-top:6px"/><div class="row" style="margin-top:10px;flex-wrap:wrap">${(c.tags || [])
      .map((t) => `<span class="tag">${esc(t)}</span>`)
      .join("")}<button class="btn btn-ghost" data-act="edit-case-tags">添加标签</button></div></div><div><label class="sub">患者症候</label><textarea class="control" data-bind="draftCase.visits.0.symptom">${esc(
      v.symptom
    )}</textarea><label class="sub">处方</label><textarea class="control" data-bind="draftCase.visits.0.rx">${esc(
      v.rx
    )}</textarea><label class="sub">治疗总结</label><textarea class="control" data-bind="draftCase.visits.0.summary">${esc(
      v.summary
    )}</textarea><div class="row"><button class="btn btn-ghost" data-act="fake-upload">上传图片</button><button class="btn btn-ghost" data-act="fake-voice">录入语音</button></div><p class="note">图片与录音在原型里只提示成功，不实际上传。</p>${c.visits
      .slice(1)
      .map(
        (visit, i) =>
          `<div class="visit"><b>复诊 ${i + 1}</b><p class="sub">${esc(visit.symptom || "（待填写）")}</p></div>`
      )
      .join("")}</div></div></div>`;
  }
  function viewCaseDetail(i) {
    const c = S.cases[i];
    if (!c) return `<div class="empty">医案不存在</div>`;
    return `<div class="card pad"><div class="between"><a href="#/medical-case/list">返回</a><div class="row"><a class="btn btn-ghost" href="#/medical-case/${i}/edit">编辑</a><button class="btn btn-danger" data-act="del-case" data-i="${i}">删除医案</button><button class="btn btn-primary" data-act="case-chat" data-name="${esc(
      c.patient
    )}">查看对话</button></div></div><h2 class="h1" style="margin-top:12px">${esc(c.name)}</h2><p class="sub">${esc(c.patient)} · ${esc(
      c.gender
    )} · ${c.age}岁 · ${esc(c.date)} · ${esc(c.folder || "默认医案夹")}</p><div class="row">${(c.tags || [])
      .map((t) => `<span class="tag">${esc(t)}</span>`)
      .join("")}</div>${(c.visits || [])
      .map(
        (v, idx) =>
          `<div class="visit"><b>${idx === 0 ? "初诊" : "复诊 " + idx}</b><div class="kv"><span>患者症候</span><b>${esc(
            v.symptom
          )}</b></div><div class="kv"><span>处方</span><b>${esc(v.rx)}</b></div><div class="kv"><span>治疗总结</span><b>${esc(
            v.summary
          )}</b></div></div>`
      )
      .join("")}</div>`;
  }
  function viewFolders() {
    const rows = S.folders.filter((f) => !S.folderQ || f.name.includes(S.folderQ));
    return caseShell(`<div class="card pad"><div class="between"><input class="control" style="width:240px" placeholder="搜索医案夹名称" data-bind="folderQ" data-render="1" value="${esc(
      S.folderQ
    )}"/><button class="btn btn-primary" data-act="new-folder">添加医案夹</button></div>${
      rows.length
        ? rows
            .map((f) => {
              const i = S.folders.indexOf(f);
              const count = S.cases.filter((c) => c.folder === f.name).length;
              return `<div class="entry"><a href="#/medical-case/folders/${i}"><b>${esc(f.name)}</b><div class="sub">${count} 则医案</div></a><span><button class="btn btn-text" data-act="rename-folder" data-i="${i}">重命名</button><button class="btn btn-text" data-act="del-folder" data-i="${i}">删除</button></span></div>`;
            })
            .join("")
        : `<div class="empty">暂无医案夹</div>`
    }</div>`);
  }
  function viewFolderDetail(i) {
    const f = S.folders[i];
    if (!f) return `<div class="empty">医案夹不存在</div>`;
    const rows = S.cases.filter((c) => c.folder === f.name);
    return `<div class="card pad"><a href="#/medical-case/folders">返回医案夹</a><h2 class="h1">${esc(f.name)}</h2>${
      rows.length
        ? rows
            .map((c) => {
              const idx = S.cases.indexOf(c);
              return `<a class="entry" href="#/medical-case/${idx}"><b>${esc(c.name)}</b><span>${esc(c.patient)}</span></a>`;
            })
            .join("")
        : `<div class="empty">这个医案夹还没有医案</div>`
    }</div>`;
  }
  function viewTeam() {
    const t = S.team;
    const tabs = [
      ["home", "团队首页"],
      ["consult", "问诊"],
      ["orders", "订单流水"],
      ["perf", "综合绩效"]
    ];
    let body = "";
    if (S.teamTab === "home") {
      body = `<div class="cover">${esc(t.cover || t.name)}</div><div class="between" style="margin-top:12px"><div><h2 class="h1">${esc(
        t.name
      )}</h2><p class="sub">${esc(t.intro)}</p><p class="sub">共 ${t.doctors.length} 位医师</p></div><div class="qr-mini">团队接诊码</div></div><div class="row" style="margin:12px 0"><button class="btn btn-ghost" data-act="download-qr">下载图片</button><button class="btn btn-ghost" data-act="share-team">分享</button><a class="btn btn-primary" href="#/cooperateClinic/setting">编辑</a></div>${t.doctors
        .map((d, i) => {
          return `<div class="doctor-card"><div class="avatar">${esc(d.name.slice(0, 1))}</div><div style="flex:1"><b>${esc(
            d.name
          )}</b> <span class="sub">${esc(d.title)} · ${esc(d.place)}</span><div class="sub">擅长：${esc(
            d.goodAt
          )}</div><div class="row" style="margin-top:6px">${statusTag(d.status)}<span class="tag">${
            d.textOn ? "图文" : "图文未开启"
          }</span><span class="tag">${d.phoneOn ? "电话" : "电话未开启"}</span><span class="tag">${
            d.videoOn ? "视频" : "视频未开启"
          }</span></div></div><div><div class="sub">问诊 ${d.consult} · 订单 ${d.orders}</div><button class="btn btn-text" data-act="doc-detail" data-i="${i}">查看</button></div></div>`;
        })
        .join("")}`;
    } else if (S.teamTab === "consult") {
      body = `<table class="table"><thead><tr><th>医师</th><th>图文次数</th><th>图文收入</th><th>电话次数</th><th>电话收入</th><th>视频次数</th><th>视频收入</th></tr></thead><tbody>${t.doctors
        .map(
          (d) =>
            `<tr><td>${esc(d.name)}</td><td>${d.textOn ? d.consult : 0}</td><td>¥${d.textOn ? d.consult * d.feeText : 0}</td><td>${
              d.phoneOn ? Math.round(d.consult * 0.2) : 0
            }</td><td>¥${d.phoneOn ? Math.round(d.consult * 0.2) * d.feePhone : 0}</td><td>${
              d.videoOn ? Math.round(d.consult * 0.1) : 0
            }</td><td>¥${d.videoOn ? Math.round(d.consult * 0.1) * d.feeVideo : 0}</td></tr>`
        )
        .join("")}</tbody></table>`;
    } else if (S.teamTab === "orders") {
      body = `<div class="between"><span class="sub">订单流水：接单后计入金额 · 当月数据</span><button class="btn btn-ghost" data-act="export-team">导出数据</button></div><table class="table"><thead><tr><th>日期</th><th>医师</th><th>药房</th><th>剂型</th><th>订单数</th><th>状态</th></tr></thead><tbody><tr><td>2026-12-06</td><td>李清和</td><td>仲圣中药房 · 杭州</td><td>中药饮片</td><td>6</td><td>${statusTag(
        "正常接单"
      )}</td></tr><tr><td>2026-12-05</td><td>周晚晴</td><td>同仁堂代煎中心</td><td>水丸</td><td>3</td><td>${statusTag(
        "正常接单"
      )}</td></tr><tr><td>2026-12-04</td><td>韩石</td><td>岭南膏方馆</td><td>切片膏</td><td>0</td><td>${statusTag(
        "已下架"
      )}</td></tr></tbody></table>`;
    } else {
      body = `<div class="grid-4">${[
        ["总收入", "¥48,620"],
        ["问诊收入", "¥12,400"],
        ["方案诊金", "¥9,860"],
        ["方案数", "153"]
      ]
        .map(([k, v]) => `<div class="card stat"><span>${k}</span><b>${v}</b></div>`)
        .join("")}</div><p class="note">可按日期范围、按月份、按医生查看。原型固定展示 2026年12月。</p>`;
    }
    return `<div class="card"><div class="tabs">${tabs
      .map(([k, n]) => `<button class="${S.teamTab === k ? "on" : ""}" data-act="team-tab" data-k="${k}">${n}</button>`)
      .join("")}</div><div class="pad">${body}</div></div>`;
  }
  function viewTeamSetting() {
    const t = S.team;
    return `<div class="card pad" style="max-width:720px"><a href="#/cooperateClinic/index">返回团队首页</a><h2 class="h1">编辑团队信息</h2><label class="sub">团队名称</label><input class="control" data-bind="team.name" value="${esc(
      t.name
    )}" style="margin:6px 0 10px"/><label class="sub">团队简介</label><textarea class="control" data-bind="team.intro">${esc(
      t.intro
    )}</textarea><label class="sub">团队封面</label><div class="row"><button class="btn btn-ghost" data-act="fake-upload">上传图片</button><span class="sub">当前：${esc(
      t.cover || "未设置"
    )}</span></div><div class="row" style="margin-top:16px"><a class="btn btn-ghost" href="#/cooperateClinic/index">取消</a><button class="btn btn-primary" data-act="save-team">保存</button></div></div>`;
  }
  function viewAI() {
    const agent = S.agents.find((a) => a.id === S.ai.id) || S.agents[0];
    return `<div class="split"><div class="side"><div class="pad"><button class="btn btn-primary" data-act="ai-new" style="width:100%">开启新话题</button><button class="btn btn-ghost" data-act="ai-create" style="width:100%;margin-top:8px">创建智能体</button></div><div class="pad" style="padding-top:0"><div class="sub">我的智能体</div>${S.agents
      .map(
        (a) =>
          `<div class="agent${a.id === agent.id ? " on" : ""}" data-act="ai-pick" data-id="${a.id}"><b>${esc(
            a.name
          )}</b><div class="sub">${esc(a.intro || "暂无介绍")}</div></div>`
      )
      .join("")}</div></div><div class="chat"><div class="chat-ai"><div class="pad"><b>${esc(agent.name)}</b><div class="sub">${esc(
      agent.intro
    )}</div></div><div class="stream">${S.ai.msgs
      .map((m) => `<div class="bubble${m.me ? " me" : ""}">${esc(m.text)}</div>`)
      .join(
        ""
      )}</div><div class="composer"><textarea data-bind="ai.draft" placeholder="请输入">${esc(
      S.ai.draft
    )}</textarea><div class="sendline"><button class="btn btn-ghost" data-act="ai-clear-agent" data-id="${
      agent.id
    }" ${agent.system ? "disabled" : ""}>删除智能体</button><button class="btn btn-primary" data-act="ai-send">发送</button></div></div></div></div></div>`;
  }
  function viewAssistant() {
    const list = S.team.doctors;
    return `<div class="login-page"><header class="login-top">仲圣中医网页版</header><div class="login-wrap"><div class="login-card" style="width:520px"><h1>选择医生</h1><p class="sub">未开通工作室时，可以助理身份选择医生登录。原型里点选即可进入该医生工作台。</p>${list
      .map(
        (d, i) =>
          `<button class="list-item" data-act="pick-doctor" data-i="${i}"><b>${esc(d.name)}</b><div class="sub">${esc(
            d.title
          )} · ${esc(d.place)}</div></button>`
      )
      .join("")}<p class="login-hint"><a href="#/login">返回短信登录</a></p></div></div></div>`;
  }
  function render() {
    const r = route();
    if (authedPath(r.p) && !S.authed) {
      const qs = r.q && r.q.toString ? r.q.toString() : "";
      sessionStorage.setItem("djzy-next", "/" + r.p.join("/") + (qs ? "?" + qs : ""));
      if (location.hash !== "#/login") location.hash = "/login";
      return;
    }
    const p = r.p;
    let html = "";
    if (p[0] === "login") html = loginView();
    else if (p[0] === "agreement")
      html = docView("服务协议", [
        "使用仲圣中医网页版，即表示医师理解线上问诊、开方和随访发生在互联网医院场景。",
        "账号仅限本人使用，不支持多人同时登录。患者通过工作室码联系医师，平台不公开医师私人手机号。"
      ]);
    else if (p[0] === "privacy")
      html = docView("隐私政策", [
        "原型不采集真实手机号，输入内容只保存在当前浏览器会话。",
        "正式产品的病历、处方和聊天记录由医疗机构按照其隐私政策存储。"
      ]);
    else if (p[0] === "assistant") html = viewAssistant();
    else if (p[0] === "dashboard") html = shell("首页", D.doctor.studio, viewDashboard());
    else if (p[0] === "solution" && p[1] === "createProtocol") html = shell("开明医好方", "线上开方", viewProtocol());
    else if (p[0] === "solution") html = shell("线上开方", "", viewSolution(), true);
    else if (p[0] === "consult") html = shell("咨询", "会话", viewConsult(), true);
    else if (p[0] === "clinic" && p[1] === "detail") html = shell("预约详情", "门诊预约", viewClinicDetail(Number(p[2])));
    else if (p[0] === "clinic") html = shell("门诊预约", "最近预约与历史预约", viewClinic());
    else if (p[0] === "solutionManage") html = shell("方案管理", "", viewSolutions(), true);
    else if (p[0] === "classical") html = shell("经典", "", viewClassical(), true);
    else if (p[0] === "medical-case" && p[1] === "create") html = shell("新建医案", "医案", viewCaseForm(null));
    else if (p[0] === "medical-case" && p[1] === "folders" && p[2] != null) html = shell("医案夹详情", "医案", viewFolderDetail(Number(p[2])));
    else if (p[0] === "medical-case" && p[1] === "folders") html = shell("医案夹", "医案", viewFolders());
    else if (p[0] === "medical-case" && p[2] === "edit") html = shell("编辑医案", "医案", viewCaseForm(Number(p[1])));
    else if (p[0] === "medical-case" && p[1] && p[1] !== "list") html = shell("医案详情", "医案", viewCaseDetail(Number(p[1])));
    else if (p[0] === "medical-case") html = shell("个人医案", "医案", viewCaseList());
    else if (p[0] === "cooperateClinic" && p[1] === "setting") html = shell("编辑团队信息", "我的团队", viewTeamSetting());
    else if (p[0] === "cooperateClinic") html = shell("我的团队", S.team.name, viewTeam());
    else if (p[0] === "aiAgent") html = shell("AI助手", "小家", viewAI(), true);
    else html = shell("页面不存在", "", `<div class="card pad"><p>这个地址没有对应页面。</p><a href="#/dashboard/analysis">回首页</a></div>`);
    app.innerHTML = html;
    const stream = document.querySelector(".stream");
    if (stream) stream.scrollTop = stream.scrollHeight;
  }

  function setBind(el) {
    const path = el.dataset.bind.split(".");
    let obj = S;
    for (let i = 0; i < path.length - 1; i++) {
      const key = path[i];
      if (obj[key] == null) return;
      obj = obj[key];
    }
    const last = path[path.length - 1];
    if (el.type === "checkbox") obj[last] = el.checked;
    else if (el.tagName === "SELECT" && el.dataset.bind === "solution.pharmacy") obj[last] = el.value;
    else obj[last] = el.value;
    if (el.dataset.bind === "solution.herbs" ) return;
    if (String(el.dataset.bind).includes("decoct")) {
      const m = el.dataset.bind.match(/herbs\.(\d+)/);
      if (m) S.solution.herbs[m[1]].decoct = el.value === "常规" ? "" : el.value;
    }
  }

  function enter(name) {
    S.authed = true;
    sessionStorage.setItem("djzy-proto", "1");
    if (name) {
      D.doctor.name = name;
      D.doctor.studio = name + "的工作室";
    }
    const next = sessionStorage.getItem("djzy-next");
    sessionStorage.removeItem("djzy-next");
    go(next && next !== "/login" ? next : "/dashboard/analysis");
  }

  function applyFormula(herbs, disease) {
    S.solution.herbs = herbs.map(([name, dose]) => ({ name, dose, decoct: "" }));
    if (disease) S.solution.disease = disease;
    toast("已加入处方");
  }

  const acts = {
    mask(e) {
      if (e.target.dataset.act === "mask") closeModal();
    },
    close: closeModal,
    user() {
      S.userOpen = !S.userOpen;
      render();
    },
    logout() {
      S.authed = false;
      sessionStorage.removeItem("djzy-proto");
      go("/login");
    },
    "login-mode"(el) {
      S.login.mode = el.dataset.mode;
      render();
    },
    "send-code"() {
      if (!S.login.phone) return toast("请输入手机号");
      S.login.sent = true;
      toast("验证码已发送（原型验证码任意填写）");
    },
    "login-ok"() {
      if (S.login.mode !== "qr" && !S.login.agree) return;
      if (S.login.mode !== "qr" && !S.login.phone) return toast("请输入手机号");
      enter();
    },
    "assist-login"() {
      go("/assistant/selection");
    },
    "pick-doctor"(el) {
      const d = S.team.doctors[el.dataset.i];
      enter(d.name);
    },
    range(el) {
      S.range = el.dataset.k;
      render();
    },
    render() {
      render();
    },
    dose(el) {
      const h = S.solution.herbs[el.dataset.i];
      h.dose = Math.max(1, h.dose + Number(el.dataset.d));
      render();
    },
    "del-herb"(el) {
      S.solution.herbs.splice(Number(el.dataset.i), 1);
      S.modal = null;
      render();
    },
    "add-herb"() {
      const name = (S.solution.herbQ || "").trim();
      if (!name) return toast("请输入药材");
      const known = D.catalog.find((c) => c.name === name);
      if (!known && !D.catalog.some((c) => c.name.includes(name))) return toast("没有找到相关药材");
      const use = known ? known.name : D.catalog.find((c) => c.name.includes(name)).name;
      S.solution.herbs.push({ name: use, dose: 10, decoct: "" });
      S.solution.herbQ = "";
      render();
    },
    "pick-herb"(el) {
      S.solution.herbs.push({ name: el.dataset.name, dose: 10, decoct: "" });
      S.solution.herbQ = "";
      render();
    },
    usage(el) {
      S.solution.usage = el.dataset.v;
      render();
    },
    decoct(el) {
      S.solution.decoct = el.dataset.v;
      render();
    },
    "pick-patient"() {
      modal(
        "选择患者",
        D.patients
          .map(
            (p) =>
              `<button class="list-item" data-act="set-patient" data-id="${p.id}"><b>${esc(p.name)}</b><div class="sub">${p.gender} · ${p.age}岁 · ${esc(
                p.complaint
              )}</div></button>`
          )
          .join(""),
        ""
      );
    },
    "set-patient"(el) {
      const p = patient(el.dataset.id);
      S.solution.patientId = p.id;
      S.solution.disease = p.disease;
      S.solution.syndrome = p.syndrome;
      S.modal = null;
      toast("已切换患者");
    },
    "open-common"() {
      const cat = S.commonCat || "我的";
      const tab = S.commonTab || "全部";
      const list = D.commonFormulas.filter((f) => (f.group || "我的") === cat);
      modal(
        "常用方",
        `<div class="cf-modal"><aside>${(D.formulaGroups || ["我的"])
          .map(
            (g) =>
              `<button type="button" class="${cat === g ? "on" : ""}" data-act="common-cat" data-v="${esc(g)}">${esc(g)}</button>`
          )
          .join(
            ""
          )}</aside><div><div class="cf-bar"><input id="common-q" class="control" placeholder="搜索"/><span><button type="button" class="${
          tab === "全部" ? "on" : ""
        }" data-act="common-tab" data-v="全部">全部</button><button type="button" class="${
          tab === "未分组" ? "on" : ""
        }" data-act="common-tab" data-v="未分组">未分组</button><button type="button" class="btn btn-text" data-act="group-manage">设置</button></span></div><div class="cf-head"><span>方名</span><span>方剂信息</span><span>操作</span></div>${
          list
            .map(
              (f) =>
                `<div class="cf-row" data-formula="${esc(f.name + (f.info || ""))}"><b>${esc(f.name)}</b><p>${esc(
                  f.info || f.herbs.map((h) => h[0] + h[1] + "g").join("、")
                )}</p><span><button class="btn btn-text" data-act="common-detail" data-id="${
                  f.id
                }">详情</button><button class="btn btn-primary kf-mini" data-act="use-common" data-id="${f.id}">加入处方</button><button class="btn btn-text" data-act="del-common" data-id="${
                  f.id
                }">…</button></span></div>`
            )
            .join("") || `<div class="empty">还没有常用方哦</div>`
        }</div></div>`,
        "",
        true
      );
    },
    "common-cat"(el) {
      S.commonCat = el.dataset.v;
      acts["open-common"]();
    },
    "common-tab"(el) {
      S.commonTab = el.dataset.v;
      acts["open-common"]();
    },
    "common-detail"(el) {
      const f = D.commonFormulas.find((x) => x.id === el.dataset.id);
      modal(
        f.name,
        `<p>${esc(f.info || "")}</p><p class="sub">${esc(f.disease || "")} ${esc(f.syndrome || "")}</p>`,
        `<button class="btn btn-ghost" data-act="open-common">返回</button><button class="btn btn-primary" data-act="use-common" data-id="${f.id}">加入处方</button>`
      );
    },
    "group-manage"() {
      modal(
        "分组管理",
        `<div class="entry"><b>我的-失眠</b><span><button class="btn btn-text" data-act="toast-ok" data-msg="修改成功">编辑</button><button class="btn btn-text" data-act="toast-ok" data-msg="确定要删除该分组吗？已取消">删除</button></span></div><div class="field" style="margin-top:12px"><input id="group-name" placeholder="请输入分组名称"/><button class="btn btn-primary" data-act="add-group">新建分组</button></div>`,
        `<button class="btn btn-primary" data-act="open-common">关闭</button>`
      );
    },
    "add-group"() {
      const name = ((document.getElementById("group-name") || {}).value || "").trim();
      if (!name) return toast("分组名不能为空");
      toast("保存成功");
    },
    "edit-common"() {
      toast("已打开编辑常用方");
    },
    "del-common"(el) {
      modal(
        "删除常用方",
        "<p>确认要删除该常用方么？</p>",
        `<button class="btn btn-ghost" data-act="open-common">取消</button><button class="btn btn-danger" data-act="do-del-common" data-id="${el.dataset.id}">确认</button>`
      );
    },
    "do-del-common"(el) {
      const i = D.commonFormulas.findIndex((f) => f.id === el.dataset.id);
      if (i >= 0) D.commonFormulas.splice(i, 1);
      S.modal = null;
      toast("删除成功");
    },
    "use-common"(el) {
      const f = D.commonFormulas.find((x) => x.id === el.dataset.id);
      S.modal = null;
      S.solution.syndrome = f.syndrome;
      applyFormula(f.herbs, f.disease);
    },
    "open-history"() {
      const rows = S.historyAll ? D.historyFormulas : [];
      modal(
        "历史方",
        `<div class="hist-bar"><input class="control" placeholder="搜索患者姓名、诊断、药材名"/><button class="btn btn-primary" data-act="toast-ok" data-msg="已按条件搜索">搜索</button><button class="btn btn-ghost" data-act="toast-ok" data-msg="已重置">重置</button><label class="agree"><input type="checkbox" data-act="history-toggle" ${
          S.historyAll ? "checked" : ""
        }/> 查看全部历史方</label></div><div class="cf-head"><span>开方时间</span><span>患者</span><span>方案信息</span><span>操作</span></div>${
          rows.length
            ? rows
                .map(
                  (f) =>
                    `<div class="cf-row"><b>${esc(f.time)}</b><p>${esc(f.patient)} · ${esc(f.disease)}</p><span>${esc(
                      f.form
                    )}</span><button class="btn btn-primary kf-mini" data-act="ask-history" data-id="${f.id}">选择此方</button></div>`
                )
                .join("")
            : `<div class="hist-empty"><div class="printer"></div><p>还没有历史方哦</p></div>`
        }`,
        "",
        true
      );
    },
    "history-toggle"() {
      S.historyAll = !S.historyAll;
      acts["open-history"]();
    },
    "ask-history"(el) {
      const f = D.historyFormulas.find((x) => x.id === el.dataset.id);
      modal(
        "加入处方",
        `<p>历史方：${esc(f.patient)} · ${esc(f.disease)} · ${esc(f.form)}</p><p class="sub">${
          f.form !== S.solution.form ? "该历史方案和当前所选剂型不一致。" : "剂型与当前方案一致。"
        }</p>`,
        `<button class="btn btn-ghost" data-act="use-history" data-id="${f.id}" data-mode="herb">仅调用药材</button><button class="btn btn-primary" data-act="use-history" data-id="${f.id}" data-mode="all">调用药材同时切换药房</button>`
      );
    },
    "use-history"(el) {
      const f = D.historyFormulas.find((x) => x.id === el.dataset.id);
      if (el.dataset.mode === "all") S.solution.form = f.form;
      S.modal = null;
      applyFormula(f.herbs, f.disease);
    },
    "open-recognize"() {
      modal(
        "快捷识方",
        `<label class="kf-field"><span>输入处方</span><textarea class="control" id="recognize-text" data-count="500" placeholder="请填写"></textarea><em class="kf-count">0/500</em></label><label class="kf-field"><span>图片识方</span><button type="button" class="btn btn-ghost" data-act="recognize-photo">点击上传图片</button></label><label class="kf-field"><span>语音识别</span><button type="button" class="btn btn-ghost" data-act="recognize-voice">开始录音</button></label>`,
        `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="do-recognize">录入</button>`
      );
    },
    "recognize-photo"() {
      toast("请选择处方图片。原型不实际上传。");
    },
    "recognize-voice"() {
      toast(S.recording ? "已停止录音" : "开始录音");
      S.recording = !S.recording;
    },
    "do-recognize"() {
      const text = ((document.getElementById("recognize-text") || {}).value || "").trim();
      if (!text) return toast("处方内容不能为空");
      const found = [];
      D.catalog.forEach((c) => {
        const i = text.indexOf(c.name);
        if (i >= 0) {
          const rest = text.slice(i + c.name.length);
          const n = parseInt(rest, 10);
          found.push({ name: c.name, dose: n || 10, decoct: c.decoct || "" });
        }
      });
      if (!found.length) return toast("未解析到有效药材");
      S.solution.herbs = found;
      S.modal = null;
      toast("处方已录入");
    },
    "open-times"() {
      const total = S.solution.herbs.reduce((sum, h) => sum + Number(h.dose || 0), 0);
      modal(
        "按倍改量",
        `<p>所有药材按倍改量后将四舍五入取整</p><p class="times-line">当前总剂量 <b>${total}g</b> × <input id="times-num" value="1.0"/> 倍</p><p>修改后总剂量 <b id="times-out">${total}g</b></p>`,
        `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="do-times">保存</button>`
      );
    },
    "do-times"() {
      const n = Number((document.getElementById("times-num") || {}).value || 1);
      if (!n || n <= 0) return toast("请输入倍数");
      S.solution.herbs.forEach((h) => (h.dose = Math.max(1, Math.round(h.dose * n))));
      S.modal = null;
      toast("剂量已调整");
    },
    "open-compare"() {
      const cur = S.solution.herbs.map((h) => `${esc(h.name)}${h.dose}g`).join("、");
      modal(
        "对比处方",
        `<div class="compare"><div><div class="sub">当前方案 · 正在开方</div><b>${esc(S.solution.disease)}</b><p>${cur}</p><span class="tag warn">剂量更多</span></div><div><div class="sub">所选处方 · 历史方</div><b>王秀兰 · 不寐</b><p>黄芪20g、酸枣仁15g、茯苓12g、甘草6g</p><span class="tag">剂量更少</span><button class="btn btn-text" data-act="open-history">更换</button></div></div>`,
        `<button class="btn btn-ghost" data-act="close">关闭</button>`,
        true
      );
    },
    "assist-rx"() {
      modal(
        "AI辅助开方",
        `<p>根据「${esc(S.solution.disease)} / ${esc(S.solution.syndrome)}」，可参考归脾汤加减。请医师确认后再加入处方。</p>`,
        `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="use-common" data-id="c1">加入处方</button>`
      );
    },
    "save-common"() {
      modal(
        "存为常用方",
        `<label class="save-row"><span><i>*</i>常用方名称</span><input class="control" id="common-name" maxlength="20" placeholder="请填写" value=""/><em>0/20</em></label><label class="save-row"><span><i>*</i>剂型</span><select class="control" id="common-form"><option>${esc(
          S.solution.form
        )}</option><option>免煎颗粒</option><option>中药饮片</option></select></label><label class="save-row"><span>分组</span><select class="control" id="common-group"><option value="">选择分组</option>${(
          D.formulaGroups || []
        )
          .map((g) => `<option>${esc(g)}</option>`)
          .join(
            ""
          )}</select></label><label class="save-row"><span>备注</span><textarea class="control" id="common-note" maxlength="200" placeholder="请填写备注"></textarea><em>0/200</em></label>`,
        `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="do-save-common">保存</button>`
      );
    },
    "do-save-common"() {
      const name = ((document.getElementById("common-name") || {}).value || "").trim();
      if (!name) return toast("请填写常用方名称");
      D.commonFormulas.unshift({
        id: "c" + Date.now(),
        name,
        disease: S.solution.disease,
        syndrome: S.solution.syndrome,
        group: (document.getElementById("common-group") || {}).value || "我的",
        info: S.solution.herbs.map((h) => h.name + h.dose + "g").join("、"),
        note: (document.getElementById("common-note") || {}).value || "",
        herbs: S.solution.herbs.map((h) => [h.name, Number(h.dose)])
      });
      S.modal = null;
      toast("已成功保存至您的常用方");
    },
    "clear-herbs"() {
      modal("清空药材", "<p>确定清空所有药材么？</p>", `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-danger" data-act="do-clear">清空</button>`);
    },
    "do-clear"() {
      S.solution.herbs = [];
      S.modal = null;
      render();
    },
    "open-pending"() {
      modal(
        "待开方",
        `<div class="tabs"><button class="on">待开方</button><button data-act="show-drafts">草稿</button><button data-act="show-recent">最近患者</button></div><div class="sub" style="margin:8px 0">待接诊 1 · 待通话 0 · 待视频 1 · 待开方 2</div>${D.patients
          .slice(0, 4)
          .map(
            (p) =>
              `<button class="list-item" data-act="set-patient" data-id="${p.id}"><b>${esc(p.name)}</b> <span class="tag">${
                p.id === "p5" ? "待视频" : p.id === "p2" ? "待接诊" : "待开方"
              }</span><div class="sub">${esc(p.complaint)} · 诊断：${esc(p.disease)}</div></button>`
          )
          .join("")}<p class="note">编辑新方案前是否需要将当前方案存为草稿？</p>`,
        `<button class="btn btn-ghost" data-act="save-draft">去存草稿</button><button class="btn btn-primary" data-act="close">编辑新的方案</button>`,
        true
      );
    },
    "show-drafts"() {
      modal(
        "开方草稿",
        `<div class="entry"><div><b>王秀兰</b><div class="sub">诊断：不寐（已填写） · 中药饮片</div></div><span><button class="btn btn-ghost" data-act="close">编辑</button><button class="btn btn-text" data-act="drop-draft">删除</button></span></div>`,
        `<button class="btn btn-primary" data-act="open-pending">返回</button>`
      );
    },
    "drop-draft"() {
      modal(
        "提示",
        "<p>确定将草稿移出待开方列表？</p>",
        `<button class="btn btn-ghost" data-act="show-drafts">取消</button><button class="btn btn-danger" data-act="toast-ok" data-msg="草稿移出成功。">确定</button>`
      );
    },
    "show-recent"() {
      modal(
        "最近患者",
        D.patients
          .map(
            (p) =>
              `<button class="list-item" data-act="set-patient" data-id="${p.id}"><b>${esc(p.name)}</b><div class="sub">${esc(
                p.phone
              )} · ${esc(p.disease)}</div></button>`
          )
          .join("") || `<div class="empty">暂无最近患者</div>`,
        `<button class="btn btn-ghost" data-act="open-pending">返回</button>`
      );
    },
    "save-draft"() {
      S.modal = null;
      toast("草稿保存成功");
    },
    "toggle-menu"(el) {
      const m = el.dataset.menu;
      S.solution.menu = S.solution.menu === m ? "" : m;
      render();
    },
    "set-gender"(el) {
      S.solution.gender = el.dataset.v;
      S.solution.menu = "";
      render();
    },
    "set-fee"(el) {
      S.solution.fee = el.dataset.v;
      S.solution.menu = "";
      render();
    },
    "set-follow"(el) {
      S.solution.follow = el.dataset.v;
      S.solution.menu = "";
      render();
    },
    "set-tier"(el) {
      S.solution.priceTier = el.dataset.v;
      S.solution.menu = "";
      render();
    },
    "add-disease"() {
      const name = (S.solution.disease || "").trim();
      if (!name) return toast("请输入辨病");
      S.solution.diseases.push(name);
      S.solution.disease = name;
      render();
    },
    "drop-disease"(el) {
      S.solution.diseases.splice(Number(el.dataset.i), 1);
      render();
    },
    "clear-patient"() {
      S.solution.name = "";
      S.solution.gender = "";
      S.solution.age = "";
      S.solution.disease = "";
      S.solution.diseases = [];
      S.solution.syndrome = "";
      S.solution.record = "";
      render();
    },
    "fill-queue"(el) {
      const q = D.queue[el.dataset.i];
      if (!q) return;
      S.solution.name = q.name;
      S.solution.gender = q.gender;
      S.solution.age = q.age;
      const known = D.patients.find((p) => p.name === q.name);
      S.solution.patientId = known ? known.id : "";
      if (known) {
        S.solution.disease = known.disease;
        S.solution.syndrome = known.syndrome;
      }
      toast("已带入 " + q.name);
    },
    "continue-tab"(el) {
      S.solution.continueTab = el.dataset.v;
      render();
    },
    "use-phrase"(el) {
      S.solution.note = el.dataset.v;
      S.solution.menu = "";
      render();
    },
    "open-record"() {
      modal(
        "问诊记录",
        `<p class="sub">患者不可见</p><textarea class="control" id="record-text">${esc(S.solution.record)}</textarea>`,
        `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="save-record">确定</button>`
      );
    },
    "save-record"() {
      S.solution.record = (document.getElementById("record-text") || {}).value || "";
      S.modal = null;
      render();
    },
    "close-drawer"() {
      S.solDrawer = null;
      render();
    },
    "sol-range"(el) {
      S.solRange = S.solRange === el.dataset.v ? "" : el.dataset.v;
      render();
    },
    "save-from-sol"(el) {
      const s = S.solutions[el.dataset.i];
      D.commonFormulas.unshift({
        id: "c" + Date.now(),
        group: "我的",
        name: (s.disease || "常用方").slice(0, 12),
        disease: s.disease,
        syndrome: "",
        info: (s.herbs || []).map((h) => h[0] + h[1] + "g").join("、"),
        herbs: s.herbs || []
      });
      toast("已存为常用方");
    },
    "send-solution"() {
      if (!S.solution.name) return toast("请填写姓名");
      if (!S.solution.gender) return toast("请选择性别");
      if (!S.solution.age) return toast("请填写年龄");
      if (!S.solution.disease && !S.solution.diseases.length) return toast("请填写辨病");
      if (!S.solution.herbs.length) return toast("药材不能为空，请添加处方。");
      const lacks = lackNames();
      if (lacks.length) {
        modal(
          "药房缺药",
          `<p>药房缺少：${lacks.map(esc).join("、")}</p><p class="sub">处方内缺药的品种有可替换药材，同时另有药材齐全药房。</p>`,
          `<button class="btn btn-ghost" data-act="open-lack">一键替换药材</button><button class="btn btn-ghost" data-act="more-pharmacy">更换药房</button><button class="btn btn-primary" data-act="send-next">继续发送</button>`
        );
        return;
      }
      acts["send-next"]();
    },
    "send-next"() {
      const p = patient();
      if ((S.solution.form === "切片膏" || S.solution.form === "流浸膏") && p.diabetes) {
        modal(
          "修改辅料",
          "<p>患者为糖尿病患者，建议辅料修改为【木糖醇】。木糖醇不容易出膏，群药的出膏率会减少10%。</p>",
          `<button class="btn btn-ghost" data-act="confirm-sheet">不修改</button><button class="btn btn-primary" data-act="use-xylitol">修改辅料</button>`
        );
        return;
      }
      const toxic = S.solution.herbs.filter((h) => (h.name === "半夏" && h.dose > 12) || (h.name === "细辛" && h.dose > 3));
      if (toxic.length) {
        modal(
          "特殊药材签字确认",
          `<p>以下药材剂量已超过药典建议：</p><p>${toxic.map((h) => esc(h.name) + " " + h.dose + "g").join("、")}</p><label class="agree"><input type="checkbox" id="sign-box"/> 我确认以上药材无需修改</label><p class="note">勾选后即可按此开方。</p>`,
          `<button class="btn btn-ghost" data-act="close">修改药材</button><button class="btn btn-primary" data-act="confirm-sign">确认开方</button>`,
          true
        );
        return;
      }
      acts["confirm-sheet"]();
    },
    "use-xylitol"() {
      toast("辅料已改为木糖醇");
      acts["confirm-sheet"]();
    },
    "confirm-sign"() {
      const box = document.getElementById("sign-box");
      if (box && !box.checked) return toast("请先勾选确认");
      acts["confirm-sheet"]();
    },
    "confirm-sheet"() {
      const p = patient();
      const cost = herbCost();
      const ph = D.pharmacies.find((x) => x.id === S.solution.pharmacy) || D.pharmacies[0];
      modal(
        "确认开方",
        `<div class="kv"><span>患者</span><b>${esc(p.name)} ${p.gender} ${p.age}岁</b></div><div class="kv"><span>辨病 / 辨证</span><b>${esc(
          S.solution.disease
        )} / ${esc(S.solution.syndrome || "无")}</b></div><div class="kv"><span>剂型</span><b>${esc(S.solution.form)}</b></div><div class="kv"><span>药房</span><b>${esc(
          ph.name
        )}</b></div><div class="kv"><span>用法</span><b>${esc(S.solution.usage)}，${esc(S.solution.decoct)}，每日${esc(
          S.solution.perDay
        )}帖，1帖分${esc(S.solution.times)}次</b></div><div class="kv"><span>购药前可见</span><b>${esc(
          S.solution.visible
        )}</b></div><div class="kv"><span>药方组成</span><b>${S.solution.herbs
          .map((h) => esc(h.name) + h.dose + "g")
          .join("、")}</b></div><div class="kv"><span>诊金</span><b>${Number(S.solution.fee) ? "￥" + Number(S.solution.fee).toFixed(2) : "免费"}</b></div><div class="kv"><span>药价</span><b>￥${cost.toFixed(
          2
        )}</b></div><div class="kv"><span>医嘱</span><b>${esc(S.solution.note || "无")}</b></div>`,
        `<button class="btn btn-ghost" data-act="close">返回修改</button><button class="btn btn-primary" data-act="do-send">确认开方</button>`,
        true
      );
    },
    "do-send"() {
      const p = patient();
      S.solutions.unshift({
        id: "s" + Date.now(),
        patient: p.name,
        disease: S.solution.disease,
        syndrome: S.solution.syndrome,
        form: S.solution.form,
        type: "个人工作室",
        status: "未购药",
        pay: "待支付",
        fee: Number(S.solution.fee || 0),
        drug: Number(herbCost().toFixed(1)),
        time: "刚刚",
        pharmacy: (D.pharmacies.find((x) => x.id === S.solution.pharmacy) || {}).name || "",
        source: "开方"
      });
      S.modal = null;
      toast("方案发送成功，您可以继续开方");
    },
    "toast-ok"(el) {
      S.modal = null;
      toast(el.dataset.msg || "已完成");
    },
    "edit-herb"(el) {
      const h = S.solution.herbs[el.dataset.i];
      const ops = ["", "先煎", "后下", "包煎", "打碎", "烊化", "单包", "兑入"];
      modal(
        "编辑药材",
        `<div class="kv"><span>药材</span><b>${esc(h.name)}</b></div><label class="sub">剂量</label><input class="control" id="edit-dose" value="${
          h.dose
        }"/><p class="sub">原 ${h.dose}g，将转为当前药房可调配剂量。</p><label class="sub">特殊煎法</label><select class="control" id="edit-decoct">${ops
          .map((op) => `<option value="${op}"${h.decoct === op ? " selected" : ""}>${op || "请选择煎法"}</option>`)
          .join("")}</select><input class="control" id="edit-custom" placeholder="请输入自定义内容" style="margin-top:8px"/>`,
        `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-text" data-act="del-herb" data-i="${el.dataset.i}">删除</button><button class="btn btn-primary" data-act="do-edit-herb" data-i="${el.dataset.i}">确认修改</button>`
      );
    },
    "do-edit-herb"(el) {
      const h = S.solution.herbs[el.dataset.i];
      const dose = Number((document.getElementById("edit-dose") || {}).value || h.dose);
      const decoct = (document.getElementById("edit-decoct") || {}).value || "";
      const custom = ((document.getElementById("edit-custom") || {}).value || "").trim();
      if (h.name === "黄芪" && ![10, 15, 30].includes(dose) && S.solution.form === "免煎颗粒") {
        modal(
          "袋装药材调整剂量",
          `<p>药材 ${esc(h.name)}　剂量 ${dose}g</p><p class="sub">可调配剂量：10g、15g、30g。该袋装药材支持规格如上，请直接输入剂量，将自动为您调整至可调配剂量。</p>`,
          `<button class="btn btn-primary" data-act="snap-dose" data-i="${el.dataset.i}" data-dose="${dose <= 12 ? 10 : dose <= 20 ? 15 : 30}">保存</button>`
        );
        return;
      }
      h.dose = Math.max(1, dose || h.dose);
      h.decoct = custom || decoct;
      S.modal = null;
      toast("确认修改");
    },
    "snap-dose"(el) {
      S.solution.herbs[el.dataset.i].dose = Number(el.dataset.dose);
      S.modal = null;
      toast("已调整至可调配剂量");
    },
    "more-pharmacy"() {
      const sub = S.pharmSub || "";
      const left = FORM_MENU.map((item) => {
        if (item.children) {
          const open = sub === item.key;
          return `<button type="button" class="kf-form-item${open ? " on" : ""}" data-act="pharm-sub" data-v="${item.key}">${
            item.label
          }${item.badge ? `<em class="season">${item.badge}</em>` : ""}<i class="arrow">›</i></button>${
            open
              ? `<div class="kf-sub">${item.children
                  .map(
                    (c) =>
                      `<button type="button" data-act="set-form" data-v="${esc(c)}" class="${
                        S.solution.form === c ? "on" : ""
                      }">${esc(c)}</button>`
                  )
                  .join("")}</div>`
              : ""
          }`;
        }
        if (item.go) return `<a class="kf-form-item" href="#${item.go}">${item.label}</a>`;
        return `<button type="button" class="kf-form-item${S.solution.form === item.key ? " on" : ""}" data-act="set-form" data-v="${esc(
          item.key
        )}">${item.label}</button>`;
      }).join("");
      const cards = D.pharmacies
        .map(
          (x) =>
            `<article class="ph-card" data-pharmacy="${esc(x.name)}"><i class="ph-logo" style="background:${x.tone}">${esc(
              x.mark || "药"
            )}</i><div><b>${esc(x.name)}</b><p class="sub">${esc(x.minHerb || "")}　${esc(x.decoctFee || "")}　${esc(
              x.minPost || ""
            )}　${esc(x.bag || "")}</p><p class="sub">${esc(x.ship || "")}${x.decoctShip ? "　" + esc(x.decoctShip) : ""}</p><p class="sub">发货地：${esc(
              x.from || ""
            )}${x.flash ? "　" + esc(x.flash) : ""}</p><p>单价：¥${unitText(x.unit)}</p><p class="sub">代煎区域：${esc(
              x.regions || ""
            )}</p>${x.forms.includes(S.solution.form) ? "" : `<p class="sub">当前剂型无药房</p>`}</div><button class="btn btn-primary" data-act="set-pharmacy" data-id="${
              x.id
            }">选择</button></article>`
        )
        .join("");
      modal(
        "选择剂型和药房",
        `<div class="ph-modal"><aside class="ph-side">${left}</aside><div class="ph-main"><div class="ph-tools"><input id="pharmacy-q" class="control" placeholder="搜索药房"/><label>患者常住地 <select class="control"><option>无</option><option>浙江杭州</option><option>四川成都</option></select></label><label class="agree"><input type="checkbox" checked/> 优先荐金</label></div>${cards}</div></div>`,
        "",
        true
      );
    },
    "pharm-sub"(el) {
      S.pharmSub = S.pharmSub === el.dataset.v ? "" : el.dataset.v;
      acts["more-pharmacy"]();
    },
    "set-form"(el) {
      S.solution.form = el.dataset.v;
      S.solution.menu = "";
      S.pharmSub = "";
      if (S.modal && S.modal.title === "选择剂型和药房") acts["more-pharmacy"]();
      else render();
    },
    "set-pharmacy"(el) {
      const ph = D.pharmacies.find((x) => x.id === el.dataset.id);
      if (ph.status !== "正常接单") return toast("药房休息，请选择药房");
      S.solution.pharmacy = ph.id;
      S.modal = null;
      toast("药房已为您切换至 " + ph.name);
    },
    "open-lack"() {
      const lacks = lackNames();
      modal(
        "一键替换药材",
        `<p>可替换：${(lacks.length ? lacks : ["半夏"]).map(esc).join("、")} → 法半夏</p><p class="sub">处方内缺药的品种有部分可替换药材，同时另有药材齐全药房。</p>`,
        `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-ghost" data-act="more-pharmacy">替换药房</button><button class="btn btn-primary" data-act="do-replace">替换</button>`
      );
    },
    "do-replace"() {
      S.solution.herbs.forEach((h) => {
        if (h.name === "半夏") h.name = "法半夏";
      });
      S.modal = null;
      toast("已替换缺药品种");
    },
    "granule-convert"() {
      modal(
        "新标准颗粒转化",
        `<p>新标准颗粒的工艺、质控要求上有全面提升。系统根据《中药配方颗粒国标省标产品临床使用指引》对处方中全部颗粒剂量进行自动转化。</p><p>添加药材时，颗粒处方调配会使用国家新标准颗粒。您只需要核对【原剂量】是否为您开具处方需要剂量。</p><div class="kv"><span>普通药材剂量</span><b>x 1</b></div><div class="kv"><span>毒性药材剂量</span><b>x 0.5</b></div><div class="kv"><span>泻下药材剂量</span><b>x 0.7</b></div><p class="note">新标准颗粒剂量转化暂时只支持在【仲圣中医App】中调整。</p><button class="btn btn-text" data-act="toast-ok" data-msg="国家暂时未出该药材的颗粒剂新标准规范，将以粉剂冲服形式发给患者">了解更多</button>`,
        `<button class="btn btn-primary" data-act="close">知道了</button>`,
        true
      );
    },
    "decoct-spec"() {
      modal(
        "请选择代煎规格",
        `<p class="sub">患者选择代煎时使用此规格。当前药房支持的代煎液规格：</p><div class="row">${["150ml", "200ml", "250ml"]
          .map(
            (sp) =>
              `<button class="btn btn-ghost${S.solution.spec === sp ? " active" : ""}" data-act="set-spec" data-v="${sp}">${sp}</button>`
          )
          .join("")}</div><p class="note">饮片代煎时：“单包”煎法的药材，药房将为患者单独包出。“兑入”煎法的药材，药房将为患者兑入代煎药液。</p>`,
        `<button class="btn btn-primary" data-act="close">确定</button>`
      );
    },
    "set-spec"(el) {
      S.solution.spec = el.dataset.v;
      S.solution.menu = "";
      S.modal = null;
      render();
    },
    "pill-intro"() {
      modal(
        "丸剂剂型介绍",
        `<p>全部丸剂均可在当前药房制作。</p><div class="kv"><span>水丸</span><b>出丸量约为药材总重的 70%–90%</b></div><div class="kv"><span>浓缩丸</span><b>出丸量约为药材总重的 40%–60%</b></div><div class="kv"><span>蜜丸</span><b>请核对丸剂类型及包装类型</b></div>`,
        `<button class="btn btn-primary" data-act="close">关闭</button>`
      );
    },
    "open-aux"() {
      const p = patient();
      modal(
        "选择辅料",
        `<p>患者有无糖尿病</p><div class="row"><button class="btn btn-ghost${p.diabetes ? "" : " active"}" data-act="set-diabetes" data-v="0">无糖尿病</button><button class="btn btn-ghost${
          p.diabetes ? " active" : ""
        }" data-act="set-diabetes" data-v="1">有糖尿病</button></div><p class="sub">如果不添加辅料，则由药房酌情添加。有糖尿病时建议木糖醇。</p><label class="sub">包装方式</label><select class="control"><option>袋装</option><option>瓶装</option></select><div class="kv"><span>出膏率</span><b>约 20%</b></div><div class="kv"><span>固形物</span><b>已选择当前切片膏成形所匹配的固形物</b></div>`,
        `<button class="btn btn-ghost" data-act="close">清空</button><button class="btn btn-primary" data-act="close">保存</button>`
      );
    },
    "set-diabetes"(el) {
      patient().diabetes = el.dataset.v === "1";
      acts["open-aux"]();
    },
    "open-visible"() {
      const opts = ["皆可见", "购药前克数不可见", "购药前皆不可见", "仅购药后可见药材", "克数不可见"];
      modal(
        "方案设置",
        `<p class="sub">购药前处方是否可见。若自动开方，默认使用当前设置。诊金默认免费。</p>${opts
          .map(
            (op) =>
              `<button class="list-item" data-act="set-visible" data-v="${op}"><b>${op}</b>${
                S.solution.visible === op ? `<span class="tag brand">当前选择</span>` : ""
              }</button>`
          )
          .join("")}`,
        ""
      );
    },
    "set-visible"(el) {
      S.solution.visible = el.dataset.v;
      const found = VISIBLE_OPTS.find((pair) => pair[0] === el.dataset.v);
      if (found) S.solution.visibleLabel = found[1];
      S.solution.menu = "";
      S.modal = null;
      render();
    },
    "open-detail-price"() {
      const cost = herbCost();
      modal(
        "查看明细",
        S.solution.herbs
          .map((h) => {
            const item = D.catalog.find((c) => c.name === h.name);
            const price = ((item ? item.price : 0.3) * h.dose).toFixed(2);
            return `<div class="kv"><span>${esc(h.name)} ${h.dose}g${h.decoct ? " · " + esc(h.decoct) : ""}</span><b>￥${price}</b></div>`;
          })
          .join("") + `<div class="kv"><span>合计</span><b>￥${cost.toFixed(2)} /帖</b></div><p class="note">亲友价、方案优惠以患者购药时为准。缺药时无法计算价格。</p>`,
        `<button class="btn btn-primary" data-act="close">关闭</button>`
      );
    },
    "use-protocol"(el) {
      const m = D.protocols.find((x) => x.id === el.dataset.id);
      S.solution.form = m.form;
      S.solution.disease = m.name;
      go("/solution/create");
      toast("已加入处方");
    },
    ctab(el) {
      S.consult.tab = el.dataset.k;
      render();
    },
    cpick(el) {
      S.consult.id = el.dataset.id;
      render();
    },
    cright(el) {
      S.consult.right = el.dataset.k;
      render();
    },
    "send-msg"() {
      const text = (S.consult.draft || "").trim();
      if (!text) return;
      const id = S.consult.id;
      S.consult.msgs[id] = S.consult.msgs[id] || [];
      S.consult.msgs[id].push({ me: true, text, time: "刚刚" });
      S.consult.draft = "";
      if (S.consult.flags[id] === "reply") delete S.consult.flags[id];
      render();
    },
    "end-consult"() {
      modal(
        "结束问诊",
        "<p>如已和患者沟通妥当，可确认结束问诊。</p>",
        `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="do-end">确认结束问诊</button>`
      );
    },
    "do-end"() {
      delete S.consult.flags[S.consult.id];
      S.modal = null;
      toast("已结束问诊");
    },
    ctool(el) {
      const k = el.dataset.k;
      const p = D.patients.find((x) => x.id === S.consult.id);
      if (k === "rx") return go("/solution/create");
      if (k === "phrase") {
        return modal(
          "常用语",
          D.phrases.map((t) => `<button class="list-item" data-act="use-phrase" data-t="${esc(t)}">${esc(t)}</button>`).join("") +
            `<button class="btn btn-text" data-act="phrase-setting">常用语设置</button>`
        );
      }
      const copy = {
        inquiry: ["问诊单", "发送默认问诊单给" + p.name + "？", "咨询问诊单发送成功"],
        phone: ["电话沟通", "您的号码将对患者保密，且不会收取费用。来电为第三方转接。", "已发起电话沟通，请注意接听"],
        video: ["视频沟通", "患者会收到公众号通知、服务通知和短信。每次视频最长 30 分钟。", "视频时间已设置"],
        follow: ["随访单", "可立即发送，或定时发送给患者。", "咨询随访单发送成功"],
        gift: ["赠送消息", "同一优惠不重复赠送。可赠送问诊消息条数。", "赠送消息成功"],
        image: ["发送图片", "原型不选择本地文件，仅模拟发送一张舌苔照片。", "咨询图片消息发送成功"],
        coupon: ["优惠券", "可送问诊优惠券或购药优惠券，每个患者仅可领 1 次。", "已放入会话"],
        fee: ["设置诊金", "诊金将随方案或单独消息发给患者。", "诊金已发送"]
      };
      const item = copy[k];
      if (!item) return;
      modal(item[0], `<p>${esc(item[1])}</p>`, `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="tool-ok" data-msg="${esc(item[2])}" data-k="${k}">发送</button>`);
    },
    "use-phrase"(el) {
      S.consult.draft = el.dataset.t;
      S.modal = null;
      render();
    },
    "phrase-setting"() {
      toast("常用语设置已打开");
    },
    "tool-ok"(el) {
      const id = S.consult.id;
      S.consult.msgs[id].push({ me: true, text: "「" + el.dataset.k + "」" + el.dataset.msg, time: "刚刚" });
      S.modal = null;
      toast(el.dataset.msg);
    },
    "add-record"() {
      modal(
        "补充病历",
        `<textarea class="control" id="record-text" placeholder="请输入补充病历内容"></textarea><p class="note">备注患者不可见。可填写病情总结、过敏史、既往史。</p>`,
        `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="save-record">保存</button>`
      );
    },
    "save-record"() {
      S.modal = null;
      toast("就诊信息已保存");
    },
    "clinic-tab"(el) {
      S.clinicTab = el.dataset.k;
      render();
    },
    "cancel-apt"(el) {
      modal(
        "取消预约",
        "<p>取消后患者需要重新预约。确认取消这次预约？</p>",
        `<button class="btn btn-ghost" data-act="close">返回</button><button class="btn btn-danger" data-act="do-cancel" data-i="${el.dataset.i}">取消预约</button>`
      );
    },
    "do-cancel"(el) {
      S.appointments[el.dataset.i].status = "已取消";
      S.modal = null;
      toast("预约已取消");
    },
    noshow(el) {
      modal(
        "标记未就诊",
        "<p>累计 3 次未就诊，患者将无法在线上预约挂号。是否将此次预约标记为未就诊？</p>",
        `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="do-noshow" data-i="${el.dataset.i}">确定</button>`
      );
    },
    "do-noshow"(el) {
      S.appointments[el.dataset.i].status = "未就诊";
      S.modal = null;
      toast("标记成功");
    },
    "rx-for"(el) {
      const p = D.patients.find((x) => x.name === el.dataset.name) || D.patients[0];
      S.solution.patientId = p.id;
      S.solution.disease = p.disease;
      S.solution.syndrome = p.syndrome;
      go("/solution/create");
    },
    "reset-sol"() {
      S.solQ = "";
      S.solDisease = "";
      S.solForm = "";
      S.solStatus = "";
      S.solSource = "";
      S.solRange = "";
      render();
    },
    "clinic-log"() {
      modal(
        "生成门诊日志",
        `<p>按当前筛选条件生成全部记录，不限当前页。单次最多 31 天。</p><div class="row"><input class="control" value="2026-12-01"/><span>至</span><input class="control" value="2026-12-07"/></div>`,
        `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="do-log">生成</button>`
      );
    },
    "do-log"() {
      S.modal = null;
      toast("门诊日志已生成（原型不下载文件）");
    },
    "view-sol"(el) {
      S.solDrawer = Number(el.dataset.i);
      S.modal = null;
      render();
    },
    withdraw(el) {
      S.solutions[el.dataset.i].status = "已撤回";
      S.modal = null;
      toast("方案撤回成功，相应随访计划已取消");
    },
    "copy-sol"(el) {
      S.pendingCopy = el.dataset.i;
      modal(
        "复制方案",
        `<div class="copy-ask"><i>!</i><p>确定复制到该方案进行线上开方么？</p></div>`,
        `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="do-copy">确定</button>`
      );
    },
    "do-copy"() {
      const s = S.solutions[S.pendingCopy];
      if (!s) return;
      S.solution.name = s.patient;
      S.solution.gender = s.gender || "";
      S.solution.age = s.age || "";
      S.solution.disease = s.disease || "";
      S.solution.syndrome = s.syndrome || "";
      S.solution.form = s.form || "中药饮片";
      S.solution.posts = s.posts || 7;
      S.solution.perDay = s.perDay || 1;
      S.solution.times = s.times || 2;
      S.solution.spec = s.spec || "150ml/包";
      S.solution.decoct = s.decoct || "皆可";
      S.solution.herbs = (s.herbs || []).map((h) => ({ name: h[0], dose: h[1], decoct: "" }));
      const ph = D.pharmacies.find((x) => x.name === s.pharmacy);
      if (ph) S.solution.pharmacy = ph.id;
      S.modal = null;
      S.solDrawer = null;
      go("/solution/create");
      toast("已复制到线上开方");
    },
    "case-tag"(el) {
      S.caseTag = el.dataset.t;
      render();
    },
    "manage-tags"() {
      modal(
        "管理标签",
        S.tags
          .map(
            (t, i) =>
              `<div class="between" style="padding:6px 0"><span>${esc(t)}</span><span><button class="btn btn-text" data-act="rename-tag" data-i="${i}">重命名</button><button class="btn btn-text" data-act="del-tag" data-i="${i}">删除</button></span></div>`
          )
          .join("") + `<div class="field"><input id="new-tag" placeholder="添加标签"/><button class="btn btn-primary" data-act="add-tag">添加</button></div>`,
        `<button class="btn btn-primary" data-act="close">完成</button>`
      );
    },
    "add-tag"() {
      const v = (document.getElementById("new-tag") || {}).value;
      if (!v) return;
      S.tags.push(v.trim());
      acts["manage-tags"]();
    },
    "del-tag"(el) {
      const t = S.tags[el.dataset.i];
      S.tags.splice(el.dataset.i, 1);
      S.cases.forEach((c) => (c.tags = (c.tags || []).filter((x) => x !== t)));
      acts["manage-tags"]();
      toast("已删除标签");
    },
    "rename-tag"(el) {
      const name = prompt("重命名标签", S.tags[el.dataset.i]);
      if (!name) return;
      const old = S.tags[el.dataset.i];
      S.tags[el.dataset.i] = name;
      S.cases.forEach((c) => (c.tags = (c.tags || []).map((x) => (x === old ? name : x))));
      acts["manage-tags"]();
      toast("医案标签操作成功");
    },
    "edit-case-tags"() {
      const c = S.draftCase;
      modal(
        "选择标签",
        S.tags
          .map((t) => {
            const on = (c.tags || []).includes(t);
            return `<button class="btn ${on ? "btn-primary" : "btn-ghost"}" data-act="toggle-case-tag" data-t="${esc(t)}">${esc(t)}</button>`;
          })
          .join(" "),
        `<button class="btn btn-primary" data-act="close">确认</button>`
      );
    },
    "toggle-case-tag"(el) {
      const t = el.dataset.t;
      const tags = S.draftCase.tags || (S.draftCase.tags = []);
      const i = tags.indexOf(t);
      if (i >= 0) tags.splice(i, 1);
      else tags.push(t);
      acts["edit-case-tags"]();
    },
    "add-visit"() {
      S.draftCase.visits.push({ symptom: "复诊补充", rx: "", summary: "" });
      toast("已添加复诊");
    },
    "fake-upload"() {
      toast("图片已保留在原型，未实际上传");
    },
    "fake-voice"() {
      toast("未录制到麦克风。原型只演示入口，录音最长 5 分钟。");
    },
    "save-case"() {
      const c = S.draftCase;
      if (!c.name) return toast("请填写医案名");
      if (!c.patient) return toast("请填写患者姓名");
      const saved = {
        name: c.name,
        patient: c.patient,
        gender: c.gender,
        age: Number(c.age || 0),
        folder: c.folder,
        tags: c.tags || [],
        date: c.date,
        symptom: c.visits[0].symptom,
        rx: c.visits[0].rx,
        summary: c.visits[0].summary,
        visits: c.visits
      };
      if (c._from != null) S.cases[c._from] = saved;
      else S.cases.unshift(saved);
      S.draftCase = null;
      toast("医案保存成功");
      go("/medical-case/list");
    },
    "del-case"(el) {
      modal(
        "删除医案",
        "<p>删除后不能恢复。确认删除这则医案？</p>",
        `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-danger" data-act="do-del-case" data-i="${el.dataset.i}">删除</button>`
      );
    },
    "do-del-case"(el) {
      S.cases.splice(Number(el.dataset.i), 1);
      S.modal = null;
      toast("已删除医案");
      go("/medical-case/list");
    },
    "case-chat"(el) {
      const p = D.patients.find((x) => x.name === el.dataset.name);
      if (!p) return toast("未关联患者，无法打开对话");
      S.consult.id = p.id;
      go("/consult");
    },
    "new-folder"() {
      modal(
        "添加医案夹",
        `<input class="control" id="folder-name" placeholder="医案夹名称"/>`,
        `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="do-folder">确认</button>`
      );
    },
    "do-folder"() {
      const name = ((document.getElementById("folder-name") || {}).value || "").trim();
      if (!name) return toast("请填写名称");
      S.folders.push({ id: "f" + Date.now(), name, count: 0 });
      S.modal = null;
      toast("医案夹操作成功");
    },
    "rename-folder"(el) {
      const name = window.prompt("重命名医案夹", S.folders[el.dataset.i].name);
      if (!name) return;
      const old = S.folders[el.dataset.i].name;
      S.folders[el.dataset.i].name = name;
      S.cases.forEach((c) => {
        if (c.folder === old) c.folder = name;
      });
      toast("医案夹操作成功");
    },
    "del-folder"(el) {
      modal(
        "删除医案夹",
        "<p>删除医案夹不会删除其中的医案，医案会回到默认医案夹。</p>",
        `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-danger" data-act="do-del-folder" data-i="${el.dataset.i}">删除</button>`
      );
    },
    "do-del-folder"(el) {
      const f = S.folders[el.dataset.i];
      S.cases.forEach((c) => {
        if (c.folder === f.name) c.folder = "默认医案夹";
      });
      S.folders.splice(el.dataset.i, 1);
      S.modal = null;
      toast("已删除医案夹");
    },
    "team-tab"(el) {
      S.teamTab = el.dataset.k;
      render();
    },
    "download-qr"() {
      toast("已开始下载接诊码图片（原型不生成文件）");
    },
    "share-team"() {
      toast("分享链接已复制");
    },
    "export-team"() {
      toast("导出任务已开始");
    },
    "save-team"() {
      if (!S.team.name) return toast("团队名称不能为空");
      if (!S.team.intro) return toast("团队简介不能为空");
      toast("更新团队成功");
      go("/cooperateClinic/index");
    },
    "doc-detail"(el) {
      const d = S.team.doctors[el.dataset.i];
      modal(
        "医师详情",
        `<div class="kv"><span>姓名</span><b>${esc(d.name)} · ${esc(d.title)}</b></div><div class="kv"><span>所在地</span><b>${esc(
          d.place
        )}</b></div><div class="kv"><span>擅长</span><b>${esc(d.goodAt)}</b></div><div class="kv"><span>接诊状态</span><b>${esc(
          d.status
        )}</b></div><div class="kv"><span>图文问诊</span><b>${d.textOn ? "¥" + d.feeText + " / 上限 " + d.cap : "未开启"}</b></div><div class="kv"><span>电话问诊</span><b>${
          d.phoneOn ? "¥" + d.feePhone : "未开启"
        }</b></div><div class="kv"><span>视频问诊</span><b>${d.videoOn ? "¥" + d.feeVideo : "未开启"}</b></div><div class="kv"><span>排序权重</span><b>${
          d.weight
        }</b></div>`,
        `<button class="btn btn-ghost" data-act="weight" data-i="${el.dataset.i}">排序权重</button><button class="btn btn-ghost" data-act="service" data-i="${el.dataset.i}">咨询服务设置</button><button class="btn btn-danger" data-act="remove-doc" data-i="${el.dataset.i}">移出团队</button>`
      );
    },
    weight(el) {
      modal(
        "设置排序权重",
        `<p class="sub">权重越大，在医师列表中的排序越靠前。</p><input class="control" id="weight-num" value="${
          S.team.doctors[el.dataset.i].weight
        }"/>`,
        `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="do-weight" data-i="${el.dataset.i}">保存</button>`
      );
    },
    "do-weight"(el) {
      S.team.doctors[el.dataset.i].weight = Number((document.getElementById("weight-num") || {}).value || 0);
      S.team.doctors.sort((a, b) => b.weight - a.weight);
      S.modal = null;
      toast("成功保存设置");
    },
    service(el) {
      const d = S.team.doctors[el.dataset.i];
      modal(
        "咨询服务设置",
        `<p>${esc(d.name)}</p><label><input type="checkbox" id="svc-text" ${d.textOn ? "checked" : ""}/> 图文问诊</label><div class="field"><input id="svc-fee" value="${
          d.feeText
        }" placeholder="问诊费用"/><input id="svc-cap" value="${d.cap}" placeholder="每日上限"/></div><label><input type="checkbox" id="svc-phone" ${
          d.phoneOn ? "checked" : ""
        }/> 电话问诊</label><label><input type="checkbox" id="svc-video" ${d.videoOn ? "checked" : ""}/> 视频问诊</label>`,
        `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="do-service" data-i="${el.dataset.i}">保存</button>`
      );
    },
    "do-service"(el) {
      const d = S.team.doctors[el.dataset.i];
      d.textOn = document.getElementById("svc-text").checked;
      d.phoneOn = document.getElementById("svc-phone").checked;
      d.videoOn = document.getElementById("svc-video").checked;
      d.feeText = Number(document.getElementById("svc-fee").value || 0);
      d.cap = document.getElementById("svc-cap").value || "不限";
      d.status = d.textOn || d.phoneOn || d.videoOn ? "接诊中" : "暂停接诊";
      S.modal = null;
      toast(d.status === "暂停接诊" ? "已关闭咨询服务" : "成功保存设置");
    },
    "remove-doc"(el) {
      const d = S.team.doctors[el.dataset.i];
      modal(
        "移出团队",
        `<p>移出后将从成员列表消失，是否将 ${esc(d.name)} 移出团队？</p><input class="control" id="remove-reason" placeholder="请输入移出原因"/>`,
        `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-danger" data-act="do-remove" data-i="${el.dataset.i}">移出</button>`
      );
    },
    "do-remove"(el) {
      if (!((document.getElementById("remove-reason") || {}).value || "").trim()) return toast("请输入移出原因");
      S.team.doctors.splice(el.dataset.i, 1);
      S.modal = null;
      toast("已成功移出");
    },
    "ai-pick"(el) {
      S.ai.id = el.dataset.id;
      S.ai.msgs = [{ me: false, text: "已切换到「" + (S.agents.find((a) => a.id === S.ai.id) || {}).name + "」。可以说说主诉和舌象。" }];
      render();
    },
    "ai-new"() {
      S.ai.msgs = [{ me: false, text: "已结束上一轮对话，开启新话题。" }];
      S.ai.draft = "";
      render();
    },
    "ai-send"() {
      const text = (S.ai.draft || "").trim();
      if (!text) return;
      S.ai.msgs.push({ me: true, text });
      S.ai.draft = "";
      S.ai.msgs.push({
        me: false,
        text: "先把主诉、病程、舌象和已经用过的方分开。若是入睡难、食少乏力、舌淡齿痕，优先考虑心脾两虚，归脾汤是常见起点。需要我按这个方向列追问吗？"
      });
      render();
    },
    "ai-create"() {
      modal(
        "创建智能体",
        `<input class="control" id="agent-name" placeholder="起个名字吧"/><textarea class="control" id="agent-intro" placeholder="介绍一下吧"></textarea><p class="sub">设定、形象在原型里用文字代替。</p>`,
        `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-primary" data-act="do-agent">保存</button>`
      );
    },
    "do-agent"() {
      const name = ((document.getElementById("agent-name") || {}).value || "").trim();
      if (!name) return toast("智能体名称不能为空");
      S.agents.push({ id: "a" + Date.now(), name, intro: (document.getElementById("agent-intro") || {}).value || "暂未设定", system: false });
      S.modal = null;
      toast("智能体创建成功");
    },
    "ai-clear-agent"(el) {
      const a = S.agents.find((x) => x.id === el.dataset.id);
      if (!a || a.system) return;
      modal(
        "删除智能体",
        `<p>确认删除「${esc(a.name)}」？</p>`,
        `<button class="btn btn-ghost" data-act="close">取消</button><button class="btn btn-danger" data-act="do-del-agent" data-id="${a.id}">删除</button>`
      );
    },
    "do-del-agent"(el) {
      S.agents = S.agents.filter((a) => a.id !== el.dataset.id);
      S.ai.id = "xiaojia";
      S.modal = null;
      toast("智能体删除成功");
    },
    "classic-to-rx"(el) {
      S.solution.disease = el.dataset.name;
      go("/solution/create");
    }
  };

  document.addEventListener("click", (e) => {
    const stop = e.target.closest("[data-stop]");
    const actEl = e.target.closest("[data-act]");
    if (actEl && actEl.dataset.act === "mask" && stop) return;
    if (e.target.closest("[data-go]")) {
      e.preventDefault();
      S.modal = null;
      S.userOpen = false;
      go(e.target.closest("[data-go]").dataset.go);
      return;
    }
    if (!actEl) {
      if (S.solution.menu && !e.target.closest(".kf-drop, .kf-form-menu, .kf-pop, .add-drop, .kf-select")) {
        S.solution.menu = "";
        render();
      }
      if (S.userOpen && !e.target.closest(".top-actions")) {
        S.userOpen = false;
        render();
      }
      return;
    }
    const fn = acts[actEl.dataset.act];
    if (fn) fn(actEl, e);
  });
  document.addEventListener("input", (e) => {
    const raw = e.target;
    if (raw.id === "times-num") {
      const total = S.solution.herbs.reduce((sum, h) => sum + Number(h.dose || 0), 0);
      const out = document.getElementById("times-out");
      if (out) out.textContent = Math.max(0, Math.round(total * Number(raw.value || 0))) + "g";
    }
    if (raw.id === "pharmacy-q") {
      const q = raw.value.trim();
      document.querySelectorAll("[data-pharmacy]").forEach((node) => {
        node.style.display = node.dataset.pharmacy.includes(q) ? "" : "none";
      });
    }
    if (raw.id === "common-q") {
      const q = raw.value.trim();
      document.querySelectorAll("[data-formula]").forEach((node) => {
        node.style.display = node.dataset.formula.includes(q) ? "" : "none";
      });
    }
    const el = raw.closest ? raw.closest("[data-bind]") : null;
    if (!el) return;
    setBind(el);
    if (el.dataset.count) {
      const n = el.parentElement && el.parentElement.querySelector(".kf-count");
      if (n) n.textContent = el.value.length + "/" + el.dataset.count;
    }
  });
  document.addEventListener("change", (e) => {
    const el = e.target.closest("[data-bind]");
    if (!el) return;
    setBind(el);
    if (el.dataset.render) render();
    if (el.dataset.bind === "login.agree") render();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && S.modal) closeModal();
    if (e.key === "Enter" && e.target.dataset && e.target.dataset.bind === "consult.draft") {
      e.preventDefault();
      acts["send-msg"]();
    }
  });
  window.addEventListener("hashchange", () => {
    S.userOpen = false;
    render();
  });
  if (!location.hash) location.hash = S.authed ? "/dashboard/analysis" : "/login";
  else render();
})();
