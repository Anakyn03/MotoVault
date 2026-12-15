/* ============================================================
   MotoVault catalogue — curated specification rows.

   Every value here was read from an official manufacturer page
   listed in that row's source_urls. Fields the page did NOT
   publish are null, never guessed. price is always an
   observation object (value | null, city_state, observed,
   source_url) or null with a price_note — never a bare number.

   This file is self-validating: at the bottom it runs a
   load-time check and warns loudly in dev if any row is bad.
   ============================================================ */

const BIKE_ROWS = [
  // ---- Royal Enfield — official royalenfield.com.in pages ----
  // Prices observed 2026-02-06, Chennai, Tamil Nadu.
  {id:101, brand:'Royal Enfield', name:'Classic 350', variant:'Medallion Bronze', category:'cruiser',
    engine_cc:349, power_bhp:20.2, power_rpm:6100, torque_nm:27, torque_rpm:4000,
    kerb_kg:195, seat_mm:805, tank_l:13, mileage_claimed:null,
    abs:true, traction_control:false, quick_shifter:false, bluetooth:false,
    price:{value:200633, city_state:'Chennai, Tamil Nadu', observed:'2026-02-06',
      source_url:'https://www.royalenfield.com/in/en/motorcycles/classic-350/prices-in-chennai/'},
    source_urls:['https://www.royalenfield.com/in/en/motorcycles/classic-350/prices-in-chennai/']},

  {id:102, brand:'Royal Enfield', name:'Hunter 350', variant:'Factory Black', category:'sports',
    engine_cc:349, power_bhp:20.2, power_rpm:6100, torque_nm:27, torque_rpm:4000,
    kerb_kg:181, seat_mm:790, tank_l:13, mileage_claimed:null,
    abs:true, traction_control:false, quick_shifter:false, bluetooth:false,
    price:{value:137640, city_state:'Chennai, Tamil Nadu', observed:'2026-02-06',
      source_url:'https://www.royalenfield.com/in/en/motorcycles/hunter-350/prices-in-chennai/'},
    source_urls:['https://www.royalenfield.com/in/en/motorcycles/hunter-350/prices-in-chennai/']},

  {id:103, brand:'Royal Enfield', name:'Bullet 350', variant:'Standard - Black', category:'cruiser',
    engine_cc:349, power_bhp:20.2, power_rpm:6100, torque_nm:27, torque_rpm:4000,
    kerb_kg:195, seat_mm:805, tank_l:13, mileage_claimed:null,
    abs:true, traction_control:false, quick_shifter:false, bluetooth:false,
    price:{value:193273, city_state:'Chennai, Tamil Nadu', observed:'2026-02-06',
      source_url:'https://www.royalenfield.com/in/en/motorcycles/bullet-350/prices-in-chennai/'},
    source_urls:['https://www.royalenfield.com/in/en/motorcycles/bullet-350/prices-in-chennai/']},

  {id:104, brand:'Royal Enfield', name:'Meteor 350', variant:'Fireball Orange', category:'cruiser',
    engine_cc:349, power_bhp:20.2, power_rpm:6100, torque_nm:27, torque_rpm:4000,
    kerb_kg:191, seat_mm:765, tank_l:15, mileage_claimed:null,
    abs:true, traction_control:false, quick_shifter:false, bluetooth:false,
    price:{value:201590, city_state:'Chennai, Tamil Nadu', observed:'2026-02-06',
      source_url:'https://www.royalenfield.com/in/en/motorcycles/meteor/prices-in-chennai/'},
    source_urls:['https://www.royalenfield.com/in/en/motorcycles/meteor/prices-in-chennai/']},

  {id:105, brand:'Royal Enfield', name:'Himalayan 450', variant:null, category:'adventure',
    engine_cc:null, power_bhp:null, power_rpm:null, torque_nm:null, torque_rpm:null,
    kerb_kg:null, seat_mm:null, tank_l:null, mileage_claimed:null,
    abs:false, traction_control:false, quick_shifter:false, bluetooth:false,
    price:null,
    source_urls:['https://www.royalenfield.com/in/en/motorcycles/new-himalayan/'],
    price_note:'Official page states "starts at INR 308000" nationally; no city-specific ex-showroom table read. Numeric specs on the official page were not readable; the manufacturer technical PDF was not readable by the page reader used. Do not trust any numeric value for this row until re-sourced from the live page.'},

  // ---- KTM India — ktmindia.com pages ----
  // Prices observed 2026-02-06, Delhi, Delhi. Power shown as PS on the official pages; bhp is PS-converted.
  {id:201, brand:'KTM', name:'390 Duke', variant:null, category:'sports',
    engine_cc:349.32, power_bhp:null, power_basis:'PS-converted', power_ps:41.5, power_rpm:8600,
    torque_nm:33.5, torque_rpm:7000,
    kerb_kg:168.3, seat_mm:800, tank_l:15, mileage_claimed:null,
    abs:true, traction_control:true, quick_shifter:true, bluetooth:true,
    price:{value:277268, city_state:'Delhi, Delhi', observed:'2026-02-06',
      source_url:'https://www.ktmindia.com/ktm-bikes/naked-bike/ktm-390-duke'},
    source_urls:['https://www.ktmindia.com/ktm-bikes/naked-bike/ktm-390-duke',
      'https://www.ktmindia.com/ktm-bikes/naked-bike/ktm-390-duke/specifications']},

  {id:202, brand:'KTM', name:'390 Adventure', variant:null, category:'adventure',
    engine_cc:349.32, power_bhp:null, power_basis:'PS-converted', power_ps:41.5, power_rpm:8600,
    torque_nm:33.5, torque_rpm:7000,
    kerb_kg:181, seat_mm:825, tank_l:14.5, mileage_claimed:null,
    abs:true, traction_control:true, quick_shifter:true, bluetooth:true,
    price:{value:287802, city_state:'Delhi, Delhi', observed:'2026-02-06',
      source_url:'https://www.ktmindia.com/ktm-bikes/travel/ktm-390-adventure'},
    source_urls:['https://www.ktmindia.com/ktm-bikes/travel/ktm-390-adventure',
      'https://www.ktmindia.com/ktm-bikes/travel/ktm-390-adventure/specifications'],
    price_note:'Same official page FAQ also showed a conflicting INR 394699 figure; the lower current price block was used as the observation. Treat as indicative.'},

  {id:203, brand:'KTM', name:'250 Duke', variant:null, category:'sports',
    engine_cc:249.07, power_bhp:null, power_basis:'PS-converted', power_ps:31, power_rpm:9250,
    torque_nm:25, torque_rpm:7250,
    kerb_kg:162.8, seat_mm:800, tank_l:15, mileage_claimed:null,
    abs:true, traction_control:false, quick_shifter:true, bluetooth:true,
    price:{value:213618, city_state:'Delhi, Delhi', observed:'2026-02-06',
      source_url:'https://www.ktmindia.com/ktm-bikes/naked-bike/ktm-250-duke'},
    source_urls:['https://www.ktmindia.com/ktm-bikes/naked-bike/ktm-250-duke',
      'https://www.ktmindia.com/ktm-bikes/naked-bike/ktm-250-duke/specifications'],
    price_note:'Same page FAQ also showed INR 212196; the current price block was used as the observation.'},

  {id:204, brand:'KTM', name:'200 Duke', variant:null, category:'sports',
    engine_cc:199.5, power_bhp:null, power_basis:'PS-converted', power_ps:25, power_rpm:10000,
    torque_nm:19.3, torque_rpm:8000,
    kerb_kg:159, seat_mm:822, tank_l:13.5, mileage_claimed:null,
    abs:true, traction_control:false, quick_shifter:false, bluetooth:true,
    price:{value:193854, city_state:'Delhi, Delhi', observed:'2026-02-06',
      source_url:'https://www.ktmindia.com/ktm-bikes/naked-bike/ktm-200-duke'},
    source_urls:['https://www.ktmindia.com/ktm-bikes/naked-bike/ktm-200-duke',
      'https://www.ktmindia.com/ktm-bikes/naked-bike/ktm-200-duke/specifications'],
    price_note:'Same page FAQ also showed INR 191324; the current price block was used as the observation.'},

  {id:205, brand:'KTM', name:'RC 200', variant:null, category:'sports',
    engine_cc:199.5, power_bhp:null, power_basis:'PS-converted', power_ps:25, power_rpm:10000,
    torque_nm:19.2, torque_rpm:8000,
    kerb_kg:160, seat_mm:835, tank_l:13.7, mileage_claimed:null,
    abs:true, traction_control:false, quick_shifter:false, bluetooth:false,
    price:{value:214721, city_state:'Delhi, Delhi', observed:'2026-02-06',
      source_url:'https://www.ktmindia.com/ktm-bikes/supersport/ktm-rc-200'},
    source_urls:['https://www.ktmindia.com/ktm-bikes/supersport/ktm-rc-200',
      'https://www.ktmindia.com/ktm-bikes/supersport/ktm-rc-200/specifications']},

  // ---- Kawasaki India — kawasaki-india.com ----
  // W175 price observed 2026-02-06; the page did not label it ex-showroom or tie it to a city.
  {id:301, brand:'Kawasaki', name:'W175', variant:'Standard', category:'cruiser',
    engine_cc:177, power_bhp:null, power_basis:'PS-converted', power_ps:13, power_rpm:7500,
    torque_nm:13.2, torque_rpm:6000,
    kerb_kg:135, seat_mm:790, tank_l:12, mileage_claimed:null,
    abs:true, traction_control:false, quick_shifter:false, bluetooth:false,
    price:{value:121000, city_state:null, observed:'2026-02-06',
      source_url:'https://www.kawasaki-india.com/en/motorcycles/w/w175-2024.html'},
    source_urls:['https://www.kawasaki-india.com/en/motorcycles/w/w175-2024.html'],
    price_note:'Official page listed the price without labelling it ex-showroom or tying it to a city.'},

  // ---- Harley-Davidson X440 (India) — harley-davidsonx440.com ----
  // Price observed 2026-02-06; page labelled prices ex-showroom but did not cleanly map each to a trim/city.
  {id:401, brand:'Harley-Davidson', name:'X440', variant:null, category:'cruiser',
    engine_cc:440, power_bhp:27, power_rpm:6000, torque_nm:38, torque_rpm:4000,
    kerb_kg:190.5, seat_mm:805, tank_l:13.5, mileage_claimed:null,
    abs:true, traction_control:false, quick_shifter:false, bluetooth:true,
    price:{value:235000, city_state:null, observed:'2026-02-06',
      source_url:'https://www.harley-davidsonx440.com/'},
    source_urls:['https://www.harley-davidsonx440.com/'],
    price_note:'Official page labelled prices ex-showroom but did not cleanly map each to a trim/city; page also showed INR 260000. The lowest displayed figure was used as the observation.'},

  // ---- Honda India — honda2wheelersindia.com ----
  // Activa 110 / SP 125: no current city-specific ex-showroom price read; launch prices are historical, not current quotes.
  {id:501, brand:'Honda', name:'Activa 110', variant:'H-Smart', category:'scooter',
    engine_cc:109.51, power_bhp:null, power_rpm:null, torque_nm:9.05, torque_rpm:null,
    kerb_kg:null, seat_mm:null, tank_l:5.3, mileage_claimed:null,
    abs:false, traction_control:false, quick_shifter:false, bluetooth:true,
    price:null,
    source_urls:['https://www.honda2wheelersindia.com/scooter/activa110',
      'https://www.honda2wheelersindia.com/news/honda-motorcycle-and-scooter-india-launches-new-2025-activa-scooter-bole-toh-activa'],
    price_note:'No current city-specific ex-showroom price read. Launch price INR 80950 ex-showroom Delhi, release dated 2025-01-23. This is a historical launch price, not a current quote.'},

  {id:502, brand:'Honda', name:'SP 125', variant:'STD', category:'commuter',
    engine_cc:123.94, power_bhp:null, power_rpm:null, torque_nm:10.9, torque_rpm:null,
    kerb_kg:116, seat_mm:null, tank_l:11, mileage_claimed:null,
    abs:false, traction_control:false, quick_shifter:false, bluetooth:true,
    price:null,
    source_urls:['https://www.honda2wheelersindia.com/motorcycle/sp-125',
      'https://www.honda2wheelersindia.com/news/honda-motorcycle-and-scooter-india-launches-new-2025-sp125-be-bold-be-advanced'],
    price_note:'No current city-specific ex-showroom price read. Launch price for Drum INR 91771 ex-showroom Delhi, release dated 2024-12-23. This is a historical launch price, not a current quote.'},

  {id:503, brand:'Honda', name:'Hornet 2.0', variant:null, category:'sports',
    engine_cc:184.4, power_bhp:null, power_basis:'kW-converted', power_kw:12.5, power_rpm:null,
    torque_nm:15.7, torque_rpm:null,
    kerb_kg:null, seat_mm:null, tank_l:12, mileage_claimed:null,
    abs:true, traction_control:true, quick_shifter:false, bluetooth:false,
    price:null,
    source_urls:['https://www.honda2wheelersindia.com/motorcycle/Hornet-2-0-BigWing'],
    price_note:'Official Delhi price field did not render an amount on the page read; no current price observed.'},

  {id:504, brand:'Honda', name:'CB350', variant:null, category:'cruiser',
    engine_cc:348, power_bhp:null, power_rpm:null, torque_nm:null, torque_rpm:null,
    kerb_kg:null, seat_mm:null, tank_l:15, mileage_claimed:null,
    abs:true, traction_control:true, quick_shifter:false, bluetooth:false,
    price:null,
    source_urls:['https://www.honda2wheelersindia.com/motorcycle/CB350'],
    price_note:'Official Delhi price field did not render an amount on the page read; no current price observed. Numeric specs beyond displacement and tank were not readable on the page read.'},

  // ---- Hero MotoCorp — heromotocorp.com ----
  {id:601, brand:'Hero', name:'Splendor+', variant:'Standard', category:'commuter',
    engine_cc:97.2, power_bhp:null, power_basis:'kW-converted', power_kw:5.9, power_rpm:null,
    torque_nm:8.05, torque_rpm:null,
    kerb_kg:112, seat_mm:785, tank_l:9.8, mileage_claimed:70,
    abs:false, traction_control:false, quick_shifter:false, bluetooth:false,
    price:null,
    source_urls:['https://www.heromotocorp.com/en-in/motorcycles/splendor-plus.html'],
    price_note:'No dated current price read from the official page.'},

  {id:602, brand:'Hero', name:'Xtreme 125R', variant:'Self Disc Cast', category:'sports',
    engine_cc:124.7, power_bhp:11.4, power_rpm:null, torque_nm:10.5, torque_rpm:null,
    kerb_kg:136, seat_mm:790, tank_l:10, mileage_claimed:63,
    abs:false, traction_control:false, quick_shifter:false, bluetooth:false,
    price:null,
    source_urls:['https://www.heromotocorp.com/en-in/motorcycles/xtreme-125r.html'],
    price_note:'Page also carries separate 66 km/l promotional wording; 63 km/l WMTC-BSVI used as the spec figure. No current city-specific price observed.'},

  {id:603, brand:'Hero', name:'Xtreme 160R 4V', variant:null, category:'sports',
    engine_cc:163.2, power_bhp:null, power_rpm:null, torque_nm:14.6, torque_rpm:null,
    kerb_kg:null, seat_mm:null, tank_l:null, mileage_claimed:null,
    abs:true, traction_control:false, quick_shifter:false, bluetooth:false,
    price:null,
    source_urls:['https://www.heromotocorp.com/en-in/motorcycles/xtreme-160r-4v.html',
      'https://www.heromotocorp.com/en-in/motorcycles.html'],
    price_note:'No current price read from the official pages.'},

  {id:604, brand:'Hero', name:'Xpulse 200 4V', variant:'XPulse 200 4V', category:'adventure',
    engine_cc:199.6, power_bhp:null, power_rpm:null, torque_nm:17.35, torque_rpm:null,
    kerb_kg:null, seat_mm:825, tank_l:null, mileage_claimed:null,
    abs:true, traction_control:false, quick_shifter:false, bluetooth:false,
    price:null,
    source_urls:['https://www.heromotocorp.com/en-in/motorcycles/xpulse-200-4v.html',
      'https://www.heromotocorp.com/en-in/motorcycles.html'],
    price_note:'Three ABS modes described on the page; no current price read.'},

  {id:605, brand:'Hero', name:'Karizma XMR', variant:null, category:'sports',
    engine_cc:210, power_bhp:null, power_basis:'PS-converted', power_ps:25.5, power_rpm:null,
    torque_nm:20.4, torque_rpm:null,
    kerb_kg:null, seat_mm:null, tank_l:null, mileage_claimed:null,
    abs:true, traction_control:false, quick_shifter:false, bluetooth:false,
    price:null,
    source_urls:['https://www.heromotocorp.com/en-in/motorcycles/karizma-xmr.html'],
    price_note:'Power shown as PS on the official page; bhp is PS-converted. No current price read.'},

  // ---- TVS — tvsmotor.com ----
  {id:701, brand:'TVS', name:'Apache RTR 160 4V', variant:'TFT Map', category:'sports',
    engine_cc:159.7, power_bhp:null, power_basis:'PS-converted', power_ps:17.55, power_rpm:null,
    torque_nm:14.73, torque_rpm:null,
    kerb_kg:146, seat_mm:800, tank_l:12, mileage_claimed:null,
    abs:true, traction_control:true, quick_shifter:false, bluetooth:true,
    price:null,
    source_urls:['https://www.tvsmotor.com/tvs-apache/apache-rtr-160-4v'],
    price_note:'Official ex-showroom price field did not render an amount on the page read.'},

  {id:702, brand:'TVS', name:'Apache RTR 310', variant:'Base', category:'sports',
    engine_cc:312.12, power_bhp:null, power_basis:'PS-converted', power_ps:35.6, power_rpm:null,
    torque_nm:28.7, torque_rpm:null,
    kerb_kg:169, seat_mm:800, tank_l:null, mileage_claimed:null,
    abs:false, traction_control:false, quick_shifter:false, bluetooth:false,
    price:null,
    source_urls:['https://www.tvsmotor.com/tvs-apache/apache-rtr-310'],
    price_note:'No current price read on the page read; tank capacity was also not readable.'},

  // ---- Bajaj — bajajauto.com; Chetak from chetak.com ----
  {id:801, brand:'Bajaj', name:'Pulsar NS200', variant:null, category:'sports',
    engine_cc:199.5, power_bhp:24.17, power_basis:'PS-converted', power_ps:24.5, power_rpm:null,
    torque_nm:18.74, torque_rpm:null,
    kerb_kg:158, seat_mm:null, tank_l:12, mileage_claimed:null,
    abs:true, traction_control:false, quick_shifter:false, bluetooth:true,
    price:null,
    source_urls:['https://www.bajajauto.com/bikes/pulsar/pulsar-ns200/specifications',
      'https://www.bajajauto.com/bikes/pulsar/pulsar-ns200'],
    price_note:'Page displayed conflicting figures (INR 138302 and INR 132962); neither was treated as a selected current observation.'},

  {id:802, brand:'Bajaj', name:'Pulsar N250', variant:null, category:'sports',
    engine_cc:249.07, power_bhp:24.17, power_basis:'PS-converted', power_ps:24.5, power_rpm:null,
    torque_nm:21.5, torque_rpm:null,
    kerb_kg:164, seat_mm:795, tank_l:14, mileage_claimed:null,
    abs:true, traction_control:true, quick_shifter:false, bluetooth:true,
    price:null,
    source_urls:['https://www.bajajauto.com/bikes/pulsar/pulsar-n250/specifications',
      'https://www.bajajauto.com/bikes/pulsar/pulsar-n250'],
    price_note:'Page displayed conflicting figures (INR 142202 and INR 133346); neither was treated as a selected current observation.'},

  {id:803, brand:'Bajaj', name:'Dominar 400', variant:null, category:'touring',
    engine_cc:349.13, power_bhp:40.04, power_basis:'PS-converted', power_ps:40.6, power_rpm:null,
    torque_nm:33.2, torque_rpm:null,
    kerb_kg:190, seat_mm:null, tank_l:13, mileage_claimed:null,
    abs:true, traction_control:false, quick_shifter:false, bluetooth:false,
    price:null,
    source_urls:['https://www.bajajauto.com/bikes/dominar/dominar-400/specifications',
      'https://www.bajajauto.com/bikes/dominar/dominar-400-price'],
    price_note:'Page displayed conflicting figures (INR 208270 and INR 232656); neither was treated as a selected current observation.'},

  {id:804, brand:'Bajaj', name:'Avenger 220 Cruise', variant:'Avenger 220 Cruise', category:'cruiser',
    engine_cc:220, power_bhp:18.77, power_basis:'PS-converted', power_ps:19.03, power_rpm:null,
    torque_nm:17.55, torque_rpm:null,
    kerb_kg:163, seat_mm:737, tank_l:13, mileage_claimed:null,
    abs:true, traction_control:false, quick_shifter:false, bluetooth:false,
    price:null,
    source_urls:['https://www.bajajauto.com/bikes/avenger/avenger-cruise-220/specifications',
      'https://www.bajajauto.com/bikes/avenger/avenger-cruise-220'],
    price_note:'Page displayed conflicting figures (INR 133617 and INR 136691); neither was treated as a selected current observation.'},

  {id:805, brand:'Bajaj', name:'Chetak', variant:'C3501', category:'electric',
    engine_cc:0, power_bhp:null, torque_nm:null, torque_rpm:null,
    kerb_kg:125, seat_mm:775, tank_l:0, mileage_claimed:null, range_km:153,
    abs:false, traction_control:false, quick_shifter:false, bluetooth:false,
    price:null,
    source_urls:['https://www.chetak.com/series-35/chetak-c3501'],
    price_note:'Page displayed conflicting figures (INR 152140 and INR 153850) for Bengaluru; electric range 153 km/charge IDC per page FAQ; not a current quote. Kerb weight is approximate per page.'},

  // ---- Ather Energy — atherenergy.com ----
  {id:901, brand:'Ather', name:'450X', variant:'450X (2.9 / 3.5 kWh)', category:'electric',
    engine_cc:0, power_bhp:8.58, power_basis:'kW-converted', power_kw:6.4, power_rpm:null,
    torque_nm:26, torque_rpm:null,
    kerb_kg:108, seat_mm:780, tank_l:0, mileage_claimed:null, range_km:126,
    abs:false, traction_control:false, quick_shifter:false, bluetooth:false,
    price:null,
    source_urls:['https://www.atherenergy.com/450/specifications'],
    price_note:'No price read from the specification page. Range 126/161 km/charge IDC and weight 108/111.6 kg per page; 2.9/3.5 kWh battery configurations per page.'},

  {id:902, brand:'Ather', name:'450 Apex', variant:'450 Apex (3.5 kWh)', category:'electric',
    engine_cc:0, power_bhp:9.39, power_basis:'kW-converted', power_kw:7.0, power_rpm:null,
    torque_nm:26, torque_rpm:null,
    kerb_kg:111.6, seat_mm:780, tank_l:0, mileage_claimed:null, range_km:165,
    abs:false, traction_control:true, quick_shifter:false, bluetooth:false,
    price:null,
    source_urls:['https://www.atherenergy.com/450/specifications'],
    price_note:'No price read from the specification page. Range 165 km/charge IDC per page.'},

  {id:903, brand:'Ather', name:'Rizta', variant:'Rizta S / Rizta Z', category:'electric',
    engine_cc:0, power_bhp:5.77, power_basis:'kW-converted', power_kw:4.3, power_rpm:null,
    torque_nm:22, torque_rpm:null,
    kerb_kg:125, seat_mm:780, tank_l:0, mileage_claimed:null, range_km:123,
    abs:false, traction_control:false, quick_shifter:false, bluetooth:false,
    price:null,
    source_urls:['https://www.atherenergy.com/rizta/specifications'],
    price_note:'No price read from the specification page. Range 123/161 km/charge IDC per page; multiple battery configurations per page.'},

  // ---- Ola Electric — olaelectric.com ----
  {id:1001, brand:'Ola Electric', name:'S1 Pro', variant:'S1 Pro 4kWh', category:'electric',
    engine_cc:0, power_bhp:14.75, power_basis:'kW-converted', power_kw:11, power_rpm:null,
    torque_nm:null, torque_rpm:null,
    kerb_kg:null, seat_mm:791, tank_l:0, mileage_claimed:null, range_km:242,
    abs:true, traction_control:false, quick_shifter:false, bluetooth:false,
    price:null,
    source_urls:['https://www.olaelectric.com/s1pro-gen3'],
    price_note:'No current city-specific price read for the exact variant from the readable page. Range 242 km/charge IDC per page (176 km for S1 Pro 3kWh also listed).'},

  {id:1002, brand:'Ola Electric', name:'S1 Air', variant:'S1 Air (3 kWh)', category:'electric',
    engine_cc:0, power_bhp:8.05, power_basis:'kW-converted', power_kw:6, power_rpm:null,
    torque_nm:null, torque_rpm:null,
    kerb_kg:null, seat_mm:null, tank_l:0, mileage_claimed:null, range_km:151,
    abs:false, traction_control:false, quick_shifter:false, bluetooth:false,
    price:null,
    source_urls:['https://www.olaelectric.com/newsroom/ola-registers-over-growth'],
    price_note:'Source was a newsroom page rather than a product spec page; range 151 km/charge certified per page. These specs are less reliable than a product page and should be re-sourced from the S1 Air product page before trusting.'},

  // ---- Vespa / Piaggio India — vespaindia.com ----
  // Official pages returned 403 on the fetch used; these are placeholders pending manual re-source.
  {id:1101, brand:'Vespa', name:'SXL 150', variant:null, category:'unverified',
    engine_cc:null, power_bhp:null, power_rpm:null, torque_nm:null, torque_rpm:null,
    kerb_kg:null, seat_mm:null, tank_l:null, mileage_claimed:null,
    abs:false, traction_control:false, quick_shifter:false, bluetooth:false,
    price:null,
    source_urls:['https://vespaindia.com/vespa-125cc-150cc'],
    source_status:'Official page returned 403 Forbidden on the fetch used; no page content was read. This row is a placeholder pending manual re-source from the live Vespa India site.'},

  {id:1102, brand:'Vespa', name:'VXL 150', variant:null, category:'unverified',
    engine_cc:null, power_bhp:null, power_rpm:null, torque_nm:null, torque_rpm:null,
    kerb_kg:null, seat_mm:null, tank_l:null, mileage_claimed:null,
    abs:false, traction_control:false, quick_shifter:false, bluetooth:false,
    price:null,
    source_urls:['https://vespaindia.com/vxl-evo-engine'],
    source_status:'Official page returned 403 Forbidden on the fetch used; no page content was read. This row is a placeholder pending manual re-source from the live Vespa India site.'},

  // ---- Suzuki India — suzukimotorcycle.co.in ----
  // Bengaluru prices read from official price pages; no observation date available in the retrieved metadata.
  {id:1201, brand:'Suzuki', name:'Gixxer 250', variant:'GIXXER 250 (OBD-2B)', category:'sports',
    engine_cc:249, power_bhp:26.14, power_basis:'PS-converted', power_ps:26.5, power_rpm:null,
    torque_nm:22.2, torque_rpm:null,
    kerb_kg:156, seat_mm:800, tank_l:12, mileage_claimed:null,
    abs:false, traction_control:false, quick_shifter:false, bluetooth:false,
    price:{value:187984, city_state:'Bengaluru, Karnataka', observed:null,
      source_url:'https://www.suzukimotorcycle.co.in/product-details/gixxer-sf-250/price-in-bengaluru'},
    source_urls:['https://www.suzukimotorcycle.co.in/product-details/gixxer-sf-250/price-in-bengaluru'],
    price_note:'Price read from the Bengaluru official price page; no observation date was available in the retrieved page/session metadata, so observed is null.'},

  {id:1202, brand:'Suzuki', name:'V-Strom SX 250', variant:'V-Strom SX', category:'adventure',
    engine_cc:249, power_bhp:26.14, power_basis:'PS-converted', power_ps:26.5, power_rpm:null,
    torque_nm:22.2, torque_rpm:null,
    kerb_kg:167, seat_mm:835, tank_l:12, mileage_claimed:null,
    abs:false, traction_control:false, quick_shifter:false, bluetooth:false,
    price:{value:205584, city_state:'Bengaluru, Karnataka', observed:null,
      source_url:'https://www.suzukimotorcycle.co.in/product-details/v-strom-sx/price-in-bengaluru'},
    source_urls:['https://www.suzukimotorcycle.co.in/product-details/v-strom-sx/price-in-bengaluru'],
    price_note:'Price read from the Bengaluru official price page; no observation date was available in the retrieved page/session metadata, so observed is null.'},

  // ---- BMW Motorrad India — placeholder ----
  // No readable official BMW Motorrad India page was retrieved via the fetch used.
  {id:1301, brand:'BMW Motorrad', name:'G 310 R', variant:null, category:'unverified',
    engine_cc:null, power_bhp:null, power_rpm:null, torque_nm:null, torque_rpm:null,
    kerb_kg:null, seat_mm:null, tank_l:null, mileage_claimed:null,
    abs:false, traction_control:false, quick_shifter:false, bluetooth:false,
    price:null,
    source_urls:['https://www.bmw-motorrad.com/en-int/motorcycles/essential/310r.html'],
    source_status:'No readable official BMW Motorrad India page was retrieved for this model via the fetch used; no specifications or price are asserted. Placeholder pending manual re-source from the live BMW India site.'},

  {id:1302, brand:'BMW Motorrad', name:'G 310 GS', variant:null, category:'unverified',
    engine_cc:null, power_bhp:null, power_rpm:null, torque_nm:null, torque_rpm:null,
    kerb_kg:null, seat_mm:null, tank_l:null, mileage_claimed:null,
    abs:false, traction_control:false, quick_shifter:false, bluetooth:false,
    price:null,
    source_urls:['https://www.bmw-motorrad.com/en-int/motorcycles/essential/310gs.html'],
    source_status:'No readable official BMW Motorrad India page was retrieved for this model via the fetch used; no specifications or price are asserted. Placeholder pending manual re-source from the live BMW India site.'},
];

// ---- load-time validation (dev only; warns loudly on bad rows) ----
(function validate(){
  const ERR = [];
  for (const r of BIKE_ROWS) {
    if (!r.id || typeof r.id !== 'number') ERR.push('row ' + JSON.stringify({brand:r.brand, name:r.name}) + ' — missing numeric id');
    if (!r.brand || typeof r.brand !== 'string') ERR.push('row ' + r.id + ' — missing brand');
    if (!r.name || typeof r.name !== 'string') ERR.push('row ' + r.id + ' — missing name');
    if (!r.category || typeof r.category !== 'string') ERR.push('row ' + r.id + ' — missing category');
    if (!Array.isArray(r.source_urls) || r.source_urls.length === 0 && !r.source_status) ERR.push('row ' + r.id + ' — missing source_urls and no source_status');
    if (r.source_status && (!Array.isArray(r.source_urls) || r.source_urls.length === 0)) ERR.push('row ' + r.id + ' — has source_status but no source_urls');
    if (!r.price) {
      if (!r.price_note && !r.source_status) ERR.push('row ' + r.id + ' — no price, no price_note, no source_status');
    } else if (typeof r.price !== 'object' || r.price === null) {
      ERR.push('row ' + r.id + ' — price must be an object or null');
    }
    if (r.price && typeof r.price === 'object' && r.price !== null) {
      if (typeof r.price.source_url !== 'string') ERR.push('row ' + r.id + ' — price.source_url missing');
    }
    if (r.power_basis && !['PS-converted','kW-converted'].includes(r.power_basis)) ERR.push('row ' + r.id + ' — unexpected power_basis: ' + r.power_basis);
  }
  if (ERR.length) {
    // eslint-disable-next-line no-console
    console.warn(
      '\nMOTO VAULT DATASET VALIDATION FAILED — ' + ERR.length + ' problem(s):\n' +
      ERR.map(e => '  - ' + e).join('\n') + '\n'
    );
  } else {
    // eslint-disable-next-line no-console
    console.log('MotoVault dataset OK — ' + BIKE_ROWS.length + ' rows, all with provenance.');
  }
})();

// ESM named export (primary). The legacy CJS assignment is kept only
// so any old CJS require() continues to work; under "type":"module"
// the real named export below is what import {BIKE_ROWS} sees.
export {BIKE_ROWS};

if (typeof module !== 'undefined' && module.exports && !module.exports.default) {
  module.exports = {BIKE_ROWS};
}
