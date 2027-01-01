/*
 * Mill Flow process model — composite reference configuration (Astera v2, 1 Jan 2027).
 * Pure data. Stable string IDs are the join keys for future telemetry (see src/twin.js).
 *
 * Node fields: id, st (station), name, kind (icon), at [col,row], fn, pr (general operating
 * principle, supplementary to the reference), opt, notes, qc, twin, tags.
 * Flow fields: from, to, type, label, opt, note, link (drawn as off-page connectors).
 */
(function () {
  const flowTypes = {
    fruit:    { name: 'Fruit & mash', color: '#d9480f', group: 'Material' },
    oil:      { name: 'Oil & liquor', color: '#e8a100', group: 'Material' },
    recovery: { name: 'Oil recovery & recycle', color: '#d6336c', group: 'Material', dash: true },
    sludge:   { name: 'Process sludge', color: '#8a5a2b', group: 'Material' },
    nut:      { name: 'Press cake, nuts & kernels', color: '#7c6f3a', group: 'Material' },
    product:  { name: 'Product dispatch', color: '#2b8a3e', group: 'Material' },
    biomass:  { name: 'EFB & by-products', color: '#74a80f', group: 'By-product' },
    fuel:     { name: 'Biomass fuel (fibre, shell)', color: '#0c8599', group: 'By-product' },
    steam:    { name: 'Steam', color: '#e03131', group: 'Utility', dash: true },
    power:    { name: 'Electricity & drive', color: '#7048e8', group: 'Utility', dash: true },
    water:    { name: 'Water', color: '#1c7ed6', group: 'Utility', dash: true },
    effluent: { name: 'Effluent (POME)', color: '#495057', group: 'Waste' },
    residue:  { name: 'Solid residues & ash', color: '#a0522d', group: 'Waste', dot: true },
    gas:      { name: 'Exhaust, flue gas & dust', color: '#8c9bab', group: 'Waste', dot: true },
    biogas:   { name: 'Biogas', color: '#0ca678', group: 'By-product', dash: true },
  };

  const S = (id, num, name, color, src, summary, notes) => ({ id, num, name, color, src, summary, notes: notes || [] });
  const stations = [
    S('reception', '01', 'Reception', '#c2410c', ['S1', 'S3', 'S5'],
      'Incoming fresh fruit bunches (FFB) are weighed, graded/sorted, held at the loading ramp and transferred using cages, conveyors or a site-specific system.',
      ['Loose fruit collection and truck tare/dispatch weighing may be part of reception.', 'Grade and arrival information are relevant quality records.']),
    S('sterilization', '02', 'Sterilization & threshing', '#b45309', ['S1', 'S2', 'S3', 'S5'],
      'Steam enters the sterilizer; exhaust steam and oily condensate leave separately. Sterilized bunches are delivered through a tippler, hoist or transfer conveyor to the thresher (stripper). Fruitlets proceed through a fruit conveyor/elevator. EFB is conveyed to storage or onward handling.',
      ['Sterilizer condensate can go to a fat pit or to a configured recovery circuit.']),
    S('pressing', '03', 'Digestion & pressing', '#a16207', ['S1', 'S2', 'S3'],
      'The digester receives fruitlets and heat/steam as configured; digested mash enters a screw press. The press divides material into press liquor (oil, water and impurities) and press cake (fibre and nuts).',
      ['Dilution or process water is added where required by the actual arrangement.', 'Audit item: add oil gutter, dilution water and screened solids return where fitted.']),
    S('clarification', '04', 'Crude oil extraction & purification', '#ca8a04', ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S8'],
      'Press liquor → oil gutter → sand trap tank → vibrating screen → crude oil tank → buffer/balance tank → continuous settling tank (CST) → pure oil tank → oil purifier → holding tank → vacuum dryer → transfer tank → CPO storage → dispatch.',
      ['Individual mills may combine/omit particular tanks or use alternative separation equipment.', 'Heat, dilution water and pumps support the process.', 'Screened fruit solids may be returned to the digester/fruit elevator where the installed circuit permits.', 'Sand/grit and screenings not returned require handling.', 'Downstream CPO refining is outside the typical standalone mill boundary unless co-located.']),
    S('recovery', '05', 'Sludge oil recovery', '#be185d', ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S8'],
      'CST underflow → sludge tank → desander and strainer (order/number may differ) → sludge centrifuge/separator or decanter → reclaimed oil tank → approved return to crude oil/clarification circuit.',
      ['Wastewater flows to the relevant pit/effluent system.', 'Three-phase decanters can yield separate oil, aqueous phase and solids; other centrifuge arrangements may not generate a separate solids stream.', 'Purifier drains are also collected.', 'Pit oil is separately recovered or routed back depending on product specification, quality and plant design.', 'Repeated internal recovery streams should not be counted as independent output gains.']),
    S('kernel', '06', 'Fibre & kernel recovery', '#6b6128', ['S1', 'S2', 'S3', 'S4', 'S5', 'S8'],
      'Press cake → cake breaker conveyor (CBC) → depericarper (nut/fibre separator). Fibre travels to a fibre cyclone and fuel-handling circuit. Nuts proceed via polishing drum, destoner, nut silo/conditioning or dryer, nut grading where fitted, and ripple mill/nut cracker. The cracked mixture is conveyed to winnowing or lightweight dry separation stages.',
      ['Dry-separated kernels and kernels from wet separation (clay bath or hydrocyclone, depending on configuration) go to kernel drying.', 'Wet and dry shells are separated and routed to fuel handling or external sale.', 'Kernel silo dryer → bulk storage → dispatch.', 'Wet-separation washwater goes to POME handling, with dust/grit/contaminants handled separately.', 'S2 shows two lightweight dry separation stages (LTDS).', 'Palm kernel crushing for palm kernel oil is outside the typical standalone mill boundary unless co-located.']),
    S('efb', '07', 'Empty fruit bunch handling', '#4d7c0f', ['S2', 'S3', 'S5', 'S8'],
      'EFB can go directly to plantation mulching or external use. Where installed, EFB passes through a shredder/muncher and EFB press; pressed biomass may be used or sold, and expressed liquor is directed to recovery/separation.',
      ["EFB-derived oil should follow the mill's quality and product-specific routing; aqueous residue enters the relevant effluent circuit.", 'Suitably prepared EFB may be used as biomass fuel at sites equipped for it.', 'S3 sends EFB to the field, illustrating that not every site operates an EFB press.']),
    S('water', '08', 'Water', '#1d4ed8', ['S1', 'S2', 'S5', 'S7', 'S8', 'S9'],
      'Raw water intake → water treatment → treated-water storage. Branches provide process water for pressing/clarification/wet kernel separation and feedwater to boiler-specific conditioning/treatment.',
      ['The boiler feedwater tank/deaeration arrangement varies; only suitable clean condensate is returned when installed.', 'Direct-contact sterilizer condensate is oily wastewater, not assumed to be clean boiler condensate.']),
    S('boiler', '09', 'Biomass fuel & boiler', '#0e7490', ['S1', 'S2', 'S5', 'S7', 'S8', 'S9'],
      'Fibre from the depericarper and shells from kernel recovery are conveyed to fuel handling/storage. Prepared EFB may supplement fuel where configured; other shells and biomass can be sold or utilized externally. Biomass boiler generates high-pressure steam, ash, flue gas and blowdown.',
      ['Flue gas is routed through fitted particulate/air pollution control and chimney.', 'Ash/blowdown are handled through appropriate site systems, not automatically mixed with oily POME.']),
    S('power', '10', 'Steam & electricity', '#6d28d9', ['S1', 'S2', 'S5', 'S7', 'S8', 'S9'],
      'Boiler → turbine → electrical generator → mill distribution, including motor drives and auxiliary systems. Turbine exhaust steam → back-pressure vessel (BPV) → process steam header → sterilization, digestion/pressing, clarification/heating, kernel drying and other equipped utilities.',
      ['A pressure-reduced boiler bypass and grid/diesel backup may exist.', 'Actual pressure/temperature, boiler and turbine sizing, power imports/exports, condensate return and equipment operating limits must be confirmed.', 'Utility arrows are conceptual rather than piping drawings.']),
    S('collection', '11', 'Wastewater collection & pit oil', '#475569', ['S5', 'S6', 'S7', 'S8'],
      'POME (palm oil mill effluent) derives primarily from sterilizer condensate, clarification and sludge separation, purifier/wet kernel discharges and other oily process water. Collection/drains → fat pit/sludge pit → oil recovery.',
      ['EFB-processing wastewater and oily floor/equipment washing can contribute.', 'Minor boiler blowdown/tank overflow may join approved treatment systems or be separately handled.', 'Recovered pit oil can be sent to an appropriate recovery circuit or separately marketed, subject to quality/plant routing.']),
    S('treatment', '12', 'POME treatment', '#334155', ['S5', 'S6', 'S7', 'S8'],
      'Oil-depleted wastewater → cooling/equalization as required → anaerobic ponds or digesters → aerobic treatment → settling/optional polishing → permitted land application or discharge.',
      ['Exact pond number, order, treatment technology and discharge arrangement vary.', 'Treatment sludge is periodically handled by site-appropriate processes.']),
    S('biogas', '13', 'Biogas recovery (optional)', '#047857', ['S5', 'S6', 'S7', 'S8'],
      'Covered lagoons or anaerobic digesters can capture methane-rich biogas → gas conditioning/cleaning → power generation, other fuel use or flare.',
      ['Open anaerobic ponds do not automatically imply captured gas or electrical generation.']),
    S('residue', '14', 'Solid residues', '#92400e', ['S5', 'S6', 'S7', 'S8'],
      'Decanter solids, EFB, boiler ash, treatment sludge, fibre/shell not consumed as fuel, sand/grit and other residues have distinct handling streams: suitable reuse, composting, sale, or authorized disposal.',
      ['Air emissions and dust are also part of the mill boundary.']),
  ];

  // Compact positions used when every station is collapsed.
  const overview = { reception: [0, 0], sterilization: [1, 0], pressing: [2, 0], clarification: [3, 0], efb: [0, 1], kernel: [2, 1], recovery: [3, 1], water: [4, 1], residue: [0, 2], power: [1, 2], boiler: [2, 2], collection: [3, 2], treatment: [3, 3], biogas: [2, 3] };

  const nodes = [];
  const N = (st, id, name, kind, c, r, fn, pr, x) => nodes.push(Object.assign({ id, st, name, kind, at: [c, r] }, { fn, pr }, x || {}));
  const TANK = 'Holds liquid in a vessel to buffer flow between upstream and downstream equipment.';
  const CONV = 'Moves bulk material mechanically between process steps.';
  const EDGE = 'Boundary point of the mill; outside the modeled process.';

  // 01
  N('reception', 'ffb-in', 'FFB arrivals', 'in', 0, 0, 'Fresh fruit bunches arrive at the mill boundary.', EDGE, { notes: ['Plantation harvesting is outside the typical standalone mill boundary.'], qc: 'Arrival information is a relevant quality record.' });
  N('reception', 'weighbridge', 'Weighbridge', 'scale', 1, 0, 'Weighs incoming FFB.', 'A platform scale measures loaded and empty vehicle weights; the difference gives the delivered mass.', { notes: ['Truck tare/dispatch weighing may be part of reception.'], qc: 'Arrival information and FFB received are recorded.' });
  N('reception', 'grading', 'Grading / sorting', 'inspect', 2, 0, 'Grades and sorts incoming bunches.', 'Bunches are inspected against the mill’s grading criteria, typically for ripeness and defects.', { qc: 'FFB grading/ripeness.' });
  N('reception', 'ramp', 'Loading ramp', 'ramp', 2, 1, 'Holds graded FFB before transfer to sterilization.', 'Inclined bays store bunches and release them through gates into the transfer system.');
  N('reception', 'loose-fruit', 'Loose fruit collection', 'bin', 1, 1, 'Collects fruitlets detached from bunches during handling.', 'Loose fruit is gathered and returned to the process stream.', { opt: 'May be part of reception.', notes: ['The reference does not specify where loose fruit rejoins; the ramp is shown as an indicative point.'] });

  // 02
  N('sterilization', 'cages', 'Cages / conveyor', 'conv', 3, 1, 'Transfers FFB from the loading ramp to the sterilizer.', CONV, { notes: ['Cages, conveyors or a site-specific system.'] });
  N('sterilization', 'sterilizer', 'Sterilizer', 'vessel', 3, 0, 'Steams FFB. Exhaust steam and oily condensate leave separately.', 'Pressurized steam heats the bunches, which stops free fatty acid formation, loosens fruitlets and conditions the fruit for pressing.', { notes: ['Direct-contact sterilizer condensate is oily wastewater, not assumed to be clean boiler condensate.', 'S3 links condensate routing to the decanter/sludge processing circuit.'],  });
  N('sterilization', 'exhaust', 'Exhaust steam', 'out', 4, 1, 'Steam exhausted from the sterilizer, separate from condensate.', EDGE);
  N('sterilization', 'tippler', 'Tippler / hoist / transfer', 'conv', 4, 0, 'Delivers sterilized bunches to the thresher.', 'Cages are tipped or hoisted, or bunches are conveyed, to feed the thresher.');
  N('sterilization', 'thresher', 'Thresher / stripper', 'drum', 5, 0, 'Separates sterilized bunches into fruitlets and empty fruit bunches (EFB).', 'A rotating drum lifts and drops bunches so loosened fruitlets detach and fall through openings while empty bunches pass out the end.', { qc: 'Process oil-loss samples including EFB.',  });
  N('sterilization', 'elevator', 'Fruit conveyor / elevator', 'elev', 6, 0, 'Carries fruitlets to the digester.', CONV, { notes: ['Screened fruit solids may be returned here or to the digester where the installed circuit permits.'] });

  // 03
  N('pressing', 'digester', 'Digester', 'digester', 7, 2, 'Receives fruitlets and heat/steam as configured and produces digested mash.', 'Rotating arms stir heated fruit in a vertical vessel, breaking up the mesocarp and releasing oil from the cells.', { });
  N('pressing', 'press', 'Screw press', 'press', 7, 3, 'Divides digested mash into press liquor (oil, water and impurities) and press cake (fibre and nuts).', 'Worm screws compress the mash in a perforated cage; liquor drains through the perforations and cake leaves against a restricting cone.', { qc: 'Process oil-loss samples including fibre; nut breakage.', notes: ['Worm screw wear is a listed maintenance item.'] });

  // 07
  N('efb', 'efb-store', 'EFB conveyor / storage', 'conv', 5, 2, 'Conveys and stores EFB from the thresher.', CONV, { qc: 'Process oil-loss samples including EFB.',  });
  N('efb', 'efb-mulch', 'Mulch / external use', 'out', 5, 3, 'Direct route for EFB to plantation mulching or external use.', EDGE);
  N('efb', 'shredder', 'EFB shredder / muncher', 'mill', 4, 2, 'Shreds EFB ahead of pressing.', 'Rotating cutters or teeth tear bunches into smaller fibrous pieces.', { opt: 'Where installed.',  });
  N('efb', 'efb-press', 'EFB press', 'press', 3, 2, 'Presses shredded EFB into pressed biomass and expressed liquor.', 'Mechanical compression squeezes residual liquid from the shredded fibre.', { opt: 'Where installed.',  });
  N('efb', 'efb-biomass', 'Pressed biomass', 'bin', 2, 2, 'Pressed EFB biomass that may be used or sold.', 'Handling and storage of the pressed fibre.', { opt: 'Where EFB pressing is installed.', notes: ['Suitably prepared EFB may be used as biomass fuel at sites equipped for it.'] });
  N('efb', 'efb-recov', 'EFB liquor recovery / separation', 'sep', 3, 3, 'Recovers oil from expressed EFB liquor; aqueous residue enters the relevant effluent circuit.', 'Separation of the oil phase from the aqueous phase; the equipment used depends on the mill.', { opt: 'Where EFB pressing is installed.', notes: ["EFB-derived oil should follow the mill's quality and product-specific routing."] });
  N('efb', 'efb-oil', 'EFB-derived oil routing', 'out', 2, 3, "Product-specific routing of EFB-derived oil under the mill's quality rules.", EDGE, { opt: 'Destination depends on the mill.' });

  // 04
  N('clarification', 'gutter', 'Oil gutter', 'gutter', 12, 4, 'Collects press liquor from the screw press.', 'A channel carries liquor away from the press by gravity.');
  N('clarification', 'sand-trap', 'Sand trap tank', 'tank', 11, 4, 'Removes sand and grit from press liquor.', 'Slower flow in the tank lets heavy sand and grit settle out.');
  N('clarification', 'screen', 'Vibrating screen', 'screen', 10, 4, 'Screens fruit solids from press liquor.', 'A vibrating mesh retains coarse solids while liquid passes through.', { notes: ['Screenings not returned require handling.'] });
  N('clarification', 'cot', 'Crude oil tank (COT)', 'tank', 9, 4, 'Holds screened crude oil and receives approved recovered-oil returns.', TANK, { notes: ['Figure 3 shows dilution/process water entering here; the actual addition point depends on the arrangement.'] });
  N('clarification', 'buffer', 'Buffer / balance tank', 'tank', 8, 4, 'Buffers feed between the crude oil tank and the settling tank.', TANK, { notes: ['Individual mills may combine/omit particular tanks.'] });
  N('clarification', 'cst', 'Continuous settling tank (CST)', 'cst', 7, 4, 'Separates crude oil into distinct top oil and underflow sludge outlets.', 'In a heated, quiescent tank the lighter oil rises and is skimmed off the top, while heavier water and solids leave as underflow.', { notes: ['Figure 3 shows a conventional settling-tank route; alternative separation equipment may be used.'] });
  N('clarification', 'pure-oil', 'Pure oil tank', 'tank', 7, 5, 'Receives top oil from the CST.', TANK);
  N('clarification', 'purifier', 'Oil purifier', 'sep', 8, 5, 'Purifies oil; drains are collected as wastewater.', 'A high-speed centrifuge separates remaining water and fine solids from the oil.');
  N('clarification', 'holding', 'Holding tank', 'tank', 9, 5, 'Holds purified oil ahead of vacuum drying.', TANK);
  N('clarification', 'vac-dryer', 'Vacuum dryer', 'digester', 10, 5, 'Dries purified oil.', 'Reduced pressure lets residual moisture evaporate from the warm oil.');
  N('clarification', 'transfer', 'Transfer tank', 'tank', 11, 5, 'Holds dried oil for transfer to storage.', TANK, { qc: 'Sampling at production (S3).' });
  N('clarification', 'cpo-store', 'CPO storage', 'storage', 12, 5, 'Stores crude palm oil before dispatch.', 'Bulk tanks hold finished oil.', { qc: 'CPO quality (FFA, moisture, impurities); sampling at CPO storage.' });
  N('clarification', 'cpo-out', 'CPO dispatch', 'out', 13, 5, 'Dispatches CPO from the mill.', EDGE, { notes: ['Downstream CPO refining is outside the typical standalone mill boundary unless co-located.'] });

  // 05
  N('recovery', 'sludge-tank', 'Sludge tank', 'tank', 7, 7, 'Receives CST underflow sludge.', TANK);
  N('recovery', 'desander', 'Desander', 'cyclone', 8, 7, 'Removes sand from sludge ahead of the separator.', 'Typically a hydrocyclone in which centrifugal action throws heavy grit out of the liquid.', { notes: ['Order/number of desander and strainer may differ.'] });
  N('recovery', 'strainer', 'Strainer', 'screen', 9, 7, 'Strains coarse solids from sludge.', 'A screen retains fibrous solids; S1 lists a brush strainer.', { notes: ['Order/number of desander and strainer may differ.'] });
  N('recovery', 'separator', 'Sludge separator / decanter', 'sep', 10, 7, 'Recovers oil from sludge and discharges wastewater.', 'Centrifugal force separates phases by density.', { qc: 'Process oil-loss samples including sludge.', notes: ['Three-phase decanters can yield separate oil, aqueous phase and solids; other centrifuge arrangements may not generate a separate solids stream.'] });
  N('recovery', 'reclaimed', 'Reclaimed oil tank', 'tank', 11, 7, 'Collects recovered oil for approved return to the crude oil/clarification circuit.', TANK, { notes: ['Repeated internal recovery streams should not be counted as independent output gains.'] });

  // 06
  N('kernel', 'cbc', 'Cake breaker conveyor', 'conv', 5, 4, 'Receives press cake and conveys it to the depericarper.', 'Paddles break up the compacted cake and allow some moisture to evaporate.');
  N('kernel', 'depericarper', 'Depericarper', 'column', 4, 4, 'Separates nuts from fibre.', 'An upward air stream lifts light fibre while heavier nuts fall.');
  N('kernel', 'fibre-cyclone', 'Fibre cyclone', 'cyclone', 5, 5, 'Collects fibre for the fuel-handling circuit.', 'Swirling air throws fibre to the wall, where it drops out of the air stream.', { qc: 'Process oil-loss samples including fibre.' });
  N('kernel', 'polishing', 'Nut polishing drum', 'drum', 3, 4, 'Polishes nuts after the depericarper.', 'Tumbling in a rotating drum removes remaining fibre from the nuts.');
  N('kernel', 'destoner', 'Destoner', 'column', 2, 4, 'Removes stones and heavy contaminants from nuts.', 'Air flow carries nuts onward while heavier stones and metal drop out.');
  N('kernel', 'nut-silo', 'Nut silo / conditioning', 'silo', 1, 4, 'Conditions or dries nuts before cracking.', 'Drying shrinks the kernel away from the shell, which aids cracking.');
  N('kernel', 'nut-grading', 'Nut grading', 'screen', 0, 4, 'Grades nuts before cracking.', 'A grading screen sorts nuts by size.', { opt: 'Where fitted.' });
  N('kernel', 'cracker', 'Ripple mill / nut cracker', 'mill', 0, 5, 'Cracks nuts into a mixture of kernels and shell.', 'Nuts are broken by impact or by shearing between a rotor and a rippled stator.', { qc: 'Kernel recovery/breakage.' });
  N('kernel', 'mix-conv', 'Cracked mixture conveyor', 'conv', 1, 5, 'Conveys cracked mixture to dry separation.', CONV);
  N('kernel', 'winnow', 'Dry separation / winnowing', 'column', 2, 5, 'Separates dry kernel, dry shell and a remaining mixture.', 'Air streams separate particles by their aerodynamic behaviour.', { notes: ['S2 includes two lightweight dry separation stages (LTDS).'] });
  N('kernel', 'dry-shell', 'Dry shell', 'bin', 3, 5, 'Shell from dry separation, routed to fuel handling or external sale.', CONV);
  N('kernel', 'wet-sep', 'Clay bath / hydrocyclone', 'bath', 2, 6, 'Wet separation of the remaining kernel/shell mixture.', 'Density separation: in a clay bath kernels float and shell sinks; in a hydrocyclone centrifugal action in water separates them.', { notes: ['Clay bath or hydrocyclone, depending on configuration.'] });
  N('kernel', 'wet-shell', 'Wet shell', 'bin', 3, 6, 'Shell from wet separation, routed to fuel handling or external sale.', CONV);
  N('kernel', 'kernels', 'Separated kernels', 'conv', 1, 6, 'Combines dry- and wet-separated kernels for drying.', CONV, { notes: ['S2 shows wet-kernel transfer.'] });
  N('kernel', 'k-dryer', 'Kernel silo dryer', 'silo', 0, 6, 'Dries separated kernels.', 'Heated air passes through the kernels in a silo to reduce moisture.', { qc: 'Kernel moisture.' });
  N('kernel', 'k-store', 'Kernel bulk storage', 'storage', 0, 7, 'Stores dried kernels.', 'Bulk storage holds kernels before dispatch.', { qc: 'Sampling points at production and storage.' });
  N('kernel', 'k-out', 'Kernel dispatch', 'out', 1, 7, 'Dispatches palm kernels from the mill.', EDGE, { notes: ['Palm kernel crushing is outside the typical standalone mill boundary unless co-located.'] });

  // 08
  N('water', 'intake', 'Raw water intake', 'in', 8, 2, 'Draws raw water into the mill.', EDGE);
  N('water', 'wtp', 'Water treatment', 'bath', 9, 2, 'Treats raw water for mill use.', 'Typically clarification and filtration; the actual process is site-specific.');
  N('water', 'wt-store', 'Treated-water storage', 'storage', 10, 2, 'Stores treated water for process and boiler branches.', TANK);
  N('water', 'proc-water', 'Process water supply', 'header', 10, 3, 'Supplies process water for pressing, clarification and wet kernel separation.', 'A distribution system delivers water to users.');
  N('water', 'bwt', 'Boiler water conditioning', 'bath', 9, 3, 'Boiler-specific conditioning/treatment of feedwater.', 'Typically softening or demineralization to limit scale and corrosion.');
  N('water', 'feedwater', 'Feedwater tank / deaeration', 'tank', 8, 3, 'Holds and prepares boiler feedwater.', 'Deaeration removes dissolved gases from feedwater before it enters the boiler.', { notes: ['The arrangement varies; only suitable clean condensate is returned when installed.'] });

  // 09
  N('boiler', 'fuel', 'Fuel handling / storage', 'bin', 7, 8, 'Receives and stores fibre, shell and, where configured, prepared EFB.', 'Conveyors and storage deliver biomass fuel to the boiler.');
  N('boiler', 'boiler', 'Biomass boiler', 'boiler', 8, 8, 'Burns biomass to generate high-pressure steam; also produces ash, flue gas and blowdown.', 'Combustion heat in the furnace boils feedwater into steam.', { notes: ['Actual pressure/temperature and boiler sizing must be confirmed.'] });
  N('boiler', 'flue', 'Flue gas control', 'cyclone', 8, 9, 'Fitted particulate/air pollution control for boiler flue gas.', 'Typically dust collectors that remove particulates from flue gas.');
  N('boiler', 'chimney', 'Chimney', 'stack', 9, 9, 'Releases flue gas after control.', 'A stack discharges flue gas to atmosphere.');
  N('boiler', 'blowdown', 'Blowdown handling', 'tank', 10, 9, 'Handles boiler blowdown through appropriate site systems.', 'Blowdown removes concentrated boiler water to control dissolved solids.', { notes: ['Not automatically mixed with oily POME.'] });
  N('boiler', 'ash', 'Ash handling', 'bin', 7, 9, 'Handles boiler ash through appropriate site systems.', 'Ash is removed from the furnace and collected.');

  // 10
  N('power', 'turbine', 'Steam turbine', 'turbine', 5, 8, 'Expands high-pressure boiler steam to drive the generator.', 'Steam expanding through bladed stages turns a shaft.', { notes: ['Actual steam pressures depend on the plant.'] });
  N('power', 'bpv', 'Back-pressure vessel (BPV)', 'vessel', 5, 9, 'Receives turbine exhaust steam for process use.', 'A receiver vessel collects lower-pressure exhaust steam.', {  });
  N('power', 'header', 'Process steam header', 'header', 4, 9, 'Distributes process steam to sterilization, digestion/pressing, clarification/heating, kernel drying and other equipped utilities.', 'A common manifold supplies several steam users.');
  N('power', 'other-steam', 'Other equipped utilities', 'out', 3, 10, 'Other utilities equipped to use process steam.', EDGE, { opt: 'Site-dependent.' });
  N('power', 'clean-cond', 'Clean condensate return', 'tank', 4, 10, 'Returns suitable clean condensate to feedwater when installed.', 'Condensate from indirect heating can be collected and reused.', { opt: 'When installed; only suitable clean condensate.' });
  N('power', 'generator', 'Electrical generator', 'gen', 4, 8, 'Generates electricity from turbine shaft power.', 'An alternator converts rotation into electrical power.');
  N('power', 'backup', 'Grid / diesel backup', 'in', 2, 8, 'Backup electrical supply.', 'Grid connection or a diesel generating set.', { opt: 'May exist.', notes: ['Power imports/exports must be confirmed.'] });
  N('power', 'dist', 'Electrical distribution', 'elec', 3, 8, 'Distributes electricity across the mill.', 'Switchgear, transformers, protective devices and motor control distribute power.');
  N('power', 'motors', 'Mill motors, drives & auxiliaries', 'motor', 3, 9, 'Motor drives and auxiliary systems across the mill.', 'Electric motors drive pumps, conveyors and rotating equipment.');

  // 11
  N('collection', 'washings', 'Oily floor / equipment washings', 'in', 12, 11, 'Oily washings that can contribute to POME.', EDGE, { opt: 'Can contribute, where appropriately routed.' });
  N('collection', 'overflow', 'Tank / dryer overflow', 'in', 12, 12, 'Minor overflow that may join approved treatment or be separately handled.', EDGE, { opt: 'Minor flow; site-dependent.' });
  N('collection', 'drains', 'Wastewater collection / drains', 'gutter', 11, 11, 'Collects POME from across the mill.', 'Drains and channels convey wastewater to the pit.');
  N('collection', 'fat-pit', 'Fat pit / sludge pit', 'bath', 10, 11, 'Receives collected wastewater and allows residual oil removal.', 'Residual oil floats to the surface and is skimmed off.');
  N('collection', 'pit-oil', 'Pit oil recovery', 'tank', 10, 12, 'Recovers pit oil for reprocessing or separate sale.', TANK, { notes: ['Routing depends on product specification, quality and plant design.', 'Pit oil is distinct from standard CPO.'] });
  N('collection', 'pit-sale', 'Pit oil separate sale', 'out', 11, 12, 'Pit oil marketed separately as lower-grade oil.', EDGE, { opt: 'Quality-dependent.' });

  // 12
  N('treatment', 'cooling', 'Cooling / equalization', 'pond', 8, 11, 'Cools and equalizes oil-depleted wastewater as required.', 'Holding reduces temperature and evens out flow and load.', { opt: 'As required.' });
  N('treatment', 'anaerobic', 'Anaerobic ponds / digesters', 'pond', 7, 11, 'Anaerobic treatment of POME.', 'Microorganisms break down organic matter without oxygen, producing methane-rich biogas.', { notes: ['Exact pond number, order and technology vary.'] });
  N('treatment', 'aerobic', 'Aerobic treatment', 'pond', 6, 11, 'Further biological treatment after the anaerobic stage.', 'Microorganisms break down remaining organic matter in the presence of oxygen.');
  N('treatment', 'polish', 'Settling / polishing', 'pond', 5, 11, 'Settling and optional polishing of treated effluent.', 'Suspended solids settle; polishing adds further treatment where required.', { notes: ['Polishing where required.'] });
  N('treatment', 't-sludge', 'Treatment sludge', 'bin', 6, 12, 'Sludge from treatment, periodically handled by site-appropriate processes.', 'Accumulated solids are removed periodically.');
  N('treatment', 'land', 'Land application', 'out', 4, 11, 'Permitted land application of treated effluent.', EDGE, { opt: 'Site-specific and authorized.', qc: 'Effluent sampling.' });
  N('treatment', 'discharge', 'Permitted discharge', 'out', 4, 12, 'Permitted discharge of treated effluent.', EDGE, { opt: 'Site-specific and authorized.', qc: 'Effluent sampling.' });

  // 13
  N('biogas', 'gas-clean', 'Biogas capture & cleaning', 'column', 8, 13, 'Captures and conditions/cleans methane-rich biogas.', 'Gas from a covered lagoon or digester is typically dehumidified and cleaned before use.', { opt: 'Covered lagoons or anaerobic digesters only.' });
  N('biogas', 'gas-gen', 'Biogas power generation', 'gen', 9, 13, 'Generates power from biogas.', 'Typically a gas engine driving a generator.', { opt: 'Optional route.' });
  N('biogas', 'gas-fuel', 'Other fuel use / combustion', 'boiler', 8, 14, 'Other fuel use of biogas.', 'Combustion of biogas for heat.', { opt: 'Optional route.' });
  N('biogas', 'flare', 'Flare', 'stack', 9, 14, 'Flares biogas.', 'Controlled combustion of surplus biogas.', { opt: 'Optional route.' });

  // 14
  N('residue', 'res-dec', 'Decanter solids', 'bin', 0, 11, 'Handles solids from a solids-producing decanter.', 'Distinct handling stream.', { opt: 'If fitted.' });
  N('residue', 'res-grit', 'Sand, grit & contaminants', 'bin', 1, 11, 'Handles sand, grit, dust, contaminants and screenings not returned.', 'Distinct handling stream.');
  N('residue', 'res-ash', 'Boiler ash', 'bin', 2, 11, 'Handles boiler ash.', 'Distinct handling stream.');
  N('residue', 'res-bio', 'Surplus fibre, shell & EFB', 'bin', 0, 12, 'Handles fibre/shell not consumed as fuel and EFB residues.', 'Distinct handling stream.');
  N('residue', 'res-out', 'Reuse, composting, sale or disposal', 'out', 1, 12, 'Suitable reuse, composting, sale, or authorized disposal.', EDGE);
  N('residue', 'res-sludge', 'Treatment sludge handling', 'bin', 2, 12, 'Handles treatment sludge.', 'Distinct handling stream.');

  const flows = [];
  const F = (from, to, type, label, x) => flows.push(Object.assign({ id: `${from}>${to}:${type}`, from, to, type, label }, x || {}));
  const chain = (type, label, ...ids) => ids.slice(1).forEach((id, i) => F(ids[i], id, type, label));
  const O = (opt, x) => Object.assign({ opt }, x || {});
  const L = (x) => Object.assign({ link: true }, x || {});

  chain('fruit', 'FFB', 'ffb-in', 'weighbridge', 'grading', 'ramp', 'cages', 'sterilizer');
  F('grading', 'loose-fruit', 'fruit', 'Loose fruit', O('May be part of reception'));
  F('loose-fruit', 'ramp', 'fruit', 'Collected loose fruit', O('Indicative rejoin point'));
  chain('fruit', 'Sterilized bunches', 'sterilizer', 'tippler', 'thresher');
  F('sterilizer', 'exhaust', 'gas', 'Exhaust steam');
  F('sterilizer', 'drains', 'effluent', 'Oily sterilizer condensate', L());
  F('sterilizer', 'sludge-tank', 'recovery', 'Condensate to recovery circuit', L(O('Configured recovery circuit', { note: 'S3 links condensate to the decanter/sludge processing circuit. Entry point is indicative.' })));
  chain('fruit', 'Fruitlets', 'thresher', 'elevator', 'digester');
  F('digester', 'press', 'fruit', 'Digested mash');
  F('thresher', 'efb-store', 'biomass', 'EFB');
  F('efb-store', 'efb-mulch', 'biomass', 'EFB');
  const E = O('Where installed');
  F('efb-store', 'shredder', 'biomass', 'EFB', E);
  F('shredder', 'efb-press', 'biomass', 'Shredded EFB', E);
  F('efb-press', 'efb-biomass', 'biomass', 'Pressed biomass', E);
  F('efb-press', 'efb-recov', 'recovery', 'Expressed liquor', E);
  F('efb-recov', 'efb-oil', 'recovery', 'EFB-derived oil', O('Quality and product-specific routing'));
  F('efb-recov', 'drains', 'effluent', 'Aqueous residue', L(E));
  F('efb-biomass', 'fuel', 'fuel', 'Prepared EFB fuel', L(O('Sites equipped for it')));
  F('efb-biomass', 'res-bio', 'biomass', 'EFB residue for use or sale', L(E));

  F('press', 'gutter', 'oil', 'Press liquor');
  chain('oil', 'Press liquor', 'gutter', 'sand-trap', 'screen');
  chain('oil', 'Crude oil', 'screen', 'cot', 'buffer', 'cst');
  F('cst', 'pure-oil', 'oil', 'Top oil');
  F('pure-oil', 'purifier', 'oil', 'Oil');
  chain('oil', 'Purified oil', 'purifier', 'holding', 'vac-dryer');
  chain('oil', 'Dried CPO', 'vac-dryer', 'transfer', 'cpo-store');
  F('cpo-store', 'cpo-out', 'product', 'CPO');
  F('screen', 'digester', 'recovery', 'Screened fruit solids return', O('Where the installed circuit permits', { note: 'May return to the digester or fruit elevator.' }));
  F('sand-trap', 'res-grit', 'residue', 'Sand / grit', L());
  F('screen', 'res-grit', 'residue', 'Screenings not returned', L(O('Where not returned')));
  F('purifier', 'drains', 'effluent', 'Purifier aqueous discharge', L());

  F('cst', 'sludge-tank', 'sludge', 'Underflow sludge');
  chain('sludge', 'Sludge', 'sludge-tank', 'desander', 'strainer', 'separator');
  F('desander', 'res-grit', 'residue', 'Sand / grit', L());
  F('separator', 'reclaimed', 'recovery', 'Recovered oil');
  F('reclaimed', 'cot', 'recovery', 'Approved oil return', { note: 'Figure 3 returns to the crude oil tank; the approved point depends on the mill.' });
  F('separator', 'drains', 'effluent', 'Separation wastewater', L());
  F('separator', 'res-dec', 'residue', 'Decanter solids', L(O('If a solids-producing decanter is fitted')));

  F('press', 'cbc', 'nut', 'Press cake');
  F('cbc', 'depericarper', 'nut', 'Broken press cake');
  F('depericarper', 'fibre-cyclone', 'fuel', 'Fibre');
  F('fibre-cyclone', 'fuel', 'fuel', 'Fibre fuel');
  F('fibre-cyclone', 'res-bio', 'biomass', 'Fibre not used as fuel', L(O('Where not consumed as fuel')));
  chain('nut', 'Nuts', 'depericarper', 'polishing', 'destoner', 'nut-silo', 'nut-grading', 'cracker');
  flows.find(f => f.to === 'nut-grading').note = 'Grading where fitted; otherwise nuts pass directly to the cracker.';
  flows.find(f => f.from === 'nut-grading').note = 'Grading where fitted.';
  F('destoner', 'res-grit', 'residue', 'Stones / contaminants', L());
  chain('nut', 'Cracked mixture', 'cracker', 'mix-conv', 'winnow');
  F('winnow', 'kernels', 'nut', 'Dry kernel');
  F('winnow', 'wet-sep', 'nut', 'Remaining mixture');
  F('winnow', 'dry-shell', 'fuel', 'Dry shell');
  F('winnow', 'res-grit', 'gas', 'Dust', L({ note: 'Dust is handled separately; the collection equipment is not specified.' }));
  F('wet-sep', 'kernels', 'nut', 'Wet-separated kernels');
  F('wet-sep', 'wet-shell', 'fuel', 'Wet shell');
  F('wet-sep', 'drains', 'effluent', 'Wet kernel washwater', L());
  F('dry-shell', 'fuel', 'fuel', 'Dry shell fuel');
  F('wet-shell', 'fuel', 'fuel', 'Wet shell fuel');
  F('dry-shell', 'res-bio', 'biomass', 'Shell for external sale', L(O('Alternative to fuel use')));
  F('wet-shell', 'res-bio', 'biomass', 'Shell for external sale', L(O('Alternative to fuel use')));
  F('kernels', 'k-dryer', 'nut', 'Kernels');
  F('k-dryer', 'k-store', 'nut', 'Dried kernels');
  F('k-store', 'k-out', 'product', 'Palm kernels');

  F('intake', 'wtp', 'water', 'Raw water');
  F('wtp', 'wt-store', 'water', 'Treated water');
  F('wt-store', 'proc-water', 'water', 'Process water');
  F('wt-store', 'bwt', 'water', 'Treated water');
  F('bwt', 'feedwater', 'water', 'Conditioned feedwater');
  F('feedwater', 'boiler', 'water', 'Boiler feedwater', L());
  F('proc-water', 'press', 'water', 'Dilution / process water', L(O('Where required by the actual arrangement')));
  F('proc-water', 'cot', 'water', 'Dilution / process water', L(O('Where required')));
  F('proc-water', 'wet-sep', 'water', 'Process water', L());

  F('fuel', 'boiler', 'fuel', 'Biomass fuel');
  F('boiler', 'flue', 'gas', 'Flue gas');
  F('flue', 'chimney', 'gas', 'Treated flue gas');
  F('boiler', 'blowdown', 'water', 'Blowdown');
  F('blowdown', 'drains', 'effluent', 'Minor blowdown', L(O('Only where approved; otherwise handled separately')));
  F('boiler', 'ash', 'residue', 'Ash');
  F('ash', 'res-ash', 'residue', 'Boiler ash', L());

  F('boiler', 'turbine', 'steam', 'High-pressure steam');
  F('boiler', 'header', 'steam', 'Pressure-reduced bypass', L(O('May exist')));
  F('turbine', 'bpv', 'steam', 'Turbine exhaust steam');
  F('bpv', 'header', 'steam', 'Process steam');
  F('turbine', 'generator', 'power', 'Shaft drive');
  F('generator', 'dist', 'power', 'Electricity');
  F('backup', 'dist', 'power', 'Backup electricity', O('May exist'));
  F('dist', 'motors', 'power', 'Electricity');
  F('header', 'sterilizer', 'steam', 'Process steam', L());
  F('header', 'digester', 'steam', 'Heat / steam', L({ note: 'As configured.' }));
  F('header', 'cst', 'steam', 'Clarification heating', L({ note: 'Heat supports clarification; the specific heated equipment is indicative.' }));
  F('header', 'k-dryer', 'steam', 'Steam for kernel drying', L());
  F('header', 'other-steam', 'steam', 'Process steam', O('Site-dependent'));
  F('header', 'clean-cond', 'water', 'Clean condensate from indirect users', O('When installed', { note: 'Figure 5 shows this return from the process steam users.' }));
  F('clean-cond', 'feedwater', 'water', 'Clean condensate', L(O('When installed')));

  F('washings', 'drains', 'effluent', 'Oily washings', O('Can contribute'));
  F('overflow', 'drains', 'effluent', 'Overflow', O('Minor flow; site-dependent'));
  F('drains', 'fat-pit', 'effluent', 'POME');
  F('fat-pit', 'pit-oil', 'recovery', 'Pit oil');
  F('pit-oil', 'reclaimed', 'recovery', 'Pit oil to recovery', L(O('Quality-dependent', { note: 'Sent to an appropriate recovery circuit; entry point is indicative.' })));
  F('pit-oil', 'pit-sale', 'product', 'Lower-grade pit oil', O('Quality-dependent'));
  F('fat-pit', 'cooling', 'effluent', 'Oil-depleted wastewater');
  chain('effluent', 'Wastewater', 'cooling', 'anaerobic', 'aerobic', 'polish');
  F('polish', 'land', 'effluent', 'Treated effluent', O('Site-specific and authorized'));
  F('polish', 'discharge', 'effluent', 'Treated effluent', O('Site-specific and authorized'));
  F('anaerobic', 't-sludge', 'residue', 'Treatment sludge');
  F('polish', 't-sludge', 'residue', 'Treatment sludge');
  F('t-sludge', 'res-sludge', 'residue', 'Treatment sludge');

  const G = O('Optional biogas recovery');
  F('anaerobic', 'gas-clean', 'biogas', 'Captured biogas', G);
  F('gas-clean', 'gas-gen', 'biogas', 'Cleaned biogas', G);
  F('gas-clean', 'gas-fuel', 'biogas', 'Cleaned biogas', G);
  F('gas-clean', 'flare', 'biogas', 'Biogas', G);
  F('gas-gen', 'dist', 'power', 'Biogas electricity', L(O('Optional; connection indicative')));

  ['res-dec', 'res-grit', 'res-ash', 'res-bio', 'res-sludge'].forEach(id => F(id, 'res-out', 'residue', 'Residue disposition'));

  window.MILL_MODEL = { version: '2.0', title: 'Astera Mill Flow', flowTypes, overview, stations, nodes, flows };
})();
