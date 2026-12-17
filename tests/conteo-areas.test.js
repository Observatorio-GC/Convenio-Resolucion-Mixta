const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const contexto = {};
vm.runInNewContext(fs.readFileSync('js/conteo-areas.js', 'utf8'), contexto);

const cuadrado = [[[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]]];
const hueco = [[3, 3], [7, 3], [7, 7], [3, 7], [3, 3]];
const poligono = { type: 'Polygon', coordinates: [...cuadrado, hueco] };
assert.equal(contexto.puntoEnArea([1, 1], poligono), true);
assert.equal(contexto.puntoEnArea([5, 5], poligono), false);
assert.equal(contexto.puntoEnArea([3, 5], poligono), true);
assert.equal(contexto.puntoEnArea([0, 5], poligono), true);
assert.equal(contexto.puntoEnArea([11, 5], poligono), false);
assert.equal(contexto.puntoEnArea([21, 21], {
    type: 'MultiPolygon',
    coordinates: [cuadrado, [[[20, 20], [22, 20], [22, 22], [20, 22], [20, 20]]]]
}), true);

const area = nombre => ({ properties: { DESCRIPCION: nombre }, geometry: poligono });
const capa = (...puntos) => ({
    features: puntos.map(coordinates => ({ geometry: { type: 'Point', coordinates } }))
});
const conteos = contexto.contarPuntosPorArea(
    { features: [area('A'), area('A'), area('B')] },
    {
        nuevos: capa([1, 1], [5, 5]),
        programados: capa([0, 5], [2, 2]),
        realizados: capa([11, 5])
    }
);
assert.equal(JSON.stringify(conteos), JSON.stringify([
    { nombre: 'A', nuevos: 1, programados: 2, realizados: 0, total: 3 },
    { nombre: 'B', nuevos: 1, programados: 2, realizados: 0, total: 3 }
]));
assert.throws(() => contexto.puntoEnArea([1, 1], { type: 'LineString' }), /no admitida/);
console.log('Pruebas de conteo aprobadas');
