// Ideiglenes főoldali szkript: lekéri a /api/health végpontot,
// és kiírja, fut-e a szerver. Mintát ad arra, hogyan hívjuk a REST API-t.
async function checkHealth() {
  const statusElement = document.getElementById('health-status');

  try {
    const response = await fetch('/api/health');
    const body = await response.json();

    if (!response.ok || !body.success) {
      throw new Error(body.error?.message || 'Ismeretlen hiba');
    }

    // textContent-et használunk innerHTML helyett (XSS elleni védelem).
    statusElement.textContent = `A szerver fut (${body.data.uptimeSeconds} másodperce).`;
    statusElement.className = 'status-ok';
  } catch (error) {
    statusElement.textContent = `A szerver nem érhető el: ${error.message}`;
    statusElement.className = 'status-error';
  }
}

checkHealth();
