import base64
import json
import os
import re

import boto3

states = boto3.client("stepfunctions")
records = boto3.resource("dynamodb").Table(os.environ["TABLE"])


def reply(status, body):
    return {
        "statusCode": status,
        "headers": {"content-type": "application/json"},
        "body": json.dumps(body),
    }


def handler(event, context):
    route = event.get("routeKey")
    try:
        if route == "POST /samples":
            body = event["body"]
            if event.get("isBase64Encoded"):
                body = base64.b64decode(body, validate=True)
            sample_id = json.loads(body)["sampleId"]
        elif route == "GET /samples/{id}":
            sample_id = event["pathParameters"]["id"]
        else:
            return reply(404, {})
        if not isinstance(sample_id, str) or not re.fullmatch(r"M-[0-9]{3}", sample_id):
            raise ValueError("Invalid sample ID")
    except (ValueError, KeyError, TypeError):
        return reply(400, {"message": "Invalid sample ID"})

    if route == "POST /samples":
        result = states.start_execution(
            stateMachineArn=os.environ["FLOW"],
            input=json.dumps({os.environ["INPUT_KEY"]: sample_id}),
        )
        return reply(202, {"executionArn": result["executionArn"]})

    item = records.get_item(Key={"id": sample_id}, ConsistentRead=True).get("Item")
    if item is None:
        return reply(404, {})
    return reply(200, {"sampleId": sample_id, "audited": item.get("audited", False)})
