import * as THREE from 'three';
import { CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';

export class MapLoader {
    constructor(scene) {
        this.scene = scene;
        this.url = "/assets/maps/ukraine.geojson";
    }

    async load() {
        try {
            const response = await fetch(this.url);
            if (!response.ok) throw new Error("Map file not found");
            const data = await response.json();
            
            if (data.features) {
                data.features.forEach(feature => this.drawFeature(feature));
            }
        } catch (error) {
            console.error("MapLoader Error:", error);
        }
    }

    drawFeature(feature) {
        const { geometry, properties } = feature;
        if (!geometry || !geometry.coordinates) return;

        const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;

        polygons.forEach(poly => {
            const points = Array.isArray(poly[0][0]) ? poly[0] : poly;
            const shape = new THREE.Shape();
            let started = false;

            points.forEach(coord => {
                const x = (coord[0] - 31) * 50;
                const y = (coord[1] - 48) * 50; 

                if (!started) {
                    shape.moveTo(x, y);
                    started = true;
                } else {
                    shape.lineTo(x, y);
                }
            });

            if (started) {
                const geometry3D = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false });
                const material = new THREE.MeshStandardMaterial({ color: 0x228822 });
                const mesh = new THREE.Mesh(geometry3D, material);
                
                // Nesting Logic:
                // 1. Borders
                const edges = new THREE.EdgesGeometry(geometry3D);
                const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x000000 }));
                mesh.add(line); // Tied to mesh

                // 2. Text Label
                const labelDiv = document.createElement('div');
                labelDiv.className = 'region-label';
                labelDiv.textContent = properties.name || properties.NAME_1 || "Region";
                labelDiv.style.color = 'white';
                labelDiv.style.fontSize = '12px';
                labelDiv.style.textShadow = '1px 1px 2px black';

                const label = new CSS2DObject(labelDiv);
                label.position.set(0, 0, 1.5); // Lifted slightly above the 3D surface
                mesh.add(label); // Tied to mesh

                // 3. Global Scene Orientation
                mesh.rotation.x = -Math.PI / 2; // Flat on the XZ plane
                mesh.userData = { name: labelDiv.textContent };
                
                this.scene.add(mesh);
            }
        });
    }
}