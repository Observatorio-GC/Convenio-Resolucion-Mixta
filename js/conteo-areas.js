function posicionEnAnillo(punto, anillo) {
    var x = punto[0], y = punto[1];
    var dentro = false;
    for (var i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
        var a = anillo[j], b = anillo[i];
        var dx = b[0] - a[0], dy = b[1] - a[1];
        var longitud = Math.sqrt(dx * dx + dy * dy);
        if (longitud > 0 &&
            Math.abs((x - a[0]) * dy - (y - a[1]) * dx) <= 1e-10 * longitud &&
            x >= Math.min(a[0], b[0]) - 1e-10 && x <= Math.max(a[0], b[0]) + 1e-10 &&
            y >= Math.min(a[1], b[1]) - 1e-10 && y <= Math.max(a[1], b[1]) + 1e-10) {
            return 2;
        }
        if ((a[1] > y) !== (b[1] > y) &&
            x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) {
            dentro = !dentro;
        }
    }
    return dentro ? 1 : 0;
}

function puntoEnArea(punto, geometria) {
    var poligonos;
    if (geometria.type === 'Polygon') {
        poligonos = [geometria.coordinates];
    } else if (geometria.type === 'MultiPolygon') {
        poligonos = geometria.coordinates;
    } else {
        throw new Error('Geometría de área no admitida: ' + geometria.type);
    }
    return poligonos.some(function(poligono) {
        var exterior = posicionEnAnillo(punto, poligono[0]);
        if (exterior === 0) return false;
        if (exterior === 2) return true;
        for (var i = 1; i < poligono.length; i++) {
            var interior = posicionEnAnillo(punto, poligono[i]);
            if (interior === 2) return true;
            if (interior === 1) return false;
        }
        return true;
    });
}

function contarPuntosPorArea(areas, capasPuntos) {
    var porNombre = Object.create(null);
    var resultados = [];
    areas.features.forEach(function(area) {
        var nombre = area.properties.DESCRIPCION;
        if (!nombre || !area.geometry) throw new Error('Área sin nombre o geometría');
        if (!porNombre[nombre]) {
            porNombre[nombre] = {
                nombre: nombre, nuevos: 0, programados: 0, realizados: 0,
                total: 0, geometrias: []
            };
            resultados.push(porNombre[nombre]);
        }
        porNombre[nombre].geometrias.push(area.geometry);
    });
    ['nuevos', 'programados', 'realizados'].forEach(function(estado) {
        capasPuntos[estado].features.forEach(function(feature) {
            if (!feature.geometry || feature.geometry.type !== 'Point') {
                throw new Error('Se esperaba una geometría de punto');
            }
            resultados.forEach(function(area) {
                if (area.geometrias.some(function(geometria) {
                    return puntoEnArea(feature.geometry.coordinates, geometria);
                })) {
                    area[estado]++;
                    area.total++;
                }
            });
        });
    });
    return resultados.map(function(area) {
        return {
            nombre: area.nombre,
            nuevos: area.nuevos,
            programados: area.programados,
            realizados: area.realizados,
            total: area.total
        };
    });
}
