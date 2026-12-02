// Regisztráció. A szerver a sikeres regisztráció után azonnal be is jelentkeztet.
import { api, ApiError } from '../api.js';
import { h, render, getParam } from '../dom.js';
import { init } from '../layout.js';
import { safeNextUrl } from '../auth.js';
import { withBusy, showFormErrors, clearFormErrors, formData } from '../components.js';

function field(id, label, attributes, hint) {
  return h('div', { class: 'field' }, h('label', { for: id }, label), h('input', { id, name: id, ...attributes }), hint ? h('p', { class: 'hint' }, hint) : null);
}

async function start() {
  const user = await init('register');
  const next = safeNextUrl(getParam('next'));
  if (user) {
    window.location.href = next;
    return;
  }

  const submit = h('button', { type: 'submit', class: 'btn btn-primary btn-block' }, 'Fiók létrehozása');
  const form = h(
    'form',
    { class: 'form', novalidate: true },
    h('p', { class: 'form-error', role: 'alert', hidden: true }),
    field('username', 'Felhasználónév', { autocomplete: 'username', required: true, minlength: 3, maxlength: 30 }, '3–30 karakter: betű, szám, pont vagy aláhúzás.'),
    field('displayName', 'Megjelenített név (opcionális)', { autocomplete: 'name', maxlength: 100 }),
    field('email', 'E-mail cím', { type: 'email', autocomplete: 'email', required: true }),
    field('password', 'Jelszó', { type: 'password', autocomplete: 'new-password', required: true, minlength: 8 }, 'Legalább 8 karakter, benne betű és szám.'),
    field('passwordAgain', 'Jelszó újra', { type: 'password', autocomplete: 'new-password', required: true }),
    submit
  );

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearFormErrors(form);
    const { passwordAgain, ...data } = formData(form);
    // Ezt elég a böngészőben ellenőrizni, a szerver csak egyszer kapja meg a jelszót.
    if (data.password !== passwordAgain) {
      showFormErrors(form, new ApiError(400, 'VALIDATION_ERROR', 'Hibás bemeneti adatok.', [{ field: 'passwordAgain', message: 'A két jelszó nem egyezik.' }]));
      return;
    }
    withBusy(submit, async () => {
      try {
        await api.post('/auth/register', data);
        window.location.href = next === '/' ? '/profile.html?welcome=1' : next;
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
        h('h1', {}, 'Csatlakozz!'),
        h('p', { class: 'muted' }, 'Töltsd fel a receptjeidet, és mentsd el, ami megtetszik.'),
        form,
        h('p', { class: 'muted', style: 'margin-top: 16px' }, 'Van már fiókod? ', h('a', { href: '/login.html' }, 'Jelentkezz be!'))
      )
    )
  );
}

start();
