// Catálogo de actividades por categoría.
// Al crear una actividad se elige la categoría y luego una de estas; rellena el formulario con sus valores.
// Para añadir o cambiar actividades basta con editar esta lista.
//   titulo: nombre de la actividad · min/max: personas · dur: minutos (30, 60, 90, 120 o 180)
//   puestos / veh / mat: uno por línea, nombre y cantidad (los nombres de veh y mat salen de objetos.js) · avisar: a quién menciona el bot
window.CATALOGO = {
  logistica: [
    { titulo: 'Tren de suministros al frente', min: 3, max: 5, dur: 90, avisar: '@Logística', puestos: 'Maquinista 1\nCargador 3', veh: 'Camión 2', mat: 'Suministros de soldado (ssups) 20', nota: 'Salida desde el depósito. Falta gente para cargar y descargar.' },
    { titulo: 'Convoy de camiones al frente', min: 3, max: 6, dur: 90, avisar: '@Logística', puestos: 'Conductor 3\nEscolta 2', veh: 'Camión 3\nCoche blindado 1', mat: '7.62mm 40\n12.7mm 20', nota: '' },
    { titulo: 'Rellenar stockpile', min: 2, max: 4, dur: 60, avisar: '@Logística', puestos: '', veh: 'Camión 2', mat: 'Materiales básicos (bmats) 300', nota: 'Del depósito de retaguardia al stockpile del frente.' },
    { titulo: 'Repartir suministros a bases', min: 2, max: 4, dur: 60, avisar: '@Logística', puestos: '', veh: 'Camión 2', mat: 'Suministros de soldado (ssups) 15', nota: 'Mantenimiento de bunkers y town halls para que no se degraden.' },
    { titulo: 'Gasolina y diésel a la línea', min: 2, max: 3, dur: 60, avisar: '@Logística', puestos: '', veh: 'Camión cisterna 1', mat: 'Gasolina 20\nDiésel 20', nota: '' },
    { titulo: 'Transporte en barcaza', min: 3, max: 5, dur: 120, avisar: '@Logística', puestos: 'Patrón 1\nCargador 3', veh: 'Barcaza 1\nCamión 2', mat: '', nota: '' },
  ],
  recursos: [
    { titulo: 'Farmeo de salvamento', min: 2, max: 4, dur: 60, avisar: '@Regimiento', puestos: 'Camionero 1\nRecolector 3', veh: 'Camión 1', mat: '', nota: 'Traed martillo de recolección.' },
    { titulo: 'Farmeo de componentes', min: 2, max: 4, dur: 60, avisar: '@Regimiento', puestos: 'Camionero 1\nRecolector 3', veh: 'Camión 1', mat: '', nota: '' },
    { titulo: 'Farmeo de azufre', min: 2, max: 4, dur: 60, avisar: '@Regimiento', puestos: 'Camionero 1\nRecolector 3', veh: 'Camión 1', mat: '', nota: '' },
    { titulo: 'Carbón y petróleo', min: 2, max: 4, dur: 90, avisar: '@Regimiento', puestos: '', veh: 'Camión 1\nCamión cisterna 1', mat: '', nota: '' },
    { titulo: 'Producción en refinería y fábrica', min: 2, max: 4, dur: 90, avisar: '@Logística', puestos: '', veh: 'Camión 1', mat: '', nota: 'Refinar lo farmeado y fabricar lo que haga falta en el frente.' },
  ],
  construccion: [
    { titulo: 'Defensas de la facility', min: 4, max: 10, dur: 120, avisar: '@Constructores', puestos: 'Constructor 6\nCamionero 2', veh: 'Camión 2', mat: 'Hormigón 50\nMateriales básicos (bmats) 300\nSacos de arena 40', nota: '' },
    { titulo: 'Trincheras y búnkeres en el frente', min: 4, max: 8, dur: 120, avisar: '@Constructores', puestos: 'Constructor 6\nCamionero 1', veh: 'Camión 1', mat: 'Materiales básicos (bmats) 300\nSacos de arena 40', nota: '' },
    { titulo: 'Construir una facility', min: 4, max: 10, dur: 180, avisar: '@Constructores', puestos: 'Constructor 8\nCamionero 2', veh: 'Camión 2', mat: 'Materiales básicos (bmats) 500\nHormigón 50', nota: '' },
    { titulo: 'Mantenimiento de estructuras', min: 2, max: 4, dur: 60, avisar: '@Constructores', puestos: '', veh: 'Camión 1', mat: 'Suministros de mantenimiento (msupps) 100', nota: '' },
  ],
  partisanos: [
    { titulo: 'Cortar el suministro enemigo', min: 3, max: 4, dur: 120, avisar: '@Partisanos', puestos: 'Conductor 1\nTirador 3', veh: 'Coche blindado 1', mat: 'Alligator Charge (carga explosiva) 10', nota: '' },
    { titulo: 'Sabotaje de infraestructuras', min: 2, max: 4, dur: 120, avisar: '@Partisanos', puestos: '', veh: '', mat: 'Alligator Charge (carga explosiva) 15', nota: '' },
    { titulo: 'Reconocimiento e intel', min: 2, max: 3, dur: 60, avisar: '@Partisanos', puestos: 'Observador 1\nConductor 1', veh: 'Moto 1', mat: 'Prismáticos 2', nota: '' },
  ],
  instruccion: [
    { titulo: 'Instrucción: logística básica', min: 3, max: 8, dur: 60, avisar: '@Reclutas', puestos: '', veh: 'Camión 1', mat: '', nota: 'Cargar camiones, usar el stockpile y no perder el material por el camino.', cada: 'semana' },
    { titulo: 'Instrucción: conducción y trenes', min: 3, max: 8, dur: 60, avisar: '@Reclutas', puestos: '', veh: 'Camión 2', mat: '', nota: '', cada: 'semana' },
    { titulo: 'Instrucción: artillería y morteros', min: 4, max: 10, dur: 90, avisar: '@Reclutas', puestos: 'Observador 2\nArtillero 6', veh: 'Camión 1', mat: 'Proyectil de mortero 45', nota: '', cada: 'semana' },
    { titulo: 'Instrucción: construcción', min: 3, max: 8, dur: 60, avisar: '@Reclutas', puestos: '', veh: 'Camión 1', mat: 'Materiales básicos (bmats) 200', nota: '', cada: 'semana' },
    { titulo: 'Instrucción: tanques', min: 3, max: 6, dur: 90, avisar: '@Reclutas', puestos: 'Conductor 2\nArtillero 2\nComandante 2', veh: 'Tanque ligero 2', mat: '', nota: '', cada: 'semana' },
  ],
  operacion: [
    { titulo: 'Operación: ataque a ciudad', min: 12, max: 30, dur: 180, avisar: '@Regimiento', puestos: '', veh: 'Tanque ligero 3\nCamión 4', mat: 'Gasolina 20', nota: 'Brief en voz 15 min antes.' },
    { titulo: 'Operación: defensa de posición', min: 10, max: 30, dur: 180, avisar: '@Regimiento', puestos: '', veh: 'Camión 3', mat: 'Materiales básicos (bmats) 300\nSacos de arena 40', nota: '' },
    { titulo: 'Operación: desembarco naval', min: 12, max: 30, dur: 180, avisar: '@Regimiento', puestos: 'Patrón 2', veh: 'Transporte anfibio 2', mat: '', nota: '' },
    { titulo: 'Operación: avance acorazado', min: 9, max: 18, dur: 180, avisar: '@Regimiento', puestos: 'Conductor 3\nArtillero 3\nComandante 3', veh: 'Tanque de batalla 3', mat: 'Gasolina 30', nota: '' },
  ],
};
