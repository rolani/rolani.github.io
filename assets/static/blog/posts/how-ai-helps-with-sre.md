# How AI helps with SRE work

The first ten minutes of an incident go to gathering facts. What changed? Which service broke first? Has this happened before? AI can collect those answers while the on-call engineer opens a laptop.

I lead a 24x7 on-call rotation. These are the places I think AI helps, and the limits I'd put on it.

## Get your telemetry in order first

Setting up metrics, logs, traces and alerts across our platform cut our time to recovery by 50%. An AI assistant reads that same data. If your logs have no request IDs and your services have inconsistent names, the assistant will struggle for the same reasons you do.

## Add context to the alert

An alert usually says that a number crossed a line. Before it pages someone, a small job can attach:

- deployments and config changes from the last hour
- the error messages that increased the most
- the health of the services it depends on
- links to past incidents with the same alert

A script can gather all of this. The model's job is to turn it into five readable lines with a link behind each claim. The links let you check the model in seconds.

Timing counts on Kubernetes. The API server keeps events for one hour by default, so save them when the alert fires. By the time someone looks, the event that explains a pod restart may be gone.

## Search logs in plain language

At 3 a.m. it's hard to remember query syntax. Describe what you want, such as "5xx errors on the checkout service by version since 02:40", and have the assistant write the query. Read the query before you trust the chart. A wrong filter gives you a clean graph of the wrong thing.

## Test a theory

I'd ask the assistant for three possible causes and one check that would rule out each. That works better than asking for the root cause, because a model will give you one confident answer even when the evidence is thin.

Watch for coincidence. A deployment ten minutes before an incident looks guilty, and the model will likely blame it. You still need to check.

## Write the timeline and the review

Few people take good notes during an incident. The chat channel, the alerts and the deployment history already hold the timeline, and a model can put them in order. Then the people who were there correct it.

Keep the analysis with humans. The model can tell you the rollback started 14 minutes after the page. Your team has to explain why it took 14 minutes.

## Keep runbooks current

Runbooks go out of date because nobody updates them after the incident. Give the model the old runbook and the incident timeline, and ask what the responder did that the runbook doesn't mention. You get a short list of edits to review.

## Find noisy alerts

Export three months of alerts with what happened to each one. Ask for the alerts that nobody acted on, and the groups that always fire together. This is a safe first project, because it uses old data and changes nothing in production.

## Give it read access only

Start with an account that can read metrics, logs and cluster state and can't change anything. Logs can also contain text written by users, and an attacker can put instructions in that text. If the assistant can only read, the damage is limited.

When you're ready for actions, pick ones that are easy to undo, such as restarting one pod or scaling up within a set limit. Have a person approve each one, and log who approved it.

## Check that it works

Track time to acknowledge and time to recovery before and after. Also ask the on-call engineer one question after each incident: did the summary help, or did it send you the wrong way? If it sent people the wrong way in more than a few incidents, turn it off and fix the data it reads.
