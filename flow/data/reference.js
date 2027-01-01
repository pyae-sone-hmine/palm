window.MILL_REFERENCE = {
 "title": "Astera | Palm Oil Mill Process Architecture",
 "subtitle": "Verified reference configuration and technical planning document — Version 2 · 1 January 2027",
 "intro": [
  {
   "t": "p",
   "x": "Purpose: a mill-wide reference map for Astera to identify candidate applications by station, equipment, material stream and utility connection. The process diagrams describe the mill itself; the separate planning appendix summarizes the proposed advisory digital twin and value measurement approach, not a final scope or engineering design."
  }
 ],
 "sections": [
  {
   "title": "1. Review verdict and evidence base",
   "blocks": [
    {
     "t": "p",
     "x": "The original flowchart was substantially correct at the station level, but insufficiently detailed at the equipment and material-flow level for a digital twin. The primary fruit-to-CPO and kernel pathways were confirmed; missing items comprised intermediate tanks, material transport, recovery and recycle circuits, utility distribution, sampling and supporting infrastructure. Version 2 is a composite configuration, not a P&ID for a particular site."
    },
    {
     "t": "h",
     "x": "Named mill comparisons"
    },
    {
     "t": "p",
     "x": "S1 — Pagar Marbau Palm Oil Mill, PTPN II, Indonesia: engineering flow sheet (2009), Appendix 2, 56 numbered equipment items.",
     "links": [
      {
       "x": "S1 — Pagar Marbau Palm Oil Mill, PTPN II, Indonesia: engineering flow sheet (2009), Appendix 2, 56 numbered equipment items.",
       "href": "https://repositori.uma.ac.id/jspui/bitstream/123456789/184/7/128150020_file8.pdf#page=3"
      }
     ]
    },
    {
     "t": "p",
     "x": "Identifies the weighing/loading, sterilizing transfer, thresher, fruit conveyor, digester, press, fibre/nut processing, clarification and energy systems. It includes the balance tank, brush strainer, foot tank, desanding cyclone/tank, sludge separator, reclaimed tank, purifier, vacuum dryer, transfer tank, storage, boiler, turbine and back-pressure vessel (BPV)."
    },
    {
     "t": "p",
     "x": "S2 — Sam Sam Palm Oil Mill, SMART, Indonesia: fieldwork report, Figures 2.3 and 2.4 (detailed equipment and flow diagrams).",
     "links": [
      {
       "x": "S2 — Sam Sam Palm Oil Mill, SMART, Indonesia: fieldwork report, Figures 2.3 and 2.4 (detailed equipment and flow diagrams).",
       "href": "https://repository.polteklpp.ac.id/id/eprint/819/1/LAPORAN%20PKL%20II%20GABRIEL_1901058_PKS%20SAMSAM.pdf#page=37"
      }
     ]
    },
    {
     "t": "p",
     "x": "Confirms fruit elevator, oil gutter, sand trap, vibrating screen, crude oil tank (COT), buffer tank, continuous settling tank (CST), sludge screen and centrifuge, fat pit, recovered oil and recycle to the back tank; the kernel line includes depericarper, polishing drum, destoner, ripple mill, two lightweight dry separation stages (LTDS), clay bath, wet-kernel transfer and kernel drying/storage. It also shows fibre/shell fuel, boiler and turbo alternator, back-pressure steam and effluent land application."
    },
    {
     "t": "p",
     "x": "S3 — Johore Labis Palm Oil Mill, Achi Jaya Plantation, Malaysia: site flowcharts, Figures 3 and 4.",
     "links": [
      {
       "x": "S3 — Johore Labis Palm Oil Mill, Achi Jaya Plantation, Malaysia: site flowcharts, Figures 3 and 4.",
       "href": "https://ir.uitm.edu.my/id/eprint/80645/1/80645.pdf#page=10"
      }
     ]
    },
    {
     "t": "p",
     "x": "Confirms grading, sterilization, stripping, pressing, clarification, a sludge tank/decanter/pit, CPO vacuum drying and storage, sampling at production and CPO storage, kernel cracking/clay bath, and shell/fibre boiler fuel. Its condensate routing links to the decanter/sludge processing circuit. EFB is sent to the field, illustrating that not every site operates an EFB press."
    },
    {
     "t": "h",
     "x": "Broader industry reference"
    },
    {
     "t": "p",
     "x": "S4 — MPOB, Life Cycle Inventory of the Production of Crude Palm Oil: a Gate-to-Gate Case Study of 12 Palm Oil Mills, Appendix 1 and Table 3 (2008).",
     "links": [
      {
       "x": "S4 — MPOB, Life Cycle Inventory of the Production of Crude Palm Oil: a Gate-to-Gate Case Study of 12 Palm Oil Mills, Appendix 1 and Table 3 (2008).",
       "href": "https://palmoilis.mpob.gov.my/publications/joprv20june-vijaya.pdf#page=9"
      }
     ]
    },
    {
     "t": "p",
     "x": "The process boundary and equipment sequence cover 12 sampled mills rated 20–90 tonnes of FFB per hour. Confirms destoner, nut silo/cracker, winnowing and clay bath, sand trap/vibrating screen, pure oil tank, desander/strainer, reclaimed oil from pits, holding tank, vacuum dryer and CPO storage."
    },
    {
     "t": "p",
     "x": "S5 — Sabah Environmental Protection Department, Guideline on Waste Management (Effluent and Solid Wastes) for Palm Oil Mills in Sabah, Fig. 3-1 and sections 3–5.",
     "links": [
      {
       "x": "S5 — Sabah Environmental Protection Department, Guideline on Waste Management (Effluent and Solid Wastes) for Palm Oil Mills in Sabah, Fig. 3-1 and sections 3–5.",
       "href": "https://epd.sabah.gov.my/v3/wp-content/uploads/2023/06/Guideline_POME_EPDWeb.pdf#page=45"
      }
     ]
    },
    {
     "t": "p",
     "x": "Confirms typical FFB reception, EFB processing, oil clarification, fibre/kernel processing, air emissions/dust, POME collection and treatment. Major POME sources are sterilizer condensate, separation sludge and wet kernel washwater; minor flows may include boiler blowdown, dryer/tank overflow and floor washings where appropriately routed."
    },
    {
     "t": "p",
     "x": "S6 — MPOB Palm Oil Engineering Bulletin No. 122, palm oil mill material balance and oil recovery, Figure 1.",
     "links": [
      {
       "x": "S6 — MPOB Palm Oil Engineering Bulletin No. 122, palm oil mill material balance and oil recovery, Figure 1.",
       "href": "https://palmoilis.mpob.gov.my/publications/POEB/poeb122-ropandi.pdf#page=4"
      }
     ]
    },
    {
     "t": "p",
     "x": "Separates discharge volume/concentration, steam and dilution water, processing products, reclaimed oil and multiple wastewater streams. Pit oil may be marketed separately as lower-grade oil; recovery/return routing depends on quality and the mill."
    },
    {
     "t": "p",
     "x": "S7 — JICA, Project on Promotion of Green Economy with Palm Oil Industry for Biodiversity Conservation in Malaysia, Fig. 3-2 and mill study.",
     "links": [
      {
       "x": "S7 — JICA, Project on Promotion of Green Economy with Palm Oil Industry for Biodiversity Conservation in Malaysia, Fig. 3-2 and mill study.",
       "href": "https://openjicareport.jica.go.jp/pdf/1000025354.pdf#page=24"
      }
     ]
    },
    {
     "t": "p",
     "x": "Documents a real mill's boiler–turbine–process steam system, water treatment, fibre/shell fuel, electricity and pond-based wastewater treatment/land application."
    },
    {
     "t": "p",
     "x": "S8 — Setiawan et al., Jurnal Teknik Pertanian Lampung 14(5), 2025, Figure 1: 60-t FFB/h reference mass balance.",
     "links": [
      {
       "x": "S8 — Setiawan et al., Jurnal Teknik Pertanian Lampung 14(5), 2025, Figure 1: 60-t FFB/h reference mass balance.",
       "href": "https://jurnal.fp.unila.ac.id/index.php/JTP/article/download/9758/6594/45775#page=3"
      }
     ]
    },
    {
     "t": "p",
     "x": "Presents an Indonesian technical reference including EFB shredder/press, oil recovery and sludge separator, both dry and wet kernel separation, steam turbine, BPV, water supply and waste streams. It is a reference example, not claimed to be measured operating data from a named mill."
    },
    {
     "t": "p",
     "x": "S9 — MOSTA technical presentation, Water Treatment in the Palm Oil Mill, steam turbine and BPV schematic.",
     "links": [
      {
       "x": "S9 — MOSTA technical presentation, Water Treatment in the Palm Oil Mill, steam turbine and BPV schematic.",
       "href": "https://mosta.org.my/wp-content/uploads/2017/07/1.2-Ng-Say-Bock-1.pdf#page=35"
      }
     ]
    },
    {
     "t": "p",
     "x": "Supports the energy topology: boiler steam drives a turbine/alternator and exhaust steam enters the back-pressure vessel for process use. Actual steam pressures depend on the plant."
    }
   ]
  },
  {
   "title": "2. Audit of the original diagram",
   "blocks": [
    {
     "t": "li",
     "x": "FFB reception — correct; add internal fruit transport."
    },
    {
     "t": "li",
     "x": "Sterilization — incomplete; add cages/conveyors or other transfer system, exhaust steam and separate condensate handling."
    },
    {
     "t": "li",
     "x": "Threshing — incomplete; add fruit elevator, EFB transport, storage and alternative utilization routes."
    },
    {
     "t": "li",
     "x": "Digestion and pressing — incomplete; add oil gutter, dilution water and screened solids return where fitted."
    },
    {
     "t": "li",
     "x": "Clarification — incomplete; add buffer/balance, holding and transfer tanks, and identify distinct top oil and underflow sludge outlets."
    },
    {
     "t": "li",
     "x": "Sludge recovery — incomplete; add reclaimed oil tank and distinguish wastewater from decanter solids where a solids-producing decanter is installed."
    },
    {
     "t": "li",
     "x": "Kernel recovery — incomplete; add nut polishing/destoning, conditioning or drying, grading where installed, dry/wet separation and shell handling."
    },
    {
     "t": "li",
     "x": "EFB processing — incomplete; add optional shredding/pressing, residual biomass handling, wastewater, recovered liquor and direct field/external utilization alternative."
    },
    {
     "t": "li",
     "x": "Boiler and power — incomplete; add fuel handling, electrical distribution, auxiliary power, ash/flue gas and blowdown handling."
    },
    {
     "t": "li",
     "x": "Water treatment — incomplete; separate process water from boiler feedwater conditioning."
    },
    {
     "t": "li",
     "x": "Effluent treatment — incomplete; add collection, polishing where required, alternative permitted discharge/land application and sludge handling; distinguish pit oil from standard CPO."
    },
    {
     "t": "li",
     "x": "Quality control — missing; add sampling and lab measurements throughout the plant."
    },
    {
     "t": "li",
     "x": "Supporting infrastructure — missing; add PLC/SCADA, instrumentation, pumps, motors, drives, transport, electrical distribution, maintenance and production records."
    },
    {
     "t": "p",
     "x": "Evidence: S1–S9. Changes are station-level and equipment-level completions; optional branches and mill-dependent sequencing must be validated at the actual site."
    }
   ]
  },
  {
   "title": "3. Master process flow — mill boundary",
   "blocks": [
    {
     "t": "p",
     "x": "Figure 1. Plant-wide flow of materials, products, utility and waste streams. Solid arrows show primary flow; dashed arrows indicate utility or return connections. Detailed routing follows."
    },
    {
     "t": "fig",
     "src": "assets/figures/fig1.png",
     "n": 1
    },
    {
     "t": "p",
     "x": "System boundary: FFB receipt through CPO and palm-kernel dispatch, including EFB handling, steam/power and water systems, oil recovery and POME treatment. Plantation harvesting, downstream CPO refining and palm kernel crushing for palm kernel oil are outside the typical standalone mill boundary unless co-located. Energy and waste outputs are separately identified."
    }
   ]
  },
  {
   "title": "4. Fruit reception, sterilization, threshing and pressing",
   "blocks": [
    {
     "t": "p",
     "x": "Figure 2. Fruit handling, processing and optional empty-bunch recovery. A separate branch may route condensate to the existing recovery circuit."
    },
    {
     "t": "fig",
     "src": "assets/figures/fig2.png",
     "n": 2
    },
    {
     "t": "h",
     "x": "01 — Reception"
    },
    {
     "t": "p",
     "x": "Incoming fresh fruit bunches (FFB) are weighed, graded/sorted, held at the loading ramp and transferred using cages, conveyors or a site-specific system. Loose fruit collection and truck tare/dispatch weighing may be part of reception. Grade and arrival information are relevant quality records."
    },
    {
     "t": "h",
     "x": "02 — Sterilization and threshing"
    },
    {
     "t": "p",
     "x": "Steam enters the sterilizer; exhaust steam and oily condensate leave separately. Sterilized bunches are delivered through a tippler, hoist or transfer conveyor to the thresher (stripper). Fruitlets proceed through a fruit conveyor/elevator. EFB is conveyed to storage or onward handling. Sterilizer condensate can go to a fat pit or to a configured recovery circuit."
    },
    {
     "t": "h",
     "x": "03 — Digestion and pressing"
    },
    {
     "t": "p",
     "x": "The digester receives fruitlets and heat/steam as configured; digested mash enters a screw press. The press divides material into press liquor (oil, water and impurities) and press cake (fibre and nuts). Dilution or process water is added where required by the actual arrangement."
    },
    {
     "t": "h",
     "x": "07 — Empty fruit bunch handling"
    },
    {
     "t": "p",
     "x": "EFB can go directly to plantation mulching or external use. Where installed, EFB passes through a shredder/muncher and EFB press; pressed biomass may be used or sold, and expressed liquor is directed to recovery/separation. EFB-derived oil should follow the mill's quality and product-specific routing; aqueous residue enters the relevant effluent circuit. Suitably prepared EFB may be used as biomass fuel at sites equipped for it. S2, S3, S5, S8."
    }
   ]
  },
  {
   "title": "5. Crude oil processing, clarification and sludge recovery",
   "blocks": [
    {
     "t": "p",
     "x": "Figure 3. Conventional settling-tank oil and sludge routes, including oil return and optional screen-solids recycle. Intermediate tanks and separators vary."
    },
    {
     "t": "fig",
     "src": "assets/figures/fig3.png",
     "n": 3
    },
    {
     "t": "h",
     "x": "04 — Crude oil extraction and purification"
    },
    {
     "t": "p",
     "x": "Press liquor → oil gutter → sand trap tank → vibrating screen → crude oil tank → buffer/balance tank → continuous settling tank (CST) → pure oil tank → oil purifier → holding tank → vacuum dryer → transfer tank → CPO storage → dispatch. Individual mills may combine/omit particular tanks or use alternative separation equipment. Heat, dilution water and pumps support the process. Screened fruit solids may be returned to the digester/fruit elevator where the installed circuit permits. Sand/grit and screenings not returned require handling."
    },
    {
     "t": "h",
     "x": "05 — Sludge oil recovery"
    },
    {
     "t": "p",
     "x": "CST underflow → sludge tank → desander and strainer (order/number may differ) → sludge centrifuge/separator or decanter → reclaimed oil tank → approved return to crude oil/clarification circuit. Wastewater flows to the relevant pit/effluent system. Three-phase decanters can yield separate oil, aqueous phase and solids; other centrifuge arrangements may not generate a separate solids stream. Purifier drains are also collected. Pit oil is separately recovered or routed back depending on product specification, quality and plant design. S1–S6, S8."
    }
   ]
  },
  {
   "title": "6. Fibre and kernel recovery",
   "blocks": [
    {
     "t": "p",
     "x": "Figure 4. Press cake separation, nut cracking, dry/wet kernel separation and shell/fibre fuel pathways."
    },
    {
     "t": "fig",
     "src": "assets/figures/fig4.png",
     "n": 4
    },
    {
     "t": "p",
     "x": "06 — Press cake → cake breaker conveyor (CBC) → depericarper (nut/fibre separator). Fibre travels to a fibre cyclone and fuel-handling circuit. Nuts proceed via polishing drum, destoner, nut silo/conditioning or dryer, nut grading where fitted, and ripple mill/nut cracker. The cracked mixture is conveyed to winnowing or lightweight dry separation stages. Dry-separated kernels and kernels from wet separation (clay bath or hydrocyclone, depending on configuration) go to kernel drying; wet and dry shells are separated and routed to fuel handling or external sale. Kernel silo dryer → bulk storage → dispatch. Wet-separation washwater goes to POME handling, with dust/grit/contaminants handled separately. S1–S5, S8."
    }
   ]
  },
  {
   "title": "7. Water, steam, boiler and electrical generation",
   "blocks": [
    {
     "t": "p",
     "x": "Figure 5. Utilities and cross-station connections; asterisks mark optional or site-dependent arrangements. Utility arrows are conceptual rather than piping drawings."
    },
    {
     "t": "fig",
     "src": "assets/figures/fig5.png",
     "n": 5
    },
    {
     "t": "h",
     "x": "08 — Water"
    },
    {
     "t": "p",
     "x": "Raw water intake → water treatment → treated-water storage. Branches provide process water for pressing/clarification/wet kernel separation and feedwater to boiler-specific conditioning/treatment. The boiler feedwater tank/deaeration arrangement varies; only suitable clean condensate is returned when installed. Direct-contact sterilizer condensate is oily wastewater, not assumed to be clean boiler condensate."
    },
    {
     "t": "h",
     "x": "09 — Biomass fuel and boiler"
    },
    {
     "t": "p",
     "x": "Fibre from the depericarper and shells from kernel recovery are conveyed to fuel handling/storage. Prepared EFB may supplement fuel where configured; other shells and biomass can be sold or utilized externally. Biomass boiler generates high-pressure steam, ash, flue gas and blowdown. Flue gas is routed through fitted particulate/air pollution control and chimney; ash/blowdown are handled through appropriate site systems, not automatically mixed with oily POME."
    },
    {
     "t": "h",
     "x": "10 — Steam and electricity"
    },
    {
     "t": "p",
     "x": "Boiler → turbine → electrical generator → mill distribution, including motor drives and auxiliary systems. Turbine exhaust steam → back-pressure vessel (BPV) → process steam header → sterilization, digestion/pressing, clarification/heating, kernel drying and other equipped utilities. A pressure-reduced boiler bypass and grid/diesel backup may exist. Actual pressure/temperature, boiler and turbine sizing, power imports/exports, condensate return and equipment operating limits must be confirmed. S1, S2, S5, S7–S9."
    }
   ]
  },
  {
   "title": "8. Effluent, biogas and solid residue handling",
   "blocks": [
    {
     "t": "p",
     "x": "Figure 6. Typical POME collection, oil removal, treatment, optional biogas capture and waste outputs. Site-specific and authorized disposition routes are marked with an asterisk."
    },
    {
     "t": "fig",
     "src": "assets/figures/fig6.png",
     "n": 6
    },
    {
     "t": "h",
     "x": "11 — Wastewater collection and pit oil"
    },
    {
     "t": "p",
     "x": "POME (palm oil mill effluent) derives primarily from sterilizer condensate, clarification and sludge separation, purifier/wet kernel discharges and other oily process water. EFB-processing wastewater and oily floor/equipment washing can contribute. Minor boiler blowdown/tank overflow may join approved treatment systems or be separately handled. Collection/drains → fat pit/sludge pit → oil recovery; recovered pit oil can be sent to an appropriate recovery circuit or separately marketed, subject to quality/plant routing."
    },
    {
     "t": "h",
     "x": "12 — POME treatment"
    },
    {
     "t": "p",
     "x": "Oil-depleted wastewater → cooling/equalization as required → anaerobic ponds or digesters → aerobic treatment → settling/optional polishing → permitted land application or discharge. Exact pond number, order, treatment technology and discharge arrangement vary. Treatment sludge is periodically handled by site-appropriate processes."
    },
    {
     "t": "h",
     "x": "13 — Biogas recovery (optional)"
    },
    {
     "t": "p",
     "x": "Covered lagoons or anaerobic digesters can capture methane-rich biogas → gas conditioning/cleaning → power generation, other fuel use or flare. Open anaerobic ponds do not automatically imply captured gas or electrical generation."
    },
    {
     "t": "h",
     "x": "14 — Solid residues"
    },
    {
     "t": "p",
     "x": "Decanter solids, EFB, boiler ash, treatment sludge, fibre/shell not consumed as fuel, sand/grit and other residues have distinct handling streams: suitable reuse, composting, sale, or authorized disposal. Air emissions and dust are also part of the mill boundary. S5–S8."
    }
   ]
  },
  {
   "title": "9. Plant-wide supporting systems and data interfaces",
   "blocks": [
    {
     "t": "li",
     "x": "Laboratory and quality control — FFB grading/ripeness; CPO quality (FFA, moisture, impurities), process oil-loss samples including fibre/EFB/sludge, kernel recovery/breakage/moisture; sampling points at production and storage; effluent sampling."
    },
    {
     "t": "li",
     "x": "Instrumentation and control — installed sensors, PLCs, SCADA/HMI, read-only historian access, actuators and existing interlocks/control panels."
    },
    {
     "t": "li",
     "x": "Mechanical infrastructure — pumps, valves, motors, drives, conveyors, elevators, pipes, storage and handling equipment."
    },
    {
     "t": "li",
     "x": "Electrical infrastructure — distribution, motor control, transformers, switchgear, protective devices and backup generation where configured."
    },
    {
     "t": "li",
     "x": "Maintenance — preventive/corrective work, service intervals, worm screw wear, spare parts, operating hours and downtime records."
    },
    {
     "t": "li",
     "x": "Production and commercial records — shift logs, FFB processed, CPO/kernel product stocks and dispatch, electricity and steam, water, consumables, operating time, maintenance, inventory and realized product prices."
    },
    {
     "t": "p",
     "x": "Cross-station interfaces matter because energy, mass, recirculated oil, product stocks and waste streams are interconnected. Laboratory concentrations need matched basis (wet/dry), flow or mass, sampling point and time; repeated internal recovery streams should not be counted as independent output gains. No new sensors or optimization solutions are implied by the reference diagram."
    }
   ]
  },
  {
   "title": "10. Site-verification checklist before using the map",
   "blocks": [
    {
     "t": "li",
     "x": "Actual site PFD, P&IDs, equipment inventory/IDs and operating SOPs."
    },
    {
     "t": "li",
     "x": "Equipment model, layout and capacity; number of parallel units, routing and bypasses."
    },
    {
     "t": "li",
     "x": "PLC/SCADA tags, historian access, calibration, time stamps, sample methods and physical basis."
    },
    {
     "t": "li",
     "x": "Actual oil/sludge/pit-oil return routes; discharge, recirculation and inventory reconciliations."
    },
    {
     "t": "li",
     "x": "Utility supply and consumption, steam boiler/turbine/BPV arrangement, water and fuel circuits."
    },
    {
     "t": "li",
     "x": "Quality and safety constraints, process residence times, operator decisions and approved trial procedures."
    },
    {
     "t": "li",
     "x": "Actual treatment configuration, by-product destinations and measurable final product/waste flows."
    },
    {
     "t": "p",
     "x": "Review status: cross-checked at plant, station, equipment and major-stream levels; individual mill piping, instrumentation, equipment optionality and real operational data remain unverified. The schematic is not a construction, control or commissioning drawing."
    }
   ]
  }
 ]
};
