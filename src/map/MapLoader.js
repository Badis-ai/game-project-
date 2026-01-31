import * as THREE from 'three';
import { CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { Province } from './Province.js';


export class MapLoader {
    constructor(scene) {
        this.scene = scene;
        this.provinces = [];
        this.url = '/assets/maps/ukraine.geojson';
    }

    // Arrow function as a class method — no `function` keyword inside a class
    computeCentroid(points) {
        let x = 0;
        let y = 0;

        for (const [px, py] of points) {
            x += px;
            y += py;
        }

        return {
            x: x / points.length,
            y: y / points.length
        };
    }

    async load() {
        const response = await fetch(this.url);
        const data = await response.json();
        data.features.forEach(f => this.drawFeature(f));
        return this.provinces;
    }

    drawFeature(feature) {
        const { geometry, properties } = feature;
        if (!geometry?.coordinates) return;

        // 1. Normalize Polygon vs MultiPolygon FIRST, before using it
        const polygons = geometry.type === 'Polygon'
            ? [geometry.coordinates]
            : geometry.coordinates;

        // 2. Single loop — no duplicate block
        polygons.forEach(poly => {
            const ring = poly[0]; // outer ring only

            const shape = new THREE.Shape();

            // 3. Project all points and collect them for centroid calculation
            const projectedPoints = ring.map(([lon, lat], i) => {
                const x = (lon - 31) * 50;
                const y = (lat - 48) * 50;

                if (i === 0) shape.moveTo(x, y);
                else shape.lineTo(x, y);

                return [x, y];
            });

            // 4. Centroid in 2D projected space
            const centroid = this.computeCentroid(projectedPoints);

            // 5. Extrude
            const height = THREE.MathUtils.randFloat(0.5, 2);
            const extrudedGeometry = new THREE.ExtrudeGeometry(shape, {
                depth: height,
                bevelEnabled: false
            });

            const mesh = new THREE.Mesh(
                extrudedGeometry,
                new THREE.MeshStandardMaterial({
                    color: new THREE.Color().setHSL(
                        0.33,
                        0.5,
                        THREE.MathUtils.randFloat(0.25, 0.4)
                    )
                })
            );

            // Rotate so the extrusion goes upward along world Y
            mesh.rotation.x = -Math.PI / 2;

            // 6. Label placed at centroid in world space
            //    After the -PI/2 rotation around X:
            //      shape X  →  world X
            //      shape Y  →  world -Z
            //      extrude depth → world Y
            const labelDiv = document.createElement('div');
            labelDiv.className = 'region-label';
            labelDiv.textContent = properties.name || 'Region';

            const label = new CSS2DObject(labelDiv);
            label.position.set(
                centroid.x,          // world X = shape X
                height + 0.6,        // world Y = above the extruded top
                -centroid.y          // world Z = -shape Y (due to rotation)
            );
            mesh.add(label);

            // 7. Province record — centroid stored for gameplay use
            const province = new Province(mesh, {
                name: labelDiv.textContent,
                population: Math.floor(Math.random() * 2_000_000 + 500_000),
                economy: Math.floor(Math.random() * 100),
                loyalty: Math.floor(Math.random() * 100),
                centroid: {
                    x: centroid.x,
                    y: height,          // top of the extrusion in world Y
                    z: -centroid.y      // converted to world Z
                }
            });

            mesh.userData.province = province;
            this.provinces.push(province);
            this.scene.add(mesh);
        });
    }
}