class HardwareAudioEngine {
  constructor() {
    this.enabled = true;
    this.ready = false;
    this.synth = null;
  }

  async unlock() {
    if (!this.enabled || typeof Tone === 'undefined') return;
    try {
      if (Tone.context.state !== 'running') await Tone.start();
      if (!this.ready) {
        this.synth = new Tone.PolySynth(Tone.Synth, {
          oscillator: { type: 'triangle' },
          envelope: { attack: 0.004, decay: 0.08, sustain: 0.01, release: 0.1 }
        }).toDestination();
        this.synth.volume.value = -12;
        this.ready = true;
      }
    } catch (e) {}
  }

  async playLock() {
    await this.unlock();
    if (!this.enabled || !this.synth) return;
    const t = Tone.now();
    this.synth.triggerAttackRelease('D5', '32n', t);
    this.synth.triggerAttackRelease('A5', '16n', t + 0.05);
  }

  async playRemove() {
    await this.unlock();
    if (!this.enabled || !this.synth) return;
    const t = Tone.now();
    this.synth.triggerAttackRelease('E4', '32n', t);
    this.synth.triggerAttackRelease('A3', '16n', t + 0.045);
  }

  async playCaseInstall() {
    await this.unlock();
    if (!this.enabled || !this.synth) return;
    const t = Tone.now();
    this.synth.triggerAttackRelease('C4', '16n', t);
    this.synth.triggerAttackRelease('E4', '16n', t + 0.07);
    this.synth.triggerAttackRelease('G4', '16n', t + 0.14);
    this.synth.triggerAttackRelease('C5', '8n', t + 0.21);
  }

  async playBootBeep(ok) {
    await this.unlock();
    if (!this.enabled || !this.synth) return;
    const t = Tone.now();
    if (ok) {
      this.synth.triggerAttackRelease('B5', '16n', t);
    } else {
      this.synth.triggerAttackRelease('F3', '16n', t);
      this.synth.triggerAttackRelease('F3', '16n', t + 0.16);
      this.synth.triggerAttackRelease('F3', '16n', t + 0.32);
    }
  }
}

// [OBSERVER]
class RigEventBus {
  constructor() {
    this.subscribers = new Map();
  }

  on(event, handler) {
    if (!this.subscribers.has(event)) this.subscribers.set(event, new Set());
    this.subscribers.get(event).add(handler);
    return () => this.subscribers.get(event)?.delete(handler);
  }

  emit(event, payload = {}) {
    const set = this.subscribers.get(event);
    if (set) {
      set.forEach(fn => {
        try { fn(payload); } catch (err) { console.error(err); }
      });
    }
  }

  trace(pattern, title, detail) {
    this.emit('PATTERN_TRACE', {
      id: `${Date.now()}-${Math.random().toString(16).slice(2, 7)}`,
      time: new Date().toLocaleTimeString('pt-BR', { hour12: false }),
      pattern,
      title,
      detail
    });
  }
}

// [FACTORY]
class HardwarePart {
  constructor(props) {
    Object.assign(this, props);
  }
}

class HardwareFactory {
  static DATABASE = {
    motherboard: [
      { id: 'mb-tuf-b550', slot: 'motherboard', brand: 'ASUS', name: 'TUF Gaming B550M-Plus', socket: 'AM4', ddr: 'DDR4', formFactor: 'mATX', price: 899, watts: 35, perf: 12, heat: 4, spec: 'AM4 • DDR4 • PCIe 4.0' },
      { id: 'mb-msi-b550', slot: 'motherboard', brand: 'MSI', name: 'MAG B550 Tomahawk', socket: 'AM4', ddr: 'DDR4', formFactor: 'ATX', price: 1149, watts: 40, perf: 15, heat: 4, spec: 'AM4 • DDR4 • VRM Reforçado' },
      { id: 'mb-asrock-b660', slot: 'motherboard', brand: 'ASRock', name: 'B660M Pro RS', socket: 'LGA1700', ddr: 'DDR4', formFactor: 'mATX', price: 849, watts: 38, perf: 13, heat: 5, spec: 'LGA1700 • DDR4 • Dual M.2' },
      { id: 'mb-asus-b650', slot: 'motherboard', brand: 'ASUS', name: 'ROG Strix B650E-F Gaming', socket: 'AM5', ddr: 'DDR5', formFactor: 'ATX', price: 1990, watts: 48, perf: 18, heat: 5, spec: 'AM5 • DDR5 • PCIe 5.0' },
      { id: 'mb-giga-x670', slot: 'motherboard', brand: 'Gigabyte', name: 'X670 AORUS Elite AX', socket: 'AM5', ddr: 'DDR5', formFactor: 'ATX', price: 2390, watts: 52, perf: 21, heat: 6, spec: 'AM5 • DDR5 • 16+2+2 Fases' },
      { id: 'mb-msi-b760', slot: 'motherboard', brand: 'MSI', name: 'PRO B760M-A WiFi', socket: 'LGA1700', ddr: 'DDR5', formFactor: 'mATX', price: 1290, watts: 42, perf: 16, heat: 5, spec: 'LGA1700 • DDR5 • Wi-Fi 6E' },
      { id: 'mb-asus-z790', slot: 'motherboard', brand: 'ASUS', name: 'ROG Maximus Z790 Hero', socket: 'LGA1700', ddr: 'DDR5', formFactor: 'ATX', price: 4290, watts: 60, perf: 25, heat: 7, spec: 'LGA1700 • DDR5 • Flagship' }
    ],
    cpu: [
      { id: 'cpu-5600', slot: 'cpu', brand: 'AMD', name: 'Ryzen 5 5600', socket: 'AM4', price: 849, watts: 65, perf: 68, heat: 16, spec: '6C/12T • 4.4 GHz • AM4' },
      { id: 'cpu-5700x3d', slot: 'cpu', brand: 'AMD', name: 'Ryzen 7 5700X3D', socket: 'AM4', price: 1590, watts: 105, perf: 86, heat: 24, spec: '8C/16T • 96MB 3D V-Cache' },
      { id: 'cpu-5800x3d', slot: 'cpu', brand: 'AMD', name: 'Ryzen 7 5800X3D', socket: 'AM4', price: 2090, watts: 105, perf: 90, heat: 26, spec: '8C/16T • 4.5 GHz • AM4' },
      { id: 'cpu-5900x', slot: 'cpu', brand: 'AMD', name: 'Ryzen 9 5900X', socket: 'AM4', price: 2190, watts: 125, perf: 89, heat: 29, spec: '12C/24T • 4.8 GHz • AM4' },
      { id: 'cpu-7600x', slot: 'cpu', brand: 'AMD', name: 'Ryzen 5 7600X', socket: 'AM5', price: 1490, watts: 105, perf: 84, heat: 23, spec: '6C/12T • 5.3 GHz • AM5' },
      { id: 'cpu-7800x3d', slot: 'cpu', brand: 'AMD', name: 'Ryzen 7 7800X3D', socket: 'AM5', price: 2790, watts: 120, perf: 104, heat: 26, spec: '8C/16T • 3D V-Cache AM5' },
      { id: 'cpu-9800x3d', slot: 'cpu', brand: 'AMD', name: 'Ryzen 7 9800X3D', socket: 'AM5', price: 3490, watts: 120, perf: 114, heat: 27, spec: '8C/16T • Zen 5 3D V-Cache' },
      { id: 'cpu-7950x', slot: 'cpu', brand: 'AMD', name: 'Ryzen 9 7950X', socket: 'AM5', price: 3790, watts: 170, perf: 110, heat: 36, spec: '16C/32T • 5.7 GHz • Render' },
      { id: 'cpu-13600k', slot: 'cpu', brand: 'Intel', name: 'Core i5-13600K', socket: 'LGA1700', price: 1790, watts: 150, perf: 91, heat: 30, spec: '14 Núcleos • 5.1 GHz • LGA1700' },
      { id: 'cpu-14600k', slot: 'cpu', brand: 'Intel', name: 'Core i5-14600K', socket: 'LGA1700', price: 2090, watts: 160, perf: 96, heat: 32, spec: '14 Núcleos • 5.3 GHz • LGA1700' },
      { id: 'cpu-14700k', slot: 'cpu', brand: 'Intel', name: 'Core i7-14700K', socket: 'LGA1700', price: 2890, watts: 210, perf: 106, heat: 39, spec: '20 Núcleos • 5.6 GHz • LGA1700' },
      { id: 'cpu-14900k', slot: 'cpu', brand: 'Intel', name: 'Core i9-14900K', socket: 'LGA1700', price: 3990, watts: 253, perf: 115, heat: 46, spec: '24 Núcleos • 6.0 GHz • LGA1700' }
    ],
    cooler: [
      { id: 'cool-hyper212', slot: 'cooler', brand: 'Cooler Master', name: 'Hyper 212 Black Edition', type: 'air', sockets: ['AM4', 'AM5', 'LGA1700'], price: 199, watts: 4, perf: 4, cooling: 22, spec: 'Air Cooler 120mm • Até 150W TDP' },
      { id: 'cool-pa120', slot: 'cooler', brand: 'Thermalright', name: 'Peerless Assassin 120 SE', type: 'air', sockets: ['AM4', 'AM5', 'LGA1700'], price: 299, watts: 6, perf: 7, cooling: 32, spec: 'Dual Tower • 6 Heatpipes' },
      { id: 'cool-ak620', slot: 'cooler', brand: 'DeepCool', name: 'AK620 Zero Dark', type: 'air', sockets: ['AM4', 'AM5', 'LGA1700'], price: 449, watts: 7, perf: 9, cooling: 36, spec: 'Dual Tower • 260W TDP' },
      { id: 'cool-nhd15', slot: 'cooler', brand: 'Noctua', name: 'NH-D15 Chromax.Black', type: 'air', sockets: ['AM4', 'AM5', 'LGA1700'], price: 790, watts: 8, perf: 11, cooling: 41, spec: 'Dual 140mm • Baixo Ruído' },
      { id: 'cool-h100i', slot: 'cooler', brand: 'Corsair', name: 'iCUE H100i Elite 240mm', type: 'aio', sockets: ['AM4', 'AM5', 'LGA1700'], price: 849, watts: 14, perf: 12, cooling: 44, spec: 'Water Cooler 240mm • ARGB' },
      { id: 'cool-kraken360', slot: 'cooler', brand: 'NZXT', name: 'Kraken Elite 360mm RGB', type: 'aio', sockets: ['AM4', 'AM5', 'LGA1700'], price: 1590, watts: 18, perf: 16, cooling: 54, spec: 'Water Cooler 360mm • LCD' }
    ],
    ram: [
      { id: 'ram-ddr4-16', slot: 'ram', brand: 'Corsair', name: 'Vengeance LPX 16GB (2x8)', ddr: 'DDR4', sticks: 2, price: 299, watts: 7, perf: 20, heat: 2, spec: 'DDR4 3200MHz • CL16' },
      { id: 'ram-ddr4-32k', slot: 'ram', brand: 'Kingston', name: 'Fury Beast 32GB (2x16)', ddr: 'DDR4', sticks: 2, price: 549, watts: 10, perf: 26, heat: 3, spec: 'DDR4 3200MHz • CL16' },
      { id: 'ram-ddr4-32c', slot: 'ram', brand: 'Corsair', name: 'Vengeance RGB Pro 32GB (4x8)', ddr: 'DDR4', sticks: 4, price: 690, watts: 13, perf: 29, heat: 4, spec: 'DDR4 3600MHz • 4 Pentes' },
      { id: 'ram-ddr5-32b', slot: 'ram', brand: 'Kingston', name: 'Fury Beast 32GB (2x16)', ddr: 'DDR5', sticks: 2, price: 790, watts: 12, perf: 34, heat: 4, spec: 'DDR5 5600MHz • CL36' },
      { id: 'ram-ddr5-32g', slot: 'ram', brand: 'G.Skill', name: 'Trident Z5 Neo RGB 32GB (2x16)', ddr: 'DDR5', sticks: 2, price: 990, watts: 14, perf: 40, heat: 4, spec: 'DDR5 6000MHz • CL30' },
      { id: 'ram-ddr5-64', slot: 'ram', brand: 'Corsair', name: 'Dominator Titanium 64GB (4x16)', ddr: 'DDR5', sticks: 4, price: 1990, watts: 20, perf: 48, heat: 6, spec: 'DDR5 6400MHz • 4 Pentes RGB' }
    ],
    gpu: [
      { id: 'gpu-4060', slot: 'gpu', brand: 'ASUS', name: 'Dual RTX 4060 OC 8GB', price: 1990, watts: 115, perf: 66, heat: 18, spec: '8GB GDDR6 • 242mm • 115W' },
      { id: 'gpu-7700xt', slot: 'gpu', brand: 'Sapphire', name: 'Pulse RX 7700 XT 12GB', price: 2890, watts: 230, perf: 82, heat: 26, spec: '12GB GDDR6 • 280mm • 230W' },
      { id: 'gpu-4070s', slot: 'gpu', brand: 'Gigabyte', name: 'RTX 4070 Super Eagle OC 12GB', price: 4190, watts: 220, perf: 95, heat: 25, spec: '12GB GDDR6X • 272mm • 220W' },
      { id: 'gpu-5070', slot: 'gpu', brand: 'MSI', name: 'RTX 5070 Gaming Trio OC 12GB', price: 4790, watts: 250, perf: 106, heat: 28, spec: '12GB GDDR7 • 325mm • 250W' },
      { id: 'gpu-7900xt', slot: 'gpu', brand: 'XFX', name: 'Speedster RX 7900 XT 20GB', price: 5290, watts: 315, perf: 112, heat: 33, spec: '20GB GDDR6 • 308mm • 315W' },
      { id: 'gpu-4080s', slot: 'gpu', brand: 'ASUS', name: 'TUF RTX 4080 Super OC 16GB', price: 7490, watts: 320, perf: 122, heat: 34, spec: '16GB GDDR6X • 348mm • 320W' },
      { id: 'gpu-5090', slot: 'gpu', brand: 'ASUS', name: 'ROG Astral RTX 5090 OC 32GB', price: 14900, watts: 575, perf: 155, heat: 48, spec: '32GB GDDR7 • 357mm • 575W' }
    ],
    storage: [
      { id: 'nvme-500', slot: 'storage', brand: 'Kingston', name: 'NV2 500GB NVMe M.2', interface: 'M.2 NVMe PCIe 4.0', capacityGb: 500, price: 259, watts: 4, perf: 8, heat: 2, spec: 'M.2 2280 NVMe • 500GB • PCIe 4.0' },
      { id: 'nvme-1tb', slot: 'storage', brand: 'WD', name: 'Black SN850X 1TB NVMe M.2', interface: 'M.2 NVMe PCIe 4.0', capacityGb: 1000, price: 549, watts: 6, perf: 14, heat: 3, spec: 'M.2 2280 NVMe • 1TB • 7300 MB/s' },
      { id: 'nvme-2tb', slot: 'storage', brand: 'Samsung', name: '990 PRO 2TB NVMe M.2', interface: 'M.2 NVMe PCIe 4.0', capacityGb: 2000, price: 980, watts: 7, perf: 18, heat: 3, spec: 'M.2 2280 NVMe • 2TB • 7450 MB/s' },
      { id: 'nvme-4tb', slot: 'storage', brand: 'Crucial', name: 'T500 4TB NVMe M.2', interface: 'M.2 NVMe PCIe 4.0', capacityGb: 4000, price: 1790, watts: 8, perf: 22, heat: 4, spec: 'M.2 2280 NVMe • 4TB • PCIe Gen4' }
    ],
    psu: [
      { id: 'psu-550', slot: 'psu', brand: 'MSI', name: 'MAG A550BN 550W', capacity: 550, price: 320, watts: 0, perf: 0, heat: 3, spec: '550W • 80 Plus Bronze' },
      { id: 'psu-650', slot: 'psu', brand: 'XPG', name: 'Core Reactor II 650W', capacity: 650, price: 540, watts: 0, perf: 0, heat: 2, spec: '650W • 80+ Gold Modular' },
      { id: 'psu-750', slot: 'psu', brand: 'Corsair', name: 'RM750e ATX 3.0 750W', capacity: 750, price: 720, watts: 0, perf: 0, heat: 2, spec: '750W • 80+ Gold • PCIe 5.0' },
      { id: 'psu-850', slot: 'psu', brand: 'MSI', name: 'MPG A850G PCIE5 850W', capacity: 850, price: 890, watts: 0, perf: 0, heat: 2, spec: '850W • 80+ Gold • 12VHPWR' },
      { id: 'psu-1000', slot: 'psu', brand: 'Seasonic', name: 'Vertex GX-1000 1000W', capacity: 1000, price: 1390, watts: 0, perf: 0, heat: 1, spec: '1000W • 80+ Gold • ATX 3.0' }
    ],
    fans: [
      { id: 'fan-base', slot: 'fans', brand: 'DeepCool', name: 'Kit 10x RGB 120mm (Fluxo Base)', count: 10, cfm: 54, db: 25, price: 240, watts: 12, perf: 2, cooling: 10, spec: '10 Fans RGB • 54 CFM • 25 dBA' },
      { id: 'fan-pro', slot: 'fans', brand: 'Corsair', name: 'Kit 10x iCUE AR120 RGB', count: 10, cfm: 86, db: 28, price: 590, watts: 18, perf: 4, cooling: 17, spec: '10 Fans RGB • 86 CFM • 28 dBA' },
      { id: 'fan-ultra', slot: 'fans', brand: 'Lian Li', name: 'Kit 10x Uni Fan SL-INF 120 RGB', count: 10, cfm: 124, db: 31, price: 1190, watts: 24, perf: 6, cooling: 25, spec: '10 Fans RGB • 124 CFM • 31 dBA' }
    ]
  };

  constructor(eventBus) {
    this.bus = eventBus;
  }

  create(slot, id) {
    const item = (HardwareFactory.DATABASE[slot] || []).find(p => p.id === id);
    if (!item) throw new Error(`Hardware não encontrado: ${slot}/${id}`);
    const instance = new HardwarePart({ ...item });
    this.bus.trace('FACTORY', `HardwareFactory.create('${slot}')`, `Instanciado ${instance.brand} ${instance.name}.`);
    return instance;
  }
}

// [DECORATOR]
class BuildCalculator {
  constructor(slots, airflowActive) {
    this.slots = slots;
    this.airflowActive = airflowActive;
  }

  compute() {
    const list = Object.values(this.slots).filter(Boolean);
    const watts = list.reduce((s, p) => s + (p.watts || 0), 0);
    const heatLoad = 26 + list.reduce((s, p) => s + (p.heat || 0), 0);
    const coolingPower = list.reduce((s, p) => s + (p.cooling || 0), 0);
    const airflowBonus = this.airflowActive ? (this.slots.fans ? Math.round(this.slots.fans.cooling * 0.35) + 3 : 3) : 0;

    const cpuPerf = this.slots.cpu ? this.slots.cpu.perf : 0;
    const gpuPerf = this.slots.gpu ? this.slots.gpu.perf : 0;
    const ramPerf = this.slots.ram ? this.slots.ram.perf : 0;
    const mbPerf = this.slots.motherboard ? this.slots.motherboard.perf : 0;
    const storagePerf = this.slots.storage ? this.slots.storage.perf : 0;

    const temperature = Math.max(26, Math.round(heatLoad - coolingPower * 0.58 - airflowBonus));
    const rawScore = Math.round(cpuPerf * 1.15 + gpuPerf * 1.35 + ramPerf * 0.65 + mbPerf * 0.4 + storagePerf * 0.25);
    const price = list.reduce((s, p) => s + (p.price || 0), 0);
    const psuCapacity = this.slots.psu ? this.slots.psu.capacity : 0;

    return { watts, temperature, cpuPerf, gpuPerf, rawScore, price, psuCapacity };
  }
}

class BuildModifierDecorator {
  constructor(wrapped) { this.wrapped = wrapped; }
  compute() { return this.wrapped.compute(); }
}

class XmpExpoDecorator extends BuildModifierDecorator {
  compute() {
    const m = super.compute();
    return { ...m, watts: m.watts + 8, temperature: m.temperature + 2, cpuPerf: Math.round(m.cpuPerf * 1.06), rawScore: Math.round(m.rawScore * 1.07) };
  }
}

class RgbFanCurveDecorator extends BuildModifierDecorator {
  compute() {
    const m = super.compute();
    return { ...m, watts: m.watts + 6, temperature: Math.max(26, m.temperature - 6) };
  }
}

class SilentEcoDecorator extends BuildModifierDecorator {
  compute() {
    const m = super.compute();
    return { ...m, watts: m.watts > 0 ? Math.max(20, Math.round(m.watts * 0.85)) : 0, temperature: Math.max(26, m.temperature - 7) };
  }
}

class SafeOverclockDecorator extends BuildModifierDecorator {
  compute() {
    const m = super.compute();
    return { ...m, watts: Math.round(m.watts * 1.16), temperature: m.temperature + 9, cpuPerf: Math.round(m.cpuPerf * 1.12), gpuPerf: Math.round(m.gpuPerf * 1.10), rawScore: Math.round(m.rawScore * 1.13) };
  }
}

const MODIFIER_PROFILES = [
  { id: 'xmp', name: 'Perfil XMP / EXPO', info: '+7% Desempenho • +8W', cls: XmpExpoDecorator },
  { id: 'fancurve', name: 'Curva de Fans ARGB', info: '-6°C Térmica • +6W', cls: RgbFanCurveDecorator },
  { id: 'silenteco', name: 'Modo Silencioso / Eco', info: '-15% Consumo • -7°C', cls: SilentEcoDecorator },
  { id: 'oc', name: 'Overclock CPU / GPU', info: '+13% Score • +16% Watts', cls: SafeOverclockDecorator }
];

// [STRATEGY]
class UsageStrategy {
  constructor(id, title, subtitle) {
    this.id = id;
    this.title = title;
    this.subtitle = subtitle;
  }
  analyze() { throw new Error('Implementar analyze()'); }
}

class BalancedStrategy extends UsageStrategy {
  constructor() { super('balanced', 'Equilibrado', 'GPU & CPU'); }
  analyze(m) {
    if (!m.cpuPerf || !m.gpuPerf) return { bottleneck: null, summary: 'Instale CPU e GPU', estFps: 0 };
    const diff = Math.abs(m.cpuPerf - m.gpuPerf * 0.9);
    const bn = Math.min(45, Math.round((diff / Math.max(m.cpuPerf, m.gpuPerf * 0.9)) * 52));
    const estFps = Math.round((m.gpuPerf * 1.15 + m.cpuPerf * 0.4) * (1 - bn / 220));
    return { bottleneck: bn, summary: bn <= 14 ? 'Equilíbrio ideal em uso geral' : 'Diferença entre CPU e GPU', estFps };
  }
}

class CompetitiveGamingStrategy extends UsageStrategy {
  constructor() { super('competitive', 'Jogos Competitivos', 'Alto FPS / IPC'); }
  analyze(m) {
    if (!m.cpuPerf || !m.gpuPerf) return { bottleneck: null, summary: 'Instale CPU e GPU', estFps: 0 };
    const targetCpu = m.cpuPerf * 1.22;
    const diff = Math.abs(targetCpu - m.gpuPerf);
    const bn = Math.min(50, Math.round((diff / Math.max(targetCpu, m.gpuPerf)) * 58));
    const estFps = Math.round((m.cpuPerf * 2.1 + m.gpuPerf * 0.85) * (1 - bn / 200));
    return { bottleneck: bn, summary: m.cpuPerf >= 90 ? 'Alta taxa de quadros estável' : 'CPU limita FPS competitivo', estFps };
  }
}

class RenderCreationStrategy extends UsageStrategy {
  constructor() { super('render', 'Render & Criação', 'Carga contínua'); }
  analyze(m) {
    if (!m.cpuPerf || !m.gpuPerf) return { bottleneck: null, summary: 'Instale CPU e GPU', estFps: 0 };
    const bn = m.temperature >= 84 ? 25 : 6;
    const estFps = Math.round((m.cpuPerf + m.gpuPerf) * 0.72);
    return { bottleneck: bn, summary: m.temperature >= 84 ? 'Alerta térmico em renderização' : 'Estável para render e criação', estFps };
  }
}

const STRATEGIES = {
  'balanced': new BalancedStrategy(),
  'competitive': new CompetitiveGamingStrategy(),
  'render': new RenderCreationStrategy()
};

// [STATE]
class RigLifecycleState {
  constructor(code, label, description) {
    this.code = code;
    this.label = label;
    this.description = description;
  }
}

class CleanWorkbenchState extends RigLifecycleState {
  constructor() {
    super('BANCADA_LIMPA', 'Bancada Limpa — Aguardando Placa-Mãe', 'Escolha uma Placa-Mãe no catálogo à esquerda para iniciar a montagem.');
  }
}

class WorkbenchAssemblyState extends RigLifecycleState {
  constructor(readyForCase) {
    super(
      'MONTAGEM_BANCADA',
      readyForCase ? 'Conjunto Pronto para o Gabinete' : 'Montagem na Bancada em Andamento',
      readyForCase
        ? 'Componentes essenciais encaixados! Clique em "Instalar no Gabinete" ou complete GPU, Fonte e Fans.'
        : 'Encaixe Processador, Cooler e Memória RAM compatíveis nos slots da placa-mãe.'
    );
  }
}

class InCaseOffState extends RigLifecycleState {
  constructor() {
    super('NO_GABINETE_DESLIGADO', 'Instalado no Gabinete (Desligado)', 'Pressione o botão físico POWER no gabinete para ligar e testar o vídeo.');
  }
}

class VideoSignalActiveState extends RigLifecycleState {
  constructor() {
    super('VIDEO_ATIVO', 'Sistema Ligado — Sinal de Vídeo Ativo', 'POST concluído com sucesso e saída de vídeo ativa no monitor.');
  }
}

class BootErrorState extends RigLifecycleState {
  constructor(reason) {
    super('FALHA_BOOT', 'Falha na Inicialização (POST)', reason);
  }
}

// [SINGLETON]
class WorkbenchStore {
  static instance = null;

  constructor(eventBus) {
    if (WorkbenchStore.instance) return WorkbenchStore.instance;
    this.bus = eventBus;

    this.slots = {
      motherboard: null,
      cpu: null,
      cooler: null,
      ram: null,
      gpu: null,
      storage: null,
      psu: null,
      fans: null
    };

    this.activeView = 'workbench';
    this.installedInCase = false;
    this.isPoweredOn = false;
    this.bootError = null;
    this.airflowTestActive = false;

    this.caseRotation = { x: 0, y: 0 };
    this.activeModifiers = new Set();
    this.strategyKey = 'balanced';
    this.lifecycleState = new CleanWorkbenchState();

    WorkbenchStore.instance = this;
  }

  static getInstance(eventBus) {
    if (!WorkbenchStore.instance) {
      WorkbenchStore.instance = new WorkbenchStore(eventBus);
    }
    return WorkbenchStore.instance;
  }

  resetAll() {
    this.slots = {
      motherboard: null,
      cpu: null,
      cooler: null,
      ram: null,
      gpu: null,
      storage: null,
      psu: null,
      fans: null
    };
    this.activeView = 'workbench';
    this.installedInCase = false;
    this.isPoweredOn = false;
    this.bootError = null;
    this.airflowTestActive = false;
    this.caseRotation = { x: 0, y: 0 };
    this.activeModifiers.clear();
    this.updateLifecycleState(true);
    this.bus.trace('SINGLETON', 'WorkbenchStore.resetAll()', 'Estado único reiniciado sem placa-mãe.');
    this.bus.emit('STATE_CHANGED', { animation: null });
  }

  checkCompatibility(slot, candidate) {
    const mb = this.slots.motherboard;

    if (slot !== 'motherboard' && !mb) {
      return { ok: false, reason: 'Instale primeiro uma Placa-Mãe na bancada.' };
    }

    if (slot === 'motherboard') {
      const conflicts = [];
      if (this.slots.cpu && this.slots.cpu.socket !== candidate.socket) {
        conflicts.push(`Processador ${this.slots.cpu.name} (${this.slots.cpu.socket})`);
      }
      if (this.slots.ram && this.slots.ram.ddr !== candidate.ddr) {
        conflicts.push(`Memória ${this.slots.ram.name} (${this.slots.ram.ddr})`);
      }
      if (conflicts.length > 0) {
        return {
          ok: false,
          reason: `Troca bloqueada: ${candidate.name} (${candidate.socket} / ${candidate.ddr}) é incompatível com ${conflicts.join(' e ')}. Remova-os primeiro.`
        };
      }
    }

    if (slot === 'cpu' && candidate.socket !== mb.socket) {
      return { ok: false, reason: `Incompatível: ${candidate.name} usa soquete ${candidate.socket}, mas a placa-mãe é ${mb.socket}.` };
    }

    if (slot === 'ram' && candidate.ddr !== mb.ddr) {
      return { ok: false, reason: `Incompatível: ${candidate.name} é ${candidate.ddr}, mas a placa-mãe suporta apenas ${mb.ddr}.` };
    }

    if (slot === 'cooler' && !candidate.sockets.includes(mb.socket)) {
      return { ok: false, reason: `Cooler ${candidate.name} não possui suporte para o soquete ${mb.socket}.` };
    }

    return { ok: true };
  }

  getCompatibleCatalog(slot) {
    const all = HardwareFactory.DATABASE[slot] || [];
    const mb = this.slots.motherboard;
    if (slot === 'motherboard') return all;
    if (!mb) return [];

    if (slot === 'cpu') return all.filter(c => c.socket === mb.socket);
    if (slot === 'ram') return all.filter(r => r.ddr === mb.ddr);
    if (slot === 'cooler') return all.filter(c => c.sockets.includes(mb.socket));
    return all;
  }

  isReadyForCase() {
    return Boolean(this.slots.motherboard && this.slots.cpu && this.slots.cooler && this.slots.ram && this.slots.storage);
  }

  getMetrics() {
    let calc = new BuildCalculator(this.slots, this.airflowTestActive);
    for (const mod of MODIFIER_PROFILES) {
      if (this.activeModifiers.has(mod.id)) {
        calc = new mod.cls(calc);
      }
    }
    const base = calc.compute();
    const strategy = STRATEGIES[this.strategyKey];
    const analysis = strategy.analyze(base);
    return { ...base, ...analysis, strategyTitle: strategy.title };
  }

  updateLifecycleState(logTrace = true) {
    const prev = this.lifecycleState.code;
    if (!this.slots.motherboard) {
      this.installedInCase = false;
      this.isPoweredOn = false;
      this.bootError = null;
      this.lifecycleState = new CleanWorkbenchState();
    } else if (!this.installedInCase) {
      this.isPoweredOn = false;
      this.bootError = null;
      this.lifecycleState = new WorkbenchAssemblyState(this.isReadyForCase());
    } else if (this.bootError) {
      this.lifecycleState = new BootErrorState(this.bootError);
    } else if (this.isPoweredOn) {
      this.lifecycleState = new VideoSignalActiveState();
    } else {
      this.lifecycleState = new InCaseOffState();
    }

    if (logTrace && prev !== this.lifecycleState.code) {
      this.bus.trace('STATE', `Estado: ${prev} → ${this.lifecycleState.code}`, this.lifecycleState.description);
    }
  }

  setPart(slot, part, animationMeta = null) {
    this.slots[slot] = part;
    if (this.isPoweredOn) {
      this.isPoweredOn = false;
      this.bootError = null;
    }
    if (!this.isReadyForCase()) {
      this.installedInCase = false;
    }
    this.updateLifecycleState(true);
    this.bus.emit('STATE_CHANGED', { animation: animationMeta });
  }

  installIntoCase() {
    if (!this.isReadyForCase()) return;
    this.installedInCase = true;
    this.activeView = 'case';
    this.isPoweredOn = false;
    this.bootError = null;
    this.updateLifecycleState(true);
    this.bus.emit('STATE_CHANGED', { animation: null, caseMounted: true });
  }

  setView(viewName) {
    this.activeView = viewName;
    this.bus.emit('STATE_CHANGED', { animation: null });
  }

  toggleAirflowTest() {
    this.airflowTestActive = !this.airflowTestActive;
    this.bus.emit('STATE_CHANGED', { animation: null });
  }

  setModifier(id, enabled) {
    if (enabled) this.activeModifiers.add(id);
    else this.activeModifiers.delete(id);
    const profile = MODIFIER_PROFILES.find(t => t.id === id);
    this.bus.trace('DECORATOR', `${enabled ? 'Aplicado' : 'Removido'}: ${profile.name}`, profile.info);
    this.bus.emit('STATE_CHANGED', { animation: null });
  }

  setStrategy(key) {
    this.strategyKey = key;
    const st = STRATEGIES[key];
    this.bus.trace('STRATEGY', `Estratégia: ${st.title}`, st.subtitle);
    this.bus.emit('STATE_CHANGED', { animation: null });
  }
}

// [COMMAND]
class EquipPartCommand {
  constructor(store, factory, slot, partId) {
    this.store = store;
    this.factory = factory;
    this.slot = slot;
    this.partId = partId;
    this.prevPart = null;
    this.nextPart = null;
  }

  execute() {
    this.prevPart = this.store.slots[this.slot];
    this.nextPart = this.factory.create(this.slot, this.partId);
    this.store.setPart(this.slot, this.nextPart, {
      slot: this.slot,
      type: this.prevPart ? 'swap' : 'install',
      oldPart: this.prevPart,
      newPart: this.nextPart
    });
  }

  undo() {
    this.store.setPart(this.slot, this.prevPart, {
      slot: this.slot,
      type: this.prevPart ? 'swap' : 'remove',
      oldPart: this.nextPart,
      newPart: this.prevPart
    });
  }

  label() {
    return this.prevPart
      ? `Trocar ${this.slot.toUpperCase()}: ${this.prevPart.name} → ${this.nextPart.name}`
      : `Encaixar ${this.slot.toUpperCase()}: ${this.nextPart.name}`;
  }
}

class UnequipPartCommand {
  constructor(store, slot) {
    this.store = store;
    this.slot = slot;
    this.removedPart = null;
  }

  execute() {
    this.removedPart = this.store.slots[this.slot];
    if (!this.removedPart) return;
    this.store.setPart(this.slot, null, {
      slot: this.slot,
      type: 'remove',
      oldPart: this.removedPart,
      newPart: null
    });
  }

  undo() {
    if (!this.removedPart) return;
    this.store.setPart(this.slot, this.removedPart, {
      slot: this.slot,
      type: 'install',
      oldPart: null,
      newPart: this.removedPart
    });
  }

  label() {
    return `Remover ${this.slot.toUpperCase()}: ${this.removedPart?.name || ''}`;
  }
}

class ToggleModifierCommand {
  constructor(store, modId) {
    this.store = store;
    this.modId = modId;
    this.wasActive = store.activeModifiers.has(modId);
  }

  execute() { this.store.setModifier(this.modId, !this.wasActive); }
  undo() { this.store.setModifier(this.modId, this.wasActive); }

  label() {
    const p = MODIFIER_PROFILES.find(t => t.id === this.modId);
    return `${!this.wasActive ? 'Ativar' : 'Desativar'} ${p?.name}`;
  }
}

class CommandHistory {
  constructor(eventBus) {
    this.bus = eventBus;
    this.undoStack = [];
    this.redoStack = [];
  }

  run(cmd) {
    cmd.execute();
    this.undoStack.push(cmd);
    this.redoStack = [];
    this.bus.trace('COMMAND', 'Ação registrada', `${cmd.label()} (Pilha: ${this.undoStack.length}).`);
    this.bus.emit('HISTORY_UPDATED', this.counts());
  }

  undo() {
    const cmd = this.undoStack.pop();
    if (!cmd) return;
    cmd.undo();
    this.redoStack.push(cmd);
    this.bus.trace('COMMAND', 'Desfazer (Undo)', `Revertido: ${cmd.label()}.`);
    this.bus.emit('HISTORY_UPDATED', this.counts());
  }

  redo() {
    const cmd = this.redoStack.pop();
    if (!cmd) return;
    cmd.execute();
    this.undoStack.push(cmd);
    this.bus.trace('COMMAND', 'Refazer (Redo)', `Reaplicado: ${cmd.label()}.`);
    this.bus.emit('HISTORY_UPDATED', this.counts());
  }

  clear() {
    this.undoStack = [];
    this.redoStack = [];
    this.bus.emit('HISTORY_UPDATED', this.counts());
  }

  counts() {
    return { undo: this.undoStack.length, redo: this.redoStack.length };
  }
}

// [FACADE]
class SystemBootFacade {
  constructor(store, eventBus, audioEngine) {
    this.store = store;
    this.bus = eventBus;
    this.audio = audioEngine;
  }

  async pressCasePowerButton() {
    this.bus.trace('FACADE', 'SystemBootFacade.pressCasePowerButton()', 'Verificando energia, POST e saída de vídeo.');

    if (this.store.isPoweredOn) {
      this.store.isPoweredOn = false;
      this.store.bootError = null;
      this.store.updateLifecycleState(true);
      await this.audio.playRemove();
      this.bus.emit('STATE_CHANGED', { animation: null });
      return;
    }

    const m = this.store.getMetrics();
    const s = this.store.slots;
    let failReason = null;

    if (!s.psu) {
      failReason = 'Sem energia: Instale uma Fonte (PSU) para energizar o gabinete.';
    } else if (m.watts > m.psuCapacity) {
      failReason = `Sobrecarga na fonte: Consumo (${m.watts}W) excede a capacidade (${m.psuCapacity}W).`;
    } else if (!s.cpu || !s.cooler || !s.ram) {
      failReason = 'Falha no POST: Verifique se CPU, Cooler e Memória RAM estão encaixados.';
    } else if (!s.storage) {
      failReason = 'Falha de boot: Instale um SSD NVMe M.2 na placa-mãe para iniciar o sistema.';
    } else if (!s.gpu) {
      failReason = 'Sem sinal de vídeo: Instale uma Placa de Vídeo (GPU) no slot PCIe x16.';
    } else if (m.temperature >= 92) {
      failReason = `Proteção térmica: Temperatura crítica (${m.temperature}°C). Melhore o cooler ou airflow.`;
    }

    if (failReason) {
      this.store.isPoweredOn = false;
      this.store.bootError = failReason;
      this.store.updateLifecycleState(true);
      await this.audio.playBootBeep(false);
      this.bus.emit('STATE_CHANGED', { animation: null });
      return;
    }

    this.store.bootError = null;
    this.store.isPoweredOn = true;
    this.store.updateLifecycleState(true);
    await this.audio.playBootBeep(true);
    this.bus.emit('STATE_CHANGED', { animation: null });
  }
}

// [DEPENDENCY INJECTION]
class RigForgeApp {
  constructor({ store, factory, eventBus, commandHistory, bootFacade, audioEngine }) {
    this.store = store;
    this.factory = factory;
    this.bus = eventBus;
    this.history = commandHistory;
    this.bootFacade = bootFacade;
    this.audio = audioEngine;

    this.selectedCategory = 'motherboard';
    this.inspectorLogs = [];
    this.inspectorFilter = 'ALL';
    this.isAnimating = false;

    this.three = {
      scene: null,
      camera: null,
      renderer: null,
      caseRoot: null,
      partsGroup: null,
      airflowGroup: null,
      rotors: [],
      airflowParticles: [],
      rgbLight: null,
      animFrameId: null
    };

    this.benchThree = {
      scene: null,
      camera: null,
      renderer: null,
      rigGroup: null,
      partsGroup: null,
      slotMeshes: {},
      gpuRotors: [],
      animFrameId: null,
      activeAnim: null
    };
  }

  init() {
    this.bus.trace('DEPENDENCY INJECTION', 'RigForgeApp inicializado', 'Dependências injetadas com sucesso.');
    this.bindGlobalEvents();
    this.initThreeCaseScene();
    this.initThreeBenchScene();
    this.setupCase3DDrag();
    this.store.updateLifecycleState(false);
    this.renderAll();
  }

  showCompatibilityAlert(message) {
    const bar = document.getElementById('compat-alert-bar');
    document.getElementById('compat-alert-text').textContent = message;
    bar.classList.remove('hidden');
  }

  hideCompatibilityAlert() {
    document.getElementById('compat-alert-bar').classList.add('hidden');
  }

  equipComponent(slot, id) {
    if (this.isAnimating) return;
    const candidate = (HardwareFactory.DATABASE[slot] || []).find(p => p.id === id);
    if (!candidate) return;

    const check = this.store.checkCompatibility(slot, candidate);
    if (!check.ok) {
      this.showCompatibilityAlert(check.reason);
      this.audio.playRemove();
      return;
    }

    this.hideCompatibilityAlert();
    this.history.run(new EquipPartCommand(this.store, this.factory, slot, id));

    if (slot === 'motherboard' && !this.store.slots.cpu) {
      this.selectedCategory = 'cpu';
      this.renderCatalog();
    }
  }

  unequipComponent(slot) {
    if (this.isAnimating) return;
    const part = this.store.slots[slot];
    if (!part) return;

    if (slot === 'motherboard') {
      const attached = ['cpu', 'cooler', 'ram', 'storage', 'gpu'].filter(k => Boolean(this.store.slots[k]));
      if (attached.length > 0) {
        this.showCompatibilityAlert('Remova primeiro os componentes encaixados na Placa-Mãe (CPU, Cooler, RAM, NVMe ou GPU) antes de retirá-la.');
        return;
      }
    }

    this.hideCompatibilityAlert();
    this.history.run(new UnequipPartCommand(this.store, slot));
  }

  async onStateChanged({ animation, caseMounted }) {
    this.updateNavigationTabs();
    this.renderCatalog();
    this.renderModifiers();
    this.renderStrategies();
    this.updateHUD();
    this.renderCaseView(caseMounted);
    this.renderDeskView();

    if (animation && animation.slot && this.store.activeView === 'workbench') {
      await this.animateWorkbenchSlot(animation);
    } else {
      this.renderWorkbenchView();
    }
  }

  updateNavigationTabs() {
    const view = this.store.activeView;
    const tabWb = document.getElementById('tab-workbench');
    const tabCase = document.getElementById('tab-case');
    const tabDesk = document.getElementById('tab-desk');

    const activeCls = 'px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 bg-violet-500/20 text-violet-200 border border-violet-400/45';
    const idleCls = 'px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 text-slate-400 hover:text-slate-200';

    tabWb.className = view === 'workbench' ? activeCls : idleCls;
    tabCase.className = view === 'case' ? activeCls : idleCls;
    tabDesk.className = view === 'desk' ? activeCls : idleCls;

    document.getElementById('view-workbench').className = view === 'workbench' ? 'flex-1 flex flex-col gap-3' : 'hidden';
    document.getElementById('view-case').className = view === 'case' ? 'flex-1 flex flex-col gap-3' : 'hidden';
    document.getElementById('view-desk').className = view === 'desk' ? 'flex-1 flex flex-col gap-3' : 'hidden';

    document.getElementById('badge-case-ready').classList.toggle('hidden', !this.store.installedInCase);
    document.getElementById('badge-video-live').classList.toggle('hidden', !this.store.isPoweredOn);
  }

  initThreeCaseScene() {
    const host = document.getElementById('three-case-canvas-host');
    if (!host || typeof THREE === 'undefined' || this.three.renderer) return;

    const width = Math.max(320, host.clientWidth || 560);
    const height = Math.max(320, host.clientHeight || 360);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 8.6);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xd8b4fe, 0.95);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
    keyLight.position.set(5, 7, 8);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc084fc, 1.1);
    rimLight.position.set(-6, -3, -7);
    scene.add(rimLight);

    const rgbLight = new THREE.PointLight(0xc084fc, 1.8, 12);
    rgbLight.position.set(0, 0.35, 0.9);
    scene.add(rgbLight);

    const caseRoot = new THREE.Group();
    caseRoot.rotation.set(0.06, 0, 0);
    scene.add(caseRoot);

    const partsGroup = new THREE.Group();
    caseRoot.add(partsGroup);

    const airflowGroup = new THREE.Group();
    caseRoot.add(airflowGroup);

    const chassisMat = new THREE.MeshStandardMaterial({ color: 0x161c2b, metalness: 0.72, roughness: 0.32 });
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x0d121d, metalness: 0.65, roughness: 0.42 });
    const meshMat = new THREE.MeshStandardMaterial({ color: 0x262f45, metalness: 0.55, roughness: 0.5 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xc4b5fd,
      metalness: 0.05,
      roughness: 0.08,
      transparent: true,
      opacity: 0.22,
      depthWrite: false
    });

    const W = 4.6;
    const H = 3.8;
    const D = 2.6;
    const t = 0.12;

    const footGeo = new THREE.BoxGeometry(0.55, 0.22, 0.55);
    [[-1.75, 1.0], [1.75, 1.0], [-1.75, -1.0], [1.75, -1.0]].forEach(([fx, fz]) => {
      const foot = new THREE.Mesh(footGeo, darkMetalMat);
      foot.position.set(fx, -H / 2 - 0.11, fz);
      caseRoot.add(foot);
    });

    const baseMesh = new THREE.Mesh(new THREE.BoxGeometry(W, t, D), chassisMat);
    baseMesh.position.set(0, -H / 2 + t / 2, 0);
    caseRoot.add(baseMesh);

    const topMesh = new THREE.Mesh(new THREE.BoxGeometry(W + 0.06, t, D + 0.06), chassisMat);
    topMesh.position.set(0, H / 2 - t / 2, 0);
    caseRoot.add(topMesh);

    const topFilter = new THREE.Mesh(new THREE.BoxGeometry(W - 0.5, 0.03, D - 0.5), meshMat);
    topFilter.position.set(0, H / 2 + 0.015, 0);
    caseRoot.add(topFilter);

    const leftGlass = new THREE.Mesh(new THREE.BoxGeometry(W - 0.2, H - 0.24, 0.04), glassMat);
    leftGlass.position.set(0, 0, D / 2 - 0.02);
    caseRoot.add(leftGlass);

    const rightMeshPanel = new THREE.Mesh(new THREE.BoxGeometry(W - 0.16, H - 0.24, t), meshMat);
    rightMeshPanel.position.set(0, 0, -D / 2 + t / 2);
    caseRoot.add(rightMeshPanel);

    const ioHoleMinY = 0.24;
    const ioHoleMaxY = 1.56;
    const ioHoleMinZ = -0.34;
    const ioHoleMaxZ = 0.04;

    const psuHoleMinY = -1.68;
    const psuHoleMaxY = -0.96;
    const psuHoleMinZ = -1.16;
    const psuHoleMaxZ = -0.50;

    const wallBottomY = -H / 2 + 0.12;
    const wallTopY = H / 2 - 0.12;
    const wallMinZ = -D / 2;
    const wallMaxZ = D / 2;

    if (psuHoleMinY > wallBottomY) {
      const rearBaseStrip = new THREE.Mesh(new THREE.BoxGeometry(t, psuHoleMinY - wallBottomY, D), chassisMat);
      rearBaseStrip.position.set(-W / 2 + t / 2, (wallBottomY + psuHoleMinY) / 2, 0);
      caseRoot.add(rearBaseStrip);
    }

    const rearMidBand = new THREE.Mesh(new THREE.BoxGeometry(t, ioHoleMinY - psuHoleMaxY, D), chassisMat);
    rearMidBand.position.set(-W / 2 + t / 2, (psuHoleMaxY + ioHoleMinY) / 2, 0);
    caseRoot.add(rearMidBand);

    const rearUpper = new THREE.Mesh(new THREE.BoxGeometry(t, wallTopY - ioHoleMaxY, D), chassisMat);
    rearUpper.position.set(-W / 2 + t / 2, (ioHoleMaxY + wallTopY) / 2, 0);
    caseRoot.add(rearUpper);

    const rearIoBackStrip = new THREE.Mesh(new THREE.BoxGeometry(t, ioHoleMaxY - ioHoleMinY, ioHoleMinZ - wallMinZ), chassisMat);
    rearIoBackStrip.position.set(-W / 2 + t / 2, (ioHoleMinY + ioHoleMaxY) / 2, (wallMinZ + ioHoleMinZ) / 2);
    caseRoot.add(rearIoBackStrip);

    const rearIoFrontStrip = new THREE.Mesh(new THREE.BoxGeometry(t, ioHoleMaxY - ioHoleMinY, wallMaxZ - ioHoleMaxZ), chassisMat);
    rearIoFrontStrip.position.set(-W / 2 + t / 2, (ioHoleMinY + ioHoleMaxY) / 2, (ioHoleMaxZ + wallMaxZ) / 2);
    caseRoot.add(rearIoFrontStrip);

    const rearPsuBackStrip = new THREE.Mesh(new THREE.BoxGeometry(t, psuHoleMaxY - psuHoleMinY, psuHoleMinZ - wallMinZ), chassisMat);
    rearPsuBackStrip.position.set(-W / 2 + t / 2, (psuHoleMinY + psuHoleMaxY) / 2, (wallMinZ + psuHoleMinZ) / 2);
    caseRoot.add(rearPsuBackStrip);

    const rearPsuFrontStrip = new THREE.Mesh(new THREE.BoxGeometry(t, psuHoleMaxY - psuHoleMinY, wallMaxZ - psuHoleMaxZ), chassisMat);
    rearPsuFrontStrip.position.set(-W / 2 + t / 2, (psuHoleMinY + psuHoleMaxY) / 2, (psuHoleMaxZ + wallMaxZ) / 2);
    caseRoot.add(rearPsuFrontStrip);

    this.three.psuOpening = {
      centerY: (psuHoleMinY + psuHoleMaxY) / 2,
      centerZ: (psuHoleMinZ + psuHoleMaxZ) / 2,
      wallX: -W / 2 + t / 2
    };

    const ioPortsTray = new THREE.Mesh(new THREE.BoxGeometry(0.14, ioHoleMaxY - ioHoleMinY - 0.08, (ioHoleMaxZ - ioHoleMinZ) - 0.06), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.35 }));
    ioPortsTray.position.set(-W / 2 + t / 2, (ioHoleMinY + ioHoleMaxY) / 2, (ioHoleMinZ + ioHoleMaxZ) / 2);
    caseRoot.add(ioPortsTray);

    for (let p = 0; p < 5; p++) {
      const connector = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.14, 0.14),
        new THREE.MeshStandardMaterial({ color: 0xc084fc, metalness: 0.8, roughness: 0.25 })
      );
      connector.position.set(-W / 2 + t / 2, ioHoleMinY + 0.16 + p * 0.18, (ioHoleMinZ + ioHoleMaxZ) / 2);
      caseRoot.add(connector);
    }

    const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(0.04, H - 0.24, D * 0.65), glassMat);
    frontGlass.position.set(W / 2 - 0.02, 0, D * 0.175);
    caseRoot.add(frontGlass);

    const frontMeshCol = new THREE.Mesh(new THREE.BoxGeometry(t, H - 0.24, D * 0.35), meshMat);
    frontMeshCol.position.set(W / 2 - t / 2, 0, -D * 0.325);
    caseRoot.add(frontMeshCol);

    const dividerZ = -D * 0.15;
    const chamberDivider = new THREE.Mesh(new THREE.BoxGeometry(W - 0.16, H - 0.24, t), chassisMat);
    chamberDivider.position.set(0, 0, dividerZ);
    caseRoot.add(chamberDivider);
    this.three.dividerZ = dividerZ;
    this.three.dividerThickness = t;

    const intakeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.92 });
    const warmMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.92 });
    const exhaustMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.95 });

    const createAirflowStream = (mat) => {
      const stream = new THREE.Group();
      const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.012, 0.34, 8), mat);
      tail.rotation.z = -Math.PI / 2;
      tail.position.x = -0.17;
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 10), mat);
      head.rotation.z = -Math.PI / 2;
      head.position.x = 0.06;
      stream.add(tail, head);
      stream.visible = false;
      airflowGroup.add(stream);
      return stream;
    };

    this.three.airflowParticles = [];

    [-0.92, 0.04, 1.0].forEach((bx, colIdx) => {
      for (let k = 0; k < 3; k++) {
        this.three.airflowParticles.push({
          mesh: createAirflowStream(intakeMat),
          zone: 'bottom-intake',
          baseX: bx,
          phase: (k / 3) + colIdx * 0.11,
          speed: 0.022
        });
      }
    });

    [-0.92, 0.04, 1.0].forEach((fy, rowIdx) => {
      for (let k = 0; k < 3; k++) {
        this.three.airflowParticles.push({
          mesh: createAirflowStream(intakeMat),
          zone: 'side-intake',
          baseY: fy,
          phase: (k / 3) + rowIdx * 0.13,
          speed: 0.024
        });
      }
    });

    [-0.55, 0.25, 0.95].forEach((cy, laneIdx) => {
      for (let k = 0; k < 3; k++) {
        this.three.airflowParticles.push({
          mesh: createAirflowStream(warmMat),
          zone: 'core-dissipation',
          baseY: cy,
          phase: (k / 3) + laneIdx * 0.15,
          speed: 0.025
        });
      }
    });

    [-0.92, 0.04, 1.0].forEach((tx, colIdx) => {
      for (let k = 0; k < 2; k++) {
        this.three.airflowParticles.push({
          mesh: createAirflowStream(exhaustMat),
          zone: 'top-exhaust',
          baseX: tx,
          phase: (k / 2) + colIdx * 0.17,
          speed: 0.026
        });
      }
    });

    for (let k = 0; k < 3; k++) {
      this.three.airflowParticles.push({
        mesh: createAirflowStream(exhaustMat),
        zone: 'rear-exhaust',
        baseY: 0.72,
        phase: k / 3,
        speed: 0.028
      });
    }

    this.three.scene = scene;
    this.three.camera = camera;
    this.three.renderer = renderer;
    this.three.caseRoot = caseRoot;
    this.three.partsGroup = partsGroup;
    this.three.airflowGroup = airflowGroup;
    this.three.rgbLight = rgbLight;

    this.updateThreeCaseScene();

    window.addEventListener('resize', () => {
      if (!this.three.renderer || !this.three.camera) return;
      const w = Math.max(320, host.clientWidth || 560);
      const h = Math.max(320, host.clientHeight || 360);
      this.three.camera.aspect = w / h;
      this.three.camera.updateProjectionMatrix();
      this.three.renderer.setSize(w, h);
    });

    const animateThree = () => {
      this.three.animFrameId = requestAnimationFrame(animateThree);
      if (!this.three.renderer || !this.three.scene || !this.three.camera) return;

      const activeSpin = this.store.isPoweredOn || this.store.airflowTestActive || Boolean(this.store.slots.fans);
      const fast = this.store.activeModifiers.has('fancurve') || this.store.activeModifiers.has('oc');
      if (activeSpin) {
        const speed = fast ? 0.14 : (this.store.isPoweredOn || this.store.airflowTestActive ? 0.065 : 0.025);
        this.three.rotors.forEach(r => {
          r.rotation.z -= speed;
        });
      }

      if (this.three.rgbLight) {
        this.three.rgbLight.intensity = this.store.isPoweredOn ? 2.4 : (this.store.airflowTestActive ? 1.5 : 0.7);
      }

      const af = this.store.airflowTestActive;
      const mult = (this.store.slots.fans ? 1.25 : 0.85) * (fast ? 1.55 : 1);
      const zStream = 0.46;

      this.three.airflowParticles.forEach(pt => {
        pt.mesh.visible = af;
        if (!af) return;

        pt.phase = (pt.phase + pt.speed * mult) % 1;
        const t = pt.phase;

        if (pt.zone === 'bottom-intake') {
          pt.mesh.position.set(pt.baseX, -1.48 + t * 1.15, zStream);
          pt.mesh.rotation.set(0, 0, Math.PI / 2);
        } else if (pt.zone === 'side-intake') {
          pt.mesh.position.set(1.56 - t * 1.25, pt.baseY, zStream);
          pt.mesh.rotation.set(0, 0, Math.PI);
        } else if (pt.zone === 'core-dissipation') {
          pt.mesh.position.set(0.35 - t * 1.65, pt.baseY + Math.sin(t * Math.PI) * 0.22, zStream + 0.12);
          pt.mesh.rotation.set(0, 0, Math.PI - 0.18);
        } else if (pt.zone === 'top-exhaust') {
          pt.mesh.position.set(pt.baseX, 0.55 + t * 1.05, zStream);
          pt.mesh.rotation.set(0, 0, Math.PI / 2);
        } else if (pt.zone === 'rear-exhaust') {
          pt.mesh.position.set(-1.15 - t * 0.95, pt.baseY, zStream);
          pt.mesh.rotation.set(0, 0, Math.PI);
        }
      });

      this.three.renderer.render(this.three.scene, this.three.camera);
    };

    animateThree();
  }

  addThreeFan(parentGroup, position, rotation, rgbLit, fanScale = 0.88) {
    const fanGroup = new THREE.Group();
    fanGroup.position.set(position[0], position[1], position[2]);
    fanGroup.rotation.set(rotation[0], rotation[1], rotation[2]);
    fanGroup.scale.set(fanScale * 1.12, fanScale * 1.12, fanScale * 0.68);

    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.4 });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.76, 0.16), frameMat);
    fanGroup.add(frame);

    const ringMat = new THREE.MeshStandardMaterial({
      color: rgbLit ? 0xf0abfc : 0x334155,
      emissive: rgbLit ? 0xa855f7 : 0x000000,
      emissiveIntensity: rgbLit ? 1.35 : 0
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.032, 10, 24), ringMat);
    ring.position.z = 0.08;
    fanGroup.add(ring);

    const rotor = new THREE.Group();
    rotor.position.z = 0.08;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 16), ringMat);
    hub.rotation.x = Math.PI / 2;
    rotor.add(hub);

    const bladeGeo = new THREE.BoxGeometry(0.08, 0.24, 0.02);
    for (let i = 0; i < 6; i++) {
      const blade = new THREE.Mesh(bladeGeo, ringMat);
      const angle = (i * Math.PI) / 3;
      blade.position.set(Math.cos(angle) * 0.16, Math.sin(angle) * 0.16, 0);
      blade.rotation.z = angle + Math.PI / 2;
      rotor.add(blade);
    }

    fanGroup.add(rotor);
    this.three.rotors.push(rotor);
    parentGroup.add(fanGroup);
  }

  updateThreeCaseScene() {
    if (!this.three.partsGroup) return;

    while (this.three.partsGroup.children.length > 0) {
      this.three.partsGroup.remove(this.three.partsGroup.children[0]);
    }
    this.three.rotors = [];

    if (!this.store.installedInCase) return;

    const s = this.store.slots;
    const on = this.store.isPoweredOn;
    const g = this.three.partsGroup;

    if (!this.benchThree.rigGroup) {
      this.initThreeBenchScene();
    }

    if (this.benchThree.rigGroup) {
      const mountedBoard = this.benchThree.rigGroup.clone(true);
      const boardScale = 0.74;
      mountedBoard.scale.setScalar(boardScale);
      mountedBoard.rotation.set(Math.PI / 2, 0, 0);

      const divZ = this.three.dividerZ ?? -0.39;
      const divThick = this.three.dividerThickness ?? 0.12;
      const boardWidthX = 3.8 * boardScale;
      const boardHeightY = 3.8 * boardScale;
      const boardDepthZ = 0.45 * boardScale;

      const alignedZ = divZ + divThick / 2 + boardDepthZ / 2 - 0.14;
      const alignedX = -2.3 + boardWidthX / 2 + 0.04;
      const alignedY = 1.9 - boardHeightY / 2 - 0.08;

      mountedBoard.position.set(alignedX, alignedY, alignedZ);
      g.add(mountedBoard);
    }

    if (s.psu) {
      const psuGroup = new THREE.Group();
      const opening = this.three.psuOpening || { centerY: -1.32, centerZ: -0.65, wallX: -2.24 };
      const psuWidthX = 1.15;
      const psuHeightY = 0.56;
      const psuDepthZ = 0.62;

      const psuPosX = opening.wallX + psuWidthX / 2 + 0.04;
      psuGroup.position.set(psuPosX, opening.centerY, opening.centerZ);

      const psuBody = new THREE.Mesh(
        new THREE.BoxGeometry(psuWidthX, psuHeightY, psuDepthZ),
        new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.32 })
      );
      psuGroup.add(psuBody);

      const connectorPlateMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.5, roughness: 0.45 });
      const acSocketMat = new THREE.MeshStandardMaterial({ color: 0xc084fc, metalness: 0.8, roughness: 0.25 });
      const modularPortMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.75, roughness: 0.3 });

      const connectorPlate = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, psuHeightY * 0.78, psuDepthZ * 0.84),
        connectorPlateMat
      );
      connectorPlate.position.set(-psuWidthX / 2 - 0.02, 0, 0);
      psuGroup.add(connectorPlate);

      const acPort = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.2), acSocketMat);
      acPort.position.set(-psuWidthX / 2 - 0.04, 0.05, -0.12);
      psuGroup.add(acPort);

      const powerSwitch = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.08), modularPortMat);
      powerSwitch.position.set(-psuWidthX / 2 - 0.04, 0.05, 0.12);
      psuGroup.add(powerSwitch);

      for (let c = 0; c < 3; c++) {
        const port = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.12), modularPortMat);
        port.position.set(-psuWidthX / 2 - 0.03, -0.12, -0.14 + c * 0.14);
        psuGroup.add(port);
      }

      g.add(psuGroup);
    }

    if (s.fans) {
      const rgbLit = on || this.store.airflowTestActive;
      const divZ = this.three.dividerZ ?? -0.39;
      const divThick = this.three.dividerThickness ?? 0.12;
      const caseFanScale = 1.14;
      const fanStep = 0.85 * caseFanScale;
      const fanDepth = 0.16 * caseFanScale * 0.68;
      const frontColumnZ = divZ + divThick / 2 + fanDepth / 2 + 0.01;
      const chamberCenterZ = (divZ + divThick / 2 + 1.26) / 2;

      const frontCenterY = 0.04;
      [frontCenterY + fanStep, frontCenterY, frontCenterY - fanStep].forEach((fy) => {
        this.addThreeFan(g, [1.56, fy, frontColumnZ], [0, 0, 0], rgbLit, caseFanScale);
      });

      const rowCenterX = 0.04;
      [rowCenterX - fanStep, rowCenterX, rowCenterX + fanStep].forEach((fx) => {
        this.addThreeFan(g, [fx, -1.65, chamberCenterZ], [-Math.PI / 2, 0, 0], rgbLit, caseFanScale);
      });

      [rowCenterX - fanStep, rowCenterX, rowCenterX + fanStep].forEach((fx) => {
        this.addThreeFan(g, [fx, 1.65, chamberCenterZ], [Math.PI / 2, 0, 0], rgbLit, caseFanScale);
      });

      const leftWallInnerX = -2.3 + 0.12 + fanDepth / 2 + 0.01;
      this.addThreeFan(g, [leftWallInnerX, 0.72, chamberCenterZ], [0, Math.PI / 2, 0], rgbLit, caseFanScale);
    }

    if (this.three.caseRoot) {
      this.three.caseRoot.scale.set(0.92, 0.92, 0.92);
      setTimeout(() => {
        if (this.three.caseRoot) this.three.caseRoot.scale.set(1, 1, 1);
      }, 80);
    }
  }

  renderWorkbenchView(animatingSlot = null, animType = null) {
    const stage = document.getElementById('workbench-board-stage');
    const psuBox = document.getElementById('bench-peripheral-psu');
    const fansBox = document.getElementById('bench-peripheral-fans');
    const btnInstall = document.getElementById('btn-install-into-case');
    const statusDot = document.getElementById('bench-status-dot');
    const statusTitle = document.getElementById('bench-status-title');
    const statusSub = document.getElementById('bench-status-sub');
    const feedbackEl = document.getElementById('workbench-action-feedback');
    const quickActions = document.getElementById('bench-3d-quick-actions');
    if (!stage || !psuBox || !fansBox) return;

    const st = this.store.lifecycleState;
    const canInstall = this.store.isReadyForCase();

    if (statusTitle) statusTitle.textContent = st.label;
    if (statusSub) statusSub.textContent = st.description;
    if (feedbackEl) {
      feedbackEl.textContent = !this.store.slots.motherboard
        ? 'Selecione uma Placa-Mãe para começar'
        : (canInstall ? 'Pronto para instalar no gabinete' : 'Encaixe CPU, Cooler, RAM e NVMe');
    }
    if (statusDot) {
      statusDot.className = `w-2.5 h-2.5 rounded-full ${
        st.code === 'VIDEO_ATIVO' ? 'bg-emerald-400' :
        st.code === 'FALHA_BOOT' ? 'bg-rose-500' :
        canInstall ? 'bg-violet-400' : 'bg-amber-400'
      }`;
    }
    if (btnInstall) {
      btnInstall.disabled = !canInstall;
    }

    const mb = this.store.slots.motherboard;
    const cpu = this.store.slots.cpu;
    const cooler = this.store.slots.cooler;
    const ram = this.store.slots.ram;
    const gpu = this.store.slots.gpu;
    const storage = this.store.slots.storage;
    const psu = this.store.slots.psu;
    const fans = this.store.slots.fans;

    const getAnimCls = (slotName, defaultAnim) => {
      if (animatingSlot !== slotName) return '';
      if (animType === 'remove') return 'anim-eject';
      return defaultAnim;
    };

    if (!mb) {
      stage.innerHTML = `
        <div id="slot-motherboard" class="w-full max-w-xl min-h-[280px] rounded-2xl border-2 border-dashed border-violet-500/40 bg-slate-950/75 p-6 flex flex-col items-center justify-center text-center transition ${getAnimCls('motherboard', 'anim-snap-v')}">
          <div class="w-12 h-12 rounded-2xl bg-violet-500/15 border border-violet-400/40 flex items-center justify-center text-violet-300 mb-3">
            <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <p class="text-sm font-bold text-white">Bancada Vazia — Selecione uma Placa-Mãe</p>
          <p class="text-xs text-slate-400 mt-1 max-w-md">Ao escolher uma Placa-Mãe no catálogo, o modelo 3D genérico com VRM, soquete, slots DIMM, PCIe x16 e dissipadores aparecerá na bancada.</p>
        </div>
      `;
      if (quickActions) quickActions.innerHTML = '';
    } else {
      stage.innerHTML = `
        <div class="w-full max-w-3xl flex flex-col gap-2">
          <div class="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-950/85 border border-violet-400/45">
            <div class="flex items-center gap-2 min-w-0">
              <span class="px-2 py-0.5 rounded bg-violet-500/20 border border-violet-400/40 font-mono text-[10px] font-bold text-violet-200">${mb.socket}</span>
              <span class="px-2 py-0.5 rounded bg-fuchsia-500/15 border border-fuchsia-400/35 font-mono text-[10px] font-bold text-fuchsia-200">${mb.ddr}</span>
              <span class="font-mono text-xs font-bold text-white truncate">${mb.name}</span>
              <span class="font-mono text-[10px] text-slate-400 hidden sm:inline">• Vista Superior Fixa</span>
            </div>
            <button type="button" data-bench-remove="motherboard" class="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-[10px] font-semibold text-rose-300">
              Retirar Placa
            </button>
          </div>

          <div id="bench-3d-host" class="w-full h-[295px] rounded-2xl border border-violet-500/35 bg-[#070b14]/90 shadow-2xl overflow-hidden relative"></div>
        </div>
      `;

      if (quickActions) {
        const slotChips = [
          { key: 'cpu', label: cpu ? `CPU: ${cpu.name}` : `+ CPU (${mb.socket})`, part: cpu },
          { key: 'cooler', label: cooler ? `Cooler: ${cooler.name}` : `+ Cooler (${mb.socket})`, part: cooler },
          { key: 'ram', label: ram ? `RAM: ${ram.name}` : `+ RAM (${mb.ddr})`, part: ram },
          { key: 'storage', label: storage ? `NVMe: ${storage.name}` : '+ SSD NVMe M.2', part: storage },
          { key: 'gpu', label: gpu ? `GPU: ${gpu.name}` : '+ GPU (PCIe x16)', part: gpu }
        ];

        quickActions.innerHTML = slotChips.map(s => s.part ? `
          <div class="flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-lg text-[11px] font-mono border bg-violet-950/50 border-violet-400/55 text-violet-200">
            <span class="truncate max-w-[170px]">${s.label}</span>
            <button type="button" data-bench-remove="${s.key}" title="Remover componente"
              class="w-4 h-4 rounded hover:bg-rose-500/30 text-violet-300 hover:text-rose-200 flex items-center justify-center font-bold leading-none transition">×</button>
          </div>
        ` : `
          <button type="button" data-jump-cat="${s.key}"
            class="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-mono border bg-slate-900/90 border-slate-700/80 text-slate-300 hover:border-violet-400/60 hover:text-white transition">
            <span>${s.label}</span>
          </button>
        `).join('');
      }

      this.mountOrUpdateThreeBench(animatingSlot, animType);
    }

    psuBox.innerHTML = psu ? `
      <div id="slot-psu" class="w-full flex items-center justify-between gap-2 ${getAnimCls('psu', 'anim-slide-h')}">
        <div class="min-w-0">
          <span class="font-mono text-[9px] uppercase text-emerald-400 block">Fonte Instalada • ${psu.capacity}W</span>
          <p class="text-xs font-bold text-white truncate">${psu.brand} ${psu.name}</p>
        </div>
        <button type="button" data-bench-remove="psu" class="px-2 py-1 rounded bg-slate-900 hover:bg-rose-500/25 border border-slate-700 text-[10px] text-slate-300 hover:text-rose-200 shrink-0">
          Remover
        </button>
      </div>
    ` : `
      <div id="slot-psu" class="w-full flex items-center justify-between gap-2 cursor-pointer" data-jump-cat="psu">
        <div>
          <p class="text-xs font-semibold text-slate-300">+ Fonte de Alimentação (PSU)</p>
          <p class="text-[10px] text-slate-500">Suporta o consumo total da build</p>
        </div>
        <span class="font-mono text-[10px] text-violet-300">Watts</span>
      </div>
    `;

    fansBox.innerHTML = fans ? `
      <div id="slot-fans" class="w-full flex items-center justify-between gap-2 ${getAnimCls('fans', 'anim-slide-h')}">
        <div class="min-w-0">
          <span class="font-mono text-[9px] uppercase text-violet-300 block">Ventoinhas RGB • ${fans.cfm} CFM</span>
          <p class="text-xs font-bold text-white truncate">${fans.brand} ${fans.name}</p>
        </div>
        <button type="button" data-bench-remove="fans" class="px-2 py-1 rounded bg-slate-900 hover:bg-rose-500/25 border border-slate-700 text-[10px] text-slate-300 hover:text-rose-200 shrink-0">
          Remover
        </button>
      </div>
    ` : `
      <div id="slot-fans" class="w-full flex items-center justify-between gap-2 cursor-pointer" data-jump-cat="fans">
        <div>
          <p class="text-xs font-semibold text-slate-300">+ Kit de 10 Ventoinhas RGB</p>
          <p class="text-[10px] text-slate-500">Melhora o fluxo de ar no gabinete</p>
        </div>
        <span class="font-mono text-[10px] text-fuchsia-300">10x RGB</span>
      </div>
    `;

    document.querySelectorAll('[data-bench-remove]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.unequipComponent(btn.dataset.benchRemove);
      });
    });

    document.querySelectorAll('[data-jump-cat]').forEach(el => {
      el.addEventListener('click', () => {
        this.selectedCategory = el.dataset.jumpCat;
        this.renderCatalog();
      });
    });
  }

  initThreeBenchScene() {
    if (typeof THREE === 'undefined' || this.benchThree.renderer) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 2.2, 0.1, 100);
    camera.position.set(0, 8.2, 0.001);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;

    const ambient = new THREE.AmbientLight(0xe2e8f0, 0.95);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(2, 8, 2);
    scene.add(keyLight);

    const violetRim = new THREE.PointLight(0xc084fc, 1.3, 12);
    violetRim.position.set(-2.5, 3.2, 1.5);
    scene.add(violetRim);

    const rigGroup = new THREE.Group();
    rigGroup.rotation.order = 'YXZ';
    rigGroup.rotation.x = 0;
    rigGroup.rotation.y = 0;
    rigGroup.position.set(-0.22, 0, 0);
    scene.add(rigGroup);

    const pcbMat = new THREE.MeshStandardMaterial({ color: 0x161922, metalness: 0.45, roughness: 0.48 });
    const heatsinkMat = new THREE.MeshStandardMaterial({ color: 0x262c3a, metalness: 0.78, roughness: 0.28 });
    const accentMat = new THREE.MeshStandardMaterial({ color: 0x8b5cf6, metalness: 0.55, roughness: 0.35 });
    const silverMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.22 });
    const slotDarkMat = new THREE.MeshStandardMaterial({ color: 0x0b0e14, metalness: 0.3, roughness: 0.6 });

    const pcbBoard = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.09, 3.8), pcbMat);
    pcbBoard.position.set(0.14, 0, 0);
    rigGroup.add(pcbBoard);

    const ioShroud = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 1.85), heatsinkMat);
    ioShroud.position.set(-1.58, 0.28, -0.75);
    rigGroup.add(ioShroud);

    for (let i = 0; i < 5; i++) {
      const port = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.22), silverMat);
      port.position.set(-1.78, 0.26, -1.4 + i * 0.32);
      rigGroup.add(port);
    }

    const vrmTop = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.44, 0.52), heatsinkMat);
    vrmTop.position.set(-0.21, 0.24, -1.45);
    rigGroup.add(vrmTop);

    const vrmLeft = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.42, 1.15), heatsinkMat);
    vrmLeft.position.set(-1.21, 0.23, -0.45);
    rigGroup.add(vrmLeft);

    for (let f = 0; f < 5; f++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.04, 0.04), silverMat);
      fin.position.set(-0.21, 0.46, -1.62 + f * 0.085);
      rigGroup.add(fin);
    }

    const socketBase = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.08, 0.88), slotDarkMat);
    socketBase.position.set(-0.21, 0.08, -0.45);
    rigGroup.add(socketBase);

    const socketFrame = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.05, 0.96), silverMat);
    socketFrame.position.set(-0.21, 0.06, -0.45);
    rigGroup.add(socketFrame);

    for (let s = 0; s < 4; s++) {
      const dimm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 1.55), s % 2 === 1 ? accentMat : slotDarkMat);
      dimm.position.set(1.06 + s * 0.17, 0.09, -0.55);
      rigGroup.add(dimm);
    }

    const atx24 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.68), slotDarkMat);
    atx24.position.set(1.88, 0.11, -0.85);
    rigGroup.add(atx24);

    const pcieSlot = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 0.22), silverMat);
    pcieSlot.position.set(-0.31, 0.1, 0.55);
    rigGroup.add(pcieSlot);

    const m2Heatsink = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 0.34), heatsinkMat);
    m2Heatsink.position.set(-0.31, 0.1, 1.05);
    rigGroup.add(m2Heatsink);

    const chipsetBlock = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.2, 0.76), heatsinkMat);
    chipsetBlock.position.set(1.36, 0.13, 1.25);
    rigGroup.add(chipsetBlock);

    const chipsetAccent = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.22), accentMat);
    chipsetAccent.position.set(1.36, 0.24, 1.25);
    rigGroup.add(chipsetAccent);

    const partsGroup = new THREE.Group();
    rigGroup.add(partsGroup);

    this.benchThree.scene = scene;
    this.benchThree.camera = camera;
    this.benchThree.renderer = renderer;
    this.benchThree.rigGroup = rigGroup;
    this.benchThree.partsGroup = partsGroup;

    const animateBench = () => {
      this.benchThree.animFrameId = requestAnimationFrame(animateBench);
      if (this.store.activeView !== 'workbench' || !this.benchThree.renderer) return;

      const anim = this.benchThree.activeAnim;
      if (anim && anim.mesh) {
        anim.progress = Math.min(1, anim.progress + 0.055);
        const ease = 1 - Math.pow(1 - anim.progress, 3);
        if (anim.type === 'remove') {
          anim.mesh.position.y = anim.baseY + ease * 1.4;
          anim.mesh.scale.setScalar(Math.max(0.01, 1 - ease));
        } else {
          anim.mesh.position.y = anim.baseY + (1 - ease) * 1.35;
          anim.mesh.scale.setScalar(0.85 + ease * 0.15);
        }
        if (anim.progress >= 1) {
          this.benchThree.activeAnim = null;
        }
      }

      const activeSpin = this.store.isPoweredOn || this.store.airflowTestActive || Boolean(this.store.slots.gpu) || Boolean(this.store.slots.fans);
      const fast = this.store.activeModifiers.has('fancurve') || this.store.activeModifiers.has('oc');
      if (activeSpin && Array.isArray(this.benchThree.gpuRotors)) {
        const speed = fast ? 0.14 : (this.store.isPoweredOn || this.store.airflowTestActive ? 0.075 : 0.035);
        this.benchThree.gpuRotors.forEach(rotor => {
          rotor.rotation.z -= speed;
        });
      }

      this.benchThree.renderer.render(this.benchThree.scene, this.benchThree.camera);
    };

    animateBench();
  }

  mountOrUpdateThreeBench(animatingSlot = null, animType = null) {
    if (!this.benchThree.renderer) this.initThreeBenchScene();
    const host = document.getElementById('bench-3d-host');
    if (!host || !this.benchThree.renderer) return;

    if (this.benchThree.renderer.domElement.parentElement !== host) {
      host.innerHTML = '';
      host.appendChild(this.benchThree.renderer.domElement);
    }

    const w = Math.max(280, host.clientWidth || 680);
    const h = Math.max(240, host.clientHeight || 295);
    this.benchThree.camera.aspect = w / h;
    this.benchThree.camera.clearViewOffset();
    this.benchThree.camera.updateProjectionMatrix();
    this.benchThree.renderer.setSize(w, h);
    this.benchThree.camera.position.set(0, 8.6, 0.001);
    this.benchThree.camera.lookAt(0, 0, 0);
    this.benchThree.rigGroup.rotation.set(0, 0, 0);

    const pg = this.benchThree.partsGroup;
    while (pg.children.length > 0) {
      pg.remove(pg.children[0]);
    }
    this.benchThree.slotMeshes = {};
    this.benchThree.gpuRotors = [];

    const s = this.store.slots;
    const accentMat = new THREE.MeshStandardMaterial({ color: 0x8b5cf6, metalness: 0.55, roughness: 0.35 });
    const coolerFinMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.82, roughness: 0.25 });

    if (s.cpu) {
      const cpuMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 0.14, 0.54),
        new THREE.MeshStandardMaterial({ color: 0xc084fc, metalness: 0.78, roughness: 0.22 })
      );
      cpuMesh.position.set(-0.21, 0.14, -0.45);
      pg.add(cpuMesh);
      this.benchThree.slotMeshes.cpu = { mesh: cpuMesh, baseY: 0.14 };
    }

    if (s.cooler) {
      const coolerGroup = new THREE.Group();
      coolerGroup.position.set(-0.21, 0.36, -0.45);

      const towerA = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.76), coolerFinMat);
      towerA.position.set(-0.22, 0, 0);
      const towerB = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.76), coolerFinMat);
      towerB.position.set(0.22, 0, 0);
      const shroudTop = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.06, 0.8), accentMat);
      shroudTop.position.set(0, 0.22, 0);

      coolerGroup.add(towerA, towerB, shroudTop);
      pg.add(coolerGroup);
      this.benchThree.slotMeshes.cooler = { mesh: coolerGroup, baseY: 0.36 };
    }

    if (s.ram) {
      const ramGroup = new THREE.Group();
      const stickMat = new THREE.MeshStandardMaterial({
        color: 0xd946ef,
        emissive: 0x9333ea,
        emissiveIntensity: 0.65,
        metalness: 0.5,
        roughness: 0.28
      });
      const targetIndices = (s.ram.sticks || 2) >= 4 ? [0, 1, 2, 3] : [1, 3];
      targetIndices.forEach((slotIdx) => {
        const stick = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.32, 1.46), stickMat);
        stick.position.set(1.06 + slotIdx * 0.17, 0.24, -0.55);
        ramGroup.add(stick);
      });
      pg.add(ramGroup);
      this.benchThree.slotMeshes.ram = { mesh: ramGroup, baseY: 0 };
    }

    if (s.gpu) {
      const gpuGroup = new THREE.Group();
      gpuGroup.position.set(-0.31, 0.72, 0.42);

      const atsCharcoalMat = new THREE.MeshStandardMaterial({ color: 0x181c24, metalness: 0.74, roughness: 0.34 });
      const atsSlateMat = new THREE.MeshStandardMaterial({ color: 0x2c3442, metalness: 0.68, roughness: 0.38 });
      const atsAccentMat = new THREE.MeshStandardMaterial({ color: 0xc084fc, emissive: 0x7e22ce, emissiveIntensity: 0.5, metalness: 0.6, roughness: 0.28 });
      const finMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.24 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.92, roughness: 0.18 });
      const rotorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.35 });

      const pcieEdgeConnector = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.08, 0.12), goldMat);
      pcieEdgeConnector.position.set(0, -0.58, 0.14);
      gpuGroup.add(pcieEdgeConnector);

      const dropOffsetZ = 0.15;
      const bodyCenterZ = 0.26 + dropOffsetZ;
      const bodyHeightZ = 0.56;
      const bodyDepthY = 1.18;
      const bodyWidthX = 2.38;

      const heatsinkCore = new THREE.Mesh(new THREE.BoxGeometry(bodyWidthX - 0.14, bodyDepthY - 0.06, bodyHeightZ - 0.08), finMat);
      heatsinkCore.position.set(0, -0.02, bodyCenterZ);
      gpuGroup.add(heatsinkCore);

      const shroudMain = new THREE.Mesh(new THREE.BoxGeometry(bodyWidthX, bodyDepthY, bodyHeightZ), atsCharcoalMat);
      shroudMain.position.set(0, 0, bodyCenterZ);
      gpuGroup.add(shroudMain);

      const shroudTrim = new THREE.Mesh(new THREE.BoxGeometry(bodyWidthX + 0.02, 0.06, bodyHeightZ * 0.72), atsSlateMat);
      shroudTrim.position.set(0, -bodyDepthY / 2 + 0.03, bodyCenterZ);
      gpuGroup.add(shroudTrim);

      const accentStrip = new THREE.Mesh(new THREE.BoxGeometry(bodyWidthX * 0.78, 0.03, 0.04), atsAccentMat);
      accentStrip.position.set(0, -bodyDepthY / 2 - 0.01, bodyCenterZ - bodyHeightZ * 0.25);
      gpuGroup.add(accentStrip);

      const backplate = new THREE.Mesh(new THREE.BoxGeometry(bodyWidthX + 0.04, bodyDepthY + 0.04, 0.04), atsSlateMat);
      backplate.position.set(0, 0, bodyCenterZ - bodyHeightZ / 2 - 0.02);
      gpuGroup.add(backplate);

      const fanBottomZ = bodyCenterZ + bodyHeightZ / 2 + 0.015;
      [-0.72, 0, 0.72].forEach((fx) => {
        const fanSubGroup = new THREE.Group();
        fanSubGroup.position.set(fx, 0, fanBottomZ);

        const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.024, 10, 24), atsAccentMat);
        fanSubGroup.add(outerRing);

        const rotor = new THREE.Group();
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 16), rotorMat);
        hub.rotation.x = Math.PI / 2;
        rotor.add(hub);

        const bladeGeo = new THREE.BoxGeometry(0.055, 0.14, 0.014);
        for (let b = 0; b < 7; b++) {
          const blade = new THREE.Mesh(bladeGeo, rotorMat);
          const ang = (b * Math.PI * 2) / 7;
          blade.position.set(Math.cos(ang) * 0.135, Math.sin(ang) * 0.135, 0);
          blade.rotation.z = ang + Math.PI / 2;
          rotor.add(blade);
        }

        fanSubGroup.add(rotor);
        this.benchThree.gpuRotors.push(rotor);
        gpuGroup.add(fanSubGroup);
      });

      pg.add(gpuGroup);
      this.benchThree.slotMeshes.gpu = { mesh: gpuGroup, baseY: 0.72 };
    }

    if (s.storage) {
      const nvmeGroup = new THREE.Group();
      nvmeGroup.position.set(-0.31, 0.19, 1.05);

      const nvmePcb = new THREE.Mesh(
        new THREE.BoxGeometry(1.42, 0.04, 0.24),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.45, roughness: 0.4 })
      );
      const nvmeHeatsink = new THREE.Mesh(
        new THREE.BoxGeometry(1.36, 0.06, 0.2),
        new THREE.MeshStandardMaterial({ color: 0xa855f7, metalness: 0.72, roughness: 0.28 })
      );
      nvmeHeatsink.position.y = 0.045;

      const goldPins = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.03, 0.22),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.2 })
      );
      goldPins.position.set(-0.74, 0.0, 0);

      nvmeGroup.add(nvmePcb, nvmeHeatsink, goldPins);
      pg.add(nvmeGroup);
      this.benchThree.slotMeshes.storage = { mesh: nvmeGroup, baseY: 0.19 };
    }

    this.benchThree.rigGroup.position.set(0, 0, 0);
    this.benchThree.rigGroup.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(this.benchThree.rigGroup);
    const center = new THREE.Vector3();
    box.getCenter(center);
    this.benchThree.rigGroup.position.set(-center.x, 0, -center.z);

    if (animatingSlot && this.benchThree.slotMeshes[animatingSlot]) {
      this.benchThree.activeAnim = {
        mesh: this.benchThree.slotMeshes[animatingSlot].mesh,
        baseY: this.benchThree.slotMeshes[animatingSlot].baseY,
        type: animType || 'install',
        progress: 0
      };
    }

    this.benchThree.renderer.render(this.benchThree.scene, this.benchThree.camera);
  }

  setupCase3DDrag() {
    const area = document.getElementById('case-drag-area');
    if (!area) return;

    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const updateReadout = () => {
      const readout = document.getElementById('case-angle-readout');
      const degX = Math.round((this.store.caseRotation.x * 180) / Math.PI);
      const degY = Math.round((this.store.caseRotation.y * 180) / Math.PI);
      if (readout) readout.textContent = `Rotação: X ${degX}° | Y ${degY}°`;
      if (this.three.caseRoot) {
        this.three.caseRoot.rotation.x = this.store.caseRotation.x;
        this.three.caseRoot.rotation.y = this.store.caseRotation.y;
      }
    };

    area.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      this.store.caseRotation.y += dx * 0.008;
      this.store.caseRotation.x = Math.max(-0.85, Math.min(0.85, this.store.caseRotation.x + dy * 0.006));
      updateReadout();
    });

    window.addEventListener('pointerup', () => {
      dragging = false;
    });

    document.querySelectorAll('.angle-preset').forEach(btn => {
      btn.addEventListener('click', () => {
        this.store.caseRotation.x = parseFloat(btn.dataset.angleX || '0.06');
        this.store.caseRotation.y = parseFloat(btn.dataset.angleY || '0');
        updateReadout();
      });
    });

    updateReadout();
  }

  async animateWorkbenchSlot(animation) {
    this.isAnimating = true;
    this.renderWorkbenchView(animation.slot, animation.type);
    if (animation.type === 'remove') await this.audio.playRemove();
    else await this.audio.playLock();
    await new Promise(resolve => setTimeout(resolve, 260));
    this.isAnimating = false;
    this.renderWorkbenchView();
  }

  renderCaseView(justMounted = false) {
    this.updateThreeCaseScene(justMounted);

    const readout = document.getElementById('case-angle-readout');
    const degX = Math.round((this.store.caseRotation.x * 180) / Math.PI);
    const degY = Math.round((this.store.caseRotation.y * 180) / Math.PI);
    if (readout) readout.textContent = `Rotação: X ${degX}° | Y ${degY}°`;
    if (this.three.caseRoot) {
      this.three.caseRoot.rotation.x = this.store.caseRotation.x;
      this.three.caseRoot.rotation.y = this.store.caseRotation.y;
    }

    const statusLbl = document.getElementById('case-power-status-label');
    if (statusLbl) {
      statusLbl.textContent = this.store.isPoweredOn ? 'Status: Ligado (RGB Ativo)' : 'Status: Desligado';
      statusLbl.className = this.store.isPoweredOn ? 'text-emerald-400 font-semibold' : 'text-slate-400';
    }

    const fans = this.store.slots.fans;
    const afActive = this.store.airflowTestActive;
    const afBadge = document.getElementById('airflow-badge');
    const afLabel = document.getElementById('btn-test-airflow-label');
    const afFans = document.getElementById('af-fans-name');
    const afCfm = document.getElementById('af-cfm-value');
    const afDelta = document.getElementById('af-delta-temp');

    if (afBadge) {
      afBadge.textContent = afActive ? 'Simulando' : 'Inativo';
      afBadge.className = afActive
        ? 'text-[10px] font-mono px-2 py-0.5 rounded bg-violet-500/25 text-violet-200 border border-violet-400/40'
        : 'text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400';
    }
    if (afLabel) afLabel.textContent = afActive ? 'Parar Fluxo de Ar' : 'Testar Fluxo de Ar';
    if (afFans) afFans.textContent = fans ? fans.name : 'Nenhum (Passivo)';

    const cfm = fans ? fans.cfm : 14;
    const deltaTemp = fans ? (afActive ? -Math.round(fans.cooling * 0.45) : -Math.round(fans.cooling * 0.2)) : (afActive ? -3 : 0);
    if (afCfm) afCfm.textContent = `${cfm} CFM`;
    if (afDelta) afDelta.textContent = `${deltaTemp}°C`;

    if (justMounted) {
      this.audio.playCaseInstall();
    }
  }

  renderDeskView() {
    const screen = document.getElementById('desk-monitor-screen');
    const led = document.getElementById('monitor-led');
    const pcUnit = document.getElementById('desk-pc-unit');
    const summary = document.getElementById('desk-diagnostic-summary');
    const fpsEl = document.getElementById('desk-fps-estimate');
    if (!screen || !led || !pcUnit) return;

    const m = this.store.getMetrics();
    const s = this.store.slots;

    if (!this.store.installedInCase) {
      led.className = 'w-2 h-2 rounded-full bg-slate-600';
      screen.className = 'flex-1 p-4 flex flex-col items-center justify-center text-center bg-slate-950 text-slate-500';
      screen.innerHTML = `<p class="text-xs font-mono">GABINETE NÃO MONTADO</p><p class="text-[11px] mt-1">Conclua a montagem na bancada e instale no gabinete.</p>`;
    } else if (this.store.bootError) {
      led.className = 'w-2 h-2 rounded-full bg-rose-500 animate-pulse';
      screen.className = 'flex-1 p-4 flex flex-col items-center justify-center text-center bg-rose-950/40 text-rose-200';
      screen.innerHTML = `<p class="text-xs font-bold uppercase tracking-wider text-rose-400">POST / Falha de Vídeo</p><p class="text-xs mt-1.5 max-w-sm">${this.store.bootError}</p>`;
    } else if (this.store.isPoweredOn) {
      led.className = 'w-2 h-2 rounded-full bg-emerald-400';
      screen.className = 'flex-1 p-4 flex flex-col justify-between text-left bg-gradient-to-br from-violet-950/80 via-slate-950 to-fuchsia-950/60 text-white';
      screen.innerHTML = `
        <div class="flex items-center justify-between border-b border-violet-500/30 pb-1.5">
          <span class="font-mono text-[10px] text-violet-300">RIGFORGE BIOS v2.4 • SINAL DE VÍDEO ATIVO</span>
          <span class="font-mono text-[10px] text-emerald-400">OK</span>
        </div>
        <div class="my-auto space-y-1 text-xs font-mono">
          <p><span class="text-slate-400">CPU:</span> ${s.cpu?.name || '—'}</p>
          <p><span class="text-slate-400">GPU:</span> ${s.gpu?.name || '—'}</p>
          <p><span class="text-slate-400">RAM:</span> ${s.ram?.name || '—'} • ${s.motherboard?.ddr || ''}</p>
          <p><span class="text-slate-400">NVMe:</span> ${s.storage?.name || '—'}</p>
          <p><span class="text-slate-400">TEMP:</span> <span class="text-emerald-300">${m.temperature}°C</span> • <span class="text-violet-300">${m.watts}W / ${m.psuCapacity}W</span></p>
        </div>
        <div class="text-[10px] font-mono text-violet-300 flex justify-between">
          <span>Modo: ${m.strategyTitle}</span>
          <span>Score: ${m.rawScore}</span>
        </div>
      `;
    } else {
      led.className = 'w-2 h-2 rounded-full bg-amber-400';
      screen.className = 'flex-1 p-4 flex flex-col items-center justify-center text-center bg-slate-950 text-slate-400';
      screen.innerHTML = `<p class="text-xs font-mono text-amber-300/90">SEM SINAL DE VÍDEO (STAND-BY)</p><p class="text-[11px] mt-1">Pressione o botão POWER no gabinete para iniciar.</p>`;
    }

    pcUnit.innerHTML = `
      <div class="rounded-2xl border ${this.store.isPoweredOn ? 'border-violet-400/60 shadow-lg shadow-violet-500/20' : 'border-studio-border'} bg-studio-card p-4 flex flex-col items-center gap-3">
        <div class="w-full flex items-center justify-between text-[11px] font-mono">
          <span class="text-slate-400">GABINETE ATX</span>
          <span class="${this.store.isPoweredOn ? 'text-emerald-400' : 'text-slate-500'}">${this.store.isPoweredOn ? 'LIGADO' : 'DESLIGADO'}</span>
        </div>
        <div class="w-24 h-28 rounded-xl border border-slate-700 bg-slate-950 flex flex-col items-center justify-center gap-2 relative overflow-hidden">
          <div class="w-3 h-3 rounded-full ${this.store.isPoweredOn ? 'bg-violet-400 shadow-md shadow-violet-400' : 'bg-slate-700'}"></div>
          <span class="text-[9px] font-mono text-slate-400">10x RGB</span>
        </div>
        <button id="desk-physical-power-btn" type="button"
          class="w-full py-2 px-3 rounded-xl font-mono text-xs font-bold border transition active:scale-95 ${
            this.store.isPoweredOn
              ? 'bg-rose-500/15 border-rose-500/50 text-rose-200 hover:bg-rose-500/25'
              : 'bg-violet-600 border-violet-400/50 text-white hover:bg-violet-500'
          }">
          ⏻ ${this.store.isPoweredOn ? 'DESLIGAR SISTEMA' : 'PRESSIONAR POWER'}
        </button>
      </div>
    `;

    const deskBtn = document.getElementById('desk-physical-power-btn');
    if (deskBtn) {
      deskBtn.addEventListener('click', () => this.bootFacade.pressCasePowerButton());
    }

    if (summary) {
      summary.textContent = this.store.bootError
        ? this.store.bootError
        : (this.store.isPoweredOn ? m.summary : 'Pressione o botão POWER no gabinete para iniciar o boot.');
    }
    if (fpsEl) {
      fpsEl.textContent = this.store.isPoweredOn && m.estFps ? `Estimativa: ~${m.estFps} FPS (${m.strategyTitle})` : '';
    }
  }

  renderCatalog() {
    const tabsHost = document.getElementById('category-tabs');
    const listHost = document.getElementById('catalog-container');
    const badge = document.getElementById('compat-badge');
    if (!tabsHost || !listHost) return;

    const categories = [
      { key: 'motherboard', label: 'Placa' },
      { key: 'cpu', label: 'CPU' },
      { key: 'cooler', label: 'Cooler' },
      { key: 'ram', label: 'RAM' },
      { key: 'storage', label: 'NVMe' },
      { key: 'gpu', label: 'GPU' },
      { key: 'psu', label: 'Fonte' },
      { key: 'fans', label: 'Fans' }
    ];

    const mb = this.store.slots.motherboard;
    if (badge) {
      badge.textContent = mb ? `${mb.socket} • ${mb.ddr}` : 'Passo 1: Placa-Mãe';
    }

    tabsHost.innerHTML = categories.map(cat => {
      const active = this.selectedCategory === cat.key;
      const installed = Boolean(this.store.slots[cat.key]);
      return `
        <button type="button" data-cat-tab="${cat.key}"
          class="px-2 py-1.5 rounded-lg text-[11px] font-semibold border transition flex items-center justify-center gap-1 ${
            active
              ? 'bg-violet-500/20 text-violet-200 border-violet-400/50'
              : 'bg-studio-card text-slate-400 border-studio-border hover:text-slate-200'
          }">
          <span>${cat.label}</span>
          ${installed ? '<span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>' : ''}
        </button>
      `;
    }).join('');

    tabsHost.querySelectorAll('[data-cat-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.selectedCategory = btn.dataset.catTab;
        this.renderCatalog();
      });
    });

    const items = this.store.getCompatibleCatalog(this.selectedCategory);
    if (!mb && this.selectedCategory !== 'motherboard') {
      listHost.innerHTML = `
        <div class="rounded-xl border border-dashed border-slate-700 bg-slate-950/50 p-4 text-center text-xs text-slate-400">
          Selecione primeiro uma <strong class="text-violet-300">Placa-Mãe</strong> para filtrar componentes compatíveis.
        </div>
      `;
      return;
    }

    listHost.innerHTML = items.map(item => {
      const equipped = this.store.slots[item.slot]?.id === item.id;
      return `
        <div class="rounded-xl border ${equipped ? 'border-violet-400/60 bg-violet-950/25' : 'border-studio-border bg-studio-card'} p-2.5 flex items-center justify-between gap-2">
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <span class="text-[10px] font-mono text-slate-400">${item.brand}</span>
              ${item.watts ? `<span class="text-[10px] font-mono text-amber-300">• ${item.watts}W</span>` : ''}
              ${item.capacity ? `<span class="text-[10px] font-mono text-emerald-300">• ${item.capacity}W</span>` : ''}
            </div>
            <p class="text-xs font-bold text-white truncate">${item.name}</p>
            <p class="text-[10px] font-mono text-slate-400 truncate">${item.spec}</p>
          </div>
          <div class="flex flex-col items-end gap-1.5 shrink-0">
            <span class="text-xs font-mono font-bold text-emerald-300">R$ ${item.price}</span>
            <button type="button" data-equip-slot="${item.slot}" data-equip-id="${item.id}"
              class="px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                equipped
                  ? 'bg-violet-500/30 text-violet-200 border border-violet-400/50'
                  : 'bg-violet-600 hover:bg-violet-500 text-white'
              }">
              ${equipped ? 'Encaixado' : 'Encaixar'}
            </button>
          </div>
        </div>
      `;
    }).join('');

    listHost.querySelectorAll('[data-equip-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.equipComponent(btn.dataset.equipSlot, btn.dataset.equipId);
      });
    });
  }

  renderModifiers() {
    const host = document.getElementById('modifiers-container');
    if (!host) return;

    host.innerHTML = MODIFIER_PROFILES.map(mod => {
      const active = this.store.activeModifiers.has(mod.id);
      return `
        <button type="button" data-mod-id="${mod.id}"
          class="text-left rounded-xl border p-2.5 transition ${
            active
              ? 'border-fuchsia-400/60 bg-fuchsia-950/30 text-white'
              : 'border-studio-border bg-studio-card text-slate-300 hover:border-slate-600'
          }">
          <div class="flex items-center justify-between gap-1">
            <span class="text-xs font-bold truncate">${mod.name}</span>
            <span class="w-2 h-2 rounded-full ${active ? 'bg-fuchsia-400' : 'bg-slate-600'}"></span>
          </div>
          <p class="text-[10px] font-mono text-slate-400 mt-0.5">${mod.info}</p>
        </button>
      `;
    }).join('');

    host.querySelectorAll('[data-mod-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.history.run(new ToggleModifierCommand(this.store, btn.dataset.modId));
      });
    });
  }

  renderStrategies() {
    const host = document.getElementById('strategy-container');
    if (!host) return;

    host.innerHTML = Object.values(STRATEGIES).map(st => {
      const active = this.store.strategyKey === st.id;
      return `
        <button type="button" data-strategy-key="${st.id}"
          class="rounded-xl border p-2 text-left transition ${
            active
              ? 'border-amber-400/60 bg-amber-950/25 text-white'
              : 'border-studio-border bg-studio-card text-slate-400 hover:text-slate-200'
          }">
          <p class="text-[11px] font-bold truncate">${st.title}</p>
          <p class="text-[9px] font-mono text-slate-400 truncate">${st.subtitle}</p>
        </button>
      `;
    }).join('');

    host.querySelectorAll('[data-strategy-key]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.store.setStrategy(btn.dataset.strategyKey);
      });
    });
  }

  updateHUD() {
    const m = this.store.getMetrics();
    const equippedCount = Object.values(this.store.slots).filter(Boolean).length;

    const wattsEl = document.getElementById('hud-watts');
    const wattsBar = document.getElementById('hud-watts-bar');
    const wattsNote = document.getElementById('hud-watts-note');
    const cap = m.psuCapacity || 0;
    if (wattsEl) wattsEl.textContent = `${m.watts}W / ${cap}W`;
    if (wattsBar) {
      const pct = cap > 0 ? Math.min(100, Math.round((m.watts / cap) * 100)) : Math.min(100, Math.round((m.watts / 650) * 100));
      wattsBar.style.width = `${pct}%`;
      wattsBar.className = `h-full transition-all duration-300 ${cap > 0 && m.watts > cap ? 'bg-rose-500' : 'bg-violet-400'}`;
    }
    if (wattsNote) {
      wattsNote.textContent = !cap ? 'Sem fonte instalada' : (m.watts > cap ? 'Acima da capacidade!' : `${cap - m.watts}W de folga`);
    }

    const tempEl = document.getElementById('hud-temp');
    const tempBar = document.getElementById('hud-temp-bar');
    const tempNote = document.getElementById('hud-temp-note');
    if (tempEl) {
      tempEl.textContent = `${m.temperature}°C`;
      tempEl.className = `font-mono font-bold ${m.temperature >= 85 ? 'text-rose-400' : (m.temperature >= 70 ? 'text-amber-300' : 'text-emerald-400')}`;
    }
    if (tempBar) {
      tempBar.style.width = `${Math.min(100, Math.max(10, m.temperature))}%`;
      tempBar.className = `h-full transition-all duration-300 ${m.temperature >= 85 ? 'bg-rose-500' : (m.temperature >= 70 ? 'bg-amber-400' : 'bg-emerald-400')}`;
    }
    if (tempNote) tempNote.textContent = this.store.airflowTestActive ? 'Simulação de airflow ativa' : 'Estimativa sob carga';

    const bnEl = document.getElementById('hud-bottleneck');
    const bnBar = document.getElementById('hud-bottleneck-bar');
    const bnNote = document.getElementById('hud-bottleneck-note');
    if (bnEl) bnEl.textContent = m.bottleneck === null ? '—' : `${m.bottleneck}%`;
    if (bnBar) bnBar.style.width = `${m.bottleneck ? Math.min(100, m.bottleneck * 2) : 0}%`;
    if (bnNote) bnNote.textContent = `${m.strategyTitle}: ${m.summary}`;

    const priceEl = document.getElementById('hud-price');
    const priceBar = document.getElementById('hud-price-bar');
    const priceNote = document.getElementById('hud-price-note');
    if (priceEl) priceEl.textContent = `R$ ${m.price.toLocaleString('pt-BR')}`;
    if (priceBar) priceBar.style.width = `${Math.min(100, Math.round((m.price / 24000) * 100))}%`;
    if (priceNote) priceNote.textContent = `${equippedCount} / 8 componentes`;
  }

  renderInspectorLogs() {
    const list = document.getElementById('inspector-log-list');
    const countBadge = document.getElementById('inspector-event-count');
    if (countBadge) countBadge.textContent = String(this.inspectorLogs.length);
    if (!list) return;

    const filtered = this.inspectorFilter === 'ALL'
      ? this.inspectorLogs
      : this.inspectorLogs.filter(e => e.pattern === this.inspectorFilter);

    if (filtered.length === 0) {
      list.innerHTML = `
        <div class="rounded-xl border border-dashed border-slate-700/80 bg-slate-950/50 p-4 text-center text-xs text-slate-400">
          Nenhum evento registrado para este filtro ainda.
        </div>
      `;
      return;
    }

    list.innerHTML = filtered.slice(0, 60).map(entry => `
      <div class="rounded-xl bg-studio-card border border-studio-border p-2.5 text-xs">
        <div class="flex items-center justify-between gap-2 mb-1">
          <span class="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-violet-500/20 text-violet-300">${entry.pattern}</span>
          <span class="font-mono text-[10px] text-slate-500">${entry.time}</span>
        </div>
        <p class="font-semibold text-white">${entry.title}</p>
        <p class="text-[11px] text-slate-400 mt-0.5">${entry.detail}</p>
      </div>
    `).join('');
  }

  bindGlobalEvents() {
    document.getElementById('tab-workbench')?.addEventListener('click', () => this.store.setView('workbench'));
    document.getElementById('tab-case')?.addEventListener('click', () => {
      if (!this.store.isReadyForCase()) {
        this.showCompatibilityAlert('Encaixe Placa-Mãe, CPU, Cooler, Memória RAM e SSD NVMe M.2 na bancada antes de acessar o gabinete.');
        return;
      }
      if (!this.store.installedInCase) this.store.installIntoCase();
      else this.store.setView('case');
    });
    document.getElementById('tab-desk')?.addEventListener('click', () => {
      if (!this.store.installedInCase) {
        this.showCompatibilityAlert('Instale o hardware no gabinete primeiro para testar o sinal de vídeo.');
        return;
      }
      this.store.setView('desk');
    });

    document.getElementById('btn-install-into-case')?.addEventListener('click', () => {
      if (this.store.isReadyForCase()) {
        this.hideCompatibilityAlert();
        this.store.installIntoCase();
      }
    });

    document.getElementById('btn-back-to-workbench')?.addEventListener('click', () => this.store.setView('workbench'));
    document.getElementById('btn-go-to-desk')?.addEventListener('click', () => this.store.setView('desk'));
    document.getElementById('btn-desk-back-case')?.addEventListener('click', () => this.store.setView('case'));

    document.getElementById('btn-test-airflow')?.addEventListener('click', () => {
      this.store.toggleAirflowTest();
      this.audio.playLock();
    });

    document.getElementById('case-physical-power-btn')?.addEventListener('click', () => {
      this.bootFacade.pressCasePowerButton();
    });

    document.getElementById('btn-undo')?.addEventListener('click', () => this.history.undo());
    document.getElementById('btn-redo')?.addEventListener('click', () => this.history.redo());
    document.getElementById('btn-reset')?.addEventListener('click', () => {
      this.history.clear();
      this.store.resetAll();
      this.audio.playRemove();
    });

    document.getElementById('btn-sound')?.addEventListener('click', () => {
      this.audio.enabled = !this.audio.enabled;
      const icon = document.getElementById('sound-icon');
      if (icon) icon.textContent = this.audio.enabled ? '🔊' : '🔇';
    });

    document.getElementById('btn-close-alert')?.addEventListener('click', () => this.hideCompatibilityAlert());

    const drawer = document.getElementById('architecture-inspector-drawer');
    document.getElementById('btn-toggle-inspector')?.addEventListener('click', () => {
      drawer?.classList.remove('translate-x-full');
    });
    document.getElementById('btn-close-inspector')?.addEventListener('click', () => {
      drawer?.classList.add('translate-x-full');
    });

    const inspTabLive = document.getElementById('insp-tab-live');
    const inspTabMap = document.getElementById('insp-tab-map');
    const inspActiveCls = 'flex-1 py-1.5 rounded-lg text-xs font-semibold bg-violet-500/20 text-violet-200 border border-violet-400/40 transition';
    const inspIdleCls = 'flex-1 py-1.5 rounded-lg text-xs font-semibold bg-studio-card text-slate-400 border border-studio-border hover:text-white transition';

    inspTabLive?.addEventListener('click', () => {
      document.getElementById('insp-content-live')?.classList.remove('hidden');
      document.getElementById('insp-content-map')?.classList.add('hidden');
      inspTabLive.className = inspActiveCls;
      if (inspTabMap) inspTabMap.className = inspIdleCls;
    });
    inspTabMap?.addEventListener('click', () => {
      document.getElementById('insp-content-map')?.classList.remove('hidden');
      document.getElementById('insp-content-live')?.classList.add('hidden');
      inspTabMap.className = inspActiveCls;
      if (inspTabLive) inspTabLive.className = inspIdleCls;
    });

    document.getElementById('inspector-filter')?.addEventListener('change', (e) => {
      this.inspectorFilter = e.target.value;
      this.renderInspectorLogs();
    });

    document.getElementById('btn-clear-inspector')?.addEventListener('click', () => {
      this.inspectorLogs = [];
      this.renderInspectorLogs();
    });

    this.bus.on('STATE_CHANGED', (payload) => this.onStateChanged(payload));
    this.bus.on('HISTORY_UPDATED', ({ undo, redo }) => {
      const uBtn = document.getElementById('btn-undo');
      const rBtn = document.getElementById('btn-redo');
      const uCnt = document.getElementById('undo-count');
      const rCnt = document.getElementById('redo-count');
      if (uBtn) uBtn.disabled = undo === 0;
      if (rBtn) rBtn.disabled = redo === 0;
      if (uCnt) uCnt.textContent = String(undo);
      if (rCnt) rCnt.textContent = String(redo);
    });
    this.bus.on('PATTERN_TRACE', (entry) => {
      this.inspectorLogs.unshift(entry);
      this.renderInspectorLogs();
    });
  }

  renderAll() {
    this.updateNavigationTabs();
    this.renderCatalog();
    this.renderModifiers();
    this.renderStrategies();
    this.renderWorkbenchView();
    this.renderCaseView(false);
    this.renderDeskView();
    this.updateHUD();
    this.renderInspectorLogs();
  }
}

(function bootstrapRigForge() {
  const eventBus = new RigEventBus();
  const store = WorkbenchStore.getInstance(eventBus);
  const factory = new HardwareFactory(eventBus);
  const history = new CommandHistory(eventBus);
  const audioEngine = new HardwareAudioEngine();
  const bootFacade = new SystemBootFacade(store, eventBus, audioEngine);

  const app = new RigForgeApp({
    store,
    factory,
    eventBus,
    commandHistory: history,
    bootFacade,
    audioEngine
  });

  window.addEventListener('DOMContentLoaded', () => {
    app.init();
  });
})();
