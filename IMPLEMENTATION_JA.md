# フォルダゲームチャレンジ - 実装ドキュメント

## 📋 プロジェクト概要

**Folder Chase** は、コンピュータ初心者がファイルシステムとデジタル基礎知識を **寿司打スタイルの高速ゲーム** で楽しく学べるインタラクティブ教育ゲームです。

**開発期間**: 90分チャレンジ  
**実装版**: Sushi Dash Style（タイムアタック形式）

---

## 🎯 プロジェクト目標

- ✅ コンピュータの知識がない初心者が、ファイル/フォルダシステムを理解できるようにする
- ✅ ゲーム化されたアプローチで学習意欲を高める
- ✅ デジタルクリエーターとしての自信を築く基礎知識を提供
- ✅ ハイスコアシステムで継続的な利用を促進

---

## 🎮 ゲームメカニクス

### ゲーム流れ

1. **メニュー画面**
   - ロゴ表示
   - BEST SCORE & SESSION SCORE 表示
   - ゲーム開始ボタン

2. **ゲームプレイ（60秒間）**
   - コンベアベルト風にファイルが左から流れてくる
   - ドラッグして右側の4つのフォルダにドロップ
   - 正解でスコア加算 + コンボ加算
   - 誤答でコンボリセット

3. **ゲームオーバー画面**
   - 最終スコア表示
   - ベストスコア表示
   - 最大コンボ表示
   - リプレイボタン

### ゲームプレイメカニクス

**ファイル流入速度（レベル別）：**
- Level 1: 3秒に1つ
- Level 2: 2.5秒に1つ
- Level 3: 2秒に1つ

**ドラッグ＆ドロップ操作：**
- 流れてくるファイルカードをドラッグ
- 4つのフォルダ（ドロップゾーン）のいずれかにドロップ
- 正解判定 → スコア加算
- 誤答判定 → フィードバック表示 + コンボリセット

### スコアシステム

```javascript
// scirus計算ロジック
basPoints = 10 × level
comboBonus = floor(comboCount × 2.5)
finalScore = basePoints + comboBonus

例：
- Level 1, 正解1問目: 10点
- Level 1, 正解2問目（コンボ×1）: 10 + 2 = 12点
- Level 1, 正解5問目（コンボ×4）: 10 + 10 = 20点
```

### タイマーシステム

```
開始: 60秒
- 10秒以下で画面が赤く点滅（アラート表示）
- 0秒でゲームオーバー
- リアルタイム表示（1秒単位）
```

---

## 📁 ファイル分類ルール

| フォルダ | ファイル種別 | 例 |
|---------|-----------|-----|
| **📄 Documents** | document | Resume.pdf, Article.docx |
| **🖼️ Images** | image | Photo.jpg, Chart.png |
| **🎬 Media** | video, audio | Video.mp4, Song.mp3 |
| **💻 Code** | code | Script.js, Style.css |

---

## 🛠️ 技術スタック

### フレームワーク・ライブラリ
- **Next.js 15.2.3** - フルスタックフレームワーク
- **React 19** - UIコンポーネント
- **TypeScript** - 型安全性
- **Tailwind CSS & PostCSS** - スタイリング
- **Framer Motion** - アニメーション対応

### フォント（プロジェクト指定）
- **Teko** - 大見出し・タイトル
- **BakBakOne** - メインテキスト
- **IBM Plex Mono** - スコア表示・コード

### その他技術
- **HTML5 Drag & Drop API** - ドラッグ&ドロップ機能
- **LocalStorage** - 進度保存
- **Next.js Image** - 最適化画像表示

---

## 💾 データ永続化

### LocalStorage スキーマ

```javascript
// ハイスコア保存
localStorage.setItem('folderGameScore', String(totalScore));

// 取得時の処理
const saved = localStorage.getItem('folderGameScore');
const score = saved ? parseInt(saved, 10) : 0;
```

### 保存される情報
- ✅ ハイスコア（セッション間で永続）
- ✅ 複数プレイの累積スコア
- ✅ リセット機能で削除可能

---

## 🎨 UI/UX デザイン

### 色スキーム
```
背景: グラデーション（purple-900 → #0f0518）
アクセント: Purple & Pink グラデーション
ボタン: purple-600 → pink-600
```

### レスポンシブデザイン
- モバイル対応（`sm:`, `lg:` ブレークポイント）
- タッチデバイス対応ドラッグ
- アニメーション効果（ボタンホバー、ロゴバウンス）

### インタラクティブ要素
- ファイルカード：ドラッグ時にスケール変更
- フォルダ：ドラッグオーバー時の視覚フィードバック
- フィードバックメッセージ：2秒自動消滅
- プログレスバー：レベル進行の可視化

---

## 📊 ファイル構造

```
src/
├── app/
│   ├── layout.tsx           # レイアウト + 3フォント設定
│   ├── page.tsx             # ゲームコンポーネント呼び出し
│   ├── _components/
│   │   └── game.tsx         # メインゲーム実装（全ロジック）
│   ├── api/
│   ├── styles/
│   │   └── globals.css      # Tailwind + フォント変数
│   └── server/
├── public/
│   ├── logo.png             # プロジェクトロゴ
│   └── favicon.ico
└── tsconfig.json
```

### game.tsx コンポーネント構成

```typescript
// インターフェース定義
interface FileItem {
  id: string;
  name: string;
  type: "document" | "image" | "video" | "audio" | "code";
  correctFolder: string;
  flowId?: string;  // ← アニメーション追跡用ID
}

// State管理（寿司打スタイル対応）
const [gameState, setGameState] = useState<"menu" | "playing" | "gameover">();
const [timeLeft, setTimeLeft] = useState(60);           // ← タイマー
const [comboCount, setComboCount] = useState(0);        // ← コンボカウンター
const [flowingFiles, setFlowingFiles] = useState([]);   // ← 流れてくるファイル
const [gameActive, setGameActive] = useState(false);    // ← ゲーム実行フラグ
const [bestScore, setBestScore] = useState(0);          // ← ベストスコア

// Effect群（新規追加）
useEffect(() => {
  // ⏱️ タイマー: 1秒ごとにカウントダウン
  // 0秒でゲームオーバー自動遷移
});

useEffect(() => {
  // 📁 ファイル生成: レベルに応じた間隔で生成
  // 毎回ランダムなファイル選択
});

useEffect(() => {
  // 🗑️ ファイル削除: 画面外に移動後のクリーンアップ
  // メモリリーク防止
});

// イベントハンドラ
const handleDropOnFolder = (folder: Folder) => {
  // ✅ 判定・スコア計算・コンボ管理
  // コンボボーナス: floor(comboCount × 2.5)
};
```

---

## ✨ 実装した機能

### ゲームロジック
- ✅ タイムアタック型ゲーム（60秒）
- ✅ コンベアベルト式ファイル流入
- ✅ ドラッグ&ドロップ検出
- ✅ ファイル-フォルダの正誤判定
- ✅ コンボカウンター（コンボボーナス付き）
- ✅ スコア計算（レベル倍率 × コンボボーナス）
- ✅ 段階的難易度（ファイル流速がLevel毎に変化）
- ✅ 自動ゲームオーバー（時間切れ）

### アニメーション & UI
- ✅ Framer Motion による流れるファイルアニメーション
- ✅ ドラッグオーバー時の視覚フィードバック
- ✅ 3つのゲーム状態画面（メニュー/プレイ/終了）
- ✅ リアルタイムタイマー表示（秒数）
- ✅ 10秒以下で赤点滅アラート
- ✅ スコア・コンボのリアルタイム表示
- ✅ フィードバックメッセージ（正/誤別）
- ✅ ベストスコア & セッションスコア表示
- ✅ ロゴの組込＆アニメーション
- ✅ レスポンシブレイアウト

### 保存機能 & ランキング
- ✅ ハイスコア自動保存（LocalStorage）
- ✅ セッションスコア累積
- ✅ ベストスコア記録
- ✅ 新記録時の表示（NEW BEST SCORE!）
- ✅ ゲーム終了時のスコア同期

---

## 🚀 セットアップ・実行手順

### インストール

```bash
# リポジトリのクローン
git clone <repository-url>
cd FolderGameChallenge

# 依存パッケージのインストール
npm install
```

### 開発サーバー起動

```bash
npm run dev
```

出力例：
```
✓ Ready in 1045ms
- Local: http://localhost:3001
- Network: http://192.168.60.10:3001
```

### ブラウザアクセス
```
http://localhost:3001
```

### ビルド・本番

```bash
# ビルド
npm run build

# 本番サーバー起動
npm start
```

---

## 🧪 テストシナリオ

### 基本機能テスト

| テスト項目 | 手順 | 期待結果 |
|-----------|-----|--------|
| **ゲーム開始** | メニューから「Start Game」をクリック | ゲーム画面に遷移、Level 1表示 |
| **正解ドロップ** | Resume.pdfをDocumentsに配置 | スコア +10, 正解数 +1 |
| **誤答ドロップ** | Photo.jpgをDocumentsに配置 | エラーメッセージ表示 |
| **レベル進行** | 3ファイル正解 | Level 2に進行 |
| **ゲーム完了** | 3レベル全完了 | ゲームオーバー画面表示 |
| **リプレイ** | 「Play Again」クリック | メニューに戻る |
| **スコア保存** | ゲーム完了→リロード | ハイスコア表示される |

### ブラウザテスト
- ✅ Chrome/Firefox/Safari で動作確認
- ✅ スマートフォン（iOS/Android）でのドラッグ動作
- ✅ LocalStorage 動作確認

---

## 📈 パフォーマンス

### ページロード
- **初回**: ~2.8秒
- **キャッシュ後**: ~68-140ms

### ビルドサイズ
- Next.js Turbopack 使用で最適化
- 画像：next/image による自動圧縮

---

## 🔍 デバッグ & トラブルシューティング

### ドラッグが動作しない場合
1. ブラウザコンソール確認（DevTools）
2. LocalStorage確認：`localStorage.getItem('folderGameScore')`
3. ブラウザ再読込

### スコアが保存されない場合
1. LocalStorage有効化確認
2. プライベートウィンドウでテスト
3. ブラウザキャッシュクリア

---

## 📝 コード品質

### TypeScript型安全性
- ✅ 全ファイルで strict mode
- ✅ FileItem, Folder インターフェース定義
- ✅ GameState ユニオン型

### CSS設計
- Tailwind CSS ユーティリティクラス使用
- CSS変数でフォント一元管理
- グラデーション再利用

### アクセシビリティ
- ✅ セマンティックHTML使用
- ✅ ボタン・フォーム適切にラベル付け
- ✅ カラーコントラスト確保

---

## 🎓 学習教材としての特徴

### 符号化された学習内容

**ファイルシステムの基礎：**
- フォルダとファイルの概念
- ファイルの種別認識
- ファイル整理の重要性

**実践的スキル：**
- ドラッグ&ドロップ操作
- ファイル検索・分類
- デジタル整理整頓

### ゲーミフィケーション要素
- 🎯 明確な目標（レベル制覇）
- 📊 スコア・ハイスコアシステム
- 🎖️ 段階的な難易度上昇
- 🏁 終了画面での成就感

---

## 🔄 今後の拡張案（参考）

- [ ] より多くのファイル種別追加
- [ ] マルチプレイモード
- [ ] ランキングシステム
- [ ] モバイルアプリ化
- [ ] ボイスガイダンス
- [ ] アクセシビリティ改善

---

## 📞 サポート・連絡先

- **開発ツール**: Next.js, TypeScript, Tailwind CSS
- **ホスティング**: Vercelおよび互換環境対応
- **バージョン**: v0.1.0

---

## 📄 ライセンス

プロジェクト固有のライセンスに従う

---

**最終更新**: 2026年4月11日  
**開発者**: Folder Game Challenge Team  
**チャレンジ**: Egg Academy 90-Minute Challenge
