window.DATA = {
  doctor: {
    name: "李清和",
    title: "主任中医师",
    level: "三星",
    studio: "李清和的工作室",
    org: "银川抱朴互联网医院",
    goodAt: "失眠、脾胃病、月经不调、颈肩腰腿痛",
    intro: "从事中医临床二十余年，注重经典方证对应，线上线下同一套诊疗习惯。"
  },
  patients: [
    { id: "p1", name: "王秀兰", gender: "女", age: 46, phone: "138****2610", complaint: "入睡困难三月，多梦易醒", disease: "不寐", syndrome: "心脾两虚", tags: ["失眠", "复诊"], source: "工作室码", first: true, diabetes: false },
    { id: "p2", name: "陈建国", gender: "男", age: 58, phone: "139****8821", complaint: "胃脘胀痛，食后加重", disease: "胃脘痛", syndrome: "脾胃虚弱", tags: ["脾胃"], source: "门诊复诊", first: false, diabetes: true },
    { id: "p3", name: "赵敏", gender: "女", age: 34, phone: "136****0944", complaint: "经期延后，量少色暗", disease: "月经后期", syndrome: "气滞血瘀", tags: ["妇科"], source: "好友分享", first: true, diabetes: false },
    { id: "p4", name: "周慧", gender: "女", age: 62, phone: "137****5518", complaint: "双膝冷痛，遇寒加重", disease: "痹证", syndrome: "寒湿痹阻", tags: ["骨伤"], source: "工作室码", first: false, diabetes: false },
    { id: "p5", name: "孙浩", gender: "男", age: 29, phone: "未填写", complaint: "口苦、胁胀、大便不爽", disease: "胁痛", syndrome: "肝郁脾虚", tags: ["初诊"], source: "公众号", first: true, diabetes: false }
  ],
  catalog: [
    { name: "黄芪", price: 0.28, decoct: "" },
    { name: "党参", price: 0.42, decoct: "" },
    { name: "白术", price: 0.36, decoct: "" },
    { name: "茯苓", price: 0.18, decoct: "" },
    { name: "甘草", price: 0.12, decoct: "" },
    { name: "当归", price: 0.55, decoct: "" },
    { name: "川芎", price: 0.32, decoct: "" },
    { name: "白芍", price: 0.26, decoct: "" },
    { name: "酸枣仁", price: 0.86, decoct: "打碎" },
    { name: "远志", price: 0.64, decoct: "" },
    { name: "陈皮", price: 0.16, decoct: "" },
    { name: "半夏", price: 0.48, decoct: "先煎" },
    { name: "柴胡", price: 0.7, decoct: "" },
    { name: "黄芩", price: 0.38, decoct: "" },
    { name: "熟地黄", price: 0.22, decoct: "" },
    { name: "桂枝", price: 0.2, decoct: "" },
    { name: "生姜", price: 0.08, decoct: "" },
    { name: "大枣", price: 0.1, decoct: "掰开" }
  ],
  pharmacies: [
    { id: "hz", name: "大家中药房 · 杭州", place: "浙江杭州", forms: ["中药饮片", "免煎颗粒", "合煎颗粒", "散剂"], decoct: true, status: "正常接单" },
    { id: "sh", name: "同仁堂代煎中心", place: "上海", forms: ["中药饮片", "水丸", "大蜜丸", "切片膏"], decoct: true, status: "正常接单" },
    { id: "cd", name: "道地颗粒药房", place: "四川成都", forms: ["免煎颗粒", "合煎颗粒"], decoct: false, status: "正常接单" },
    { id: "gz", name: "岭南膏方馆", place: "广东广州", forms: ["切片膏", "流浸膏", "中药饮片"], decoct: false, status: "暂停接单" }
  ],
  forms: ["中药饮片", "免煎颗粒", "合煎颗粒", "水丸", "大蜜丸", "小蜜丸", "散剂", "切片膏", "流浸膏", "中成药", "外治及其他"],
  commonFormulas: [
    { id: "c1", name: "归脾加减", disease: "不寐", syndrome: "心脾两虚", note: "失眠常用", herbs: [["黄芪", 30], ["党参", 15], ["白术", 12], ["茯苓", 15], ["酸枣仁", 20], ["远志", 10], ["当归", 10], ["甘草", 6]] },
    { id: "c2", name: "香砂六君加减", disease: "胃脘痛", syndrome: "脾胃虚弱", note: "饭后胀", herbs: [["党参", 15], ["白术", 12], ["茯苓", 15], ["陈皮", 10], ["半夏", 9], ["甘草", 6]] },
    { id: "c3", name: "逍遥加减", disease: "月经后期", syndrome: "肝郁血虚", note: "妇科调经", herbs: [["柴胡", 10], ["白芍", 12], ["白术", 12], ["茯苓", 15], ["当归", 10], ["甘草", 6]] }
  ],
  historyFormulas: [
    { id: "h1", patient: "王秀兰", time: "2026-11-12", disease: "不寐", form: "中药饮片", herbs: [["黄芪", 20], ["酸枣仁", 15], ["茯苓", 12], ["甘草", 6]] },
    { id: "h2", patient: "陈建国", time: "2026-10-03", disease: "胃脘痛", form: "免煎颗粒", herbs: [["党参", 12], ["白术", 10], ["陈皮", 8], ["甘草", 3]] }
  ],
  protocols: [
    { id: "m1", name: "明医安神方", author: "示例名医", intro: "用于心脾两虚之不寐，购药前克数不可见。", form: "免煎颗粒", count: "7帖，每日1帖，1帖分2次" },
    { id: "m2", name: "明医和胃方", author: "示例名医", intro: "用于脾胃虚弱之胃胀，支持自动开方默认设置。", form: "中药饮片", count: "7帖，每日1帖" }
  ],
  appointments: [
    { id: "a1", when: "2026-12-08 上午", who: "王秀兰", complaint: "失眠复诊", status: "已约", org: "抱朴国医馆 · 城西门诊", fee: "以医院公示费用为准", recent: true },
    { id: "a2", when: "2026-12-08 下午", who: "赵敏", complaint: "月经后期", status: "已约", org: "抱朴国医馆 · 城西门诊", fee: "以医院公示费用为准", recent: true },
    { id: "a3", when: "2026-11-20 晚上", who: "陈建国", complaint: "胃痛复查", status: "已就诊", org: "抱朴国医馆 · 城西门诊", fee: "以医院公示费用为准", recent: false },
    { id: "a4", when: "2026-11-02 上午", who: "周慧", complaint: "膝痹", status: "未就诊", org: "抱朴国医馆 · 城西门诊", fee: "以医院公示费用为准", recent: false }
  ],
  solutions: [
    { id: "s1", patient: "王秀兰", disease: "不寐", syndrome: "心脾两虚", form: "中药饮片", type: "个人工作室", status: "已购药", pay: "已支付", fee: 50, drug: 128.6, time: "2026-12-06 09:20", pharmacy: "大家中药房 · 杭州", source: "开方" },
    { id: "s2", patient: "陈建国", disease: "胃脘痛", syndrome: "脾胃虚弱", form: "免煎颗粒", type: "个人工作室", status: "未购药", pay: "待支付", fee: 0, drug: 96.0, time: "2026-12-05 16:02", pharmacy: "道地颗粒药房", source: "开方" },
    { id: "s3", patient: "赵敏", disease: "月经后期", syndrome: "气滞血瘀", form: "水丸", type: "团队工作室订单", status: "药房已拒单", pay: "已支付", fee: 30, drug: 156.0, time: "2026-12-01 11:18", pharmacy: "同仁堂代煎中心", source: "明医好方" },
    { id: "s4", patient: "周慧", disease: "痹证", syndrome: "寒湿痹阻", form: "中药饮片", type: "个人工作室", status: "待发药", pay: "已支付", fee: 40, drug: 88.4, time: "2026-11-28 14:40", pharmacy: "大家中药房 · 杭州", source: "开方" }
  ],
  cases: [
    { id: "mc1", name: "心脾两虚不寐案", patient: "王秀兰", gender: "女", age: 46, folder: "失眠专科", tags: ["失眠", "心脾两虚"], date: "2026-12-06", symptom: "入睡困难，多梦易醒，食少乏力。", rx: "归脾汤加减：黄芪30g，酸枣仁20g，茯苓15g，甘草6g。", summary: "服药七剂后入睡时间缩短，仍易醒，拟守方加龙骨。" },
    { id: "mc2", name: "脾胃虚弱胃脘痛案", patient: "陈建国", gender: "男", age: 58, folder: "默认医案夹", tags: ["脾胃"], date: "2026-11-18", symptom: "胃脘隐痛，食后胀，大便偏溏。", rx: "香砂六君加减。", summary: "痛减胀未除，嘱细嚼慢咽，二诊加炒麦芽。" },
    { id: "mc3", name: "气滞血瘀月经后期案", patient: "赵敏", gender: "女", age: 34, folder: "教学医案", tags: ["妇科"], date: "2026-10-22", symptom: "经期延后十余日，量少色暗，经前乳胀。", rx: "逍遥散合桃红四物加减。", summary: "一周期后经期提前两日，乳胀减轻。" }
  ],
  folders: [
    { id: "f1", name: "默认医案夹", count: 1 },
    { id: "f2", name: "失眠专科", count: 1 },
    { id: "f3", name: "教学医案", count: 1 }
  ],
  tags: ["失眠", "脾胃", "妇科", "骨伤", "心脾两虚", "初诊"],
  classicalTypes: [
    { id: "drugs", name: "药材" },
    { id: "formula", name: "方剂" },
    { id: "case", name: "名家医案" },
    { id: "book", name: "经典医书" },
    { id: "acu", name: "经络腧穴" },
    { id: "dong", name: "董氏奇穴" },
    { id: "tongue", name: "舌诊" },
    { id: "food", name: "食材药膳" },
    { id: "patent", name: "中成药" },
    { id: "wuyun", name: "五运六气" }
  ],
  classical: {
    drugs: [
      { id: "d1", name: "黄芪", brief: "甘，微温。补气升阳，固表利水。常用 10–30g。" },
      { id: "d2", name: "酸枣仁", brief: "甘、酸，平。养心安神，敛汗。失眠常用打碎。" },
      { id: "d3", name: "柴胡", brief: "苦、辛，微寒。和解少阳，疏肝升阳。" }
    ],
    formula: [
      { id: "fj1", name: "归脾汤", brief: "益气补血，健脾养心。心脾两虚之不寐、心悸。", ancient: "原方剂量见经典记载", modern: "现代参考：黄芪、龙眼肉、酸枣仁等，具体由医师酌定。" },
      { id: "fj2", name: "桂枝汤", brief: "解肌发表，调和营卫。太阳中风表虚证。", ancient: "桂枝、芍药、甘草、生姜、大枣", modern: "现代参考剂量需按患者体质折算，不可照搬。" },
      { id: "fj3", name: "四君子汤", brief: "益气健脾。脾胃气虚，食少便溏。", ancient: "人参、白术、茯苓、甘草", modern: "党参常代人参，剂量因证而异。" }
    ],
    case: [
      { id: "na1", name: "不寐案 · 心脾两虚", doctor: "示例医家", brief: "食少乏力，多梦易醒，用归脾汤加减而寐安。" },
      { id: "na2", name: "胃脘痛案 · 中虚", doctor: "示例医家", brief: "饥则痛，得食稍缓，香砂六君加味。" }
    ],
    book: [
      { id: "bk1", name: "伤寒论", author: "张仲景", chapters: ["辨太阳病脉证并治", "辨阳明病脉证并治", "辨少阳病脉证并治"] },
      { id: "bk2", name: "金匮要略", author: "张仲景", chapters: ["脏腑经络先后病", "血痹虚劳病", "妇人杂病"] }
    ],
    acu: [
      { id: "ac1", name: "神门", brief: "手少阴心经。腕部，宁心安神。部位：上肢部穴位。" },
      { id: "ac2", name: "足三里", brief: "足阳明胃经。健脾和胃，扶正培元。部位：下肢部穴位。" },
      { id: "ac3", name: "百会", brief: "督脉。升阳益气，醒脑安神。部位：头颈部穴位。" }
    ],
    dong: [
      { id: "dg1", name: "灵骨", brief: "董氏奇穴。位于手背，常与大白配穴，用于肢体痹痛。" },
      { id: "dg2", name: "大白", brief: "董氏奇穴。与灵骨相配，疏通气血。" }
    ],
    tongue: [
      { id: "tg1", name: "淡红舌薄白苔", brief: "舌色淡红，苔薄白。多见于常人，或表证初起。" },
      { id: "tg2", name: "齿痕舌", brief: "舌体胖大边有齿痕。多与脾虚湿盛相关。舌形质：胖大。" }
    ],
    food: [
      { id: "fd1", name: "山药", brief: "食材药膳。健脾补肺，既可入膳，也可入药。" },
      { id: "fd2", name: "薏苡仁", brief: "利水渗湿，健脾。煮粥常用。" }
    ],
    patent: [
      { id: "pt1", name: "归脾丸", brief: "中成药。益气健脾，养血安神。功能主治以说明书为准。" },
      { id: "pt2", name: "逍遥丸", brief: "中成药。疏肝健脾，养血调经。" }
    ]
  },
  team: {
    name: "清和堂医师团队",
    intro: "以经典经方为核心的协作门诊，覆盖内科、妇科与骨伤。",
    cover: "清和堂",
    doctors: [
      { id: "td1", name: "李清和", title: "主任中医师", place: "银川", consult: 286, orders: 153, textOn: true, phoneOn: true, videoOn: false, feeText: 50, feePhone: 80, feeVideo: 100, cap: "不限", weight: 100, status: "接诊中", goodAt: "失眠、脾胃" },
      { id: "td2", name: "周晚晴", title: "副主任中医师", place: "杭州", consult: 142, orders: 88, textOn: true, phoneOn: false, videoOn: true, feeText: 40, feePhone: 0, feeVideo: 90, cap: 20, weight: 80, status: "接诊中", goodAt: "月经病" },
      { id: "td3", name: "韩石", title: "主治中医师", place: "成都", consult: 76, orders: 41, textOn: false, phoneOn: false, videoOn: false, feeText: 0, feePhone: 0, feeVideo: 0, cap: 0, weight: 40, status: "暂停接诊", goodAt: "痹证" }
    ]
  },
  phrases: ["请补充舌苔和舌底照片。", "请按医嘱服药，忌生冷油腻。", "若症状加重请及时线下就诊。", "今晚先按这个方案观察三天。"],
  ranges: {
    "日": { patientsNew: 3, patients: 1286, consult: 12, solution: 8, drug: 5, income: 860, reply: "6 分钟", dist: [2, 3, 4, 2, 1] },
    "周": { patientsNew: 18, patients: 1286, consult: 76, solution: 41, drug: 29, income: 6420, reply: "8 分钟", dist: [10, 14, 18, 16, 18] },
    "月": { patientsNew: 64, patients: 1286, consult: 286, solution: 153, drug: 121, income: 28640, reply: "9 分钟", dist: [40, 62, 70, 58, 56] },
    "年": { patientsNew: 742, patients: 1286, consult: 3104, solution: 1688, drug: 1290, income: 326800, reply: "11 分钟", dist: [480, 620, 710, 640, 654] },
    "所有时间": { patientsNew: 1286, patients: 1286, consult: 9420, solution: 5102, drug: 3988, income: 980400, reply: "12 分钟", dist: [1600, 1900, 2100, 1960, 1860] }
  }
};
