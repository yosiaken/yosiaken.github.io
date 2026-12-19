// 全站文字與設定。改自我介紹、Now、連結都在這個檔。

export type Lang = 'zh' | 'en';

export const site = {
  name: 'Yosia',
  links: {
    github: 'https://github.com/yosiaken',
    studio: 'https://yosia.net',
  },
  // Google Tag Manager 容器 ID；只在正式建置輸出，本機開發不載入
  gtmId: 'GTM-NMMDMD67',
  // Google Search Console 擁有權驗證（HTML 標記），移除會導致驗證失效
  googleSiteVerification: 'ba1zZ-RrmQZ1jR7ZU35Pkqby4H_M-CCs1b1kv1Xv1AM',
};

// 自我介紹（待確認：目前是暫擬的文字）
export const intro = {
  zh: {
    headline: ['寫 Drupal、管伺服器，', '把維運的雜事交給 AI agent。'],
    body: '十多年幫機構與 NGO 做網站，現在花不少時間研究怎麼讓 agent 接手例行工作。這裡放我的 side project 和踩坑筆記。',
  },
  en: {
    headline: ['I build Drupal sites, run servers,', 'and hand the chores to AI agents.'],
    body: 'I have spent over a decade building websites for institutions and NGOs. These days I spend a lot of time teaching agents to take over routine work. Here are my side projects and notes.',
  },
};

// Now：近況，幾行就好。updated 只顯示到月份。
export const now = {
  updated: '2026-12',
  zh: [
    '把手上的 Drupal 7 網站逐一排升級時程',
    '整理跨專案的維運知識庫，讓不同 agent 都能接手',
    '常做小工具，練習從想法到上線的速度',
  ],
  en: [
    'Scheduling upgrades for the Drupal 7 sites I look after',
    'Building a shared ops knowledge base that any agent can pick up',
    'Shipping small tools often, to get faster from idea to launch',
  ],
};

// 介面字串
export const t = {
  zh: {
    htmlLang: 'zh-Hant',
    ogLocale: 'zh_TW',
    homeTitle: 'Yosia｜Drupal 與 AI agent 開發者',
    ogImageAlt: 'Yosia：Drupal、伺服器、AI agent 與 side project',
    otherLang: 'en' as Lang,
    projects: 'Side projects',
    allProjects: '全部 project →',
    projectsTitle: '全部 project',
    projectsIntro: '做過、正在做、以及放著不動的 side project。',
    notes: '筆記',
    allNotes: '全部筆記 →',
    notesTitle: '技術筆記',
    notesIntro: '維運、Drupal 與 AI agent 的踩坑紀錄，寫給下次的自己，也寫給同樣卡住的人。',
    backToNotes: '全部筆記',
    noteUpdated: '更新',
    rssTitle: 'Yosia 的技術筆記',
    research: '數據研究',
    allResearch: '全部研究 →',
    researchIntro: '看到有人在討論某個議題時，自己找資料、算一算的紀錄。',
    researchEmpty: '還沒有公開的研究。',
    now: 'Now',
    updated: '更新於',
    hire: ['機構網站需要長期維運夥伴？我在', '承接 Drupal 升級、主機代管與資安維護。'],
    filterLabel: '依類型篩選',
    all: '全部',
    draft: '草稿',
    archived: '已封存',
    demo: 'Demo ↗',
    repo: '原始碼',
    writeup: '說明',
    home: '首頁',
    toggleTheme: '切換深色模式',
    newTab: '（另開新視窗）',
    types: {
      webtool: '網頁工具',
      automation: '自動化',
      agent: 'AI agent',
      dataviz: '資料視覺化',
      drupal: 'Drupal',
    },
  },
  en: {
    htmlLang: 'en',
    ogLocale: 'en_US',
    homeTitle: 'Yosia — Drupal & AI agent developer',
    ogImageAlt: 'Yosia: Drupal, servers, AI agents and side projects',
    otherLang: 'zh' as Lang,
    projects: 'Side projects',
    allProjects: 'All projects →',
    projectsTitle: 'All projects',
    projectsIntro: 'Things I have built, am building, or have set aside.',
    notes: 'Notes',
    allNotes: 'All notes →',
    notesTitle: 'Notes',
    notesIntro: 'Lessons from ops, Drupal and AI agents. Most notes are in Chinese for now.',
    backToNotes: 'All notes',
    noteUpdated: 'updated',
    rssTitle: 'Yosia’s notes',
    research: 'Data research',
    allResearch: 'All research →',
    researchIntro: 'When a topic gets debated online, I look up the data and run the numbers. Mostly in Chinese.',
    researchEmpty: 'Nothing published yet.',
    now: 'Now',
    updated: 'Updated',
    hire: ['Need a long-term partner for an organization’s website? At', 'I handle Drupal upgrades, hosting and security maintenance.'],
    filterLabel: 'Filter by type',
    all: 'All',
    draft: 'Draft',
    archived: 'Archived',
    demo: 'Demo ↗',
    repo: 'Source',
    writeup: 'Write-up',
    home: 'Home',
    toggleTheme: 'Toggle dark mode',
    newTab: ' (opens in a new tab)',
    types: {
      webtool: 'Web tool',
      automation: 'Automation',
      agent: 'AI agent',
      dataviz: 'Data viz',
      drupal: 'Drupal',
    },
  },
};

// 文章語言標籤（文章單語，列表上標示）
export const langName: Record<Lang, string> = { zh: '中文', en: 'English' };

// 同一頁在另一個語言的網址：/projects/ ↔ /en/projects/
export function altPath(pathname: string, to: Lang): string {
  const bare = pathname.replace(/^\/en(\/|$)/, '/');
  return to === 'en' ? ('/en' + bare).replace(/\/$/, '') + '/' : bare;
}

export function localPath(lang: Lang, path: string): string {
  return lang === 'en' ? '/en' + path : path;
}
