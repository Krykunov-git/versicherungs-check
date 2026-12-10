const RUFIMA_ADVISOR_EMAIL = 'H.Rau@rufima.de';
const RUFIMA_RECEIPT_PREFIX = 'RUFIMA_DELIVERY_';
const RUFIMA_CLEANUP_KEY = 'RUFIMA_LAST_CLEANUP';
const RUFIMA_MINUTE = 60 * 1000;

function doPost(event) {
  try {
    const raw = event && event.postData && event.postData.contents;
    if (typeof raw !== 'string' || raw.length > 50000) return rufimaJson_('invalid');

    const properties = PropertiesService.getScriptProperties();
    const secret = properties.getProperty('RUFIMA_SHARED_SECRET');
    if (!secret || secret.length < 32) return rufimaJson_('unavailable');

    const envelope = JSON.parse(raw);
    const now = Date.now();
    if (!envelope || !Number.isSafeInteger(envelope.timestamp) ||
        Math.abs(now - envelope.timestamp) > 2 * RUFIMA_MINUTE ||
        typeof envelope.payload !== 'string' || !/^[a-f0-9]{64}$/.test(envelope.signature)) {
      return rufimaJson_('invalid');
    }
    const expected = rufimaHmac_(secret, envelope.timestamp + '\n' + envelope.payload);
    if (!rufimaEqual_(expected, envelope.signature)) return rufimaJson_('unauthorized');

    const mail = JSON.parse(envelope.payload);
    if (!rufimaValidMail_(mail, now)) return rufimaJson_('invalid');

    const key = RUFIMA_RECEIPT_PREFIX + mail.id + '_' + mail.kind;
    const fingerprint = rufimaHmac_(secret, envelope.payload);
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(3000)) return rufimaJson_('busy', mail);
    try {
      rufimaCleanup_(properties, now);
      const previous = properties.getProperty(key);
      if (previous) {
        const receipt = JSON.parse(previous);
        if (!rufimaEqual_(receipt.fingerprint, fingerprint)) return rufimaJson_('conflict', mail);
        if (receipt.status === 'sent') return rufimaJson_('sent', mail);
        if (receipt.status === 'uncertain' || now - receipt.at > 2 * RUFIMA_MINUTE) {
          return rufimaJson_('uncertain', mail);
        }
        return rufimaJson_('busy', mail);
      }
      if (MailApp.getRemainingDailyQuota() < 1) return rufimaJson_('quota', mail);
      properties.setProperty(key, JSON.stringify({ status: 'sending', fingerprint: fingerprint, at: now }));
    } finally {
      lock.releaseLock();
    }

    try {
      MailApp.sendEmail({
        to: mail.kind === 'advisor' ? RUFIMA_ADVISOR_EMAIL : mail.recipient,
        name: 'rufima GmbH & Co. KG',
        subject: mail.kind === 'advisor'
          ? 'Neue Anfrage zur Berufsunfähigkeitsversicherung – Rufima'
          : 'Deine Antworten zum Versicherungs-Check',
        body: mail.text,
        htmlBody: mail.html,
      });
    } catch (error) {
      // MailApp does not expose a provider idempotency key or a delivery ID.
      // An exception during sending cannot safely authorize another send.
      properties.setProperty(key, JSON.stringify({ status: 'uncertain', fingerprint: fingerprint, at: now }));
      return rufimaJson_('uncertain', mail);
    }
    properties.setProperty(key, JSON.stringify({ status: 'sent', fingerprint: fingerprint, at: now }));
    return rufimaJson_('sent', mail);
  } catch (error) {
    return rufimaJson_('unavailable');
  }
}

function rufimaValidMail_(mail, now) {
  return mail && typeof mail.id === 'string' &&
    /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(mail.id) &&
    Number.isSafeInteger(mail.createdAt) && mail.createdAt <= now + 2 * RUFIMA_MINUTE &&
    now - mail.createdAt <= 23 * 60 * RUFIMA_MINUTE &&
    ((mail.kind === 'advisor' && mail.recipient === '') ||
      (mail.kind === 'copy' && typeof mail.recipient === 'string' && mail.recipient.length <= 254 &&
        /^[^\s,@;<>]+@[^\s,@;<>]+\.[^\s,@;<>]+$/.test(mail.recipient))) &&
    typeof mail.text === 'string' && mail.text.length > 0 && mail.text.length <= 10000 &&
    typeof mail.html === 'string' && mail.html.length > 0 && mail.html.length <= 30000;
}

function rufimaHmac_(secret, value) {
  return Utilities.computeHmacSha256Signature(value, secret, Utilities.Charset.UTF_8)
    .map(function (byte) { return ('0' + (byte & 255).toString(16)).slice(-2); }).join('');
}

function rufimaEqual_(first, second) {
  if (typeof first !== 'string' || typeof second !== 'string' || first.length !== second.length) return false;
  let difference = 0;
  for (let index = 0; index < first.length; index += 1) {
    difference |= first.charCodeAt(index) ^ second.charCodeAt(index);
  }
  return difference === 0;
}

function rufimaCleanup_(properties, now) {
  const hour = 60 * RUFIMA_MINUTE;
  if (now - Number(properties.getProperty(RUFIMA_CLEANUP_KEY)) < hour) return;
  const entries = properties.getProperties();
  Object.keys(entries).forEach(function (key) {
    if (key.indexOf(RUFIMA_RECEIPT_PREFIX) !== 0) return;
    if (now - JSON.parse(entries[key]).at > 24 * hour) properties.deleteProperty(key);
  });
  properties.setProperty(RUFIMA_CLEANUP_KEY, String(now));
}

function rufimaJson_(status, mail) {
  const result = mail ? { status: status, id: mail.id, kind: mail.kind } : { status: status };
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}
