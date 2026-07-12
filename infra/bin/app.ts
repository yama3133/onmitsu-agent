#!/usr/bin/env node
import * as cdk from "aws-cdk-lib";
import { OnmitsuStack } from "../lib/onmitsu-stack";

const app = new cdk.App();

// AgentCore Runtime / Bedrockモデル呼び出しはus-east-1に固定する
// （ユーザー標準はAWS: ap-northeast-1 / Bedrock: us-east-1だが、
//   Lambda↔AgentCore間のクロスリージョン構成を避けるためスタック全体をus-east-1に寄せている）。
// CDK_DEFAULT_REGIONはCLIプロファイルの既定リージョン(ap-northeast-1)を
// 拾ってしまうため、ここでは環境変数にフォールバックせず固定値にする。
const region = "us-east-1";

new OnmitsuStack(app, "OnmitsuStack", {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region,
  },
  bedrockModelId: app.node.tryGetContext("bedrockModelId") as string | undefined,
});
