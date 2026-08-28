import { ApiError } from '../../common/utils/ApiError';

export interface ShippingOption {
  courier: string;
  service: string;
  description: string;
  cost: number;       // in Rupiah
  estimated_days: number;
}

export interface ShippingCalculationResult {
  options: ShippingOption[];
  origin_city: string;
  destination_city: string;
  weight_grams: number;
}

// ─── Shipping Zone Table (Custom Tariff — fallback/sandbox mode) ──────────────
// PRD §6.3 — tabel tarif kustom sebagai fallback/mode sandbox
const ZONE_MAP: Record<string, string> = {
  // Zone 1: Jabodetabek
  jakarta: 'zone1', jakarta_barat: 'zone1', jakarta_timur: 'zone1', jakarta_selatan: 'zone1',
  jakarta_utara: 'zone1', jakarta_pusat: 'zone1', depok: 'zone1', bekasi: 'zone1',
  tangerang: 'zone1', bogor: 'zone1',
  // Zone 2: Jawa (non-Jabodetabek)
  bandung: 'zone2', surabaya: 'zone2', semarang: 'zone2', yogyakarta: 'zone2',
  solo: 'zone2', malang: 'zone2', cirebon: 'zone2', banyuwangi: 'zone2',
  // Zone 3: Luar Jawa (Sumatra, Kalimantan, Sulawesi, Bali, NTB)
  medan: 'zone3', palembang: 'zone3', pekanbaru: 'zone3', batam: 'zone3',
  banjarmasin: 'zone3', balikpapan: 'zone3', makassar: 'zone3', manado: 'zone3',
  bali: 'zone3', denpasar: 'zone3', mataram: 'zone3', lombok: 'zone3',
  // Zone 4: Remote (Papua, NTT, Maluku)
  jayapura: 'zone4', sorong: 'zone4', kupang: 'zone4', ambon: 'zone4',
};

// Rate per 1 kg (1000g) per zone
const ZONE_RATES: Record<string, Record<string, { cost_per_kg: number; min_cost: number; days: number }>> = {
  zone1: {
    'JNE REG': { cost_per_kg: 9000, min_cost: 9000, days: 2 },
    'JNE YES': { cost_per_kg: 16000, min_cost: 16000, days: 1 },
    'J&T EXPRESS': { cost_per_kg: 8000, min_cost: 8000, days: 2 },
    'SICEPAT BEST': { cost_per_kg: 8500, min_cost: 8500, days: 2 },
    'SICEPAT HALU': { cost_per_kg: 13000, min_cost: 13000, days: 1 },
  },
  zone2: {
    'JNE REG': { cost_per_kg: 12000, min_cost: 12000, days: 3 },
    'JNE YES': { cost_per_kg: 22000, min_cost: 22000, days: 1 },
    'J&T EXPRESS': { cost_per_kg: 11000, min_cost: 11000, days: 3 },
    'SICEPAT BEST': { cost_per_kg: 11000, min_cost: 11000, days: 3 },
    'SICEPAT HALU': { cost_per_kg: 18000, min_cost: 18000, days: 1 },
  },
  zone3: {
    'JNE REG': { cost_per_kg: 22000, min_cost: 22000, days: 5 },
    'JNE YES': { cost_per_kg: 38000, min_cost: 38000, days: 2 },
    'J&T EXPRESS': { cost_per_kg: 20000, min_cost: 20000, days: 4 },
    'SICEPAT BEST': { cost_per_kg: 20000, min_cost: 20000, days: 5 },
    'SICEPAT HALU': { cost_per_kg: 30000, min_cost: 30000, days: 2 },
  },
  zone4: {
    'JNE REG': { cost_per_kg: 38000, min_cost: 38000, days: 7 },
    'JNE YES': { cost_per_kg: 65000, min_cost: 65000, days: 3 },
    'J&T EXPRESS': { cost_per_kg: 35000, min_cost: 35000, days: 6 },
    'SICEPAT BEST': { cost_per_kg: 35000, min_cost: 35000, days: 7 },
    'SICEPAT HALU': { cost_per_kg: 55000, min_cost: 55000, days: 3 },
  },
};

export class ShippingService {
  private readonly originCity = 'jakarta';

  private normalizeCity(city: string): string {
    return city.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
  }

  private getZone(city: string): string {
    const normalized = this.normalizeCity(city);
    return ZONE_MAP[normalized] || 'zone3'; // Default zone3 for unknown cities
  }

  /**
   * Calculate shipping options for a given destination and weight.
   * PRD §6.3 — kalkulasi ongkir dinamis: berat, kota tujuan, kurir, estimasi waktu.
   */
  async calculateShipping(
    destinationCity: string,
    weightGrams: number,
    courierFilter?: string
  ): Promise<ShippingCalculationResult> {
    if (weightGrams <= 0) throw new ApiError(400, 'Weight must be greater than 0');
    if (!destinationCity?.trim()) throw new ApiError(400, 'Destination city is required');

    const zone = this.getZone(destinationCity);
    const rates = ZONE_RATES[zone];

    // Weight billing: round up to nearest 1000g (1kg)
    const weightKg = Math.ceil(weightGrams / 1000);

    const options: ShippingOption[] = [];
    for (const [serviceKey, rate] of Object.entries(rates)) {
      if (courierFilter && !serviceKey.toLowerCase().includes(courierFilter.toLowerCase())) {
        continue;
      }

      const [courier, ...serviceParts] = serviceKey.split(' ');
      const service = serviceParts.join(' ');
      const cost = Math.max(rate.min_cost, weightKg * rate.cost_per_kg);

      options.push({
        courier,
        service,
        description: `${serviceKey} — Estimasi ${rate.days} hari kerja`,
        cost,
        estimated_days: rate.days,
      });
    }

    // Sort by cost ascending
    options.sort((a, b) => a.cost - b.cost);

    return {
      options,
      origin_city: this.originCity,
      destination_city: destinationCity,
      weight_grams: weightGrams,
    };
  }

  /** Get a specific option for checkout (used internally during order creation) */
  async getShippingCost(destinationCity: string, weightGrams: number, courier: string, service: string): Promise<number> {
    const result = await this.calculateShipping(destinationCity, weightGrams);
    const option = result.options.find(
      o => o.courier.toLowerCase() === courier.toLowerCase() && o.service.toLowerCase() === service.toLowerCase()
    );
    if (!option) throw new ApiError(400, `Shipping option ${courier} ${service} not available for ${destinationCity}`);
    return option.cost;
  }
}
