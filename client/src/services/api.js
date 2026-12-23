
export async function api(path, options = {}) {

  // Get JWT token from localStorage
  const token = localStorage.getItem('ligand_token');

  // Send API request
  const response = await fetch('/api' + path, {

    ...options,

    // Request headers
    headers: {
      'Content-Type': 'application/json',

      ...(token
        ? { Authorization: `Bearer ${token}` }
        : {}),

      ...options.headers
    },

    // Convert request body into JSON
    body: options.body === undefined
      ? undefined
      : JSON.stringify(options.body)

  });

  // Store API response
  let data;

  try {

    data = await response.json();

  } catch {

    throw Error(
      'Could not reach the API. Check that the server is running.'
    );

  }

  // Check API response status
  if (!response.ok) {

    throw Error(
      data.message || 'Request failed.'
    );

  }

  // Return response data
  return data;
}
