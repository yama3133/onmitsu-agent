# 隠密（Onmitsu） — AI覆面調査員エージェント

行政のオンライン申請フォームを、AIエージェントが一般利用者になりきって実際に操作し、
UX・アクセシビリティ上の詰まりを自動でレポートする覆面調査エージェント。

デジタル庁のガバメントAI「[源内](https://www.digital.go.jp/policies/genai)」（[genai-web](https://github.com/digital-go-jp/genai-web)）が
外部REST APIを「行政実務用AIアプリ」として登録・実行できる仕組みを持っていることに着想し、
AgentCore Runtime + Strands Agents で実装したエージェントを源内に接続できる構成にしている。

## 本番URL

- 模擬行政フォーム: https://mock-form-sigma.vercel.app
- 隠密API（源内登録用）: `POST/GET` エンドポイントは `cdk deploy` の出力（`ApiUrl`）を参照。x-api-key必須

## 免責事項

- `mock-form/` は本プロジェクトのUX調査用に作成した**架空の**模擬行政サイト。実在の省庁・給付金制度・行政機関とは一切関係ない。
- 覆面調査エージェントを実在の行政・自治体サイトに向けて実行しないこと。無許可のアクセスは利用規約違反・迷惑行為になりうる。対象にする場合は運用者の許可を得ること。
- AgentCore Runtime・Bedrockモデルの呼び出しはAWS利用料が発生する。

## 全体構成

```
[源内 Webインターフェース]
      │ POST /requests (x-api-key)
      ▼
[API Gateway] → [Lambda: requests_handler] → DynamoDB(PENDING) → Lambda: worker を非同期起動
                                                                        │
      GET /status/{id} (x-api-key)                                     ▼
[API Gateway] → [Lambda: status_handler] ←── DynamoDB/S3 ←── [AgentCore Runtime: 隠密エージェント]
                                                                (Strands Agents + AgentCore Browser Tool)
                                                                        │
                                                                        ▼
                                                          [mock-form: 模擬行政フォーム]
```

源内のAIアプリAPI仕様（非同期）は29秒のAPI Gateway制限を超える処理を前提としているため、
`POST /requests` は即座に `request_id` を返し、実際のブラウザ操作・LLM推論はワーカーLambda→
AgentCore Runtimeで非同期に実行、`GET /status/{id}` でポーリングする構成にしている。

## ディレクトリ構成

| ディレクトリ | 内容 |
| --- | --- |
| `mock-form/` | Next.js製の模擬行政申請フォーム。UX上の罠（曖昧な必須表示、不親切なエラー文言、セッションタイムアウト等）を意図的に仕込んでいる |
| `agent/` | 隠密エージェント本体（Strands Agents）。AgentCore Runtimeのエントリポイントを含む |
| `infra/` | CDK（TypeScript）。Lambda3本（requests/status/worker）、DynamoDB、S3、API Gateway、AgentCore Runtimeを定義 |
| `docs/genai-app-schema.json` | 源内の「AIアプリ登録」画面に貼り付けるリクエスト形式定義 |

## セットアップ

### 1. 模擬行政フォーム

```bash
cd mock-form
npm install
npm run dev
```

`?fast=1` を要件確認ページのURLに付けるとセッションタイムアウトが15秒に短縮され、
タイムアウト挙動の検証を短時間で行える（例: `/apply/step1?fast=1`）。

### 2. エージェントのローカル動作確認

```bash
cd agent
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
playwright install chromium
python3 cli.py \
  --url http://localhost:3110/apply/step1 \
  --goal "子育て応援臨時給付金の申請を完了する" \
  --persona busy_parent \
  --model-id <実在するBedrockモデルID>
```

`--model-id` は必ず `aws bedrock list-foundation-models` 等で実在を確認したモデルIDを指定する（推測で埋めない）。
ローカル実行時はPlaywrightのヘッドレスChromiumを直接起動し、AgentCore Browser Toolは使わない。

### 3. AWSへのデプロイ

```bash
cd infra
npm install
npx cdk bootstrap   # 初回のみ
npx cdk deploy -c bedrockModelId=<実在するBedrockモデルID>
```

- スタック全体を `us-east-1` に固定している（AgentCore Runtime・Bedrockモデル呼び出しがus-east-1想定のため）。
- デプロイにはDockerが必要（AgentCore Runtimeのコンテナイメージビルド、Lambdaの依存関係バンドルの両方で使用）。
- デプロイ後、出力される `ApiUrl` と `ApiKeyId` を控える。APIキーの値は
  `aws apigateway get-api-key --api-key <ApiKeyId> --include-value --query value --output text` で取得する。

## 源内への登録

1. 源内Webの「チーム管理」→「AIアプリ登録」で行政実務用AIアプリを新規作成する。
2. リクエスト形式に `docs/genai-app-schema.json` の内容を貼り付ける。
3. 初期リクエストURLに `{ApiUrl}requests`、ステータス確認URLのベースに `{ApiUrl}status/` を設定する。
4. APIキーに、デプロイ時に取得した値を設定する。

## ライセンス

- ソースコード: MIT License（[LICENSE](./LICENSE)）
