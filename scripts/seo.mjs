import { projects, wins } from '../dist/catalog.js';
import { cases } from '../dist/cases.js';
import { showcasePage } from '../dist/showcase.js';

// Each entry has a title pair and, where useful, a shorter search summary.
// Other descriptions come directly from the bilingual introduction on the page.
const pages = {
  home: [
    ['SAVINA — AI software team in Ho Chi Minh City', 'SAVINA — Đội ngũ phát triển phần mềm AI tại TP.HCM'],
    [
      'Explore AI software built by SAVINA in Vietnam. Watch product demos and see how the team develops AI agents, computer vision systems and web applications.',
      'Khám phá các dự án phần mềm AI của SAVINA tại TP.HCM. Xem demo sản phẩm và tìm hiểu cách nhóm phát triển tác tử AI, thị giác máy tính và ứng dụng web.'
    ]
  ],
  estagent: [
    ['Estagent — AI-guided 3D property tours', 'Estagent — Tham quan nhà 3D cùng trợ lý AI']
  ],
  sundew: [
    ['Sundew — AI decoy for scam call investigations', 'Sundew — AI hỗ trợ điều tra cuộc gọi lừa đảo'],
    [
      'Sundew pairs the bank account named during a suspected scam call with the caller’s exact words so investigators can review the payment request.',
      'Sundew ghi lại số tài khoản cùng lời yêu cầu chuyển tiền trong cuộc gọi nghi lừa đảo để điều tra viên đối chiếu với hội thoại gốc.'
    ]
  ],
  meetmate: [
    ['MeetMate — AI meeting notes and task ownership', 'MeetMate — AI ghi biên bản và xác nhận đầu việc']
  ],
  greenflow: [
    ['GreenFlow — Building energy and HVAC simulation', 'GreenFlow — Mô phỏng điện năng tiêu thụ của tòa nhà']
  ],
  pillars: [
    ['PILLARS — Wearable monitoring for Parkinson’s', 'PILLARS — Vòng tay hỗ trợ theo dõi bệnh Parkinson']
  ],
  savina: [
    ['SAVINA — Food relief logistics and RFID tracking', 'SAVINA — Theo dõi thực phẩm cứu trợ bằng RFID']
  ],
  minute: [
    ['MINUTE — AI study and meeting assistant', 'MINUTE — Trợ lý AI cho bài giảng và cuộc họp']
  ],
  atoms: [
    ['ATOMS — AI agents for banking workflows', 'ATOMS — Tác tử AI cho quy trình ngân hàng'],
    [
      'Bank staff can teach ATOMS a workflow by describing it or demonstrating it on screen, then test each step on sample records and set approval points.',
      'Nhân viên ngân hàng có thể mô tả quy trình hoặc thao tác mẫu trên màn hình để tạo tác tử AI, chạy thử trên hồ sơ mẫu và chọn bước cần phê duyệt.'
    ]
  ],
  scent: [
    ['S.C.E.N.T. — Smart perfume shelf for retail', 'S.C.E.N.T. — Kệ nước hoa thông minh cho cửa hàng']
  ],
  'software-factory': [
    ['Software Factory — AI agents for software delivery', 'Software Factory — Tác tử AI phát triển phần mềm'],
    [
      'See how Software Factory turns a feature request into a clickable prototype and GitHub issues, then tracks code changes, tests and costs through staging.',
      'Software Factory chuyển yêu cầu tính năng thành bản mẫu tương tác và đầu việc trên GitHub, rồi theo dõi thay đổi mã nguồn, kết quả kiểm thử và chi phí.'
    ]
  ],
  'fake-news': [
    ['Vietnamese fake news detection with PhoBERT', 'Phát hiện tin giả tiếng Việt bằng PhoBERT'],
    [
      'A comparison of ten model configurations on 9,713 Vietnamese social media posts examines how often PhoBERT detects false posts and flags true ones.',
      'Nghiên cứu so sánh mười cấu hình mô hình trên 9.713 bài đăng tiếng Việt, đo khả năng phát hiện tin giả và số bài bị PhoBERT gắn nhãn nhầm.'
    ]
  ],
  ultrasound: [
    ['Breast ultrasound image analysis on BUSI', 'Phân tích ảnh siêu âm vú trên bộ dữ liệu BUSI'],
    [
      'A study of 780 breast ultrasound images in the BUSI dataset compares two approaches to locating lesions and classifying images.',
      'Nghiên cứu trên 780 ảnh siêu âm vú thuộc bộ dữ liệu BUSI so sánh hai cách khoanh vùng tổn thương và phân loại ảnh.'
    ]
  ],
  recycling: [
    ['Student trust in AI recycling kiosks', 'Niềm tin của sinh viên vào máy thu gom rác dùng AI'],
    [
      'A survey of 389 students examines how privacy, security and other features relate to trust in AI recycling kiosks and willingness to use them.',
      'Từ 389 phản hồi hợp lệ, nghiên cứu xem xét mối liên hệ giữa quyền riêng tư, bảo mật và mức độ sẵn lòng sử dụng máy thu gom rác tích hợp AI.'
    ]
  ],
  rice: [
    ['Forecasting Mekong Delta rice prices', 'Dự báo giá gạo ở Đồng bằng sông Cửu Long'],
    [
      'The study uses salinity, rainfall and production data to forecast weekly rice prices in the Mekong Delta and checks predictions against 2025 market prices.',
      'Nghiên cứu dùng độ mặn, lượng mưa và sản lượng để dự báo giá gạo hằng tuần tại Đồng bằng sông Cửu Long rồi đối chiếu với giá thị trường năm 2025.'
    ]
  ],
  vaccination: [
    ['US health insurance and flu vaccination', 'Bảo hiểm y tế và tiêm phòng cúm tại Mỹ'],
    [
      'An analysis of 864,715 US survey records compares self-reported flu vaccination and access to care among adults with and without health insurance.',
      'Phân tích 864.715 bản ghi khảo sát tại Mỹ so sánh tình hình tiêm phòng cúm và khả năng tiếp cận dịch vụ y tế giữa người có và không có bảo hiểm.'
    ]
  ],
  pressure: [
    ['Student finances and academic performance', 'Áp lực tài chính và kết quả học tập của sinh viên'],
    [
      'A survey of 410 university students in Ho Chi Minh City explores how financial pressure, study habits and social support relate to academic performance.',
      'Khảo sát 410 sinh viên tại TP.HCM tìm hiểu mối liên hệ giữa áp lực tài chính, thói quen học tập, hỗ trợ xã hội và kết quả học tập.'
    ]
  ]
};

export const caseIds = Object.keys(cases);
const projectsById = new Map(projects.map(p => [p.id, p]));
const escapeHTML = value => String(value ?? '').replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

// The DOM-bound gallery cannot run at build time. Supply its small presentation
// helpers to the same project renderer the interactive site uses.
const brackets = '<i class="scan-edges" aria-hidden="true"></i>';
const awardMark = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M6 5H2c0 5 2.3 7.4 6.7 8M18 5h4c0 5-2.3 7.4-6.7 8" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/><path fill-rule="evenodd" d="M5 2h14c-.1 6.6-.7 12.5-6 13.2v2.2l2.7 1.7H8.3l2.7-1.7v-2.2C5.7 14.5 5.1 8.6 5 2Zm7 2.3-1.1 2.45-2.7.3 2 1.9-.58 2.68L12 10.27l2.38 1.36-.58-2.68 2-1.9-2.7-.3Z"/><path d="M5 2h14c0 1.1 0 1.2-.08 1.85H5.08Z" fill="#ffeac2"/><rect x="6.5" y="20" width="11" height="2" rx=".7"/></svg>';
const projectImage = name => '/assets/projects/' + escapeHTML(name);
const archiveImage = name => '/assets/' + escapeHTML(name);

function renderArticle(project, t, homePath) {
  const loc = data => escapeHTML(Array.isArray(data) ? t(...data) : data);
  const figure = p => `<img src="${projectImage(p.image)}" alt="" decoding="async">`;
  const article = showcasePage(project, {
    loc, t, esc: escapeHTML, projectImage, archiveImage, figure, brackets, awardMark, wins
  });
  return article.replace('href="#projects"', `href="${homePath}#projects"`);
}

export function seo({ id = null, lang = 'en', image, article = true, canonicalOrigin = 'https://savina-ai.vercel.app' } = {}) {
  if (lang !== 'en' && lang !== 'vi') throw new RangeError('Unsupported language ' + lang);
  const project = id === null ? null : projectsById.get(id);
  if (id !== null && (!project || !caseIds.includes(id) || !pages[id])) throw new RangeError('Unknown project ' + id);
  const t = (en, vi) => lang === 'vi' ? vi : en;
  const origin = new URL(canonicalOrigin).origin;
  const homePath = t('/', '/vi/');
  const route = project ? 'projects/' + id : '';
  const en = origin + '/' + route;
  const vi = origin + '/vi/' + route;
  const url = t(en, vi);
  const [titles, descriptions] = pages[id ?? 'home'];
  const headline = t(...titles);
  const title = project && id !== 'savina' ? headline + ' | SAVINA' : headline;
  const description = t(...(descriptions ?? cases[id].intro ?? project.summary));
  const projectName = project && (cases[id].title || project.name);
  const name = Array.isArray(projectName) ? t(...projectName) : projectName;
  const cover = image ?? '/share/' + (id || t('home', 'home-vi')) + '.jpg';
  const picture = cover ? new URL(cover, origin).href : null;
  const org = { '@id': origin + '/#organization' };
  const site = { '@id': origin + '/#website' };
  const page = { '@id': url + '#webpage' };
  const work = { '@id': url + '#project' };
  const trail = { '@id': url + '#breadcrumbs' };
  const graph = [
    { '@type': 'Organization', ...org, name: 'SAVINA', url: origin + '/',
      address: { '@type': 'PostalAddress', addressLocality: t('Ho Chi Minh City', 'Thành phố Hồ Chí Minh'), addressCountry: 'VN' } },
    { '@type': 'WebSite', ...site, name: 'SAVINA', url: origin + '/', inLanguage: ['en', 'vi'], publisher: org },
    { '@type': 'WebPage', ...page, url, name: title, description, inLanguage: lang, isPartOf: site, publisher: org,
      ...(picture && { primaryImageOfPage: { '@type': 'ImageObject', url: picture, width: 1200, height: 630 } }),
      ...(project ? { mainEntity: work, breadcrumb: trail } : { about: org }) }
  ];
  if (project) {
    graph.push(
      { '@type': 'CreativeWork', ...work, name, headline, description, url, mainEntityOfPage: page,
        ...(picture && { image: picture }) },
      { '@type': 'BreadcrumbList', ...trail, itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'SAVINA', item: origin + homePath },
        { '@type': 'ListItem', position: 2, name, item: url }
      ] }
    );
  }
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c');
  const metadata = {
    'og:type': project ? 'article' : 'website',
    'og:site_name': 'SAVINA',
    'og:title': title,
    'og:description': description,
    'og:url': url,
    'og:locale': t('en_US', 'vi_VN'),
    'og:locale:alternate': t('vi_VN', 'en_US'),
    'twitter:card': picture ? 'summary_large_image' : 'summary',
    'twitter:title': title,
    'twitter:description': description,
    ...(picture && {
      'og:image': picture, 'og:image:width': 1200, 'og:image:height': 630,
      'og:image:type': 'image/jpeg', 'og:image:alt': title,
      'twitter:image': picture, 'twitter:image:alt': title
    })
  };
  const head = [
    `<title>${escapeHTML(title)}</title>`,
    `<meta name="description" content="${escapeHTML(description)}">`,
    `<link rel="canonical" href="${escapeHTML(url)}">`,
    ...Object.entries({ en, vi, 'x-default': en }).map(([code, href]) =>
      `<link rel="alternate" hreflang="${code}" href="${escapeHTML(href)}">`),
    ...Object.entries(metadata).map(([key, value]) =>
      `<meta ${key.startsWith('og:') ? 'property' : 'name'}="${key}" content="${escapeHTML(value)}">`),
    `<script type="application/ld+json">${json}</script>`
  ].join('\n  ');
  return { head, title, description, url, article: project && article ? renderArticle(project, t, homePath) : '' };
}
