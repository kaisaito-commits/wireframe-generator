// ルールベース要件解析エンジン

const RULES = [
  {
    keywords: ['ヘッダー', 'header', 'ロゴ', 'ブランド'],
    type: 'header', height: 80, label: 'ヘッダー / ロゴ',
  },
  {
    keywords: ['ナビ', 'nav', 'ナビゲーション', 'グローバルメニュー', 'メニューバー'],
    type: 'nav', height: 56, label: 'ナビゲーション',
  },
  {
    keywords: ['ヒーロー', 'hero', 'メインビジュアル', 'キャッチコピー', 'バナー', 'ファーストビュー', 'kv'],
    type: 'hero', height: 420, label: 'ヒーロー / メインビジュアル',
  },
  {
    keywords: ['サービス', 'service', '特徴', 'feature', '機能', '強み'],
    type: 'section', height: 320, label: 'サービス・特徴セクション',
    cards: { keywords: ['カード', '3つ', '3カラム', '3列', 'カラム'], count: 3, height: 180 },
  },
  {
    keywords: ['料金', 'price', 'プラン', 'plan', '価格', '費用'],
    type: 'section', height: 360, label: '料金プランセクション',
    cards: { keywords: ['プラン', '3プラン', '2プラン', '4プラン'], count: 3, height: 220 },
  },
  {
    keywords: ['メニュー', 'menu', 'フード', '料理', '商品一覧', '品目'],
    type: 'section', height: 360, label: 'メニューセクション',
    cards: { keywords: ['カード', '枚'], count: 3, height: 200 },
  },
  {
    keywords: ['実績', 'portfolio', 'ポートフォリオ', '作品', '事例', 'works'],
    type: 'section', height: 380, label: '実績・ポートフォリオセクション',
    cards: { keywords: ['カード', '枚'], count: 4, height: 180 },
  },
  {
    keywords: ['ブログ', 'blog', 'ニュース', 'news', '記事', '投稿', 'お知らせ'],
    type: 'section', height: 340, label: 'ブログ・ニュースセクション',
    cards: { keywords: ['カード', '枚'], count: 3, height: 180 },
  },
  {
    keywords: ['会社概要', 'about', 'アバウト', '私たちについて', '自己紹介', '紹介'],
    type: 'section', height: 280, label: 'About セクション',
  },
  {
    keywords: ['テスティモニアル', '口コミ', 'レビュー', 'お客様の声', '評価'],
    type: 'section', height: 300, label: 'お客様の声セクション',
    cards: { keywords: [''], count: 3, height: 160 },
  },
  {
    keywords: ['faq', 'よくある質問', 'q&a', 'よくあるご質問'],
    type: 'section', height: 320, label: 'FAQ セクション',
  },
  {
    keywords: ['お問い合わせ', '問い合わせ', 'contact', 'コンタクト', '予約', 'reservation', '申し込み', '申込'],
    type: 'form', height: 420, label: 'お問い合わせ / 予約フォーム',
  },
  {
    keywords: ['フッター', 'footer'],
    type: 'footer', height: 120, label: 'フッター',
  },
];

// テキストから数字を抽出（例: "カード4枚" → 4）
function extractNumber(text, keyword) {
  const patterns = [
    new RegExp(`(\\d+)\\s*(?:枚|つ|個|カラム|列|プラン|カード)`, 'g'),
    new RegExp(`(\\d+)\\s*${keyword}`, 'g'),
  ];
  for (const pat of patterns) {
    const m = pat.exec(text);
    if (m) return Math.min(parseInt(m[1], 10), 6);
  }
  return null;
}

// ページタイトルを推定
function inferTitle(text) {
  const patterns = [
    [/飲食|レストラン|カフェ|食堂|居酒屋|ラーメン|寿司|カレー/, '飲食店ページ'],
    [/saas|サービス|クラウド|ツール|アプリ/, 'SaaSサービスページ'],
    [/ポートフォリオ|portfolio|作品|制作実績/, 'ポートフォリオサイト'],
    [/ec|通販|ショップ|商品|購入/, 'ECサイト'],
    [/コーポレート|会社|企業|corporate/, 'コーポレートサイト'],
    [/ランディング|lp|landing/, 'ランディングページ'],
    [/ブログ|blog|メディア/, 'ブログサイト'],
  ];
  const lower = text.toLowerCase();
  for (const [pat, title] of patterns) {
    if (pat.test(lower)) return title;
  }
  return 'Webページ';
}

export function parseRequirements(text) {
  const lower = text.toLowerCase();
  const components = [];
  let y = 0;
  let idCounter = 0;

  // ヘッダーが明示されていない場合でもデフォルト追加
  const hasHeader = RULES.slice(0, 2).some(r => r.keywords.some(k => lower.includes(k)));
  if (!hasHeader) {
    components.push({
      id: `comp_${idCounter++}`,
      type: 'header', label: 'ヘッダー / ロゴ',
      x: 0, y, width: 800, height: 80,
    });
    y += 80;
  }

  for (const rule of RULES) {
    const matched = rule.keywords.some(k => lower.includes(k.toLowerCase()));
    if (!matched) continue;

    // カード数を推定
    let cardCount = 0;
    if (rule.cards) {
      const extracted = extractNumber(text, '');
      cardCount = extracted || rule.cards.count;
    }

    const sectionHeight = rule.cards
      ? Math.max(rule.height, rule.cards.height + 100)
      : rule.height;

    components.push({
      id: `comp_${idCounter++}`,
      type: rule.type,
      label: rule.label,
      x: 0, y,
      width: 800,
      height: sectionHeight,
    });
    y += sectionHeight;

    // カードを追加
    if (rule.cards && cardCount > 0) {
      const pad = 20;
      const gap = 12;
      const cardW = Math.floor((800 - pad * 2 - gap * (cardCount - 1)) / cardCount);
      for (let i = 0; i < cardCount; i++) {
        components.push({
          id: `comp_${idCounter++}`,
          type: 'card',
          label: `カード ${i + 1}`,
          x: pad + i * (cardW + gap),
          y: y - sectionHeight + 60,
          width: cardW,
          height: rule.cards.height,
        });
      }
    }
  }

  // フッターが含まれていない場合は追加
  const hasFooter = components.some(c => c.type === 'footer');
  if (!hasFooter) {
    components.push({
      id: `comp_${idCounter++}`,
      type: 'footer', label: 'フッター',
      x: 0, y, width: 800, height: 120,
    });
    y += 120;
  }

  return {
    title: inferTitle(text),
    canvas: { width: 800, height: y },
    components,
  };
}
