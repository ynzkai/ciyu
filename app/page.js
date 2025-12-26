'use client';

import { useState } from 'react';

// 古风渐变背景库（柔和、雅致）
const ANCIENT_GRADIENTS = [
  'linear-gradient(135deg, #f0f9f2, #e0f2e9)',     // 青瓷白
  'linear-gradient(135deg, #fdf6e3, #f8e9c4)',     // 宣纸黄
  'linear-gradient(135deg, #e6f2e3, #d0e8d0)',     // 竹青绿
  'linear-gradient(135deg, #f5f0e6, #e8dfd5)',     // 绢帛米
  'linear-gradient(135deg, #eef7f9, #ddebf0)',     // 天青蓝
  'linear-gradient(135deg, #f9f3ee, #f0e0d6)',     // 茶褐暖
];

const highlightMainWord = (example, word) => {
  if (!word || !example) return example;
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'g');
  return example.replace(regex, '<strong>$1</strong>');
};

export default function HomePage() {
  const [word, setWord] = useState('');
  const [cardWord, setCardWord] = useState('');
  const [cardDefinition, setCardDefinition] = useState('');
  const [cardMainExample, setCardMainExample] = useState('');
  const [cardSynonyms, setCardSynonyms] = useState([]);
  const [cardTransition, setCardTransition] = useState('');
  const [cardGradient, setCardGradient] = useState(ANCIENT_GRADIENTS[0]);
  const [loading, setLoading] = useState(false);
  const [showCard, setShowCard] = useState(false);

  const handleInputChange = (e) => {
    const val = e.target.value.trimStart();
    setWord(val);
    if (val === '') setShowCard(false);
  };

  const handleAnalyze = async () => {
    let queryWord = word.trim();
    if (!queryWord) {
      queryWord = '__RANDOM__';
    }

    setLoading(true);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word: queryWord }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert('生成失败：' + (err.error || '未知错误'));
        return;
      }

      const data = await res.json();

      const randomGradient = ANCIENT_GRADIENTS[Math.floor(Math.random() * ANCIENT_GRADIENTS.length)];

      setCardWord(data.word);
      setCardDefinition(data.definition);
      setCardMainExample(data.main_example);
      setCardSynonyms(data.synonyms || []);
      setCardTransition(data.transition_sentence);
      setCardGradient(randomGradient);
      setShowCard(true);
      setWord(data.word);
    } catch (e) {
      console.error(e);
      alert('网络错误，请重试');
    } finally {
      setLoading(false);
    }
  };

  const downloadCard = async () => {
    if (!showCard) return;

    const html2canvas = (await import('html2canvas')).default;
    const container = document.getElementById('export-container');
    const card = document.getElementById('export-card');

    if (!container || !card) return;

    // 填充内容
    card.children[0].textContent = cardWord;
    card.children[1].innerHTML = `"${highlightMainWord(cardMainExample, cardWord)}"`;
    card.children[2].textContent = `解释：${cardDefinition}`;
    const wordsStr = cardSynonyms.map(s => `<strong>${s.word}</strong>`).join(' · ');
    card.children[3].innerHTML = `${cardTransition}<br />${wordsStr}`;

    // 设置卡片背景（不是整个容器！）
    card.style.background = cardGradient;

    try {
      const canvas = await html2canvas(container, {
        scale: 2,
        useCORS: false,
        allowTaint: false,
        backgroundColor: null,
        logging: false,
      });

      const link = document.createElement('a');
      link.download = `词屿-${cardWord}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('导出失败:', error);
      alert('导出图片失败，请刷新页面重试');
    }
  };

  return (
    <div style={{ maxWidth: '500px', margin: '30px auto', padding: '0 20px' }}>
      <div style={{
        background: 'white',
        borderRadius: '24px',
        padding: '30px',
        boxShadow: '0 6px 24px rgba(0,0,0,0.08)',
        textAlign: 'center'
      }}>
        <h1 style={{
          fontWeight: 600,
          fontSize: '26px',
          margin: '0 0 6px',
          background: 'linear-gradient(90deg, #5D4037, #81C784)',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent'
        }}>词屿</h1>
        <div style={{ fontSize: '15px', color: '#777', marginBottom: '12px', lineHeight: 1.5 }}>
          在词语的群岛间，发现微妙的回响
        </div>

        <input
          type="text"
          value={word}
          onChange={handleInputChange}
          placeholder="输入一个词"
          style={{
            padding: '12px 20px',
            width: '180px',
            border: '1px solid #eee',
            borderRadius: '30px',
            fontSize: '16px',
            textAlign: 'center',
            outline: 'none'
          }}
        />
        <br />
        <button
          onClick={handleAnalyze}
          disabled={loading}
          style={{
            background: '#81C784',
            color: 'white',
            border: 'none',
            padding: '10px 24px',
            borderRadius: '30px',
            fontWeight: 500,
            cursor: 'pointer',
            marginTop: '12px',
            opacity: loading ? 0.7 : 1
          }}
        >
          {loading ? '航行中…' : '✨ 探岛'}
        </button>

        {/* 主展示区 */}
        {cardMainExample && (
          <div
            style={{
              fontStyle: 'italic',
              color: '#5D4037',
              margin: '16px 0',
              fontSize: '16px'
            }}
            dangerouslySetInnerHTML={{
              __html: `"${highlightMainWord(cardMainExample, cardWord)}"`
            }}
          />
        )}

        {cardDefinition && (
          <div style={{
            margin: '8px 0',
            fontSize: '14px',
            color: '#666',
            fontWeight: 'normal',
            lineHeight: 1.5
          }}>
            解释：{cardDefinition}
          </div>
        )}

        {cardSynonyms.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '12px', margin: '20px 0' }}>
            {cardSynonyms.map((item, i) => (
              <div key={i} style={{
                position: 'relative',
                padding: '8px 16px',
                background: '#f0f7f0',
                borderRadius: '20px',
                color: '#388E3C',
                fontSize: '15px',
                cursor: 'default'
              }}>
                {item.word}
                <div className="tooltip" style={{
                  position: 'absolute',
                  bottom: '100%',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: '#333',
                  color: 'white',
                  padding: '6px 10px',
                  borderRadius: '6px',
                  fontSize: '13px',
                  whiteSpace: 'nowrap',
                  marginBottom: '6px',
                  opacity: 0,
                  visibility: 'hidden',
                  transition: 'opacity 0.2s',
                  zIndex: 10
                }}>
                  {item.example}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 预览卡片 */}
        {showCard && (
          <div style={{
			margin: 'auto',
            marginTop: '30px',
            width: '100%',
            maxWidth: '360px',
            minHeight: '370px',
            borderRadius: '20px',
            overflow: 'hidden',
            boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
            fontFamily: 'var(--font-ma-shan-zheng), cursive',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '36px 28px',
            boxSizing: 'border-box',
            color: '#5D4037',
            background: cardGradient,
          }}>
            <div style={{ fontSize: '32px', marginBottom: '12px' }}>{cardWord}</div>
            <div style={{ width: '100%', textAlign: 'center', fontSize: '16px', lineHeight: 1.6 }}>
              <div
                style={{ fontStyle: 'italic', fontSize: '20px', marginBottom: '10px' }}
                dangerouslySetInnerHTML={{
                  __html: `「${highlightMainWord(cardMainExample, cardWord)}」`
                }}
              />
            </div>
            <div style={{
              fontSize: '15px',
              color: '#666',
              fontWeight: 'normal',
              textAlign: 'center',
              marginBottom: '12px'
            }}>
              解释：{cardDefinition}
            </div>
            <div style={{ width: '100%', textAlign: 'left', fontSize: '16px', lineHeight: 1.6 }}>
              {cardTransition}
              <br />
              {cardSynonyms.map(s => <strong key={s.word}>{s.word}</strong>).reduce((prev, curr) => [prev, ' · ', curr])}
            </div>
            <div style={{ fontSize: '14px', color: '#888', marginTop: '10px' }}>
              词屿 · www.ciyu.app
            </div>
          </div>
        )}

        {showCard && (
          <button
            onClick={downloadCard}
            style={{
              marginTop: '16px',
              background: '#FFB300',
              color: 'white',
              border: 'none',
              padding: '10px 24px',
              borderRadius: '30px',
              fontWeight: 500,
              cursor: 'pointer'
            }}
          >
            📥 保存这座词岛
          </button>
        )}

        <div style={{ marginTop: '25px', fontSize: '13px', color: '#999' }}>
          💡 由词屿为你提供 AI 服务，无需配置密钥。
        </div>
      </div>

      {/* 👇 导出用的完整画布：白底 + 带阴影的卡片 */}
      <div
        id="export-container"
        style={{
          position: 'fixed',
          left: '-9999px',
          top: 0,
          width: '1080px',
          height: '1080px',
          background: '#ffffff',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '80px',
          boxSizing: 'border-box',
        }}
      >
        <div
          id="export-card"
          style={{
            width: '900px',
            minHeight: '900px',
            borderRadius: '60px',
            overflow: 'hidden',
			boxShadow: '0 48px 96px -20px rgba(0, 0, 0, 0.25), 0 32px 64px -20px rgba(0, 0, 0, 0.2)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '120px 100px',
            boxSizing: 'border-box',
            fontFamily: 'var(--font-ma-shan-zheng), cursive',
            fontSize: '48px',
            lineHeight: 1.6,
            color: '#5D4037',
          }}
        >
          {/* 占位内容，会被 JS 替换 */}
          <div>氤氲</div>
          <div style={{ fontStyle: 'italic' }}>"山间晨雾，<strong>氤氲</strong>如梦。"</div>
          <div style={{ fontSize: '36px', color: '#666' }}>解释：形容烟云弥漫的样子</div>
          <div>它有几个朦胧的同路人：<br /><strong>缭绕</strong> · <strong>霏微</strong> · <strong>溟濛</strong></div>
          <div style={{ fontSize: '32px', color: '#888' }}>词屿 · www.ciyu.app</div>
        </div>
      </div>

      {/* Tooltip 悬停效果 */}
      <style>{`
        div[style*="position: relative"]:hover .tooltip {
          opacity: 1 !important;
          visibility: visible !important;
        }
      `}</style>
    </div>
  );
}
