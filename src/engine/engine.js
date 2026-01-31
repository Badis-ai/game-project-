import * as THREE from 'three';
import { Renderer } from './renderer.js';
import { Camera } from './camera.js';
import { Input } from './input.js';
import { MapLoader } from '../map/MapLoader.js';
import { UIManager } from '../ui/UIManager.js';
import { CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js';

class Engine {
    constructor() {
        this.renderer = new Renderer();
        this.scene = new THREE.Scene();
        this.camera = new Camera();
        this.ui = new UIManager();
        this.hoveredProvince = null;
        this.selectedProvince = null;
        const canvas = this.renderer.instance.domElement;
        this.input = new Input(this.camera.instance, canvas);

        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.hoveredRegion = null;

        this.labelRenderer = new CSS2DRenderer();
        this.labelRenderer.setSize(window.innerWidth, window.innerHeight);
        this.labelRenderer.domElement.style.position = 'absolute';
        this.labelRenderer.domElement.style.top = '0';
        this.labelRenderer.domElement.style.pointerEvents = 'none';
        document.body.appendChild(this.labelRenderer.domElement);

        this.init();
    }

    async init() {
        const sun = new THREE.DirectionalLight(0xffffff, 1.2);
        sun.position.set(10, 50, 10);
        this.scene.add(sun);
        this.scene.add(new THREE.AmbientLight(0x404040, 0.8));
        this.renderer.instance.domElement.addEventListener(
            'click',
            this.onClick.bind(this)
        );
        this.mapLoader = new MapLoader(this.scene);
        await this.mapLoader.load();

        window.addEventListener('resize', () => {
            this.renderer.onWindowResize(this.camera.instance);
            this.labelRenderer.setSize(window.innerWidth, window.innerHeight);
        });

        window.addEventListener('mousemove', this.onMouseMove.bind(this));

        this.start();
    }

    onMouseMove(event) {
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

        this.raycaster.setFromCamera(this.mouse, this.camera.instance);

        const intersects = this.raycaster.intersectObjects(this.scene.children, true);

        const hit = intersects.find(i => {
            let o = i.object;
            while (o) {
                if (o.userData?.province) return true;
                o = o.parent;
            }
            return false;
        });

        if (this.hoveredProvince && this.hoveredProvince !== this.selectedProvince) {
            this.hoveredProvince.mesh.material.color.set(0x228822);
        }

        if (!hit) {
            this.hoveredProvince = null;
            this.ui.updateHoverInfo(null);
            return;
        }

        let mesh = hit.object;
        while (!mesh.userData?.province) mesh = mesh.parent;

        const province = mesh.userData.province;

        this.hoveredProvince = province;

        if (province !== this.selectedProvince) {
            province.mesh.material.color.set(0x44aa44);
        }

        this.ui.updateHoverInfo(province.name, province);
    }



    start() {
        const animate = () => {
            requestAnimationFrame(animate);
            this.input.update();
            this.renderer.render(this.scene, this.camera.instance);
            this.labelRenderer.render(this.scene, this.camera.instance);
        };

        animate();
    }
    onClick() {
        if (!this.hoveredProvince) return;

        // deselect old
        if (this.selectedProvince) {
            this.selectedProvince.mesh.material.color.set(0x228822);
        }

        // select new
        this.selectedProvince = this.hoveredProvince;
        this.selectedProvince.mesh.material.color.set(0x66ff66);

        this.ui.updateSelectedInfo(this.selectedProvince.data);
    }
}



new Engine();
