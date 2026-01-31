import * as THREE from 'three';

export class Renderer {
    constructor() {
        this.instance = new THREE.WebGLRenderer({ antialias: true });
        this.instance.setPixelRatio(window.devicePixelRatio);
        this.instance.setSize(window.innerWidth, window.innerHeight);
        document.body.appendChild(this.instance.domElement);
    }

    onWindowResize(camera) {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        this.instance.setSize(window.innerWidth, window.innerHeight);
    }

    render(scene, camera) {
        this.instance.render(scene, camera);
    }
}