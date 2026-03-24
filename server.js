const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(express.static('public'));

if (!process.env.ANTHROPIC_API_KEY) {
  console.error('エラー: .env に ANTHROPIC_API_KEY が設定されていません');
  process.exit(1);
}

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `あなたはWebワイヤーフレーム設計の専門家です。
ユーザーの要件を解析し、以下のJSON形式のみで回答してください。
余分なテキストやマークダウンは一切含めないでください。純粋なJSONのみ出力します。

{
  "title": "ページタイトル",
  "canvas": { "width": 800, "height": 1200 },
  "components": [
    {
      "id": "unique_id",
      "type": "header | nav | hero | section | card | form | footer | button | image | text",
      "label": "表示ラベル（日本語可）",
      "x": 0,
      "y": 0,
      "width": 800,
      "height": 80
    }
  ]
}

ルール：
- canvas幅は常に800px
- 高さはコンテンツ量に応じて適切に設定
- コンポーネントは上から順にy座標を積み上げて配置
- 各コンポーネントのx + width <= 800
- JSON以外は絶対に出力しない
- コンポーネントタイプ：
  - header: ページ最上部のヘッダー
  - hero: メインビジュアル・キャッチコピーエリア
  - section: コンテンツセクション
  - card: カード型コンポーネント
  - form: 入力フォーム
  - footer: ページ最下部のフッター
  - button: ボタン
  - nav: ナビゲーション
  - image: 画像プレースホルダー
  - text: テキストブロック`;

app.post('/api/generate', async (req, res) => {
  const { requirements } = req.body;
  if (!requirements || !requirements.trim()) {
    return res.status(400).json({ error: '要件を入力してください' });
  }

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: requirements }]
    });

    const raw = message.content[0].text.trim();

    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('JSON形式のレスポンスが得られませんでした');

    const wireframe = JSON.parse(jsonMatch[0]);
    res.json({ wireframe });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`http://localhost:${PORT} で起動中`));
