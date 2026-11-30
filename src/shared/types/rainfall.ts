import { ParcelMetadata } from './parcel';

export interface WeatherStation {
  id: string;
  name: string;
  code: string;
  latitude: number;
  longitude: number;
  altitude_masl: number;
  is_active: boolean;
}

export interface RainfallEvent {
  id: string;
  station_id: string;
  parcel_id?: string;
  precipitation_mm: number;
  intensity_mm_h: number;
  duration_hours: number;
  start_time: string;
  end_time: string;
  station_name?: string;
  metadata: ParcelMetadata;
}

export interface RainfallFilter {
  station_id?: string;
  parcel_id?: string;
  year?: number;
  month?: number;
  start_date?: string;
  end_date?: string;
}
