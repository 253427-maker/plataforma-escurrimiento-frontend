import React, { useState, useEffect } from 'react';
import { useAppStore } from '../../shared/store/useAppStore';
import { api } from '../../shared/api/client';
import { SoilCropData, SoilTexture, PermeabilityClass, SurfaceCondition, AgriculturalPractice } from '../../shared/types/parcel';
import { MetadataBadge } from '../../shared/components/MetadataBadge';
import { LoadingSpinner } from '../../shared/components/LoadingSpinner';
import {
  Layers,
  Save,
  CheckCircle2,
  Info,
  History,
  Sprout,
  Activity,
} from 'lucide-react';

// Soil Texture Hydrologic Soil Group mapping
// A: arenoso (alta infiltración > 25 mm/h)
// B: franco (moderada infiltración 10-25 mm/h)
// C: limoso / franco-arcilloso (infiltración lenta 3-10 mm/h)
// D: arcilloso (infiltración muy lenta < 3 mm/h)
const TEXTURE_INFO: Record<SoilTexture, { group: string; defaultInf: number; desc: string }> = {
  arenoso: { group: 'Grupo A (Arena profunda, loess agregado)', defaultInf: 30.0, desc: 'Alta capacidad de infiltración, baja escorrentía superficial.' },
  franco: { group: 'Grupo B (Textura moderadamente fina a gruesa)', defaultInf: 18.0, desc: 'Capacidad de infiltración moderada a buena.' },
  limoso: { group: 'Grupo C (Suelos con capas que impiden descenso)', defaultInf: 7.5, desc: 'Infiltración lenta con alto potencial de escurrimiento.' },
  arcilloso: { group: 'Grupo D (Arcillas plásticas pesadas)', defaultInf: 2.0, desc: 'Muy baja infiltración, máxima escorrentía superficial.' },
};

export const SoilsPage: React.FC = () => {
  const { activeParcel } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);

  const [texture, setTexture] = useState<SoilTexture>('franco');
  const [infiltration, setInfiltration] = useState(18.5);
  const [permeability, setPermeability] = useState<PermeabilityClass>('moderada');
  const [cropType, setCropType] = useState('Maíz de temporal');
  const [vegetationCover, setVegetationCover] = useState(65);
  const [surfaceCondition, setSurfaceCondition] = useState<SurfaceCondition>('cultivo en hileras');
  const [practice, setPractice] = useState<AgriculturalPractice>('curvas a nivel');
  const [curveNumber, setCurveNumber] = useState(74);

  useEffect(() => {
    if (!activeParcel) return;
    setLoading(true);
    api.getSoilCrops(activeParcel.id)
      .then((data) => {
        if (data) {
          setTexture(data.texture);
          setInfiltration(data.infiltration_capacity_mm_h);
          setPermeability(data.permeability_class);
          setCropType(data.crop_type);
          setVegetationCover(data.vegetation_cover_pct);
          setSurfaceCondition(data.surface_condition);
          setPractice(data.agricultural_practice);
          setCurveNumber(data.curve_number_cn);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [activeParcel]);

  // Recalculate CN dynamically based on SCS-CN Tables (RF-03.8, RF-06)
  const recalculateCN = (tex: SoilTexture, cov: number, prac: AgriculturalPractice) => {
    let baseCN = 75;
    if (tex === 'arenoso') baseCN = 60;
    if (tex === 'franco') baseCN = 74;
    if (tex === 'limoso') baseCN = 82;
    if (tex === 'arcilloso') baseCN = 88;

    // Prácticas conservacionistas reducen el CN
    if (prac === 'terrazas') baseCN -= 6;
    if (prac === 'curvas a nivel') baseCN -= 3;
    if (prac === 'sin labranza') baseCN -= 4;

    // Alta cobertura vegetal reduce escorrentía
    if (cov > 70) baseCN -= 3;
    else if (cov < 30) baseCN += 4;

    return Math.max(30, Math.min(98, baseCN));
  };

  const handleTextureChange = (newTexture: SoilTexture) => {
    setTexture(newTexture);
    setInfiltration(TEXTURE_INFO[newTexture].defaultInf);
    setCurveNumber(recalculateCN(newTexture, vegetationCover, practice));
  };

  const handlePracticeChange = (newPractice: AgriculturalPractice) => {
    setPractice(newPractice);
    setCurveNumber(recalculateCN(texture, vegetationCover, newPractice));
  };

  const handleCoverChange = (val: number) => {
    setVegetationCover(val);
    setCurveNumber(recalculateCN(texture, val, practice));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeParcel) return;
    setLoading(true);

    try {
      await api.saveSoilCrops(activeParcel.id, {
        texture,
        infiltration_capacity_mm_h: Number(infiltration),
        permeability_class: permeability,
        crop_type: cropType,
        vegetation_cover_pct: Number(vegetationCover),
        surface_condition: surfaceCondition,
        agricultural_practice: practice,
        curve_number_cn: Number(curveNumber),
      });
      setSuccessMsg(true);
      setTimeout(() => setSuccessMsg(false), 4000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!activeParcel) {
    return (
      <div className="p-12 bg-white rounded-xl border border-slate-200 text-center text-slate-500 text-sm">
        Por favor selecciona una parcela activa en el módulo de <strong>Gestión de Parcelas</strong> antes de configurar sus propiedades agronómicas.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-emerald-700 font-semibold text-xs tracking-wider uppercase mb-1">
            <Layers className="w-4 h-4" />
            <span>Propiedades Físicas & Agronómicas (RF-03)</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            Suelos, Infiltración y Manejo de Cultivos
          </h1>
          <p className="text-sm text-slate-500">
            Parcela activa:{' '}
            <span className="font-semibold text-emerald-800">{activeParcel.name}</span> ({activeParcel.area_ha} ha).
          </p>
        </div>

        <MetadataBadge metadata={{ type: 'MEDIDO', source: 'Parámetros edafológicos de campo' }} showDetails />
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center gap-3 text-sm animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>
            <strong>Propiedades agronómicas actualizadas con éxito (RF-03.9):</strong> El Número de Curva calibrado ({curveNumber}) ha sido guardado en el historial de la parcela.
          </span>
        </div>
      )}

      {/* Main Form */}
      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Soil & Texture */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-sm border-b pb-2">
            <Layers className="w-4 h-4 text-emerald-600" />
            <span>Características del Suelo (RF-03.1 a RF-03.4)</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Textura del Suelo (RF-03.2)
            </label>
            <select
              value={texture}
              onChange={(e) => handleTextureChange(e.target.value as SoilTexture)}
              className="w-full text-xs p-2.5 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-emerald-500 font-medium"
            >
              <option value="arenoso">Arenoso (Infiltración rápida)</option>
              <option value="franco">Franco (Equilibrado / Ideal agrícola)</option>
              <option value="limoso">Limoso (Partículas medias)</option>
              <option value="arcilloso">Arcilloso (Pesado / Baja infiltración)</option>
            </select>
            <p className="text-[11px] text-slate-500 mt-1 italic">
              {TEXTURE_INFO[texture].desc}
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Capacidad de Infiltración (mm/h) (RF-03.3)
            </label>
            <input
              type="number"
              step="0.1"
              required
              value={infiltration}
              onChange={(e) => setInfiltration(Number(e.target.value))}
              className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 font-mono"
            />
            <span className="text-[10px] text-slate-400">
              Valor típico para textura {texture}: ~{TEXTURE_INFO[texture].defaultInf} mm/h.
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Clase de Permeabilidad (RF-03.4)
            </label>
            <select
              value={permeability}
              onChange={(e) => setPermeability(e.target.value as PermeabilityClass)}
              className="w-full text-xs p-2.5 border border-slate-300 rounded-lg bg-white"
            >
              <option value="alta">Alta (&gt; 20 mm/h)</option>
              <option value="moderada">Moderada (5 - 20 mm/h)</option>
              <option value="lenta">Lenta (1 - 5 mm/h)</option>
              <option value="muy lenta">Muy Lenta (&lt; 1 mm/h)</option>
            </select>
          </div>
        </div>

        {/* Middle Column: Crop & Cover */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-sm border-b pb-2">
            <Sprout className="w-4 h-4 text-emerald-600" />
            <span>Uso, Cobertura y Prácticas (RF-03.5 a RF-03.8)</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Cultivo Establecido (RF-03.5)
            </label>
            <input
              type="text"
              required
              value={cropType}
              onChange={(e) => setCropType(e.target.value)}
              placeholder="ej. Maíz de temporal, Frijol, Café"
              className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-semibold text-slate-700">
                Cobertura Vegetal (%) (RF-03.6)
              </label>
              <span className="text-xs font-bold text-emerald-700">{vegetationCover}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={vegetationCover}
              onChange={(e) => handleCoverChange(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>0% (Suelo desnudo)</span>
              <span>50% (Media)</span>
              <span>100% (Densa)</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Condición Superficial del Terreno (RF-03.7)
            </label>
            <select
              value={surfaceCondition}
              onChange={(e) => setSurfaceCondition(e.target.value as SurfaceCondition)}
              className="w-full text-xs p-2.5 border border-slate-300 rounded-lg bg-white"
            >
              <option value="cultivo en hileras">Cultivo en hileras</option>
              <option value="vegetacion densa">Vegetación densa permanente</option>
              <option value="suelo desnudo">Suelo desnudo / Barbécho</option>
              <option value="camino">Caminos y superficies compactadas</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Prácticas de Conservación Agrícola (RF-03.8)
            </label>
            <select
              value={practice}
              onChange={(e) => handlePracticeChange(e.target.value as AgriculturalPractice)}
              className="w-full text-xs p-2.5 border border-slate-300 rounded-lg bg-white"
            >
              <option value="curvas a nivel">Siembra en curvas a nivel (-3 CN)</option>
              <option value="terrazas">Bancos y terrazas de absorción (-6 CN)</option>
              <option value="sin labranza">Cero labranza / Cobertura rastrojo (-4 CN)</option>
              <option value="labranza convencional">Labranza convencional en pendiente (Sin reducción)</option>
            </select>
          </div>
        </div>

        {/* Right Column: SCS Curve Number Calibration & Summary */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-6 rounded-xl shadow-md flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm border-b border-slate-700 pb-2">
              <Activity className="w-4 h-4" />
              <span>Calibración Número de Curva SCS (CN)</span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              El parámetro CN (30 a 100) gobierna la retención potencial máxima $S$ y la lámina de escurrimiento $Q$ en el motor hidrológico del backend.
            </p>

            <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700 text-center">
              <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">
                Número de Curva Resultante (CN)
              </span>
              <span className="text-4xl font-extrabold text-emerald-400 my-1 block">
                {curveNumber}
              </span>
              <span className="text-[11px] text-slate-400">
                {curveNumber < 65 ? 'Escurrimiento Bajo (Buena Infiltración)' : curveNumber < 80 ? 'Escurrimiento Moderado' : 'Escurrimiento Alto (Poco Retentivo)'}
              </span>
            </div>

            <div className="text-[11px] text-slate-400 space-y-1">
              <div className="flex justify-between">
                <span>Grupo Hidrológico:</span>
                <span className="text-slate-200 font-mono">{TEXTURE_INFO[texture].group.split(' ')[0]} {TEXTURE_INFO[texture].group.split(' ')[1]}</span>
              </div>
              <div className="flex justify-between">
                <span>Retención Potencial $S$:</span>
                <span className="text-slate-200 font-mono">{((25400 / curveNumber) - 254).toFixed(1)} mm</span>
              </div>
              <div className="flex justify-between">
                <span>Abstracción Inicial $I_a$ ($0.2 \cdot S$):</span>
                <span className="text-slate-200 font-mono">{(0.2 * ((25400 / curveNumber) - 254)).toFixed(1)} mm</span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/40 transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>{loading ? 'Guardando...' : 'Guardar y Calibrar Terreno'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
