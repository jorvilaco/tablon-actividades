#!/usr/bin/env python3
"""Genera objetos.js: vehículos y objetos de Foxhole para el formulario.

Uso, desde la raíz del repo:  python3 -I herramientas/catalogo.py <carpeta_temporal> [68]

Datos: extracción de los archivos del juego de github.com/C1ach0/fde (MIT).
Lo que se fabrica en la Factory y lo que se farmea está contrastado con foxhole.wiki.gg.
Al salir una actualización del juego, cambia el número y revisa los avisos del final.
"""
import json, pathlib, re, sys, urllib.request

tmp = pathlib.Path(sys.argv[1]); tmp.mkdir(parents=True, exist_ok=True)
ver = sys.argv[2] if len(sys.argv) > 2 else '68'
def baja(f):
    p = tmp / f'{ver}-{f}'
    if not p.exists():
        urllib.request.urlretrieve(f'https://raw.githubusercontent.com/C1ach0/fde/main/output/update-{ver}/{f}', p)
    return json.loads(p.read_text(encoding='utf-8'))
CAT = {x['CodeName']: x for x in baja('catalog.json')}
REC = {}
for k, v in baja('recipes.json').items():
    REC.setdefault(k.lower(), []).extend(v)
fin = lambda t: (t or '').split('::')[-1]
bando = lambda x: {'Wardens': 'W', 'Colonials': 'C'}.get(fin(x.get('FactionVariant')), '')
avisos, usados = [], set()

EDIF = {'BPFacilityFactorySmallArms': 'Infantry Kit Factory', 'BPFacilityFactoryAmmo': 'Ammunition Factory',
        'BPFacilityRefinery1': 'Materials Factory', 'BPFacilityRefinery2': 'Metalworks Factory',
        'BPFacilityRefineryCoal': 'Coal Refinery', 'BPFacilityRefineryOil': 'Oil Refinery',
        'BPFacilityFactoryAircraft': 'Aircraft Maintenance Factory', 'BPFacilityVehicleFactory1': 'Small Assembly Station',
        'BPFacilityVehicleFactory2': 'Large Assembly Station', 'BPFacilityVehicleFactory3': 'Dry Dock', 'BPConcreteMixer': 'Concrete Mixer'}
def instalaciones(cod):
    out = []
    for q in REC.get(cod.lower(), []):
        e = EDIF.get(q.get('Facility'))
        if e and e not in out: out.append(e)
    return out

# ---------------------------------------------------------------- vehículos
# (grupo, tipo en español) según la clase del juego
CLASE = {
 'Bicycle': ('Motos y ligeros', 'bicicleta'), 'Motorcycle': ('Motos y ligeros', 'moto'), 'Half-Track Motorcycle': ('Motos y ligeros', 'moto semioruga'),
 'Light Utility Vehicle': ('Motos y ligeros', 'vehículo ligero'),
 'Truck': ('Camiones y logística', 'camión'), 'Fuel Tanker': ('Camiones y logística', 'cisterna'), 'Flatbed Truck': ('Camiones y logística', 'plataforma'),
 'Heavy-Duty Truck': ('Camiones y logística', 'camión pesado'), 'Trailer': ('Camiones y logística', 'remolque'), 'Transport Bus': ('Camiones y logística', 'autobús'),
 'Ambulance': ('Camiones y logística', 'ambulancia'), 'Fire Engine': ('Camiones y logística', 'bomberos'),
 'Construction Vehicle': ('Ingeniería', 'vehículo de construcción'), 'Advanced Construction Vehicle': ('Ingeniería', 'construcción avanzada'), 'Crane': ('Ingeniería', 'grúa'),
 'Flatbed Concrete Truck': ('Ingeniería', 'hormigonera'), 'Harvester': ('Ingeniería', 'cosechadora'),
 'Armoured Car': ('Blindados', 'coche blindado'), 'Tankette': ('Blindados', 'tanqueta'), 'Half-Track': ('Blindados', 'semioruga'), 'Landing APC': ('Blindados', 'transporte anfibio'),
 'Scout Tank': ('Tanques', 'tanque de reconocimiento'), 'Light Tank': ('Tanques', 'tanque ligero'), 'Light Infantry Tank': ('Tanques', 'tanque ligero de infantería'),
 'Assault Tank': ('Tanques', 'tanque de asalto'), 'Cruiser Tank': ('Tanques', 'tanque crucero'), 'Siege Tank': ('Tanques', 'tanque de asedio'),
 'Destroyer Tank': ('Tanques', 'cazacarros'), 'Battle Tank': ('Tanques', 'tanque de batalla'), 'Super Tank': ('Tanques', 'supertanque'),
 'Field Machine Gun': ('Cañones remolcados', 'ametralladora de campaña'), 'Field AT Rifle': ('Cañones remolcados', 'fusil AT de campaña'), 'Field Cannon': ('Cañones remolcados', 'cañón de campaña'),
 'Field AT Gun': ('Cañones remolcados', 'cañón AT'), 'Heavy Field Cannon': ('Cañones remolcados', 'cañón pesado'), 'Heavy Field Gun': ('Cañones remolcados', 'cañón pesado'),
 'Large Field Gun': ('Cañones remolcados', 'cañón grande'), 'Field Artillery': ('Cañones remolcados', 'artillería'), 'Field Launcher': ('Cañones remolcados', 'lanzacohetes'),
 'Field Mortar': ('Cañones remolcados', 'mortero pesado'), 'Large Field Mortar': ('Cañones remolcados', 'mortero grande'),
 'Small Train Locomotive': ('Trenes', 'locomotora pequeña'), 'Small Flatbed Car': ('Trenes', 'vagón plataforma pequeño'), 'Small Container Car': ('Trenes', 'vagón de recursos pequeño'),
 'Small Liquid Container Car': ('Trenes', 'vagón cisterna pequeño'), 'Small Box Car': ('Trenes', 'vagón de carga pequeño'),
 'Locomotive': ('Trenes', 'locomotora'), 'Flatbed Car': ('Trenes', 'vagón plataforma'), 'Container Car': ('Trenes', 'vagón de carbón y recursos'), 'Caboose': ('Trenes', 'furgón de cola'),
 'Infantry Car': ('Trenes', 'vagón de infantería'), 'First Aid Car': ('Trenes', 'vagón hospital'), 'Combat Car': ('Trenes', 'vagón de combate'),
 'Long-Range Artillery Car': ('Trenes', 'cañón ferroviario'), 'Large Crane': ('Trenes', 'grúa sobre raíles'),
 'Motorboat': ('Barcos', 'lancha'), 'Barge': ('Barcos', 'barcaza'), 'Light Freighter': ('Barcos', 'carguero ligero'), 'Freighter': ('Barcos', 'carguero'), 'Mine Boat': ('Barcos', 'minador'),
 'Landing Ship': ('Barcos', 'buque de desembarco'), 'Light Boat': ('Barcos', 'patrullera'), 'Gunboat': ('Barcos', 'cañonera'), 'Gunship': ('Barcos', 'cañonera media'),
 'Siege Boat': ('Barcos', 'barco de asedio'), 'Light Submarine': ('Barcos', 'submarino ligero'),
 'Submarine': ('Barcos grandes', 'submarino'), 'Light Frigate': ('Barcos grandes', 'fragata'), 'Destroyer': ('Barcos grandes', 'destructor'), 'Battleship': ('Barcos grandes', 'acorazado'),
 'Aircraft Carrier': ('Barcos grandes', 'portaaviones'), 'Base Ship': ('Barcos grandes', 'buque base'), 'Storage Ship': ('Barcos grandes', 'buque almacén'),
 'Resource Ship': ('Barcos grandes', 'buque de recursos'), 'Liquid Transport Ship': ('Barcos grandes', 'petrolero'),
 'Scout Aircraft': ('Aviones', 'avión de reconocimiento'), 'Amphibious Scout Aircraft': ('Aviones', 'hidroavión de reconocimiento'), 'Fighter Aircraft': ('Aviones', 'caza'),
 'Amphibious Fighter Aircraft': ('Aviones', 'caza hidroavión'), 'Dive Bomber Aircraft': ('Aviones', 'bombardero en picado'), 'Torpedo Bomber Aircraft': ('Aviones', 'torpedero'),
 'Rocket-Armed Aircraft': ('Aviones', 'avión con cohetes'), 'Heavy Bomber Aircraft': ('Aviones', 'bombardero pesado'), 'Transport Aircraft': ('Aviones', 'avión de transporte'),
 'Relic Truck': ('Solo en guerras especiales', 'camión reliquia'), 'Relic Armoured Car': ('Solo en guerras especiales', 'blindado reliquia'), 'Relic Light Tank': ('Solo en guerras especiales', 'tanque ligero reliquia'),
 'Relic Assault Tank': ('Solo en guerras especiales', 'tanque de asalto reliquia'), 'Staff Car': ('Solo en guerras especiales', 'coche reliquia'), 'Mech': ('Solo en guerras especiales', 'mech'),
}
GRUPOS_V = ['Camiones y logística', 'Ingeniería', 'Motos y ligeros', 'Blindados', 'Tanques', 'Cañones remolcados', 'Trenes', 'Barcos', 'Barcos grandes', 'Aviones', 'Solo en guerras especiales']
# El juego deja sin clase, o con otra, a estos
CLASE_COD = {'Barge': 'Barge', 'Freighter': 'Freighter', 'FreighterLight': 'Light Freighter', 'LargeShipResourceShip': 'Resource Ship', 'LargeShipLiquidShip': 'Liquid Transport Ship',
             'SubmarineLightW': 'Light Submarine', 'SubmarineLightC': 'Light Submarine'}
NOMBRE = {'Construction': 'BMS - Universal Assembly Rig', 'Crane': 'BMS - Class 2 Mobile Auto-Crane', 'Motorboat': 'BMS - Grouper'}
NO_VEH = {'PlayerImposter', 'RelicAPC'}  # restos internos del juego, no están en la wiki
LUGAR = {'VehicleFactory': 'Garage', 'Shipyard': 'Shipyard', 'LargeShip': 'Dry Dock', 'AircraftFactory': 'Aircraft Hangar'}

LUGAR_COD = {'Construction': 'Junto a una Home Base', 'Crane': 'Junto a una Home Base', 'Motorboat': 'En la playa', 'Bicycle': 'No se fabrica: se encuentra por el mapa',
             'LargeCrane': 'Sobre vía de grúa', 'LandingShipW': 'En un BMS - Longhook', 'LandingShipC': 'En un BMS - Longhook'}

veh = {g: [] for g in GRUPOS_V}
for cod, x in CAT.items():
    if not ({'VehicleProfileType', 'VehicleDynamicData'} & x.keys()) or cod in NO_VEH: continue
    cl = CLASE_COD.get(cod) or x.get('ChassisName')
    if not cl or cl == 'None':
        cl = 'Motorcycle' if cod.startswith('Motorcycle') else 'Truck' if cod.startswith('Truck') else 'Light Utility Vehicle' if cod.startswith('ScoutVehicle') else None
    if cl not in CLASE: avisos.append(f'vehículo sin clase: {cod} ({cl})'); continue
    g, tipo = CLASE[cl]
    d = LUGAR_COD.get(cod) or LUGAR.get(fin(x.get('VehicleBuildType'))) or ' / '.join(instalaciones(cod)) or ('Small Assembly Station' if fin(x.get('VehicleBuildType')) == 'VehicleFacility' else 'Garage' if cl == 'Landing APC' else 'Dry Dock' if g == 'Barcos grandes' else '')
    veh[g].append((list(CLASE).index(cl), {'n': f"{NOMBRE.get(cod, x['DisplayName'])} ({tipo})", 'b': bando(x), 'd': d}))

# ---------------------------------------------------------------- objetos
# código: (nombre en español, dónde se consigue)
FARMEO = {
 'Metal': ('Salvamento (salvage)', 'Campos de salvamento'), 'Components': ('Componentes', 'Campos de componentes'), 'Sulfur': ('Azufre', 'Campos de azufre'), 'Coal': ('Carbón', 'Campos de carbón'),
 'Oil': ('Petróleo crudo', 'Campos de petróleo'), 'Water': ('Agua', 'Pozos y bombas de agua'), 'FacilityComponents1': ('Componentes dañados', 'Cosechadora fija en campos de componentes'),
 'Aluminum': ('Aluminio', 'Nodos en campos de salvamento'), 'Copper': ('Cobre', 'Nodos en campos de salvamento'), 'Iron': ('Hierro', 'Nodos en campos de salvamento'),
 'RareMetal': ('Metal raro (rare metal)', 'Nodos raros, tras desbloquearlo'), 'Wreckage': ('Chatarra militar (wreckage)', 'Nodos raros repartidos por el mapa'),
}
REFINADO = {
 'Cloth': ('Materiales básicos (bmats)', 'Refinery'), 'Wood': ('Materiales refinados (rmats)', 'Refinery'), 'Explosive': ('Pólvora explosiva (emats)', 'Refinery'),
 'HeavyExplosive': ('Pólvora explosiva pesada (hemats)', 'Refinery'), 'GroundMaterials': ('Grava', 'Refinery / Concrete Mixer'), 'AluminumA': ('Aleación de aluminio', 'Refinery'),
 'CopperA': ('Aleación de cobre', 'Refinery'), 'IronA': ('Aleación de hierro', 'Refinery'), 'RelicMaterials': ('Materiales reliquia (solo guerras reliquia)', 'Refinery, separando chatarra militar'),
 'Diesel': ('Diésel', 'Refinery'), 'Petrol': ('Gasolina', ''), 'FacilityOil1': ('Petróleo pesado (heavy oil)', ''), 'FacilityOil2': ('Petróleo enriquecido (enriched oil)', ''), 'FacilityCoal1': ('Coque', ''),
}
GRANDES = {
 'FacilityMaterials1': 'Materiales de construcción (cmats)', 'FacilityMaterials2': 'Materiales de construcción procesados (pcmats)', 'FacilityMaterials3': 'Acero (steel)',
 'FacilityMaterials4': 'Materiales de ensamblaje I', 'FacilityMaterials5': 'Materiales de ensamblaje II', 'FacilityMaterials6': 'Materiales de ensamblaje III', 'FacilityMaterials7': 'Materiales de ensamblaje IV',
 'FacilityMaterials8': 'Materiales de ensamblaje V', 'FacilityMaterials9': 'Aleaciones raras (rare alloys)', 'FacilityMaterials10': 'Sustancias inestables', 'FacilityMaterials11': 'Blindaje térmico',
 'FacilityMaterials12': 'Materiales raros (rare materials)', 'Concrete': 'Hormigón', 'PipeMaterials': 'Tuberías', 'BarbedWireMaterials': 'Alambre de espino', 'MetalBeamMaterials': 'Vigas de metal', 'SandbagMaterials': 'Sacos de arena',
}
SUMIN = {'SoldierSupplies': 'Suministros de soldado (ssups)', 'MaintenanceSupplies': 'Suministros de mantenimiento (msupps)', 'Bandages': 'Vendas', 'BloodPlasma': 'Plasma sanguíneo',
         'FirstAidKit': 'Botiquín de primeros auxilios', 'TraumaKit': 'Kit de trauma'}
HERR = {'WorkHammer': 'Martillo', 'SledgeHammer': 'Mazo (sledge hammer)', 'Shovel': 'Pala', 'WorkWrench': 'Llave inglesa', 'WaterBucket': 'Cubo de agua', 'Binoculars': 'Prismáticos', 'Radio': 'Radio',
        'RadioBackpack': 'Mochila de radio', 'GasMask': 'Máscara de gas', 'GasMaskFilter': 'Filtro de máscara de gas', 'PilotMask': 'Máscara de vuelo', 'ParatrooperBackpack': 'Mochila de paracaidista',
        'Tripod': 'Trípode', 'ListeningKit': 'Equipo de escucha', 'AirSirenT': 'Sirena antiaérea', 'WindsockT': 'Manga de viento', 'BannerTW': 'War Ensign (estandarte)', 'BannerTC': 'Legion Vexillum (estandarte)',
        'Bayonet': 'Buckhorn CCQ-18 (bayoneta)', 'GrenadeAdapter': 'The Ospreay (lanzagranadas de fusil)', 'MaceW': 'Falias Raiding Club (maza)', 'SwordC': 'Eleos Infantry Dagger (daga)'}
EXPLO = {'GrenadeW': 'granada de fragmentación', 'GrenadeC': 'granada de fragmentación', 'HEGrenade': 'granada explosiva', 'HELaunchedGrenade': 'granada para lanzador', 'GreenAsh': 'granada de gas',
         'SmokeGrenade': 'granada de humo', 'StickyBomb': 'bomba adhesiva AT', 'ATGrenadeW': 'granada AT', 'ATLaunchedGrenadeW': 'granada AT para lanzador', 'SatchelChargeW': 'carga explosiva',
         'ExplosiveLightC': 'carga explosiva', 'ExplosiveTripod': 'carga de demolición', 'SatchelChargeT': 'detonador', 'TankMine': 'mina antitanque', 'InfantryMine': 'mina antipersona',
         'WaterMine': 'mina naval', 'SurfaceWaterMine': 'mina naval de superficie', 'WaterWallMaterials': 'boya'}
ARMAS = {
 'fusil': 'RifleW RifleC RifleLightW RifleLightC RifleShortW RifleAutomaticW RifleAutomaticC', 'fusil largo': 'RifleLongW RifleLongC', 'fusil pesado': 'RifleHeavyW RifleHeavyC',
 'fusil de asalto': 'AssaultRifleW AssaultRifleHeavyW AssaultRifleHeavyC', 'subfusil': 'SMGW SMGHeavyW SMGC SMGHeavyC', 'escopeta': 'ShotgunW ShotgunC', 'francotirador': 'SniperRifleW SniperRifleC',
 'pistola': 'PistolW PistolLightW PistolC', 'revólver': 'Revolver', 'ametralladora ligera': 'AssaultRifleC', 'ametralladora': 'MGW MGC', 'ametralladora con trípode': 'MGTW MGTC',
 'fusil AT': 'ATRifleW ATRifleAutomaticW ATRifleLightC', 'fusil de asalto AT': 'ATRifleAssaultW', 'francotirador AT': 'ATRifleSniperC', 'fusil AT con trípode': 'ATRifleTC',
 'lanzacohetes AT': 'ATRPGW ATRPGHeavyW ATRPGUtilityW ATRPGC ATRPGHeavyC ATRPGLightC ATRPGShortC', 'lanzacohetes AT con trípode': 'ATRPGTW', 'lanzacohetes RPG': 'RpgW', 'lanzacohetes RPG con trípode': 'RPGTW',
 'cañón de infantería con trípode': 'ISGTC', 'lanzagranadas': 'GrenadeLauncherC', 'lanzagranadas con trípode': 'GrenadeLauncherTC', 'mortero': 'Mortar', 'mortero AT': 'MortarAT', 'lanzallamas': 'FlameTorchW FlameTorchC',
}
ARMA = {c: t for t, l in ARMAS.items() for c in l.split()}
MUNI = {'MortarAmmo': 'Proyectil de mortero', 'MortarAmmoSH': 'Proyectil de mortero de metralla', 'MortarAmmoFL': 'Bengala de mortero', 'MortarAmmoFlame': 'Proyectil de mortero incendiario',
        'MortarAmmoAT': 'White Ember Bomblet (mortero AT)', 'ShotgunAmmo': 'Buckshot (cartuchos de escopeta)', 'FlameAmmo': 'Munición de lanzallamas de vehículo', 'FlameBackpackW': "Willow's Bane Ammo (combustible de lanzallamas)",
        'FlameBackpackC': '“Molten Wind” v.II Ammo (combustible de lanzallamas)', 'MortarTankAmmo': '250mm “Purity” Shell', 'AAAmmo': '950-70b Anti-Aircraft Shell (antiaéreo)', 'LightAAAmmo': 'Absol Anti-Aircraft Rounds (antiaéreo)',
        'DepthChargeAmmo': 'Model-7 “Evie” (carga de profundidad)', 'MiniDepthChargeAmmo': 'Model-8 “Kappa” (carga de profundidad)', 'MiniTorpedoAmmo': 'Quillback Torpedo (torpedo ligero)', 'TorpedoAmmo': 'Moray Torpedo (torpedo)',
        'AircraftTorpedoAmmo': 'Tenta Torpedo (torpedo de avión)', 'BomberAmmo': 'Mark II Raidbreaker (bomba de avión)', 'DiveBomberAmmo': '912 Shrike Rounds (bomba de avión)', 'AircraftRocketAmmo': 'Cloud Tooth Rocket (cohete de avión)',
        'HERocketAmmo': '3C-High Explosive Rocket (cohete explosivo)', 'FireRocketAmmo': '4C-Fire Rocket (cohete incendiario)', 'DemolitionRocketAmmo': 'Shatter Missile (misil de demolición)', 'BattleTankAAAmmo': '921 Ogre Rocket (cohete antiaéreo)',
        'ATRocketAmmo': 'White Arrow (cohete AT)', 'LRArtilleryAmmo': '300mm (Storm Cannon)'}
UNIF = {'Soldier': 'soldado', 'Engineer': 'ingeniero', 'Medic': 'médico', 'ArmourMedic': 'médico blindado', 'Scout': 'explorador', 'Tank': 'tanquista', 'Snow': 'nieve', 'Rain': 'lluvia', 'Ammo': 'munición',
        'Grenade': 'granadero', 'Armour': 'blindado', 'Officer': 'oficial', 'Naval': 'marina', 'Pilot': 'piloto', 'Paratrooper': 'paracaidista'}
AVION = {'SmallEngine': 'Motor de avión pequeño', 'SmallMechanical': 'Piezas mecánicas de avión pequeño', 'LargeEngine': 'Motor de avión grande', 'LargeMechanical': 'Piezas mecánicas de avión grande'}
PIEZAS = {
 'ShippingContainer': 'Contenedor de carga', 'ResourceContainer': 'Contenedor de recursos', 'LiquidContainer': 'Contenedor de líquidos', 'MaterialPlatform': 'Palé de materiales', 'ConcreteMixer': 'Concrete Mixer (hormigonera fija)',
 'ConstructionEquipment': 'Equipo de construcción', 'EmplacedInfantryW': 'Leary Snare Trap 20 (ametralladora fija)', 'EmplacedATW': 'Leary Shellbore 68mm (cañón AT fijo)', 'EmplacedATLargeW': 'Huber Starbreaker 94.5mm (cañón AT fijo)',
 'EmplacedAAW': 'Leary AA-70 Bolas (antiaéreo fijo)', 'EmplacedLightArtilleryW': 'Huber Lariat 120mm (artillería fija)', 'EmplacedHeavyArtilleryW': 'Huber Exalt 150mm (artillería fija)',
 'EmplacedInfantryC': 'DAE 1b-2 “Serra” (ametralladora fija)', 'EmplacedIndirectC': 'DAE 1o-3 “Polybolos” (lanzagranadas fijo)', 'EmplacedAAC': 'DAE 5b “Zeal” (antiaéreo fijo)', 'EmplacedHeavyArtilleryC': '50-500 “Thunderbolt” Cannon (artillería fija)',
 'EmplacedCannonLargeC': 'DAE 2a-1 “Ruptura” (cañón fijo)', 'EmplacedMultiC': 'DAE 3b-2 “Hades’ Net” (lanzacohetes fijo)',
 'ShipPart1': 'Naval Hull Segments (casco de barco)', 'ShipPart2': 'Naval Shell Plating (planchas de barco)', 'ShipPart3': 'Naval Turbine Components (turbinas de barco)',
 'RocketPartBottom': 'A0E-9 Rocket Booster (cohete, propulsor)', 'RocketPartCenter': 'A0E-9 Rocket Body (cohete, cuerpo)', 'RocketPartTop': 'A0E-9 Rocket Warhead (cohete, cabeza)',
 'FortConstructionPart': 'Construction Parts (piezas de construcción)', 'FortStructurePart': 'Structure Parts (piezas de estructura)', 'FortGarrisonStationPart': 'Piezas de fortaleza subterránea',
 'FortIntelCenterPart': 'Piezas de centro de inteligencia', 'FortLRArtilleryPart': 'Piezas de Storm Cannon', 'FortLargeRadarPart': 'Piezas de interceptor aéreo SC-3', 'FortWeatherStationPart': 'Piezas de estación meteorológica',
}
# Objetos con receta en instalación que la wiki lista también en la Factory
TAMBIEN_FACTORY = set('''AircraftAmmo MortarTankAmmoBR MortarTankAmmo LightTankAmmo ATAmmo AAAmmo LightAAAmmo LightArtilleryAmmo HeavyArtilleryAmmo MiniTorpedoAmmo DemolitionRocketAmmo SurfaceWaterMine WaterWallMaterials
MiniDepthChargeAmmo RPGTW ISGTC ATRPGLightC MGTC MGTW ATRPGTW GrenadeLauncherTC ATRifleTC ATRifleAmmo ATRPGAmmo ATRPGIndirectAmmo MortarAmmoFL MortarAmmo MortarAmmoSH MiniTankAmmo ATLaunchedGrenadeW ATGrenadeW HELaunchedGrenade
SmokeGrenade RpgAmmo StickyBomb Tripod BarbedWireMaterials MetalBeamMaterials SandbagMaterials SnowUniformW EngineerUniformC NavalUniformW GrenadeUniformC ArmourUniformW SnowUniformC RainUniformC MedicUniformC ArmourMedicUniformC OfficerUniformW
OfficerUniformC ScoutUniformW TankUniformW MedicUniformW ArmourMedicUniformW ScoutUniformC NavalUniformC EngineerUniformW AmmoUniformW TankUniformC ArmourUniformC'''.split())
BASICO = {'WorkHammer', 'PistolW', 'PistolC', 'SoldierUniformW', 'SoldierUniformC'}  # equipo inicial: no se fabrica

GRUPOS_M = ['Recursos para farmear', 'Materiales y combustible', 'Materiales grandes', 'Suministros y medicina', 'Munición ligera', 'Munición pesada', 'Armas', 'Granadas, minas y explosivos',
            'Herramientas y equipo', 'Uniformes', 'Piezas de avión', 'Contenedores, cañones fijos y piezas']
mat = {g: [] for g in GRUPOS_M}
def pon(g, cod, n, d=None, caja=True):
    x = CAT.get(cod)
    if not x: avisos.append(f'ya no existe: {cod}'); return
    usados.add(cod)
    if d is None or d == '':
        inst = instalaciones(cod)
        d = ' / '.join((['Factory'] if cod in TAMBIEN_FACTORY or not inst else []) + inst)
    o = {'n': n, 'b': bando(x), 'd': d}
    c = (x.get('ItemDynamicData') or {}).get('QuantityPerCrate') or 0
    if caja and c > 1: o['c'] = c
    en = x['DisplayName']
    if en.lower() not in n.lower(): o['en'] = en
    mat[g].append(o)
for c, (n, d) in FARMEO.items(): pon(GRUPOS_M[0], c, n, d, False)
for c, (n, d) in REFINADO.items(): pon(GRUPOS_M[1], c, n, d)
for c, n in GRANDES.items(): pon(GRUPOS_M[2], c, n)
for c, n in SUMIN.items(): pon(GRUPOS_M[3], c, n)
clave = lambda c: [int(t) if t.isdigit() else t for t in re.split(r'(\d+)', CAT[c]['DisplayName'].lower())]
resto = [c for c, x in CAT.items() if c not in usados and x.get('ItemProfileType')]
for c in sorted((c for c in resto if fin(CAT[c]['ItemProfileType']) in ('LightAmmo', 'HeavyAmmo', 'LargeItemAmmo', 'TorpedoAmmo', 'LiquidAmmo') and not c.startswith('AircraftPart')), key=lambda c: str(clave(c))):
    if not CAT[c].get('DisplayName'): continue
    ligera = fin(CAT[c].get('ItemCategory')) == 'SmallArms'
    pon('Munición ligera' if ligera else 'Munición pesada', c, MUNI.get(c, CAT[c]['DisplayName']))
for c, t in ARMA.items(): c in BASICO and usados.add(c) or c not in BASICO and pon('Armas', c, f"{CAT[c]['DisplayName']} ({t})" if c in CAT else c)
for c, t in EXPLO.items(): pon('Granadas, minas y explosivos', c, f"{CAT[c]['DisplayName']} ({t})" if c in CAT else c)
for c, n in HERR.items(): c in BASICO and usados.add(c) or c not in BASICO and pon('Herramientas y equipo', c, n)
for t, n in UNIF.items():
    for b in 'WC':
        c = f'{t}Uniform{b}'
        if c in BASICO: usados.add(c)
        elif c in CAT: pon('Uniformes', c, f"{CAT[c]['DisplayName']} ({n})")
for t, n in AVION.items():
    for b in 'WC': pon('Piezas de avión', f'AircraftPart{t}{b}', n + (' warden' if b == 'W' else ' colonial'))
for c, n in PIEZAS.items():
    x = CAT.get(c, {}); pon(GRUPOS_M[-1], c, n, ' / '.join((['Construction Yard'] if fin(x.get('BuildLocationType')) == 'ConstructionYard' else []) + instalaciones(c)) or '-', False)

# Ni se fabrican ni se farmean: piezas dañadas, objetos de historia y restos internos
FUERA = re.compile(r'^(AircraftPart.*Wrecked.|In\d+KItem|Lore.*|Crate|CriticalSoldier|Excavation|PrototypeKit|RareMaterials|ReservePower|UnexplodedOrdnance)$')
for c, x in CAT.items():  # nada nuevo se queda fuera sin avisar
    if not FUERA.match(c) and x.get('ItemProfileType') and x.get('DisplayName') and c not in usados: avisos.append(f"objeto fuera de la lista: {c} ({x['DisplayName']})")

def limpia(o): return {k: v.replace('’', "'") if isinstance(v, str) else v for k, v in o.items() if v not in ('', '-')}
# Primero lo warden y lo común, luego lo colonial
veh = [{'g': g, 'l': [limpia(o) for _, o in sorted(l, key=lambda p: (p[1]['b'] == 'C', p[0], p[1]['n']))]} for g, l in veh.items() if l]
GENERICOS = ['Camión', 'Camión cisterna', 'Camión plataforma', 'Remolque', 'Moto', 'Vehículo ligero', 'Coche blindado', 'Semioruga', 'Transporte anfibio', 'Tanque ligero', 'Tanque de asalto',
             'Tanque crucero', 'Tanque de batalla', 'Cañón remolcado', 'Locomotora', 'Vagón', 'Barcaza', 'Cañonera', 'Avión']
modelos = sum(len(g['l']) for g in veh)
veh.insert(0, {'g': 'Vale cualquier modelo', 'l': [{'n': n} for n in GENERICOS]})
mat = [{'g': g, 'l': [limpia(o) for o in sorted(l, key=lambda o: o['b'] == 'C')]} for g, l in mat.items() if l]
nombres = [o['n'] for L in (veh, mat) for g in L for o in g['l']]
for n in {n for n in nombres if nombres.count(n) > 1}: avisos.append(f'repetido: {n}')
for n in nombres:
    if len(n) > 60: avisos.append(f'nombre largo: {n}')
def js(L): return '[\n' + ''.join(f"  {{ g: {json.dumps(g['g'], ensure_ascii=False)}, l: [\n" + ''.join('    ' + json.dumps(o, ensure_ascii=False) + ',\n' for o in g['l']) + '  ] },\n' for g in L) + ' ]'
pathlib.Path('objetos.js').write_text(f'''// Vehículos y objetos de Foxhole (actualización {ver}). Lo genera herramientas/catalogo.py: no lo edites a mano.
//   n: nombre · b: bando (W warden, C colonial; sin b, común) · d: dónde se hace o se consigue · c: unidades por caja · en: nombre en el juego
// Datos del juego: github.com/C1ach0/fde (MIT). Foxhole es de Siege Camp.
window.OBJETOS = {{
 v: {ver},
 veh: {js(veh)},
 mat: {js(mat)},
}};
''', encoding='utf-8')
for L, t in ((veh, 'vehículos'), (mat, 'objetos')):
    print(t, sum(len(g['l']) for g in L), {g['g']: len(g['l']) for g in L})
print('modelos concretos de vehículo:', modelos)
print('\n'.join('AVISO ' + a for a in avisos))
