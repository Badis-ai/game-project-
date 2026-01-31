import * as THREE from 'three';


export class Camera {
constructor() {
const aspect = window.innerWidth / window.innerHeight;
this.instance = new THREE.PerspectiveCamera(45, aspect, 0.1, 1000);


// Strategy-game style camera: elevated & angled
this.instance.position.set(0, 100, 100);
this.instance.lookAt(0, 0, 0);
}
}