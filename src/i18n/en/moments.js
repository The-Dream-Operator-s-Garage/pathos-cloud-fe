export default {
  // How a moment's date and time are written: a mask for Quasar's formatDate
  // (ddd weekday, D day, MMM month, YYYY year, h:mm A or HH:mm the hour).
  stampMask: 'ddd, D MMM YYYY · h:mm A',
  card: {
    kind: 'A moment — a time/space anchor',
    time: 'time (pathchain)',
    coordinates: 'coordinates',
    map: 'map',
    mapTitle: 'Open in OpenStreetMap',
    unlocated: 'unlocated (0, 0)',
    minted: 'minted at this moment',
    reading: 'reading…',
    none: 'nothing names this moment'
  },
  mini: {
    noTime: '(no time)'
  },
  map: {
    somewhere: 'somewhere on Earth',
    pin: 'map pin near {place}',
    world: 'world map'
  }
}
