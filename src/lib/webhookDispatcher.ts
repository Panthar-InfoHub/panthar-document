import crypto from "crypto";
import { getWebhooksCol, toObjectId } from "./mongodb";
import { getDocumentVerificationUrl } from "./documentVerification";

export type WebhookEvent =
  | "document.issued"
  | "document.viewed"
  | "document.signed"
  | "document.countersigned"
  | "document.expired"
  | "document.revoked";

export interface WebhookPayload {
  id: string;
  event: WebhookEvent;
  timestamp: string;
  data: {
    id: string;
    docNumber: string;
    type: string;
    status: string;
    candidateName: string;
    candidateEmail: string;
    role: string;
    annualCtc?: number | string | null;
    sha256Hash?: string | null;
    verificationUrl: string;
    [key: string]: any;
  };
}

/**
 * Computes an HMAC-SHA256 signature for outgoing webhook payload verification.
 */
function signPayload(payloadString: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payloadString, "utf8").digest("hex");
}

/**
 * Sends a Slack incoming webhook notification card.
 */
async function sendSlackNotification(slackUrl: string, event: WebhookEvent, doc: any) {
  try {
    let emoji = "📄";
    let title = "Document Notification";
    let color = "#0f172a";

    if (event === "document.signed") {
      emoji = "🎉";
      title = "Legal Agreement Accepted & Signed!";
      color = "#10b981";
    } else if (event === "document.viewed") {
      emoji = "👀";
      title = "Candidate Opened & Viewed Document";
      color = "#0284c7";
    } else if (event === "document.issued") {
      emoji = "🚀";
      title = "New Document Formally Issued";
      color = "#6366f1";
    } else if (event === "document.expired") {
      emoji = "⏳";
      title = "Document Validity Expired";
      color = "#f59e0b";
    }

    const verificationUrl = getDocumentVerificationUrl(doc.docNumber, doc.sha256Hash);

    const slackMessage = {
      text: `${emoji} *${title}*: ${doc.candidateName} (${doc.docNumber})`,
      attachments: [
        {
          color,
          blocks: [
            {
              type: "section",
              text: {
                type: "mrkdwn",
                text: `*${title}*\n*Candidate:* ${doc.candidateName} (<mailto:${doc.candidateEmail}|${doc.candidateEmail}>)\n*Document:* \`${doc.docNumber}\` (${doc.type.replace(/_/g, " ")})\n*Role:* ${doc.role}`,
              },
            },
            {
              type: "actions",
              elements: [
                {
                  type: "button",
                  text: {
                    type: "plain_text",
                    text: "View Certificate & Ledger",
                  },
                  url: verificationUrl,
                  style: "primary",
                },
              ],
            },
          ],
        },
      ],
    };

    await fetch(slackUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(slackMessage),
    });
  } catch (err: any) {
    console.warn("Failed to dispatch Slack webhook:", err.message);
  }
}

/**
 * Dispatches an outbound webhook event to all subscribed endpoints and Slack.
 */
export async function dispatchWebhookEvent(
  event: WebhookEvent,
  document: any,
  extraData?: Record<string, any>
) {
  try {
    const orgId = document.organizationId;
    const verificationUrl = getDocumentVerificationUrl(document.docNumber, document.sha256Hash);

    const payload: WebhookPayload = {
      id: `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      event,
      timestamp: new Date().toISOString(),
      data: {
        id: document.id,
        docNumber: document.docNumber,
        type: document.type,
        status: document.status,
        candidateName: document.candidateName,
        candidateEmail: document.candidateEmail,
        role: document.role,
        annualCtc: document.annualCtc,
        sha256Hash: document.sha256Hash,
        verificationUrl,
        ...extraData,
      },
    };

    const payloadString = JSON.stringify(payload);

    // 1. Dispatch to global environment Slack webhook if configured
    const globalSlackUrl = process.env.SLACK_WEBHOOK_URL;
    if (globalSlackUrl) {
      sendSlackNotification(globalSlackUrl, event, document).catch(() => {});
    }

    // 2. Query organization webhook subscriptions
    if (orgId) {
      const webhooksCol = await getWebhooksCol();
      const orgOid = toObjectId(orgId);
      const query = orgOid ? { $or: [{ organizationId: orgOid }, { organizationId: orgId }], isActive: true } : { organizationId: orgId, isActive: true };
      const subscriptions = await webhooksCol.find(query).toArray();

      for (const sub of subscriptions) {
        // Check if subscribed to this event
        const subscribedEvents = Array.isArray(sub.events) ? sub.events : [];
        if (subscribedEvents.length === 0 || subscribedEvents.includes(event) || subscribedEvents.includes("*")) {
          // Send HMAC signed request
          const signature = signPayload(payloadString, sub.secret);
          fetch(sub.url, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-KavachX-Event": event,
              "X-KavachX-Signature": `sha256=${signature}`,
              "X-KavachX-Delivery": payload.id,
              "User-Agent": "KavachX-Webhooks/1.0",
            },
            body: payloadString,
          }).catch((subErr) => {
            console.warn(`Webhook delivery failed to ${sub.url}:`, subErr.message);
          });
        }

        // Send to endpoint-specific Slack channel if configured
        if (sub.slackWebhookUrl) {
          sendSlackNotification(sub.slackWebhookUrl, event, document).catch(() => {});
        }
      }
    }
  } catch (error: any) {
    console.warn("Error running webhook dispatcher:", error.message);
  }
}

