"""Entità del modulo Energia: potenza, energia e costo per periodo (generale, non monitorato, ogni consumatore),
tariffa, bolletta e sovraccarico. Sono le stesse di Consumi elettrici.

Gli unique_id sono ``<voce>_energia_<generale|id del consumatore>_<suffisso>``; gli entity_id restano quelli
di prima (il trasloco sposta le voci del registro). Ogni consumatore è una sotto-voce della voce di Home Hubcasale.
"""
from __future__ import annotations

from datetime import datetime
from typing import Any

from homeassistant.components.binary_sensor import BinarySensorDeviceClass, BinarySensorEntity
from homeassistant.components.sensor import SensorDeviceClass, SensorEntity, SensorStateClass
from homeassistant.const import PERCENTAGE, UnitOfEnergy, UnitOfPower
from homeassistant.core import callback
from homeassistant.helpers.device_registry import DeviceEntryType
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity import DeviceInfo
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.util import dt as dt_util

from ...const import DOMAIN
from .const import KEY, TITLE
from .controller import ConsumiController
from .engine import METER, UNMONITORED, period_ranges

GENERAL = "generale"


def unique_id(controller: ConsumiController, key: str, suffix: str) -> str:
    """Id stabile: le entità generali (contatore, non monitorato) stanno sotto 'generale'."""
    owner = {METER: GENERAL, UNMONITORED: f"{GENERAL}_non_monitorato"}.get(key, key)
    return f"{controller.entry.entry_id}_{KEY}_{owner}_{suffix}"


def general_identifier(entry_id: str) -> str:
    return f"{entry_id}_{KEY}"


def consumer_identifier(entry_id: str, subentry_id: str) -> str:
    return f"{entry_id}_{KEY}_{subentry_id}"


class ConsumiEntity:
    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, controller: ConsumiController, key: str, suffix: str, translation_key: str | None = None) -> None:
        self.controller = controller
        self.key = key
        self._attr_unique_id = unique_id(controller, key, suffix)
        self._attr_translation_key = f"{KEY}_{translation_key or suffix}"
        self._written: Any = None
        if key in controller.consumers:
            src = controller.consumers[key]
            self._attr_device_info = DeviceInfo(
                identifiers={(DOMAIN, consumer_identifier(controller.entry.entry_id, key))}, name=f"Consumi {src.name}", manufacturer=TITLE, model="Consumatore", entry_type=DeviceEntryType.SERVICE
            )
        else:
            self._attr_device_info = DeviceInfo(
                identifiers={(DOMAIN, general_identifier(controller.entry.entry_id))}, name=TITLE, manufacturer=TITLE, model="Contatore generale", entry_type=DeviceEntryType.SERVICE
            )

    @property
    def snap(self) -> dict[str, Any]:
        return self.controller.snapshot()

    @property
    def source(self) -> dict[str, Any]:
        return self.snap["sources"][self.key]

    def _fingerprint(self) -> Any:
        """Quello che decide se riscrivere lo stato: le classi figlie restituiscono valore e attributi."""
        raise NotImplementedError

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(async_dispatcher_connect(self.hass, self.controller.signal, self._refresh))  # type: ignore[attr-defined]

    @callback
    def _refresh(self) -> None:
        current = self._fingerprint()
        if current != self._written:
            self._written = current
            self.async_write_ha_state()  # type: ignore[attr-defined]


# periodo -> (suffisso, periodo precedente, nome dell'attributo col precedente)
PERIOD_SUFFIX = {
    "today": ("oggi", "yesterday", "ieri"),
    "week": ("settimana", "last_week", "settimana_scorsa"),
    "month": ("mese", "last_month", "mese_scorso"),
    "year": ("anno", "last_year", "anno_scorso"),
}
# entità spente all'inizio: si accendono dalla pagina del dispositivo
_OFF_BY_DEFAULT = {("cost", "week"), ("cost", "year")}
SENSOR_SUFFIXES = tuple(f"{kind}_{PERIOD_SUFFIX[p][0]}" for kind in ("energia", "costo") for p in PERIOD_SUFFIX)


class PowerSensor(ConsumiEntity, SensorEntity):
    _attr_device_class = SensorDeviceClass.POWER
    _attr_native_unit_of_measurement = UnitOfPower.WATT
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_suggested_display_precision = 0

    @property
    def native_value(self) -> float | None:
        return self.source["power"]

    def _fingerprint(self) -> Any:
        return self.native_value


class PeriodSensor(ConsumiEntity, SensorEntity):
    """Energia (kWh) o costo (EUR) di un periodo; il periodo precedente è tra gli attributi."""

    _attr_state_class = SensorStateClass.TOTAL

    def __init__(self, controller: ConsumiController, key: str, kind: str, period: str, enabled: bool | None = None) -> None:
        suffix, self._previous, self._previous_name = PERIOD_SUFFIX[period]
        name = f"{'energia' if kind == 'energy' else 'costo'}_{suffix}"
        super().__init__(controller, key, name, f"non_monitorato_{name}" if key == UNMONITORED else name)
        self._period = period
        self._field = "k" if kind == "energy" else "c"
        if kind == "energy":
            self._attr_device_class = SensorDeviceClass.ENERGY
            self._attr_native_unit_of_measurement = UnitOfEnergy.KILO_WATT_HOUR
            self._attr_suggested_display_precision = 2
        else:
            self._attr_device_class = SensorDeviceClass.MONETARY
            self._attr_native_unit_of_measurement = "EUR"
            self._attr_suggested_display_precision = 2
        self._attr_entity_registry_enabled_default = enabled if enabled is not None else (kind, period) not in _OFF_BY_DEFAULT

    @property
    def native_value(self) -> float:
        return self.source["periods"][self._period][self._field]

    @property
    def last_reset(self) -> datetime:
        return dt_util.start_of_local_day(period_ranges(dt_util.now().date())[self._period][0])

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        attrs: dict[str, Any] = {self._previous_name: self.source["periods"][self._previous][self._field]}
        if self.key == METER and self._field == "k":
            f = self.source["bands"][self._period]
            attrs.update(f1=f[0], f2=f[1], f3=f[2])
        return attrs

    def _fingerprint(self) -> Any:
        return self.native_value, self.extra_state_attributes


class ShareSensor(ConsumiEntity, SensorEntity):
    """Quanta parte dell'energia di oggi non appartiene a nessun consumatore."""

    _attr_native_unit_of_measurement = PERCENTAGE
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_suggested_display_precision = 0
    _attr_icon = "mdi:help-circle-outline"

    def __init__(self, controller: ConsumiController) -> None:
        super().__init__(controller, UNMONITORED, "quota_oggi", "non_monitorato_quota_oggi")

    @property
    def native_value(self) -> float | None:
        total = self.snap["sources"][METER]["periods"]["today"]["k"]
        return round(self.source["periods"]["today"]["k"] / total * 100, 1) if total > 0 else None

    def _fingerprint(self) -> Any:
        return self.native_value


class PriceSensor(ConsumiEntity, SensorEntity):
    _attr_native_unit_of_measurement = "EUR/kWh"
    _attr_suggested_display_precision = 4
    _attr_icon = "mdi:currency-eur"

    def __init__(self, controller: ConsumiController) -> None:
        super().__init__(controller, METER, "prezzo")

    @property
    def native_value(self) -> float:
        return self.snap["tariff"]["price"]

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        t = self.snap["tariff"]
        return {"fascia": f"F{t['band']}", "prezzo_pieno": t["full_price"], "modo": t["mode"]}

    def _fingerprint(self) -> Any:
        return self.native_value, self.extra_state_attributes


class BandSensor(ConsumiEntity, SensorEntity):
    _attr_device_class = SensorDeviceClass.ENUM
    _attr_options = ["f1", "f2", "f3"]
    _attr_icon = "mdi:clock-outline"

    def __init__(self, controller: ConsumiController) -> None:
        super().__init__(controller, METER, "fascia")

    @property
    def native_value(self) -> str:
        return f"f{self.snap['tariff']['band']}"

    def _fingerprint(self) -> Any:
        return self.native_value


class PeakSensor(ConsumiEntity, SensorEntity):
    _attr_device_class = SensorDeviceClass.POWER
    _attr_native_unit_of_measurement = UnitOfPower.WATT
    _attr_suggested_display_precision = 0
    _attr_icon = "mdi:chart-bell-curve"

    def __init__(self, controller: ConsumiController) -> None:
        super().__init__(controller, METER, "picco_oggi")

    @property
    def native_value(self) -> float | None:
        return self.snap["peak"]["w"]

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {"ora": self.snap["peak"]["at"]}

    def _fingerprint(self) -> Any:
        return self.native_value, self.snap["peak"]["at"]


class BillSensor(ConsumiEntity, SensorEntity):
    """Bolletta stimata, con le voci tra gli attributi (e la proiezione a fine mese per quella in corso)."""

    _attr_device_class = SensorDeviceClass.MONETARY
    _attr_native_unit_of_measurement = "EUR"
    _attr_suggested_display_precision = 2
    _attr_icon = "mdi:receipt-text-outline"

    def __init__(self, controller: ConsumiController, period: str, suffix: str) -> None:
        super().__init__(controller, METER, suffix)
        self._period = period

    @property
    def native_value(self) -> float | None:
        return self.snap["bill"].get(self._period, {}).get("totale")

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        bill = self.snap["bill"]
        attrs = {k: v for k, v in bill.get(self._period, {}).items() if k != "totale"}
        if self._period == "month" and "forecast" in bill:
            attrs["previsione_kwh"] = bill["forecast"]["kwh"]
            attrs["previsione_totale"] = bill["forecast"]["totale"]
        return attrs

    def _fingerprint(self) -> Any:
        return self.native_value, self.extra_state_attributes


class OverloadSensor(ConsumiEntity, BinarySensorEntity):
    _attr_device_class = BinarySensorDeviceClass.PROBLEM

    def __init__(self, controller: ConsumiController) -> None:
        super().__init__(controller, METER, "sovraccarico")

    @property
    def is_on(self) -> bool:
        return self.snap["overload"] > 0

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {"livello": self.snap["overload"], "potenza_contratto_kw": self.snap["contract_kw"], "potenza_disponibile_kw": self.snap["available_kw"]}

    def _fingerprint(self) -> Any:
        return self.snap["overload"], self.snap["contract_kw"]


def add_sensors(controller: ConsumiController, async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    """Le entità generali nella voce; quelle di ogni consumatore nella sua sotto-voce."""
    general: list[SensorEntity] = [
        PowerSensor(controller, METER, "potenza"),
        PowerSensor(controller, UNMONITORED, "potenza", "non_monitorato_potenza"),
        ShareSensor(controller),
        PriceSensor(controller),
        BandSensor(controller),
        PeakSensor(controller),
    ]
    for period in PERIOD_SUFFIX:
        general.append(PeriodSensor(controller, METER, "energy", period))
        general.append(PeriodSensor(controller, METER, "cost", period, enabled=True))
        general.append(PeriodSensor(controller, UNMONITORED, "energy", period, enabled=period in ("today", "month")))
    if controller.bill.enabled:
        general += [BillSensor(controller, "month", "bolletta_mese"), BillSensor(controller, "last_month", "bolletta_mese_scorso"), BillSensor(controller, "year", "bolletta_anno")]
    async_add_entities(general)
    for key in controller.consumers:
        entities = [PeriodSensor(controller, key, kind, period) for kind in ("energy", "cost") for period in PERIOD_SUFFIX]
        async_add_entities(entities, config_subentry_id=key)


def add_binary_sensors(controller: ConsumiController, async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    async_add_entities([OverloadSensor(controller)])
