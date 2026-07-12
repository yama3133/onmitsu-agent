import * as path from "path";
import * as cdk from "aws-cdk-lib";
import { Construct } from "constructs";
import * as agentcore from "aws-cdk-lib/aws-bedrockagentcore";
import * as apigateway from "aws-cdk-lib/aws-apigateway";
import * as dynamodb from "aws-cdk-lib/aws-dynamodb";
import * as iam from "aws-cdk-lib/aws-iam";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as logs from "aws-cdk-lib/aws-logs";
import * as s3 from "aws-cdk-lib/aws-s3";

export interface OnmitsuStackProps extends cdk.StackProps {
  /** 実在確認済みのBedrockモデルID（推測で埋めない。cdk.jsonのcontextまたは -c で指定） */
  readonly bedrockModelId?: string;
}

const LAMBDA_DIR = path.join(__dirname, "..", "lambda");
const AGENT_DIR = path.join(__dirname, "..", "..", "agent");

export class OnmitsuStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: OnmitsuStackProps) {
    super(scope, id, props);

    const bedrockModelId = props.bedrockModelId;
    if (!bedrockModelId) {
      throw new Error(
        "bedrockModelId が未指定です。`cdk deploy -c bedrockModelId=<実在するモデルID>` " +
          "のように、事前に実在確認したBedrockモデルIDを指定してください。",
      );
    }

    // --- ストレージ ---

    const table = new dynamodb.Table(this, "RequestsTable", {
      partitionKey: { name: "request_id", type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      timeToLiveAttribute: "ttl",
    });

    const bucket = new s3.Bucket(this, "ArtifactsBucket", {
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
      lifecycleRules: [{ expiration: cdk.Duration.days(7) }],
    });

    // --- AgentCore Runtime（隠密エージェント本体） ---

    const runtimeExecutionRole = new iam.Role(this, "AgentRuntimeRole", {
      assumedBy: new iam.ServicePrincipal("bedrock-agentcore.amazonaws.com"),
    });
    runtimeExecutionRole.addToPolicy(
      new iam.PolicyStatement({
        actions: ["bedrock:InvokeModel", "bedrock:InvokeModelWithResponseStream"],
        // クロスリージョン推論プロファイル(us.*)はリクエストを複数リージョンの
        // 基盤モデルへ転送するため、IAM評価は転送先の foundation-model ARN
        // （リージョン非依存・"us."プレフィックスなし）に対して行われる。
        // そのため foundation-model 側はリージョンをワイルドカードにする必要がある。
        resources: [
          "arn:aws:bedrock:*::foundation-model/*",
          `arn:aws:bedrock:${this.region}:${this.account}:inference-profile/*`,
        ],
      }),
    );
    runtimeExecutionRole.addToPolicy(
      new iam.PolicyStatement({
        actions: [
          "bedrock-agentcore:StartBrowserSession",
          "bedrock-agentcore:StopBrowserSession",
          "bedrock-agentcore:GetBrowserSession",
          "bedrock-agentcore:ConnectBrowserAutomationStream",
        ],
        resources: ["*"],
      }),
    );
    runtimeExecutionRole.addToPolicy(
      new iam.PolicyStatement({
        actions: [
          "logs:CreateLogGroup",
          "logs:CreateLogStream",
          "logs:PutLogEvents",
        ],
        resources: ["*"],
      }),
    );

    const runtime = new agentcore.Runtime(this, "OnmitsuRuntime", {
      runtimeName: "onmitsu",
      agentRuntimeArtifact: agentcore.AgentRuntimeArtifact.fromAsset(AGENT_DIR),
      executionRole: runtimeExecutionRole,
      description: "隠密: AI覆面調査員エージェント（行政オンライン申請フォームのUX/アクセシビリティ調査）",
      environmentVariables: {
        BEDROCK_MODEL_ID: bedrockModelId,
        BEDROCK_REGION: this.region,
        USE_AGENTCORE_BROWSER: "1",
      },
    });

    // --- Lambda（源内AIアプリAPI仕様準拠の非同期API） ---

    const bundling: lambda.AssetCode = lambda.Code.fromAsset(LAMBDA_DIR, {
      bundling: {
        image: lambda.Runtime.PYTHON_3_12.bundlingImage,
        command: [
          "bash",
          "-c",
          "pip install -r requirements.txt -t /asset-output && cp -au . /asset-output",
        ],
      },
    });

    const commonEnv = {
      TABLE_NAME: table.tableName,
      BUCKET_NAME: bucket.bucketName,
    };

    const workerFn = new lambda.Function(this, "WorkerFunction", {
      runtime: lambda.Runtime.PYTHON_3_12,
      handler: "worker.handler",
      code: bundling,
      timeout: cdk.Duration.minutes(15),
      memorySize: 512,
      environment: {
        ...commonEnv,
        AGENT_RUNTIME_ARN: runtime.agentRuntimeArn,
        AGENTCORE_REGION: this.region,
      },
      logRetention: logs.RetentionDays.TWO_WEEKS,
    });
    table.grantWriteData(workerFn);
    bucket.grantPut(workerFn);
    runtime.grantInvokeRuntime(workerFn);

    const requestsFn = new lambda.Function(this, "RequestsFunction", {
      runtime: lambda.Runtime.PYTHON_3_12,
      handler: "requests_handler.handler",
      code: bundling,
      timeout: cdk.Duration.seconds(10),
      environment: {
        ...commonEnv,
        WORKER_FUNCTION_NAME: workerFn.functionName,
      },
      logRetention: logs.RetentionDays.TWO_WEEKS,
    });
    table.grantWriteData(requestsFn);
    workerFn.grantInvoke(requestsFn);

    const statusFn = new lambda.Function(this, "StatusFunction", {
      runtime: lambda.Runtime.PYTHON_3_12,
      handler: "status_handler.handler",
      code: bundling,
      timeout: cdk.Duration.seconds(10),
      environment: commonEnv,
      logRetention: logs.RetentionDays.TWO_WEEKS,
    });
    table.grantReadData(statusFn);
    bucket.grantRead(statusFn);

    // --- API Gateway（x-api-key必須、源内の外部AIアプリ登録用エンドポイント） ---

    const api = new apigateway.RestApi(this, "OnmitsuApi", {
      restApiName: "onmitsu-genai-app-api",
      description: "隠密: 源内向け行政実務用AIアプリAPI（非同期）",
      deployOptions: { stageName: "prod" },
    });

    const requests = api.root.addResource("requests");
    requests.addMethod("POST", new apigateway.LambdaIntegration(requestsFn), {
      apiKeyRequired: true,
    });

    const status = api.root.addResource("status").addResource("{request_id}");
    status.addMethod("GET", new apigateway.LambdaIntegration(statusFn), {
      apiKeyRequired: true,
    });

    const apiKey = api.addApiKey("OnmitsuApiKey");
    const usagePlan = api.addUsagePlan("OnmitsuUsagePlan", {
      throttle: { rateLimit: 5, burstLimit: 10 },
    });
    usagePlan.addApiStage({ stage: api.deploymentStage });
    usagePlan.addApiKey(apiKey);

    // --- 出力 ---

    new cdk.CfnOutput(this, "ApiUrl", { value: api.url });
    new cdk.CfnOutput(this, "ApiKeyId", { value: apiKey.keyId });
    new cdk.CfnOutput(this, "AgentRuntimeArn", { value: runtime.agentRuntimeArn });
  }
}
