export interface ReportConfig {
  parcel_id: string;
  simulation_id?: string;
  include_topography: boolean;
  include_slopes: boolean;
  include_rainfall: boolean;
  include_scs_cn: boolean;
  include_rational: boolean;
  include_risk_maps: boolean;
  format: 'pdf' | 'excel';
}
