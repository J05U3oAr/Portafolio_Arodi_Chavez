// Simulación local de POST /api/contact para el portafolio estático.
function simulateApiCall(data) {
  return new Promise(resolve => {
    // Simulate network latency
    setTimeout(() => {
      const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!data.name.trim()) {
        resolve({ ok: false, error: 'name', message: 'El campo "nombre" es requerido.' });
        return;
      }
      if (!EMAIL_REGEX.test(data.email.trim())) {
        resolve({ ok: false, error: 'email', message: 'El formato del email no es válido.' });
        return;
      }
      if (data.message.trim().length < 10) {
        resolve({ ok: false, error: 'message', message: 'El mensaje debe tener al menos 10 caracteres.' });
        return;
      }

      resolve({
        ok:     true,
        status: 200,
        body: {
          success:   true,
          message:   'Validación local correcta.',
          timestamp: new Date().toISOString(),
          sanitized: {
            name:          data.name.trim().substring(0, 80),
            email:         data.email.toLowerCase().trim(),
            messageLength: data.message.trim().length,
          },
        },
      });
    }, 800);
  });
}

const form = document.querySelector('#api-demo form');
const responseLog = document.querySelector('#api-demo pre');
const submit = form.querySelector('button');

form.onsubmit = async event => {
  event.preventDefault();
  if (submit.disabled) return;

  const data = Object.fromEntries(new FormData(form));
  submit.disabled = true;
  form.querySelectorAll('input, textarea').forEach(field => {
    field.removeAttribute('aria-invalid');
    field.readOnly = true;
  });
  responseLog.classList.remove('error');
  responseLog.textContent = 'Validando…';

  const result = await simulateApiCall(data);
  submit.disabled = false;
  form.querySelectorAll('input, textarea').forEach(field => {
    field.readOnly = false;
  });
  const active = !form.closest('section').hidden && form.closest('dialog').open;
  if (result.ok) {
    responseLog.textContent = 'HTTP 200 OK\n' + JSON.stringify(result.body, null, 2);
    form.reset();
  } else {
    responseLog.textContent = 'HTTP 422\n' + JSON.stringify(result, null, 2);
    responseLog.classList.add('error');
    const field = form.elements.namedItem(result.error);
    field.setAttribute('aria-invalid', 'true');
    if (active) field.focus();
  }
  if (active) responseLog.scrollIntoView({ block: 'nearest' });
};
