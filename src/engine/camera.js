import * as THREE from 'three';

export class Camera {
    constructor(rendererElement) {
        const aspect = window.innerWidth / window.innerHeight;
        this.instance = new THREE.PerspectiveCamera(45, aspect, 0.1, 1000);
        
        // Starting position: High up, angled down
        this.instance.position.set(0, 100, 100);
        this.instance.lookAt(0, 0, 0);
        
        this.target = new THREE.Vector3(0, 0, 0);
        this.zoomLevel = 30;
    }

    update() {
        // Smoothly follow the target (panning)
        this.instance.lookAt(this.target);
    }
}