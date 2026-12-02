// Bejelentkezés. Siker után visszaküld oda, ahonnan jött (?next=).
import { api, ApiError } from '../api.js';
import { h, render, getParam } from '../dom.js';
import { init } from '../layout.js';
import { safeNextUrl } from '../auth.js';
import { withBusy, showFormErrors, clearFormErrors, formData } from '../components.js';

async function start() {
  const user = await init('login');
  const next = safeNextUrl(getParam('next'));
  if (user) {
    window.location.href = next;
    return;
  }

  const submit = h('button', { type: 'submit', class: 'btn btn-primary btn-block' }, 'Bejelentkezés');
  const form = h(
    'form',
    { class: 'form', novalidate: true },
    h('p', { class: 'form-error', role: 'alert', hidden: true }),
    h('div', { class: 'field' }, h('label', { for: 'email' }, 'E-mail cím'), h('input', { id: 'email', name: 'email', type: 'email', autocomplete: 'email', required: true })),
    h('div', { class: 'field' }, h('label', { for: 'password' }, 'Jelszó'), h('input', { id: 'password', name: 'password', type: 'password', autocomplete: 'current-password', required: true })),
    submit
  );

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearFormErrors(form);
    withBusy(submit, async () => {
      try {
        await api.post('/auth/login', formData(form));
        window.location.href = next;
      } catch (error) {
        if (error instanceof ApiError) {
          showFormErrors(form, error);
        }
      }
    });
  });

  render(
    document.getElementById('app'),
    h(
      'div',
      { class: 'auth-layout' },
      h(
        'div',
        { class: 'card auth-card' },
        h('h1', {}, 'Üdv újra!'),
        h('p', { class: 'muted' }, 'Jelentkezz be a kedvenceidhez és a bevásárlólistáidhoz.'),
        form,
        h('p', { class: 'muted', style: 'margin-top: 16px' }, 'Még nincs fiókod? ', h('a', { href: `/register.html${next !== '/' ? `?next=${encodeURIComponent(next)}` : ''}` }, 'Regisztrálj!'))
      )
    )
  );
  form.elements.email.focus();
}

start();
