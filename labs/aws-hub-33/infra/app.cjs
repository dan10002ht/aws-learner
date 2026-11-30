const fs = require('node:fs');
const path = require('node:path');
const { App, Aws, BootstraplessSynthesizer, CfnOutput, CfnParameter, CfnResource, Stack } = require('aws-cdk-lib');
const definition = require('./workflow.cjs');

const app = new App({ analyticsReporting: false });
const stack = new Stack(app, process.env.LAB_STACK || 'hub33-synth', {
  synthesizer: new BootstraplessSynthesizer(),
});
const inputKey = new CfnParameter(stack, 'InputKey', {
  type: 'String', default: 'sampleId', allowedValues: ['sample', 'sampleId'],
});

function resource(id, type, properties) {
  return new CfnResource(stack, id, { type: `AWS::${type}`, properties });
}

function allow(Action, Resource) {
  return { Effect: 'Allow', Action, Resource };
}

function role(id, service, statements) {
  return resource(id, 'IAM::Role', {
    AssumeRolePolicyDocument: {
      Version: '2012-10-17',
      Statement: [{ Effect: 'Allow', Principal: { Service: service }, Action: 'sts:AssumeRole' }],
    },
    Policies: [{
      PolicyName: 'LabAccess',
      PolicyDocument: { Version: '2012-10-17', Statement: statements },
    }],
  });
}

const table = resource('Samples', 'DynamoDB::Table', {
  TableName: `${Aws.STACK_NAME}-samples`,
  BillingMode: 'PAY_PER_REQUEST',
  AttributeDefinitions: [{ AttributeName: 'id', AttributeType: 'S' }],
  KeySchema: [{ AttributeName: 'id', KeyType: 'HASH' }],
});
const topic = resource('Topic', 'SNS::Topic', { TopicName: `${Aws.STACK_NAME}-events` });
const queue = resource('Queue', 'SQS::Queue', {
  QueueName: `${Aws.STACK_NAME}-audit`,
  VisibilityTimeout: 30,
  MessageRetentionPeriod: 3600,
  SqsManagedSseEnabled: true,
});
const queueArn = queue.getAtt('Arn').toString();
const queuePolicy = resource('QueuePolicy', 'SQS::QueuePolicy', {
  Queues: [queue.ref],
  PolicyDocument: {
    Version: '2012-10-17',
    Statement: [{
      ...allow('sqs:SendMessage', queueArn),
      Principal: { Service: 'sns.amazonaws.com' },
      Condition: { ArnEquals: { 'aws:SourceArn': topic.ref } },
    }],
  },
});
const subscription = resource('Subscription', 'SNS::Subscription', {
  TopicArn: topic.ref, Protocol: 'sqs', Endpoint: queueArn, RawMessageDelivery: true,
});
subscription.addResourceDependency(queuePolicy);

const tableArn = table.getAtt('Arn').toString();
const flowRole = role('FlowRole', 'states.amazonaws.com', [
  allow('dynamodb:PutItem', tableArn),
  allow('sns:Publish', topic.ref),
]);
const flow = resource('Flow', 'StepFunctions::StateMachine', {
  StateMachineName: `${Aws.STACK_NAME}-flow`,
  StateMachineType: 'STANDARD',
  RoleArn: flowRole.getAtt('Arn').toString(),
  Definition: definition({ partition: Aws.PARTITION, table: table.ref, topic: topic.ref }),
});

function lambda(id, filename, permissions, variables) {
  const name = `${Aws.STACK_NAME}-${filename}`;
  const logGroupName = `/aws/lambda/${name}`;
  const logGroup = resource(`${id}Logs`, 'Logs::LogGroup', {
    LogGroupName: logGroupName, RetentionInDays: 1,
  });
  const executionRole = role(`${id}Role`, 'lambda.amazonaws.com', [
    ...permissions,
    allow(['logs:CreateLogStream', 'logs:PutLogEvents'],
      `arn:${Aws.PARTITION}:logs:${Aws.REGION}:${Aws.ACCOUNT_ID}:log-group:${logGroupName}:log-stream:*`),
  ]);
  const fn = resource(id, 'Lambda::Function', {
    FunctionName: name,
    Runtime: 'python3.12',
    Handler: 'index.handler',
    MemorySize: 128,
    Timeout: 5,
    Role: executionRole.getAtt('Arn').toString(),
    Environment: { Variables: { TABLE: table.ref, ...variables } },
    Code: { ZipFile: fs.readFileSync(path.join(__dirname, '../app', `${filename}.py`), 'utf8') },
  });
  fn.addResourceDependency(logGroup);
  return fn;
}

const producer = lambda('Producer', 'producer', [
  allow('states:StartExecution', flow.ref),
  allow('dynamodb:GetItem', tableArn),
], { FLOW: flow.ref, INPUT_KEY: inputKey.valueAsString });
const worker = lambda('Worker', 'worker', [
  allow('dynamodb:UpdateItem', tableArn),
  allow(['sqs:ReceiveMessage', 'sqs:DeleteMessage', 'sqs:GetQueueAttributes'], queueArn),
], {});
const mapping = resource('Mapping', 'Lambda::EventSourceMapping', {
  EventSourceArn: queueArn, FunctionName: worker.ref, BatchSize: 1,
});
mapping.addResourceDependency(subscription);

const api = resource('Api', 'ApiGatewayV2::Api', {
  Name: Aws.STACK_NAME, ProtocolType: 'HTTP',
});
const integration = resource('Integration', 'ApiGatewayV2::Integration', {
  ApiId: api.ref,
  IntegrationMethod: 'POST',
  IntegrationType: 'AWS_PROXY',
  IntegrationUri: producer.getAtt('Arn').toString(),
  PayloadFormatVersion: '2.0',
});

const routes = [
  ['Post', 'POST /samples', 'POST/samples'],
  ['Get', 'GET /samples/{id}', 'GET/samples/*'],
].map(([id, routeKey, sourcePath]) => {
  const permission = resource(`${id}Permission`, 'Lambda::Permission', {
    Action: 'lambda:InvokeFunction',
    FunctionName: producer.ref,
    Principal: 'apigateway.amazonaws.com',
    SourceArn: `arn:${Aws.PARTITION}:execute-api:${Aws.REGION}:${Aws.ACCOUNT_ID}:${api.ref}/$default/${sourcePath}`,
  });
  const route = resource(id, 'ApiGatewayV2::Route', {
    ApiId: api.ref,
    RouteKey: routeKey,
    AuthorizationType: 'AWS_IAM',
    Target: `integrations/${integration.ref}`,
  });
  route.addResourceDependency(permission);
  return route;
});
const stage = resource('Stage', 'ApiGatewayV2::Stage', {
  ApiId: api.ref, StageName: '$default', AutoDeploy: true,
});
for (const route of routes) stage.addResourceDependency(route);

new CfnOutput(stack, 'Url', { value: api.getAtt('ApiEndpoint').toString() });
new CfnOutput(stack, 'FlowArn', { value: flow.ref });
new CfnOutput(stack, 'MappingId', { value: mapping.ref });
new CfnOutput(stack, 'WorkerName', { value: worker.ref });
app.synth();
