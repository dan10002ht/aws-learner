import os

import boto3

records = boto3.resource("dynamodb").Table(os.environ["TABLE"])


def handler(event, context):
    for message in event["Records"]:
        records.update_item(
            Key={"id": message["body"]},
            UpdateExpression="SET audited = :yes",
            ConditionExpression="attribute_exists(id)",
            ExpressionAttributeValues={":yes": True},
        )
