const CRM_API_URL = 'https://thequotemasters.com/crm_api/api.php?action=push_lead';
const INDUSTRY_CODE = 23;

const ZIP_PATTERN = /^\d{5}(-\d{4})?$/;
const PHONE_DIGITS_PATTERN = /^\d{10}$/;

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function sanitizeText(value, maxLength) {
  return value.trim().slice(0, maxLength);
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', 'https://commercialbuildingcleaningstillwater.com');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const token = process.env.CRM_QM_API_TOKEN;
  if (!token) {
    console.error('CRM_QM_API_TOKEN is not configured');
    res.status(500).json({ error: 'Server misconfiguration' });
    return;
  }

  const body = req.body || {};
  const { name, company, phone, zip, sqft, service, page, utm_source } = body;

  if (!isNonEmptyString(name) || !isNonEmptyString(company) || !isNonEmptyString(phone) || !isNonEmptyString(zip)) {
    res.status(400).json({ error: 'Missing required fields' });
    return;
  }

  const phoneDigits = phone.replace(/\D/g, '');
  if (!PHONE_DIGITS_PATTERN.test(phoneDigits)) {
    res.status(400).json({ error: 'Invalid phone number' });
    return;
  }

  if (!ZIP_PATTERN.test(zip.trim())) {
    res.status(400).json({ error: 'Invalid ZIP code' });
    return;
  }

  const nameParts = sanitizeText(name, 100).split(/\s+/);
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || firstName;

  const noteParts = [];
  if (isNonEmptyString(sqft)) noteParts.push(`Sq ft: ${sanitizeText(sqft, 60)}`);
  if (isNonEmptyString(service)) noteParts.push(`Service: ${sanitizeText(service, 60)}`);
  if (isNonEmptyString(page)) noteParts.push(`Source page: ${sanitizeText(page, 200)}`);

  const payload = {
    zip: zip.trim().slice(0, 10),
    customer: {
      company_name: sanitizeText(company, 150),
      first_name: firstName.slice(0, 50),
      last_name: lastName.slice(0, 50),
      position: '',
      phone: phoneDigits,
      email: '',
      email2: '',
      address: '',
      service_address: '',
      notes: noteParts.join(' | ').slice(0, 500),
    },
    industry: INDUSTRY_CODE,
    questions: [],
    appointments: [],
    number_of_quotes: '1',
    utm_source: isNonEmptyString(utm_source) ? sanitizeText(utm_source, 255) : '',
  };

  try {
    const crmResponse = await fetch(CRM_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const responseText = await crmResponse.text();

    if (!crmResponse.ok) {
      console.error('CRM lead push failed', crmResponse.status, responseText);
      res.status(502).json({ error: 'Unable to submit lead at this time' });
      return;
    }

    res.status(200).json({ success: true });
  } catch (error) {
    console.error('CRM lead push error', error);
    res.status(502).json({ error: 'Unable to submit lead at this time' });
  }
};
