/**
 * Genera y descarga un archivo JSON con el estado actual del menú en el navegador.
 * @param {import('../types/menu').Menu} menu
 * @param {string} [filename='menu.json']
 */
export function downloadMenuJson(menu, filename = 'menu.json') {
  const jsonContent = JSON.stringify(menu, null, 2)
  const blob = new Blob([jsonContent], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
