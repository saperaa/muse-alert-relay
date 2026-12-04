# Privacy policy draft — Alert Relay

Status: draft for the connector submission packet. Replace the bracketed fields, have it reviewed, and host it at a public URL before submitting to Meta.

Last updated: [DATE]

## What this connector does

Alert Relay lets an AI agent (Meta's Muse) read recent alerts from a notification topic and publish new alerts to it. It is operated by [LEGAL NAME], [COUNTRY].

## Data we receive

- The connector key used to authenticate the agent. We store only a hash of it.
- The tool calls the agent makes: the topic name, and for a publish, the title, message, priority and tags.
- Standard request metadata: IP address, timestamp, user agent.

We do not receive your Muse conversations, your other connectors, or your Meta account data.

## Why we process it

Only to carry out the call you asked for: reading alerts, or publishing one. Nothing is used for advertising, profiling, or training a model.

## Who we share it with

The notification service that delivers the alert (for this build, ntfy). No one else. We do not sell data.

## Retention

Request logs: 30 days. Message content is not stored by us beyond the request; it lives in the notification service under that service's own retention.

## Security

TLS in transit, keys stored hashed, least-privilege upstream credentials held server-side and never exposed to the agent.

## Your choices

Disconnect the connector in Muse at any time; that revokes the key. To request deletion of logs, email [SUPPORT EMAIL] and we respond within 30 days.

## Children

Not directed at anyone under 18.

## Changes

Material changes are posted on this page with a new date.

## Contact

[LEGAL NAME], [ADDRESS], [SUPPORT EMAIL]
