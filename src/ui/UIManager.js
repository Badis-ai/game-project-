export class UIManager {
    constructor() {
        this.container = document.getElementById('ui-layer');
        this.infoPanel = document.createElement('div');
        this.setupStyles();
        this.container.appendChild(this.infoPanel);
    }

    setupStyles() {
        this.infoPanel.style.position = 'absolute';
        this.infoPanel.style.bottom = '20px';
        this.infoPanel.style.left = '20px';
        this.infoPanel.style.padding = '15px';
        this.infoPanel.style.background = 'rgba(0, 0, 0, 0.8)';
        this.infoPanel.style.color = '#00ff00';
        this.infoPanel.style.border = '1px solid #00ff00';
        this.infoPanel.style.fontFamily = 'monospace';
        this.infoPanel.style.minWidth = '200px';
        this.infoPanel.innerHTML = 'Hover over a region';
    }

    updateHoverInfo(name) {
        if (name) {
            this.infoPanel.innerHTML = `REGION: ${name.toUpperCase()}<br>STATUS: STABLE`;
        } else {
            this.infoPanel.innerHTML = 'SELECT A REGION';
        }
    }
}