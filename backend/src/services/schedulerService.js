import cron from 'node-cron';
import { getFirestore } from '../config/firestore.js';
import * as recipientsService from './recipientsService.js';
import { sendEmail, isEmailConfigured } from './emailService.js';

const CRON_EXPR = '* * * * *';

const tag = (label) => `[scheduler][${label}]`;

function getDueNodes(plan, now) {
  const due = [];
  const nodes = plan.nodes || [];

  if (nodes.length === 0) {
    console.log(`${tag('due')} plan "${plan.name}" (${plan.id}) has no nodes — skipping`);
    return due;
  }

  for (const node of nodes) {
    const data = node.data || {};
    const trigger = data.trigger;

    if (trigger === 'scheduled') {
      if (!data.scheduledTime) {
        console.log(`${tag('due')} node ${node.id} is scheduled but has no scheduledTime — skipping`);
        continue;
      }
      const t = new Date(data.scheduledTime);
      const windowMs = now.getTime() - 60000;
      const isDue = t <= now && t.getTime() > windowMs;
      console.log(
        `${tag('due')} node ${node.id} | trigger=scheduled | scheduledTime=${t.toISOString()} | now=${now.toISOString()} | isDue=${isDue}`
      );
      if (isDue) due.push({ node, plan });
    } else if (trigger === 'on_signup' || trigger === 'after_1_day' || trigger === 'on_button_click') {
      console.log(`${tag('due')} node ${node.id} | trigger=${trigger} → always due for active plans`);
      due.push({ node, plan });
    } else {
      console.log(`${tag('due')} node ${node.id} | trigger="${trigger}" is unrecognised — skipping`);
    }
  }

  return due;
}

async function getRecipients(userId, nodeData) {
  const filterTag = nodeData?.recipientFilterTag;
  const list = await recipientsService.listRecipients(userId, filterTag ? { tag: filterTag } : {});
  const emails = list.map((r) => r.email).filter(Boolean);
  console.log(
    `${tag('recipients')} userId=${userId} | filter=${filterTag || 'none'} | found ${list.length} recipient(s) → ${emails.length} valid email(s)`
  );
  return emails;
}

async function wasAlreadySent(db, planId, nodeId) {
  const snap = await db.collection('sendLog')
    .where('mailPlanId', '==', planId)
    .where('nodeId', '==', nodeId)
    .limit(1)
    .get();
  const already = !snap.empty;
  if (already) {
    console.log(`${tag('dedup')} node ${nodeId} of plan ${planId} was already sent — skipping`);
  }
  return already;
}

async function runDueSends() {
  const now = new Date();
  console.log(`\n${tag('tick')} ─── cron fired at ${now.toISOString()} ───`);

  const db = getFirestore();
  let snapshot;
  try {
    snapshot = await db.collection('mailPlans').where('status', '==', 'active').get();
  } catch (e) {
    console.error(`${tag('tick')} failed to query mailPlans:`, e);
    return;
  }

  console.log(`${tag('tick')} found ${snapshot.size} active plan(s)`);

  if (snapshot.empty) {
    console.log(`${tag('tick')} no active plans — nothing to do`);
    return;
  }

  if (!isEmailConfigured()) {
    console.warn(
      `${tag('tick')} ⚠ SMTP is NOT configured (SMTP_HOST / SMTP_USER / SMTP_PASS missing) — emails will NOT be sent, only logged`
    );
  }

  for (const doc of snapshot.docs) {
    const plan = { id: doc.id, ...doc.data() };
    console.log(`\n${tag('plan')} processing "${plan.name}" (${plan.id})`);

    const due = getDueNodes(plan, now);
    console.log(`${tag('plan')} ${due.length} due node(s) for "${plan.name}"`);

    if (due.length === 0) continue;

    for (const { node } of due) {
      const subject = node.data?.subject || plan.subject || '(no subject)';
      const body = node.data?.body || '';

      console.log(`${tag('send')} node ${node.id} | subject="${subject}"`);

      try {
        if (node.data?.trigger === 'scheduled' && (await wasAlreadySent(db, plan.id, node.id))) {
          continue;
        }

        const recipients = await getRecipients(plan.userId, node.data);

        if (recipients.length === 0) {
          console.log(`${tag('send')} node ${node.id} → 0 recipients, skipping`);
          continue;
        }

        if (isEmailConfigured()) {
          console.log(`${tag('send')} node ${node.id} → sending to: ${recipients.join(', ')}`);
          await sendEmail(recipients, subject, body);
          console.log(`${tag('send')} node ${node.id} → email sent OK`);
        } else {
          console.log(`${tag('send')} node ${node.id} → SMTP not configured, skipping actual send (would email: ${recipients.join(', ')})`);
        }

        await db.collection('sendLog').add({
          mailPlanId: plan.id,
          nodeId: node.id,
          userId: plan.userId,
          recipientCount: recipients.length,
          sentAt: new Date(),
        });
        console.log(`${tag('send')} node ${node.id} → sendLog written`);
      } catch (e) {
        console.error(`${tag('send')} node ${node.id} → FAILED:`, e);
      }
    }
  }

  console.log(`${tag('tick')} ─── done ───\n`);
}

let cronJob = null;

export function startScheduler() {
  if (cronJob) return;
  cronJob = cron.schedule(CRON_EXPR, runDueSends, { scheduled: true });
  console.log('[scheduler] started — fires every minute');
}

export function stopScheduler() {
  if (cronJob) {
    cronJob.stop();
    cronJob = null;
    console.log('[scheduler] stopped');
  }
}

export async function triggerPlanNow(planId, userId) {
  console.log(`\n${tag('manual')} triggered plan ${planId} by user ${userId}`);

  const db = getFirestore();
  const doc = await db.collection('mailPlans').doc(planId).get();

  if (!doc.exists) {
    console.warn(`${tag('manual')} plan ${planId} not found`);
    return { sent: 0, error: 'Plan not found' };
  }

  const plan = { id: doc.id, ...doc.data() };

  if (plan.userId !== userId) {
    console.warn(`${tag('manual')} userId mismatch — plan belongs to ${plan.userId}, request from ${userId}`);
    return { sent: 0, error: 'Forbidden' };
  }

  if (!isEmailConfigured()) {
    console.warn(`${tag('manual')} ⚠ SMTP is NOT configured — emails will NOT be sent`);
  }

  const nodes = plan.nodes || [];
  console.log(`${tag('manual')} plan "${plan.name}" has ${nodes.length} node(s)`);

  let sent = 0;

  for (const node of nodes) {
    const subject = node.data?.subject || plan.subject || '(no subject)';
    const body = node.data?.body || '';

    console.log(`${tag('manual')} node ${node.id} | subject="${subject}"`);

    try {
      const recipients = await getRecipients(plan.userId, node.data || {});

      if (recipients.length === 0) {
        console.log(`${tag('manual')} node ${node.id} → 0 recipients, skipping`);
        continue;
      }

      if (isEmailConfigured()) {
        console.log(`${tag('manual')} node ${node.id} → sending to: ${recipients.join(', ')}`);
        await sendEmail(recipients, subject, body);
        console.log(`${tag('manual')} node ${node.id} → email sent OK`);
      } else {
        console.log(`${tag('manual')} node ${node.id} → SMTP not configured, skipping actual send (would email: ${recipients.join(', ')})`);
      }

      await db.collection('sendLog').add({
        mailPlanId: plan.id,
        nodeId: node.id,
        userId: plan.userId,
        recipientCount: recipients.length,
        sentAt: new Date(),
        triggeredBy: 'manual',
      });
      console.log(`${tag('manual')} node ${node.id} → sendLog written`);
      sent += recipients.length;
    } catch (e) {
      console.error(`${tag('manual')} node ${node.id} → FAILED:`, e);
    }
  }

  console.log(`${tag('manual')} done — sent to ${sent} recipient(s)\n`);
  return { sent };
}
