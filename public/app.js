import { parseRequirements } from './parser.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

const TYPE_STYLES = {
  header:  { fill: '#2c3e50', stroke: 'none',    labelColor: '#ecf0f1' },
  nav:     { fill: '#34495e', stroke: 'none',    labelColor: '#ecf0f1' },
  hero:    { fill: '#bdc3c7', stroke: 'none',    labelColor: '#2c3e50' },
  section: { fill: '#ecf0f1', stroke: '#c0c0c0', labelColor: '#555',   strokeDash: '6,4' },
  card:    { fill: '#ffffff', stroke: '#c0c0c0', labelColor: '#555' },
  form:    { fill: '#f8f9fa', stroke: '#c0c0c0', labelColor: '#555' },
  footer:  { fill: '#34495e', stroke: 'none',    labelColor: '#ecf0f1' },
  button:  { fill: '#3b82f6', stroke: 'none',    labelColor: '#ffffff' },
  image:   { fill: '#95a5a6', stroke: 'none',    labelColor: '#2c3e50' },
  text:    { fill: '#f8f9fa', stroke: '#e0e0e0', labelColor: '#333' },
  default: { fill: '#ecf0f1', stroke: '#c0c0c0', labelColor: '#555' },
};

function el(tag, attrs = {}) {
  const e = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
}

function truncate(str, max = 22) {
  return str.length > max ? str.slice(0, max) + '…' : str;
}

function drawRect(comp, style) {
  const r = el('rect', {
    x: comp.x, y: comp.y,
    width: comp.width, height: comp.height,
    fill: style.fill,
    rx: comp.type === 'button' ? 6 : comp.type === 'card' ? 4 : 0,
  });
  if (style.stroke && style.stroke !== 'none') {
    r.setAttribute('stroke', style.stroke);
    r.setAttribute('stroke-width', '1');
    if (style.strokeDash) r.setAttribute('stroke-dasharray', style.strokeDash);
  }
  return r;
}

function drawLabel(comp, style) {
  const cx = comp.x + comp.width / 2;
  const cy = comp.y + comp.height / 2;
  const t = el('text', {
    x: cx, y: cy,
    'text-anchor': 'middle',
    'dominant-baseline': 'middle',
    fill: style.labelColor,
    'font-size': Math.min(13, Math.max(10, comp.height * 0.25)),
    'font-family': '-apple-system, BlinkMacSystemFont, sans-serif',
  });
  t.textContent = truncate(comp.label);
  return t;
}

function drawCross(comp) {
  const { x, y, width, height } = comp;
  const pad = Math.min(30, width * 0.1, height * 0.1);
  const g = el('g', { opacity: '0.25' });
  g.appendChild(el('line', {
    x1: x + pad, y1: y + pad, x2: x + width - pad, y2: y + height - pad,
    stroke: '#555', 'stroke-width': '1.5',
  }));
  g.appendChild(el('line', {
    x1: x + width - pad, y1: y + pad, x2: x + pad, y2: y + height - pad,
    stroke: '#555', 'stroke-width': '1.5',
  }));
  return g;
}

function drawFormLines(comp) {
  const g = el('g');
  const lineCount = Math.min(4, Math.floor((comp.height - 60) / 48));
  for (let i = 0; i < lineCount; i++) {
    const lineY = comp.y + 50 + i * 48;
    g.appendChild(el('rect', {
      x: comp.x + 24, y: lineY,
      width: comp.width - 48, height: 30,
      fill: '#fff', stroke: '#c0c0c0', 'stroke-width': '1', rx: 4,
    }));
  }
  // 送信ボタン
  g.appendChild(el('rect', {
    x: comp.x + comp.width / 2 - 80, y: comp.y + comp.height - 52,
    width: 160, height: 36,
    fill: '#3b82f6', rx: 6,
  }));
  return g;
}

function drawNavLines(comp) {
  const g = el('g');
  const links = ['ホーム', 'サービス', '料金', 'お問い合わせ'];
  const itemW = 120;
  const startX = comp.x + comp.width - itemW * links.length - 20;
  links.forEach((link, i) => {
    const t = el('text', {
      x: startX + i * itemW + itemW / 2,
      y: comp.y + comp.height / 2,
      'text-anchor': 'middle',
      'dominant-baseline': 'middle',
      fill: '#aaa', 'font-size': '12',
      'font-family': '-apple-system, sans-serif',
    });
    t.textContent = link;
    g.appendChild(t);
  });
  return g;
}

function drawHeroText(comp) {
  const g = el('g');
  // キャッチコピー
  const t1 = el('text', {
    x: comp.x + comp.width / 2, y: comp.y + comp.height / 2 - 24,
    'text-anchor': 'middle', 'dominant-baseline': 'middle',
    fill: '#555', 'font-size': '20', 'font-weight': 'bold',
    'font-family': '-apple-system, sans-serif',
  });
  t1.textContent = 'キャッチコピー';
  g.appendChild(t1);
  // サブテキスト
  const t2 = el('text', {
    x: comp.x + comp.width / 2, y: comp.y + comp.height / 2 + 14,
    'text-anchor': 'middle', 'dominant-baseline': 'middle',
    fill: '#888', 'font-size': '13',
    'font-family': '-apple-system, sans-serif',
  });
  t2.textContent = 'サブテキスト・説明文';
  g.appendChild(t2);
  // CTAボタン
  g.appendChild(el('rect', {
    x: comp.x + comp.width / 2 - 80, y: comp.y + comp.height / 2 + 44,
    width: 160, height: 40,
    fill: '#3b82f6', rx: 6,
  }));
  return g;
}

function drawComponent(comp) {
  const style = TYPE_STYLES[comp.type] || TYPE_STYLES.default;
  const g = el('g');

  g.appendChild(drawRect(comp, style));

  switch (comp.type) {
    case 'hero':
      g.appendChild(drawCross(comp));
      g.appendChild(drawHeroText(comp));
      break;
    case 'image':
      g.appendChild(drawCross(comp));
      g.appendChild(drawLabel(comp, style));
      break;
    case 'form':
      g.appendChild(drawLabel(comp, style));
      g.appendChild(drawFormLines(comp));
      break;
    case 'nav':
      g.appendChild(drawNavLines(comp));
      // ロゴエリア
      g.appendChild(el('rect', {
        x: comp.x + 20, y: comp.y + 12,
        width: 80, height: 32,
        fill: '#4a5568', rx: 4,
      }));
      break;
    case 'header': {
      // ロゴ
      g.appendChild(el('rect', {
        x: comp.x + 20, y: comp.y + 20,
        width: 100, height: 40,
        fill: '#4a5568', rx: 4,
      }));
      // ナビリンク
      const navLinks = ['HOME', 'ABOUT', 'SERVICE', 'CONTACT'];
      navLinks.forEach((link, i) => {
        const t = el('text', {
          x: comp.x + comp.width - 80 * (navLinks.length - i) + 40,
          y: comp.y + comp.height / 2,
          'text-anchor': 'middle', 'dominant-baseline': 'middle',
          fill: '#aaa', 'font-size': '11',
          'font-family': '-apple-system, sans-serif',
        });
        t.textContent = link;
        g.appendChild(t);
      });
      break;
    }
    case 'section': {
      // セクションタイトル
      const t = el('text', {
        x: comp.x + comp.width / 2, y: comp.y + 28,
        'text-anchor': 'middle', 'dominant-baseline': 'middle',
        fill: '#333', 'font-size': '14', 'font-weight': 'bold',
        'font-family': '-apple-system, sans-serif',
      });
      t.textContent = truncate(comp.label, 20);
      g.appendChild(t);
      break;
    }
    case 'card': {
      // 画像エリア
      const imgH = Math.floor(comp.height * 0.5);
      g.appendChild(el('rect', {
        x: comp.x, y: comp.y,
        width: comp.width, height: imgH,
        fill: '#dde1e7', rx: 4,
      }));
      g.appendChild(el('line', {
        x1: comp.x, y1: comp.y + imgH, x2: comp.x + comp.width, y2: comp.y + imgH,
        stroke: '#c0c0c0', 'stroke-width': '1',
      }));
      // テキストライン
      const lineY1 = comp.y + imgH + 14;
      g.appendChild(el('rect', {
        x: comp.x + 12, y: lineY1,
        width: comp.width - 24, height: 10,
        fill: '#d0d0d0', rx: 2,
      }));
      g.appendChild(el('rect', {
        x: comp.x + 12, y: lineY1 + 18,
        width: (comp.width - 24) * 0.7, height: 8,
        fill: '#e0e0e0', rx: 2,
      }));
      const t = el('text', {
        x: comp.x + comp.width / 2, y: comp.y + imgH / 2,
        'text-anchor': 'middle', 'dominant-baseline': 'middle',
        fill: '#999', 'font-size': '11',
        'font-family': '-apple-system, sans-serif',
      });
      t.textContent = comp.label;
      g.appendChild(t);
      break;
    }
    default:
      g.appendChild(drawLabel(comp, style));
  }

  return g;
}

function renderWireframe(data) {
  const canvas = document.getElementById('canvas');
  canvas.innerHTML = '';

  const titleBar = document.createElement('div');
  titleBar.className = 'wireframe-title';
  titleBar.textContent = `${data.title}  —  ${data.components.length} コンポーネント`;
  canvas.appendChild(titleBar);

  const svg = el('svg', {
    width: data.canvas.width,
    height: data.canvas.height,
    viewBox: `0 0 ${data.canvas.width} ${data.canvas.height}`,
    xmlns: SVG_NS,
  });

  svg.appendChild(el('rect', {
    x: 0, y: 0,
    width: data.canvas.width,
    height: data.canvas.height,
    fill: '#ffffff',
  }));

  for (const comp of data.components) {
    svg.appendChild(drawComponent(comp));
  }

  canvas.appendChild(svg);
}

function showStatus(msg, type) {
  const s = document.getElementById('status');
  s.textContent = msg;
  s.className = type;
}

document.getElementById('generate').addEventListener('click', () => {
  const req = document.getElementById('requirements').value.trim();
  if (!req) {
    showStatus('要件を入力してください', 'error');
    return;
  }

  try {
    const wireframe = parseRequirements(req);
    renderWireframe(wireframe);
    showStatus(`生成完了：${wireframe.components.length} コンポーネント`, 'success');
  } catch (err) {
    showStatus(`エラー: ${err.message}`, 'error');
  }
});

document.querySelectorAll('.example-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.getElementById('requirements').value = btn.dataset.text;
  });
});
