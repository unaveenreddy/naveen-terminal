/* Reach out form: checks name, phone and message, then sends them to Naveen's inbox through Web3Forms.
   The stub beside the form fills in as the visitor types; a DELIVERED stamp lands on it once sent.
   Until an access key is added below, Send opens the visitor's email app with the message filled in. */
(() => {
  // Free key from https://web3forms.com (sign up with the inbox that should receive messages).
  // It is safe to keep in page code: it can only send mail to that inbox.
  const ACCESS_KEY = '';
  const TO = 'naveenummireddygari@gmail.com';
  const MAX = 1000;

  const form = document.getElementById('rxForm');
  if (!form) return;
  const $ = (s) => form.querySelector(s);
  const status = $('.rx-status'), btn = $('.rx-send'), btnLabel = $('.rx-send span');
  const count = $('.rx-count'), stub = { name: $('[data-rx="name"]'), phone: $('[data-rx="phone"]') };
  const empty = { name: 'YOUR NAME', phone: 'YOUR NUMBER' };

  // stub number and date, like a ticket
  $('[data-rx="no"]').textContent = `NV-${String(Math.floor(Math.random() * 900) + 100)}`;
  $('[data-rx="date"]').textContent = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short' }).format(new Date()).toUpperCase();

  const rules = {
    name: (v) => (v.trim().length < 2 ? 'Please add your name.' : ''),
    phone: (v) => {
      const digits = v.replace(/\D/g, '');
      if (!digits) return 'Please add a number I can reach you on.';
      if (digits.length < 7 || digits.length > 15 || /[^\d\s()+.-]/.test(v)) return 'That number looks incomplete. Include the country code if you are outside India.';
      return '';
    },
    message: (v) => (v.trim().length < 5 ? 'Please write a short message.' : ''),
  };

  const check = (field) => {
    const el = form.elements[field], msg = rules[field](el.value);
    el.closest('.rx-field').classList.toggle('bad', !!msg);
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    $(`#rx-${field}-err`).textContent = msg;
    return !msg;
  };

  const paint = (field) => {
    const b = stub[field], v = form.elements[field].value.trim(), next = v || empty[field];
    if (b.textContent === next) return;
    b.textContent = next; b.classList.toggle('empty', !v);
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
  };

  const counter = () => {
    const n = form.elements.message.value.length;
    count.textContent = `${n} / ${MAX}`;
    count.classList.toggle('near', n > MAX * .9);
  };

  Object.keys(rules).forEach((f) => {
    const el = form.elements[f];
    el.addEventListener('blur', () => el.value && check(f));
    el.addEventListener('input', () => {
      if (el.closest('.rx-field').classList.contains('bad')) check(f);
      if (stub[f]) paint(f);
      if (f === 'message') counter();
    });
  });
  form.elements.message.maxLength = MAX;
  counter();

  const say = (html, err) => { status.innerHTML = html; status.classList.toggle('err', !!err); };
  const busy = (on) => { btn.disabled = on; btn.classList.toggle('busy', on); btnLabel.textContent = on ? 'Sending' : 'Send message'; };

  const delivered = (name) => {
    $('.rx-done h3').textContent = `Thank you, ${name.split(' ')[0]}.`;
    form.classList.add('sent');
    $('.rx-done').focus({ preventScroll: true });
    if (window.NTSound) setTimeout(() => window.NTSound.stamp(), 470);   // lands with the stamp
  };

  $('.rx-again').addEventListener('click', () => {
    form.reset(); form.classList.remove('sent'); say('');
    Object.keys(stub).forEach(paint); counter();
    form.elements.name.focus();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const ok = Object.keys(rules).map(check).every(Boolean);
    if (!ok) { form.querySelector('[aria-invalid="true"]').focus(); say(''); return; }
    if (form.elements.botcheck.checked) return;   // filled only by bots

    const name = form.elements.name.value.trim(), phone = form.elements.phone.value.trim(), message = form.elements.message.value.trim();
    const page = document.title.split('·')[0].trim();

    if (!ACCESS_KEY) {
      const body = `${message}\n\nName: ${name}\nPhone: ${phone}\nSent from: ${page}`;
      location.href = `mailto:${TO}?subject=${encodeURIComponent(`Message from ${name}`)}&body=${encodeURIComponent(body)}`;
      say('Your email app should open with the message ready. Press send there.');
      return;
    }

    busy(true); say('');
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: ACCESS_KEY, subject: `New message from ${name} · Naveen Terminal`, from_name: 'Naveen Terminal', name, phone, message, page }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) throw new Error(data.message || res.status);
      delivered(name);
    } catch (err) {
      say(`It did not go through. Please try again, or email <a href="mailto:${TO}">${TO}</a>.`, true);
    } finally {
      busy(false);
    }
  });
})();
