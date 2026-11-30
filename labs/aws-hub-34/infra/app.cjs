const cdk = require("aws-cdk-lib");
const {aws_ec2: ec2, aws_ecs: ecs, aws_ecr: ecr, aws_rds: rds,
  aws_ecs_patterns: patterns, aws_route53: dns, aws_iam: iam, aws_logs: logs} = cdk;
const [name, zone, zoneId, cidr, subject, provider] = process.argv.slice(2);
const app = new cdk.App({outdir: process.env.CDK_OUT || "cdk.out"});
const stack = new cdk.Stack(app, name, {synthesizer: new cdk.CliCredentialsStackSynthesizer()});
const vpc = new ec2.Vpc(stack, "Net", {
  maxAzs: 2, natGateways: 0,
  subnetConfiguration: [
    {name: "Edge", subnetType: ec2.SubnetType.PUBLIC, cidrMask: 24},
    {name: "Data", subnetType: ec2.SubnetType.PRIVATE_ISOLATED, cidrMask: 24}
  ]
});
const db = new rds.DatabaseInstance(stack, "Db", {
  vpc, vpcSubnets: {subnetType: ec2.SubnetType.PRIVATE_ISOLATED},
  engine: rds.DatabaseInstanceEngine.POSTGRES,
  instanceType: new ec2.InstanceType("t4g.micro"), databaseName: "props",
  credentials: rds.Credentials.fromGeneratedSecret("props_admin"),
  allocatedStorage: 20, storageType: rds.StorageType.GP3,
  storageEncrypted: true, backupRetention: cdk.Duration.days(0),
  removalPolicy: cdk.RemovalPolicy.DESTROY
});
db.secret.applyRemovalPolicy(cdk.RemovalPolicy.DESTROY);
const repo = new ecr.Repository(stack, "Images", {
  repositoryName: name, imageTagMutability: ecr.TagMutability.IMMUTABLE,
  emptyOnDelete: true, removalPolicy: cdk.RemovalPolicy.DESTROY
});
const group = new logs.LogGroup(stack, "Logs", {
  logGroupName: name, removalPolicy: cdk.RemovalPolicy.DESTROY
});
const task = new ecs.FargateTaskDefinition(stack, "Task", {family: name});
task.addContainer("app", {
  image: ecs.ContainerImage.fromEcrRepository(repo),
  portMappings: [{containerPort: 8080}],
  logging: ecs.LogDrivers.awsLogs({logGroup: group, streamPrefix: "task"}),
  environment: {DB_HOST: db.dbInstanceEndpointAddress, RELEASE: "template"},
  secrets: {PG_SECRET: ecs.Secret.fromSecretsManager(db.secret)}
});
const zoneRef = dns.HostedZone.fromHostedZoneAttributes(
  stack, "Zone", {hostedZoneId: zoneId, zoneName: zone});
const edge = new patterns.ApplicationLoadBalancedFargateService(stack, "Web", {
  cluster: new ecs.Cluster(stack, "Cluster", {vpc, clusterName: name}),
  taskDefinition: task, serviceName: name, assignPublicIp: true,
  minHealthyPercent: 100, circuitBreaker: {rollback: true},
  domainZone: zoneRef, domainName: name + "." + zone, protocol: "HTTPS",
  openListener: false
});
edge.service.node.defaultChild.addPropertyOverride("DesiredCount", 0);
edge.listener.connections.allowDefaultPortFrom(ec2.Peer.ipv4(cidr));
edge.targetGroup.configureHealthCheck({path: "/healthz"});
db.connections.allowDefaultPortFrom(edge.service);
const deploy = new iam.Role(stack, "Deploy", {
  roleName: name + "-deploy",
  assumedBy: new iam.FederatedPrincipal(provider, {StringEquals: {
    "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
    "token.actions.githubusercontent.com:sub": subject
  }}, "sts:AssumeRoleWithWebIdentity")
});
repo.grantPush(deploy);
task.taskRole.grantPassRole(deploy);
task.obtainExecutionRole().grantPassRole(deploy);
for (const [resource, actions] of [
  ["*", ["ecs:RegisterTaskDefinition", "ecs:DescribeTaskDefinition"]],
  [edge.service.serviceArn, ["ecs:UpdateService", "ecs:DescribeServices"]]
]) deploy.addToPolicy(new iam.PolicyStatement({resources: [resource], actions}));
deploy.addToPolicy(new iam.PolicyStatement({
  actions: ["ecs:RunTask"],
  resources: [stack.formatArn({service: "ecs", resource: "task-definition", resourceName: name + ":*"})],
  conditions: {ArnEquals: {"ecs:cluster": edge.cluster.clusterArn}}
}));
deploy.addToPolicy(new iam.PolicyStatement({
  actions: ["ecs:DescribeTasks"],
  resources: [stack.formatArn({service: "ecs", resource: "task", resourceName: name + "/*"})]
}));
app.synth();
