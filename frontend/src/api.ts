function getCookie(name: string) {
  return document.cookie
    .split('; ')
    .find((c) => c.startsWith(name + '='))
    ?.split('=')[1]
}

function mensajeDeError(status: number, data: unknown): string {
  const d = (data ?? {}) as Record<string, unknown>
  if (typeof d.detail === 'string') {
    if (status === 403 && !d.detail.includes('CSRF')) {
      return 'Inicia sesión en Django primero'
    }
    return d.detail
  }
  const mensajes = Object.values(d).flat().filter((m) => typeof m === 'string')
  return mensajes.length ? mensajes.join(' ') : 'Error ' + status
}

export async function api<T = unknown>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': getCookie('csrftoken') ?? '',
    },
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(mensajeDeError(res.status, data))
  }
  return (res.status === 204 ? null : await res.json()) as T
}