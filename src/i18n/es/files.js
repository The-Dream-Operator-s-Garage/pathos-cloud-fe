export default {
  decoded: {
    title: 'decodificado',
    loading: 'decodificando…',
    failed: 'no se pudo decodificar',
    schemaLoading: 'buscando el esquema…',
    schemaFailed: 'no se pudo traer el proto',
    noSchema: 'no hay proto disponible'
  },
  contract: {
    verifying: 'verificando',
    verified: 'contrato verificado',
    violated: 'contrato alterado',
    verifiedTip: 'El archivo sellado en el disco sigue coincidiendo con el contrato creado para este nodo',
    violatedTip: 'El archivo de este nodo no pasó la revisión de su contrato ({reason}): se alteró o se reemplazó en el disco'
  },
  tree: {
    focusOwner: 'ver solo el subárbol de esta entidad',
    browseEntity: 'recorrer el árbol de esta entidad',
    showPreview: 'mostrar vista previa',
    hidePreview: 'ocultar vista previa',
    showDecoded: 'mostrar decodificado',
    hideDecoded: 'ocultar decodificado',
    loadMore: 'cargar 10 más',
    empty: 'vacío',
    loadFailed: 'no se pudo cargar',
    noPreview: 'No hay vista previa para {kind}'
  },
  json: {
    items: '{count} elemento | {count} elementos',
    keys: '{count} clave | {count} claves'
  },
  ref: {
    reveal: 'mostrar {address}'
  },
  chrome: {
    title: 'Historial de Chrome',
    refresh: 'Actualizar el historial',
    visits: '{count} visita | {count} visitas',
    empty: 'Aún no hay visitas: el primer envío de la extensión llega aquí.',
    older: 'Visitas anteriores',
    failed: 'no se pudo leer el historial'
  }
}
