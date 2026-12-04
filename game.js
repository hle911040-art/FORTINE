export const VIEW_MODES = Object.freeze({
  STRATEGIC: 'strategic',
  REGIONAL: 'regional'
});

export const SCREEN_STATES = Object.freeze({
  MAIN_MENU: 'main_menu',
  WORLD_EXPLORE: 'world_explore'
});

export const GAME_CONFIG = Object.freeze({
  version: '0.1.0-phase1',
  world: {
    width: 2400,
    height: 1600,
    centerX: 1200,
    centerY: 800
  },
  camera: {
    minZoom: 0.45,
    maxZoom: 2.35,
    regionalZoomThreshold: 1.25,
    defaultStrategicZoom: 0.68,
    defaultRegionalZoom: 1.55,
    dragThresholdPx: 10,
    panLerp: 0.24,
    zoomLerp: 0.22
  },
  render: {
    maxDevicePixelRatio: 2,
    backgroundColor: '#09111e'
  }
});

export class EventBus {
  constructor() {
    this.listeners = new Map();
  }

  on(eventName, handler) {
    if (!this.listeners.has(eventName)) {
      this.listeners.set(eventName, new Set());
    }
    this.listeners.get(eventName).add(handler);
    return () => this.off(eventName, handler);
  }

  off(eventName, handler) {
    const set = this.listeners.get(eventName);
    if (!set) return;
    set.delete(handler);
    if (set.size === 0) {
      this.listeners.delete(eventName);
    }
  }

  emit(eventName, payload) {
    const set = this.listeners.get(eventName);
    if (!set) return;
    for (const handler of set) {
      handler(payload);
    }
  }
}

export class GameState {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.state = {
      screen: SCREEN_STATES.MAIN_MENU,
      viewMode: VIEW_MODES.STRATEGIC,
      selectedCityId: null,
      selectedRegionId: null,
      selectedCountryId: null,
      camera: {
        x: GAME_CONFIG.world.centerX,
        y: GAME_CONFIG.world.centerY,
        zoom: GAME_CONFIG.camera.defaultStrategicZoom
      }
    };
  }

  getSnapshot() {
    return {
      screen: this.state.screen,
      viewMode: this.state.viewMode,
      selectedCityId: this.state.selectedCityId,
      selectedRegionId: this.state.selectedRegionId,
      selectedCountryId: this.state.selectedCountryId,
      camera: { ...this.state.camera }
    };
  }

  setScreen(screen) {
    if (this.state.screen === screen) return;
    this.state.screen = screen;
    this.eventBus.emit('state:screenChanged', { screen });
  }

  setViewMode(viewMode, options = {}) {
    if (viewMode !== VIEW_MODES.STRATEGIC && viewMode !== VIEW_MODES.REGIONAL) return;
    const changed = this.state.viewMode !== viewMode;
    this.state.viewMode = viewMode;
    if (changed || options.force) {
      this.eventBus.emit('state:viewModeChanged', {
        viewMode,
        adjustZoom: Boolean(options.adjustZoom)
      });
    }
  }

  setSelectedCity(cityId) {
    if (this.state.selectedCityId === cityId) return;
    this.state.selectedCityId = cityId;
    this.eventBus.emit('state:citySelected', { cityId });
  }

  setSelectedRegion(regionId) {
    if (this.state.selectedRegionId === regionId) return;
    this.state.selectedRegionId = regionId;
    this.eventBus.emit('state:regionSelected', { regionId });
  }

  setSelectedCountry(countryId) {
    if (this.state.selectedCountryId === countryId) return;
    this.state.selectedCountryId = countryId;
    this.eventBus.emit('state:countrySelected', { countryId });
  }

  syncCameraSnapshot(x, y, zoom) {
    this.state.camera.x = x;
    this.state.camera.y = y;
    this.state.camera.zoom = zoom;
  }
}

console.log('[Frontier Dominion]', GAME_CONFIG.version, '3-file bundle initialized.');
