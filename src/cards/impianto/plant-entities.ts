// Le entità di Home Assistant che la scheda dell'impianto legge, con i nomi di partenza.
// Nessuna dipendenza da Lit: serve anche all'editor e alle prove.

/** Entità lette dalla scheda. Tutte facoltative: i valori predefiniti sono quelli dell'impianto di casa. */
export interface PlantEntities {
  boiler_top: string;
  boiler_bottom: string;
  solar_power: string;
  /** potenza ceduta ai termosifoni (kW): portata della pompa x (mandata - ritorno) */
  heating_power: string;
  /** termosifoni: temperature di mandata e ritorno (sonde della centralina) */
  heating_flow_temp: string;
  heating_return_temp: string;
  collector_temp: string;
  puffer: string;
  stove_state: string;
  /** stagione impostata sulla caldaia (Estate/Inverno), facoltativa */
  season?: string;
  stove_water: string;
  smoke: string;
  flame: string;
  power: string;
  water_pressure: string;
  brazier_pressure: string;
  extractor: string;
  pump: string;
  alarm: string;
  /** input_boolean acceso quando, dopo un allarme, la caldaia aspetta il ripristino dello stato di prima */
  restore_pending: string;
  /** script del ripristino dopo un allarme (dal 17/12/2026 fa azzerare l'allarme alla centralina del locale caldaia) */
  restore_script: string;
  set_boiler: string;
  set_water: string;
  /** set del puffer (schema 03): ECO STOP quando c-dx (sonda PUF.L della caldaia) ci arriva; sostituisce il «Set acqua» nella scheda quando c'è */
  set_puffer: string;
  /** curva climatica del set puffer (automazione di HA, facoltativa): interruttore, temperatura di calcolo, minima, media e vento delle 24 ore */
  curve_switch?: string;
  curve_calc?: string;
  curve_min?: string;
  curve_mean?: string;
  curve_wind?: string;
  /** delta di b-dx (PUF.H), PRT 87 (fork Agua dalla v2.8.0-hubcasale.2; prima leggeva il delta del Comfort), facoltativo */
  puffer_restart_delta?: string;
  /** soglia di c-dx (PUF.L), PRT 88 «Pedesoglia h2o tecnica» (fork Agua dalla v2.8.0-hubcasale.2), facoltativo */
  puffer_low_threshold?: string;
  /** delta di S. BOILER, PRT 86 «Delta acc. h2o sani», facoltativo (senza, il riepilogo usa 5) */
  boiler_restart_delta?: string;
  starts_today: string;
  starts_yesterday: string;
  standby_today: string;
  work_hours_today: string;
  request_heating: string;
  /** riserva di pellet (sta per finire) */
  pellet_reserve: string;
  /** pellet esaurito */
  pellet_empty: string;
  /** coperchio del serbatoio pellet aperto */
  pellet_open: string;
  /** acceso quando la pompa del collettore solare è in funzione */
  collector_pump: string;
  /** potenza (W) letta sull'alimentazione della centralina solare: con la pompa del collettore in marcia circa 32 W */
  collector_power: string;
  /** stima del consumo di pellet (kg) di oggi, della settimana e del mese */
  pellet_today: string;
  pellet_week: string;
  pellet_month: string;
  /** totale stimato del pellet consumato (kg) e riferimento del serbatoio: chili e totale stimato nel momento dell'ultimo carico o misura */
  pellet_total: string;
  pellet_ref_kg: string;
  pellet_ref_total: string;
  /** peso di un sacco (kg) */
  pellet_bag: string;
  /** temperatura misurata in ingresso alla serpentina solare dell'accumulo (fluido caldo dal collettore) */
  coil_solar_in: string;
  /** temperatura misurata in uscita dalla serpentina solare (ritorno al collettore) */
  coil_solar_out: string;
  /** pozzetti del CLESS lato caldaia (destra): coil_integ_out = b-dx, coil_integ_in = c-dx. Dal 2/12/2026 ci sono PUF.H e PUF.L della caldaia */
  coil_integ_in: string;
  coil_integ_out: string;
  /** massima prevista del collettore oggi e massima gia' raggiunta */
  panel_max: string;
  panel_max_today: string;
  /** sonda S. BOILER: lettura della caldaia oppure, senza Internet, stima dalla sonda del pozzetto */
  puffer_effective: string;
  /** CLESS: pozzetti b e c del lato riscaldamento (sinistra): b-sx = sonda del consenso della centralina, c-sx libero (PUF.H e PUF.L della caldaia sono a destra dal 2/12/2026) */
  puffer_left_b: string;
  puffer_left_c: string;
  /** la sonda su cui la centralina decide il consenso della pompa dei termosifoni (riquadro «Minima»): oggi in b-sx */
  consent_probe: string;
  /** blocco del puffer fatto dalla centralina: soglie (number) e stato del consenso in parole (riquadro «Minima») */
  consent_below: string;
  consent_above: string;
  consent_state: string;
  /** calore utile nel puffer (kWh sopra 40 °C, da tutte le sonde: ha-packages puffer_energia.yaml) */
  puffer_energy: string;
  /** acqua calda sanitaria, sonde sui tubi della centralina: calda miscelata verso le utenze, fredda dalla rete; prelievo in corso (riconosciuto da Node-RED) e calo dell'ultimo prelievo (ha-packages/acqua_calda_consumi.yaml) */
  dhw_hot: string;
  dhw_cold: string;
  dhw_draw: string;
  dhw_drop: string;
  /** portata (L/min, solo durante il prelievo) e potenza (kW) dell'acqua calda, da ha-packages/acqua_calda_consumi.yaml */
  dhw_flow: string;
  dhw_power: string;
  /** acqua calda di oggi (contatori giornalieri degli helper «Integrale»): kWh e litri, mostrati quando non c'e' un prelievo */
  dhw_energy_today: string;
  dhw_litres_today: string;
  /** energia di oggi del solare e dei termosifoni (kWh): si vedono al posto di 0 kW quando sono fermi */
  solar_energy_today: string;
  heating_energy_today: string;
  /** il termostato del riscaldamento (modalita', attesa del puffer) e il suo "sta scaldando" */
  thermo_mode: string;
  heat_call: string;
  /** potenza elettrica (W) assorbita dalla pompa dei termosifoni: scritta sopra il suo disegno, e dice se gira davvero */
  heating_pump_power: string;
  /** irraggiamento sul piano dei collettori: misurato dalla stazione, previsto da Open-Meteo, osservato dal satellite; nuvolosita' prevista */
  gti_station: string;
  gti_forecast: string;
  gti_satellite: string;
  cloud_forecast: string;
  /** irraggiamento orizzontale: stazione originale e corretta, stimato dall'allsky, e copertura nuvolosa dell'allsky */
  irr_station_raw: string;
  irr_station_corrected: string;
  allsky_irradiance: string;
  allsky_cloud: string;
  /** sole: libero dalle nuvole (allsky), analisi dell'allsky, sopra il terreno, elevazione del terreno e posizione del sole */
  allsky_sun_free: string;
  allsky_analysis: string;
  sun_above_horizon: string;
  horizon_elevation: string;
  sun: string;
  /** cronotermostato settimanale acceso e programma attivo adesso */
  crono_master: string;
  program_active: string;
  /** nessuno in casa (iCloud3 + Wi-Fi), spegnimento per assenza: attivo, fatto, ospiti, minuti */
  away: string;
  away_enabled: string;
  away_flag: string;
  away_guests: string;
  away_minutes: string;
  /** manutenzione: kg di pellet dall'ultima pulizia del vano cenere, avviso, limite, pulsante «Fatto» e data (ha-packages/caldaia_cenere.yaml) */
  ash_kg: string;
  ash_alert: string;
  ash_limit: string;
  ash_done: string;
  ash_last: string;
}

export const DEFAULT_ENTITIES: PlantEntities = {
  boiler_top: "sensor.boiler_solare_alto_stimato",
  boiler_bottom: "sensor.boiler_solare_basso_stimato",
  solar_power: "sensor.solare_termico_potenza",
  heating_power: "sensor.termosifoni_potenza",
  heating_flow_temp: "sensor.locale_caldaia_centralina_caldaia_termosifoni_mandata",
  heating_return_temp: "sensor.locale_caldaia_centralina_caldaia_termosifoni_ritorno",
  collector_temp: "sensor.solare_collettore",
  puffer: "sensor.casale_temperatura_boiler",
  stove_state: "sensor.casale_stato",
  season: "sensor.garage_casale_stagione",
  stove_water: "sensor.casale_temperatura_acqua",
  smoke: "sensor.casale_temperatura_fumi",
  flame: "sensor.casale_temperatura_fiamma",
  power: "sensor.casale_potenza_reale",
  water_pressure: "sensor.casale_pressione_acqua",
  brazier_pressure: "sensor.casale_pressione_braciere",
  extractor: "sensor.casale_estrattore_fumi",
  pump: "sensor.casale_pompa_acqua",
  alarm: "sensor.casale_allarme",
  restore_pending: "input_boolean.caldaia_ripristino_in_attesa",
  restore_script: "script.caldaia_ripristina_dopo_allarme",
  set_boiler: "number.casale_setpoint_boiler",
  set_water: "climate.casale_acqua",
  set_puffer: "number.garage_casale_setpoint_puffer",
  curve_switch: "input_boolean.riscaldamento_curva_climatica_del_puffer",
  curve_calc: "sensor.riscaldamento_temperatura_di_calcolo",
  curve_min: "sensor.terrazzone_temperatura_meteo_station_esterna_minima_24_ore",
  curve_mean: "sensor.terrazzone_temperatura_meteo_station_esterna_media_24_ore",
  curve_wind: "sensor.terrazzone_anemometro_vento_medio_24_ore_stazione",
  puffer_restart_delta: "sensor.garage_casale_delta_riaccensione_puffer",
  puffer_low_threshold: "sensor.garage_casale_pedesoglia_puffer",
  boiler_restart_delta: "number.garage_casale_delta_acqua_sanitaria",
  starts_today: "sensor.caldaia_accensioni_oggi",
  starts_yesterday: "sensor.caldaia_accensioni_ieri",
  standby_today: "sensor.caldaia_stand_by_oggi",
  work_hours_today: "sensor.caldaia_ore_in_lavoro_oggi",
  request_heating: "binary_sensor.caldaia_richiesta_riscaldamento",
  pellet_reserve: "binary_sensor.casale_riserva_legna",
  pellet_empty: "binary_sensor.garage_casale_pellet_vuoto",
  pellet_open: "binary_sensor.garage_casale_serbatoio_pellet_aperto",
  collector_pump: "binary_sensor.caldaia_pompa_collettore_attiva",
  collector_power: "sensor.garage_centralina_solare_pompe_potenza",
  pellet_today: "sensor.caldaia_pellet_oggi",
  pellet_week: "sensor.caldaia_pellet_settimana",
  pellet_month: "sensor.caldaia_pellet_mese",
  pellet_total: "sensor.caldaia_pellet_stimato_totale",
  pellet_ref_kg: "input_number.caldaia_pellet_kg_riferimento",
  pellet_ref_total: "input_number.caldaia_pellet_totale_riferimento",
  pellet_bag: "input_number.caldaia_pellet_sacco_kg",
  coil_solar_in: "sensor.solare_termico_solare_serpentina_ingresso",
  coil_solar_out: "sensor.solare_termico_solare_serpentina_uscita",
  coil_integ_in: "sensor.garage_casale_temperatura_puffer_bassa",
  coil_integ_out: "sensor.garage_casale_temperatura_puffer_alta",
  panel_max: "sensor.solare_pannello_massima_prevista",
  panel_max_today: "sensor.solare_pannello_massima_oggi",
  puffer_effective: "sensor.puffer_temperatura_effettiva",
  puffer_left_b: "sensor.locale_caldaia_solare_termico_puffer_minima_riscaldamento",
  consent_probe: "sensor.locale_caldaia_solare_termico_puffer_minima_riscaldamento",
  puffer_left_c: "",
  puffer_energy: "sensor.puffer_energia_utile",
  consent_below: "number.locale_caldaia_centralina_caldaia_pompa_blocco_sotto",
  consent_above: "number.locale_caldaia_centralina_caldaia_pompa_libera_sopra",
  consent_state: "sensor.locale_caldaia_centralina_caldaia_consenso_pompa_stato",
  dhw_hot: "sensor.locale_caldaia_centralina_caldaia_acs_miscelata",
  dhw_cold: "sensor.locale_caldaia_centralina_caldaia_acs_fredda",
  dhw_draw: "binary_sensor.acqua_calda_prelievo_node_red",
  dhw_drop: "sensor.acqua_calda_calo_ultimo_prelievo",
  dhw_flow: "sensor.acqua_calda_portata",
  dhw_power: "sensor.acqua_calda_potenza",
  dhw_energy_today: "sensor.acqua_calda_energia_oggi",
  dhw_litres_today: "sensor.acqua_calda_litri_oggi",
  solar_energy_today: "sensor.solare_termico_energia_giornaliera",
  heating_energy_today: "sensor.termosifoni_energia_oggi",
  thermo_mode: "sensor.termostato_riscaldamento_modalita",
  heat_call: "binary_sensor.termostato_riscaldamento_sta_scaldando",
  heating_pump_power: "sensor.pompa_riscaldamento_potenza",
  gti_station: "sensor.solare_termico_irraggiamento_sul_piano",
  gti_forecast: "sensor.open_meteo_irraggiamento_previsto_sul_piano",
  gti_satellite: "sensor.open_meteo_irraggiamento_osservato_dal_satellite",
  cloud_forecast: "sensor.open_meteo_nuvolosita",
  irr_station_raw: "sensor.esterno_e_garage_stazione_meteo_sqm_irraggiamento_solare_stimato",
  irr_station_corrected: "sensor.irraggiamento_stazione_corretto",
  allsky_irradiance: "sensor.allsky_irraggiamento_stimato",
  allsky_cloud: "sensor.allsky_copertura_equivalente",
  allsky_sun_free: "binary_sensor.allsky_sole_libero",
  allsky_analysis: "sensor.allsky_analisi",
  sun_above_horizon: "binary_sensor.sole_sopra_l_orizzonte",
  horizon_elevation: "sensor.sole_elevazione_orizzonte",
  sun: "sun.sun",
  crono_master: "switch.casale_cronotermostato_settimanale",
  program_active: "binary_sensor.caldaia_programma_attivo_ora",
  away: "binary_sensor.caldaia_nessuno_in_casa",
  away_enabled: "input_boolean.caldaia_assenza_attiva",
  away_flag: "input_boolean.caldaia_assenza_ha_spento",
  away_guests: "input_boolean.caldaia_assenza_ospiti",
  away_minutes: "input_number.caldaia_assenza_minuti",
  ash_kg: "sensor.caldaia_cenere_kg_dalla_pulizia",
  ash_alert: "binary_sensor.caldaia_cenere_da_svuotare",
  ash_limit: "input_number.caldaia_cenere_soglia_kg",
  ash_done: "input_button.caldaia_cenere_svuotata",
  ash_last: "input_datetime.caldaia_cenere_ultima_pulizia",
};
