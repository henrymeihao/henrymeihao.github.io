// Curated public work. Claims come from the linked repositories and published articles.
export const projectCatalog = [
  {
    id:'context-bridge', name:'Obsidian Context Bridge', featured:true,
    description:'把笔记与工作记录接给 ChatGPT 和 Codex，让不同 Agent 能接着上次的工作做，减少反复交代背景。',
    result:'读取、检索与受限写回 · 跨 Agent 接续',
   
    image:'/assets/projects/context-bridge.svg', alt:'ChatGPT与Codex经MCP和OAuth连接Worker、D1和Obsidian的工程结构', caption:'工程结构示意',
    repo:'obsidian-context-bridge', posts:['chatgpt-codex-shared-work-memory','obsidian-chatgpt-context-bridge'],
  },
  {
    id:'table-talk', name:'Table Talk', featured:true,
    description:'一个围绕旅行场景练英语的网站。出发前练习对话、词汇和接话，缓解到了现场想说却说不出来的问题。',
    result:'33 个旅行场景 · 进度本地保存 · 可备份',
   
    image:'/assets/projects/table-talk.png', alt:'Table Talk实际首页：旅行场景、口语练习和学习进度', caption:'在线作品实际截图',
    repo:'table-talk-web', demo:'https://henrymeihao.github.io/table-talk-web/', posts:['table-talk-travel-english'],
  },
  {
    id:'code2video', name:'Code2Video', featured:true,
    description:'用代码做出画面、镜头和声音，把故事变成能在浏览器里直接播放的短片。三部作品展示了不依赖视频生成模型的动画做法。',
    result:'3 部短片 · 米勒星球 54 秒 / 23 个镜头',
   
    image:'/assets/posts/drawing-interstellar-in-javascript/face.jpg', alt:'米勒星球程序渲染画面：着陆艇被托在高耸的巨浪浪壁上', caption:'《米勒星球的巨浪》实际渲染画面',
    posts:['drawing-interstellar-in-javascript'],
    works:[
      {name:'米勒星球的巨浪', note:'54 秒 · 23 个镜头', repo:'miller-planet-js', demo:'https://henrymeihao.github.io/miller-planet-js/', image:'/assets/posts/drawing-interstellar-in-javascript/mountains.jpg', alt:'米勒星球远处的巨浪'},
      {name:'鲸鱼 · KUJIRA', note:'5 秒 · 手绘动画风格', repo:'kujira-js', demo:'https://henrymeihao.github.io/kujira-js/', image:'/assets/posts/drawing-interstellar-in-javascript/kujira.jpg', alt:'鲸鱼跃出水面'},
      {name:'鲲鹏 · KUNPENG', note:'45 秒 · 从鱼到鸟', repo:'kunpeng-js', demo:'https://henrymeihao.github.io/kunpeng-js/', image:'/assets/projects/kunpeng.jpg', alt:'鲲鹏在云海上方展开翅膀'},
    ],
  },
  {
    id:'life-simulation', name:'人生模拟实验室',
    description:'基于既有模拟引擎，比较不同起点和选择带来的人生路径，再把结果做成交互报告，让抽象的问题能用图表和个案来观察。',
    result:'23.5 万次模拟 · 15 份报告',
    image:'/assets/projects/life-simulation.png', alt:'人生模拟实验室实际报告：一万个同龄人后来怎样及人生分布图', caption:'实际交互报告 · 结果属于模拟世界',
    repo:'life-simulation-lab', demo:'https://henrymeihao.github.io/life-simulation-lab/', posts:['life-simulation-experiment'],
  },
  {
    id:'nova-terra', name:'NOVA TERRA',
    description:'一个设定在开普勒-442轨道殖民地的三维场景。可以自由飞行、环顾和巡航，把想象中的未来城市变成可探索的空间。',
    result:'拖拽环顾 · WASD 飞行 · 自动巡航',
    image:'/assets/projects/nova-terra.jpg', alt:'NOVA TERRA实时渲染的未来城市与轨道殖民地', caption:'在线场景实际截图',
    repo:'nova-terra-js', demo:'https://henrymeihao.github.io/nova-terra-js/',
  },
  {
    id:'photo-study', name:'Photo Study Coach',
    description:'把喜欢的照片拆成光线、构图与色彩，并生成学习卡和拍摄练习，帮助自己从“觉得好看”走到知道下次怎么拍。',
    result:'离线 HTML 学习卡 + 可编辑 Markdown',
    image:'/assets/projects/photo-study.png', alt:'公开示例输出：逆光人像的光线、构图标注和拍摄分析', caption:'预生成分析示例 · 照片 © Alexander Shustov / Unsplash',
    source:'https://henrymeihao.github.io/photo-study-coach-demo/', repo:'photo-study-coach', demo:'https://henrymeihao.github.io/photo-study-coach-demo/', demoLabel:'查看示例',
  },
  {
    id:'photo-collage', name:'照片撕纸拼贴',
    description:'把多张照片做成一张适合朋友圈发布的竖版撕纸拼贴。由 AI 选择主图、安排裁切和大小，省去逐张排版。',
    result:'3:4 竖版 · 一张成品',
    image:'/assets/projects/collage-flow.svg', alt:'从多张照片到3比4竖版拼贴的流程示意，不是实际成品', caption:'流程示意 · 暂无公开成品图',
    repo:'compose-photo-collage',
  },
  {
    id:'pixel-safe', name:'Pixel-safe Image Compositor',
    description:'让 AI 创作背景，再用程序贴回并校验需要保留的原始像素，用于人物、商品或文字不能被模型重绘的图片合成。',
    result:'保护区原像素贴回 · SHA-256 校验',
    image:'/assets/projects/pixel-safe-flow.svg', alt:'原图保护蒙版、背景合成、原像素贴回与哈希验证的机制示意', caption:'机制示意 · 暂无公开成品图',
    repo:'pixel-safe-image-compositor',
  },
];
