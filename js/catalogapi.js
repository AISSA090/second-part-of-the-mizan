const BASE_URL = 'http://localhost:3000';

export async function request(path, options = {}) {
  if (!navigator.onLine) {
    throw { message: 'Pas de connexion internet.' };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort();
  }, 8000);

  const method = options.method || 'GET';
  const headers = {};

  if (options.body) {
    headers['Content-Type'] = 'application/json';
  }

  const fetchOptions = {
    method: method,
    headers: headers,
    signal: controller.signal,
  };

  if (options.body) {
    fetchOptions.body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(BASE_URL + path, fetchOptions);

  if (!response.ok) {
  if (response.status === 404) {
    throw { message: 'Erreur 404 : Ressource introuvable.' };
  }
  if (response.status >= 500) {
    throw { message: 'Erreur 500 : Problème interne du serveur.' };
  }
  throw { message: 'Erreur HTTP (' + response.status + ').' };
}

    const data = await response.json();
    return data;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw { message: 'La requête a pris trop de temps (8s).' };
    }

    if (error.message) {
      throw error;
    }

    throw { message: 'Impossible de contacter le serveur.' };
  } finally {
    clearTimeout(timer);
  }
}

export async function getCatalog() {
  return await request('/items');
}

export async function createItem(newItem) {
  return await request('/items', { method: 'POST', body: newItem });
}

export async function updateItem(id, updatedItem) {
  return await request('/items/' + id, { method: 'PUT', body: updatedItem });
}

export async function patchItem(id, partialData) {
  return await request('/items/' + id, { method: 'PATCH', body: partialData });
}
export async function deleteItem(id) {
  return await request('/items/' + id, { method: 'DELETE' });
}