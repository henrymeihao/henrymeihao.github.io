// Curated public work. Claims come from the linked repositories and published articles.
export const projectCatalog = [
  // Primary group 1: Personal AI Context Infrastructure (MCP suite)
  {
    id:'context-bridge', name:'Obsidian Context Bridge', featured:true, section:'ai-infra',
    description:'把笔记与工作记录接给 ChatGPT 和 Codex，让不同 Agent 能接着上次的工作做，减少反复交代背景。',
    result:'读取、检索与受限写回 · 跨 Agent 接续',
    image:'/assets/projects/context-bridge.svg', alt:'ChatGPT与Codex经MCP和OAuth连接Worker、D1和Obsidian的工程结构', caption:'工程结构示意',
    repo:'obsidian-context-bridge', posts:['cross-agent-personal-memory-system','chatgpt-codex-shared-work-memory','obsidian-chatgpt-context-bridge'],
  },
  {
    id:'qq-mail-mcp', name:'QQ Mail MCP', featured:true, section:'ai-infra', layout:'pair',
    description:'跑在 Cloudflare Workers 免费层的严格只读 QQ 邮箱 MCP，用 OAuth 2.1 + PKCE 接入 ChatGPT，零中转、零落盘。',
    result:'5 个只读工具 · 零邮件落盘 · 3 分钟自部署',
    image:'/assets/projects/qq-mail-mcp.svg', alt:'ChatGPT经MCP和OAuth 2.1连接Cloudflare Worker与QQ邮箱IMAP的只读工程结构', caption:'工程结构示意',
    repo:'qq-mail-mcp', posts:['qq-mail-mcp-cloudflare-workers'],
  },
  {
    id:'sms-mcp', name:'SMS MCP', featured:true, section:'ai-infra', layout:'pair',
    description:'跑在 Cloudflare Workers + D1 的严格只读个人短信 MCP，零域名、不要常驻 Mac，支持坚果云 WebDAV 免 VPN 中转与 Mac 历史导入。',
    result:'5 个只读工具 · 坚果云免 VPN 中转 · 跨端去重',
    image:'/assets/projects/sms-mcp.svg', alt:'ChatGPT经MCP和OAuth 2.1连接Cloudflare Worker与D1，并经坚果云WebDAV免VPN中转与Mac历史导入同步短信的只读工程结构', caption:'工程结构示意',
    repo:'sms-mcp', posts:['sms-mcp-webdav-relay','sms-mcp-cloudflare-workers'],
  },

  // Primary group 2: Interactive Builds & Code2Video
  {
    id:'table-talk', name:'Table Talk', featured:true, section:'interactive',
    description:'围绕旅行场景练英语的交互网站。出发前练习点单、对话和接话，缓解到了现场想说却说不出来的问题。',
    result:'33 个旅行场景 · 进度本地保存 · 可备份',
    image:'/assets/projects/table-talk.png', alt:'Table Talk实际首页：旅行场景、口语练习和学习进度', caption:'在线作品实际截图',
    examples:[{label:'试一次咖啡店对话', href:'https://henrymeihao.github.io/table-talk-web/cafe.html', description:'选一个交流目标，用三轮表达练习接话。无需注册，也不用开启麦克风。'}],
    repo:'table-talk-web', demo:'https://henrymeihao.github.io/table-talk-web/', posts:['table-talk-travel-english'],
  },
  {
    id:'code2video', name:'Code2Video', featured:true, section:'interactive',
    description:'用代码做出画面、镜头和声音，把故事变成能在浏览器里直接播放的短片，展示不依赖视频生成模型的动画做法。',
    result:'4 部短片 · 米勒星球 54 秒 / 23 个镜头',
    image:'/assets/posts/drawing-interstellar-in-javascript/face.jpg', alt:'米勒星球程序渲染画面：着陆艇被托在高耸的巨浪浪壁上', caption:'《米勒星球的巨浪》实际渲染画面',
    posts:['drawing-interstellar-in-javascript','ai-video-without-drawing-a-frame'],
    works:[
      {name:'米勒星球的巨浪', note:'54 秒 · 23 个镜头', repo:'miller-planet-js', demo:'https://henrymeihao.github.io/miller-planet-js/', image:'/assets/posts/drawing-interstellar-in-javascript/mountains.jpg', alt:'米勒星球远处的巨浪'},
      {name:'鲸鱼 · KUJIRA', note:'5 秒 · 手绘动画风格', repo:'kujira-js', demo:'https://henrymeihao.github.io/kujira-js/', image:'/assets/posts/drawing-interstellar-in-javascript/kujira.jpg', alt:'鲸鱼跃出水面'},
      {name:'代码科普动画', note:'30 秒 · 竖版成片', demo:'https://henrymeihao.github.io/assets/posts/ai-video-without-drawing-a-frame/video.mp4', image:'/assets/posts/ai-video-without-drawing-a-frame/cover.jpg', alt:'代码科普动画的竖版成片封面'},
      {name:'鲲鹏 · KUNPENG', note:'45 秒 · 从鱼到鸟', repo:'kunpeng-js', demo:'https://henrymeihao.github.io/kunpeng-js/', image:'/assets/projects/kunpeng.jpg', alt:'鲲鹏在云海上方展开翅膀'},
    ],
  },
  {
    id:'life-simulation', name:'人生模拟实验室', featured:true, section:'interactive',
    description:'基于既有模拟引擎，比较不同起点和选择带来的人生路径，再把结果做成交互报告，用图表和个案观察抽象问题。',
    result:'23.5 万次模拟 · 15 份报告',
    image:'/assets/projects/life-simulation.png', alt:'人生模拟实验室实际报告：一万个同龄人后来怎样及人生分布图', caption:'实际交互报告 · 结果属于模拟世界',
    examples:[{label:'看同一个人换出生地的对照', href:'https://henrymeihao.github.io/life-simulation-lab/B_country.html', description:'直接进入一份报告，看看相同预设人格在不同出生地的模拟人生怎样变化。'}],
    repo:'life-simulation-lab', demo:'https://henrymeihao.github.io/life-simulation-lab/', posts:['life-simulation-experiment'],
  },

  // Collapsible archive: earlier experiments, utilities & open-source contributions
  {
    id:'nova-terra', name:'NOVA TERRA',
    description:'设定在开普勒-442轨道殖民地的三维场景，可自由飞行、环顾和巡航。',
    result:'拖拽环顾 · WASD 飞行 · 自动巡航',
    image:'/assets/projects/nova-terra.jpg', alt:'NOVA TERRA实时渲染的未来城市与轨道殖民地', caption:'在线场景实际截图',
    repo:'nova-terra-js', demo:'https://henrymeihao.github.io/nova-terra-js/',
  },
  {
    id:'photo-study', name:'Photo Study Coach',
    description:'把喜欢的照片拆成光线、构图与色彩，并生成离线学习卡和拍摄练习。',
    result:'离线 HTML 学习卡 + 可编辑 Markdown',
    image:'/assets/projects/photo-study.png', alt:'公开示例输出：逆光人像的光线、构图标注和拍摄分析', caption:'预生成分析示例 · 照片 © Alexander Shustov / Unsplash',
    source:'https://henrymeihao.github.io/photo-study-coach-demo/', repo:'photo-study-coach', demo:'https://henrymeihao.github.io/photo-study-coach-demo/', demoLabel:'查看示例',
  },
  {
    id:'photo-collage', name:'照片撕纸拼贴',
    description:'把多张照片自动排成一张适合朋友圈发布的 3:4 竖版撕纸拼贴。',
    result:'3:4 竖版 · 一张成品',
    image:'/assets/projects/collage-flow.svg', alt:'从多张照片到3比4竖版拼贴的流程示意，不是实际成品', caption:'流程示意 · 暂无公开成品图',
    repo:'compose-photo-collage',
  },
  {
    id:'pixel-safe', name:'Pixel-safe Image Compositor',
    description:'让 AI 创作背景，再用程序贴回并校验保护区原像素，避免人物、商品或文字被重绘。',
    result:'保护区原像素贴回 · SHA-256 校验',
    image:'/assets/projects/pixel-safe-flow.svg', alt:'原图保护蒙版、背景合成、原像素贴回与哈希验证的机制示意', caption:'机制示意 · 暂无公开成品图',
    examples:[{label:'看看像素被改动时会怎样', href:'#verify-protected-region', description:'下面的独立校验工具附有实际运行的前后图片与检查报告。'}],
    repo:'pixel-safe-image-compositor',
  },
  {
    id:'verify-protected-region', name:'图片原样校验',
    description:'检查图片里的 Logo、文字或人物是否被改动，并支持把保护区域的原始像素贴回后复检。',
    result:'演示：发现 40 个像素改动 → 贴回后 0 差异',
    image:'/assets/projects/pixel-check/after.png', alt:'图片原样校验工具的仓库演示图：圆形图标贴回渐变背景', caption:'仓库演示图 · 程序构造，不是 AI 生成成品',
    repo:'verify-protected-region',
    proof:{source:'/assets/projects/pixel-check/source.png', note:'这个可复现的仓库示例由程序构造：先在图标里改动 40 个像素，再用工具检查和贴回。它展示像素校验的效果，不代表真实 AI 合成图片的视觉质量。', protectedPixels:28944,
      before:{image:'/assets/projects/pixel-check/before.png', report:'/assets/projects/pixel-check/before.json', mismatchedPixels:40},
      after:{image:'/assets/projects/pixel-check/after.png', report:'/assets/projects/pixel-check/after.json', mismatchedPixels:0}},
  },
  {
    id:'codex-mixin-contribution', name:'codex-mixin · 我参与的改进',
    description:'为开源 Rust 工具 codex-mixin 补齐第三方 Provider 别名的 Persistent 推理档位、预算与专属指令继承，修复带后缀上游 GPT 在 Codex 中选不到 Persistent 档位的问题。',
    result:'贡献 PR #230 已被上游合并 · Rust',
    image:'/assets/projects/codex-mixin-contribution.svg', alt:'GitHub公开贡献记录：henrymeihao提交的codex-mixin PR #230已合并', caption:'我的公开贡献记录 · 非整仓作品',
    demo:'https://github.com/Edward-lyz/codex-mixin/pull/230', demoLabel:'查看已合并的 PR',
  },
  {
    id:'aihot-contribution', name:'AIHOT · 我参与的改进',
    description:'为开源资讯网站 AIHOT 补齐文章菜单的键盘操作（方向键选择、Esc 关闭并恢复焦点）。',
    result:'贡献 PR #323 已被上游合并',
    image:'/assets/projects/aihot-contribution.png', alt:'GitHub公开贡献记录：henrymeihao提交的AIHOT菜单键盘操作修复已合并', caption:'我的公开贡献记录 · 非整站作品',
    demo:'https://github.com/KKKKhazix/AIHOT/pull/323', demoLabel:'查看已合并的改进',
  },
];
