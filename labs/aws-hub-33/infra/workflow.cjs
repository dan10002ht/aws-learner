module.exports = ({ partition, table, topic }) => ({
  StartAt: 'Check',
  TimeoutSeconds: 60,
  States: {
    Check: {
      Type: 'Choice',
      Choices: [{ Variable: '$.sampleId', IsPresent: true, Next: 'Write' }],
      Default: 'BadInput',
    },
    BadInput: { Type: 'Fail', Error: 'BadInput', Cause: 'sampleId missing' },
    Write: {
      Type: 'Task',
      Resource: `arn:${partition}:states:::dynamodb:putItem`,
      Parameters: {
        TableName: table,
        Item: { id: { 'S.$': '$.sampleId' } },
        ConditionExpression: 'attribute_not_exists(id)',
      },
      ResultPath: null,
      Next: 'Publish',
    },
    Publish: {
      Type: 'Task',
      Resource: `arn:${partition}:states:::sns:publish`,
      Parameters: { TopicArn: topic, 'Message.$': '$.sampleId' },
      Next: 'Done',
    },
    Done: { Type: 'Succeed' },
  },
});
