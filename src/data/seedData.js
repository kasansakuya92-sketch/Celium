// Seed data from the original Organizit app
// This is the full project and contact data exported from the installed application

export const seedData = {
    projects: [
        {
            id: "proj-1",
            shortId: "P1",
            name: "TDT.kit (Test, Demo, and Training Kit)",
            category: "Low-Hanging",
            status: "V1 Complete - V2 Design in Progress.",
            nextSteps: "Implement V2 design changes: orient power supply for battery sensing, redesign motor mount for flush fit, add grommets for wiring, and modify base plate cutouts.",
            blockers: "Completion of V2 CAD redesign.",
            peopleIds: ["contact-19", "contact-1", "contact-7", "contact-8", "contact-9", "contact-10", "contact-11"],
            history: [
                { date: "2026-01-05", event: "parts coming in" },
                { date: "2025-10-22", event: "Archive old drawings and related documentation (complete)" },
                { date: "2025-10-22", event: "Communicate changes to relevant stakeholders (complete)" },
                { date: "2025-10-22", event: "Obtain formal approval for new drawings (complete)" },
                { date: "2025-10-22", event: "Conduct internal review of updated drawings (complete)" },
                { date: "2025-10-22", event: "Generate new drawing revisions with updated numbers and parts (complete)" },
                { date: "2025-10-22", event: "Re-evaluate part dimensions based on adjustment requirements (complete)" },
                { date: "2025-10-22", event: "Update drawing numbers in CAD/design software (complete)" },
                { date: "2025-10-22", event: "Sent Francios drawings datapack" },
                { date: "2025-10-20", event: "TDT prototype being demo'd with Volvo" },
                { date: "2025-10-17", event: "BOM added to SAP" },
                { date: "2025-10-16", event: "Update part dimensions in CAD/design software (complete)" },
                { date: "2025-10-16", event: "Determine new drawing numbering scheme/logic (if applicable) (complete)" },
                { date: "2025-10-16", event: "Review existing drawings and identify parts requiring adjustment (complete)" },
                { date: "2025-10-16", event: "Understand current drawing numbers and adjustment requirements (complete)" },
                { date: "2025-10-16", event: "Create V2 Assembly Procedure (complete)" },
                { date: "2025-10-16", event: "Complete V2 BOM (complete)" },
                { date: "2025-09-08", event: "V2 design kickoff meeting with Zanke. Documented all required changes for the next iteration based on V1 build feedback." },
                { date: "2025-09-02", event: "V1 build completed. Identified key issues for V2: power supply mounting, motor mounting plate instability, and wiring management." },
                { date: "2025-08-28", event: "TDT Kit shipped to Abu Dhabi." },
                { date: "2025-08-18", event: "Redesigned the connector cluster sheet metal due to fitment issues." },
                { date: "2025-08-11", event: "Zanke started wiring" },
                { date: "2025-08-06", event: "labels installed" },
                { date: "2025-07-24", event: "Gears don't fit, need to update the CAD" },
                { date: "2025-07-21", event: "remade 3d printing recieved" },
                { date: "2025-07-01", event: "Got remade sheet metal plate from Wynand" },
                { date: "2025-06-26", event: "Found that 3D printed toggle switches mounts among other things didn't fit. Ordered new ones" },
                { date: "2025-06-07", event: "First log : deails captured" }
            ],
            deadline: null,
            tasks: [
                { id: "P1-1", name: "Complete V2 BOM", start: "2025-09-03", end: "2025-09-24", status: "done", subtasks: [], earliestStart: 0, earliestFinish: 22, latestFinish: 29, latestStart: 7, slack: 7 },
                { id: "P1-2", name: "Create V2 Assembly Procedure", start: "2025-09-03", end: "2025-09-24", status: "done", subtasks: [], earliestStart: 0, earliestFinish: 22, latestFinish: 29, latestStart: 7, slack: 7 },
                { id: "P1-3", name: "Understand current drawing numbers and adjustment requirements", start: "2025-10-15", end: "2025-10-16", status: "done", subtasks: [] },
                { id: "P1-4", name: "Review existing drawings and identify parts requiring adjustment", start: "2025-10-14", end: "2025-10-16", status: "done", dependencies: "P1-3", subtasks: [] },
                { id: "P1-5", name: "Determine new drawing numbering scheme/logic (if applicable)", start: "2025-10-15", end: "2025-10-16", status: "done", dependencies: "P1-3", subtasks: [] },
                { id: "P1-6", name: "Update drawing numbers in CAD/design software", start: "2025-10-18", end: "2025-10-21", status: "done", dependencies: "P1-4,P1-5", subtasks: [] },
                { id: "P1-7", name: "Re-evaluate part dimensions based on adjustment requirements", start: "2025-10-14", end: "2025-10-16", status: "done", dependencies: "P1-4", subtasks: [] },
                { id: "P1-8", name: "Update part dimensions in CAD/design software", start: "2025-10-18", end: "2025-10-22", status: "done", dependencies: "P1-7", subtasks: [] },
                { id: "P1-9", name: "Generate new drawing revisions with updated numbers and parts", start: "2025-10-20", end: "2025-10-21", status: "done", dependencies: "P1-6,P1-8", subtasks: [] },
                { id: "P1-10", name: "Conduct internal review of updated drawings", start: "2025-10-22", end: "2025-10-23", status: "done", dependencies: "P1-9", subtasks: [] },
                { id: "P1-11", name: "Obtain formal approval for new drawings", start: "2025-10-24", end: "2025-10-24", status: "done", dependencies: "P1-10", subtasks: [] },
                { id: "P1-12", name: "Communicate changes to relevant stakeholders", start: "2025-10-25", end: "2025-10-25", status: "done", dependencies: "P1-11", subtasks: [] },
                { id: "P1-13", name: "Archive old drawings and related documentation", start: "2025-10-25", end: "2025-10-25", status: "done", dependencies: "P1-11", subtasks: [] },
                { id: "P1-14", name: "GO home", start: "2025-10-16", end: "2025-10-16", status: "todo", subtasks: [] },
                { id: "P1-15", name: "add circular connector to cavity right and 2 pin to cavity left", start: "2025-11-03", end: "2025-11-03", status: "todo", parentId: null, subtasks: [] }
            ]
        },
        {
            id: "proj-2",
            shortId: "P2",
            name: "Neuroplexus System",
            category: "High-Hanging",
            status: "Paused, in critical redesign phase.",
            nextSteps: "Awaiting completion of the amplifier enclosure redesign by Jordan before requesting new quotes.",
            blockers: "Completion of amplifier enclosure redesign.",
            peopleIds: ["contact-19", "contact-2", "contact-3", "contact-4"],
            history: [
                { date: "2025-08-06", event: "Received quote for a passive enclosure (wrong part), will use as a cost benchmark." },
                { date: "2025-07-15", event: "Strategic decision made to use custom aluminum extrusions for RF cages. Jordan assigned as design lead." },
                { date: "2025-07-03", event: "CRITICAL FLAW FOUND: PCB mounting holes incorrect on all five enclosures, forcing major redesign." }
            ],
            deadline: null,
            tasks: []
        },
        {
            id: "proj-3",
            shortId: "P3",
            name: "Water Presence Sensor Overmould",
            category: "High-Hanging",
            status: "Prototyping & Sourcing.",
            nextSteps: "Create test assembly with new ferrules and PCB to validate old injection mold design. Establish contact with injection molding supplier.",
            blockers: "Receipt of new PCBs from Kaizer.",
            peopleIds: ["contact-19", "contact-12", "contact-3", "contact-5"],
            history: [
                { date: "2026-01-23", event: "got 3d printed enclosure from e manufacturing and im quit dissapointed" },
                { date: "2026-01-19", event: "Started working on in house moulding with Yanto" },
                { date: "2026-01-12", event: "extreme manufacturing will be done in 2 weeks" },
                { date: "2025-11-17", event: "send follow up email" },
                { date: "2025-11-14", event: "Send request for transport of boards" },
                { date: "2025-11-13", event: "got boards made up" },
                { date: "2025-11-12", event: "got extreme manufacturing's address" },
                { date: "2025-11-06", event: "sent follow up email following my reply on Wednesday last week" },
                { date: "2025-10-22", event: "talked to kaizer about overmould and we are looking into making a mock oermould using epoxy to waterproof it and proceed with testing while our overmold guys look at my proposed design" },
                { date: "2025-10-17", event: "adjusted mold design, sent it to exmanufacturing" },
                { date: "2025-10-10", event: "Boards arrived and are at Microtronix being populated" },
                { date: "2025-09-12", event: "Ferules arrived" },
                { date: "2025-09-05", event: "waiting for boards and ferrules" },
                { date: "2025-09-01", event: "Ferrules ordered. Kaizer proceeding with PCB order." },
                { date: "2025-08-08", event: "Kaizer completed PCB redesign for new ferrule-based strain relief." },
                { date: "2025-08-01", event: "The design was finalized to use a ferrule as the primary strain relief. The new PCB profile was sent to Kaizer to begin the board redesign." },
                { date: "2025-07-07", event: "Feedback on the prototype identified incorrect cable positioning. An initial idea to use 8 through-holes on the PCB for strain relief was explored." },
                { date: "2025-07-02", event: "Henry provided positive feedback on a potential supplier who is capable of not only manufacturing but also designing the overmold tool" },
                { date: "2025-06-19", event: "Desmopan 9385A is the designated material for th overmold" },
                { date: "2025-06-17", event: "Got An initial quote of $2-3k for an in-house overmolding machine" }
            ],
            deadline: null,
            tasks: [
                { id: "P3-1", name: "Design the enclosure CAD model", start: "2026-01-12", end: "2026-01-13", status: "todo", subtasks: [] },
                { id: "P3-2", name: "Design the 3D printable master mold (considering shrinkage and draft)", start: "2026-01-14", end: "2026-01-15", status: "todo", dependencies: "P3-1", subtasks: [] },
                { id: "P3-3", name: "3D print the master mold prototype", start: "2026-01-16", end: "2026-01-16", status: "todo", dependencies: "P3-2", subtasks: [] },
                { id: "P3-4", name: "Post-process and finish 3D printed master mold (sanding, sealing)", start: "2026-01-17", end: "2026-01-18", status: "todo", dependencies: "P3-3", subtasks: [] },
                { id: "P3-5", name: "Construct mold box for silicone pouring", start: "2026-01-19", end: "2026-01-19", status: "todo", dependencies: "P3-4", subtasks: [] },
                { id: "P3-6", name: "Mix and pour silicone over the master mold", start: "2026-01-20", end: "2026-01-20", status: "todo", dependencies: "P3-5", subtasks: [] },
                { id: "P3-7", name: "Allow silicone mold to cure", start: "2026-01-21", end: "2026-01-21", status: "todo", dependencies: "P3-6", subtasks: [] },
                { id: "P3-8", name: "Demold the silicone mold from the master", start: "2026-01-22", end: "2026-01-22", status: "todo", dependencies: "P3-7", subtasks: [] },
                { id: "P3-9", name: "Inspect and trim the finished silicone mold", start: "2026-01-23", end: "2026-01-23", status: "todo", dependencies: "P3-8", subtasks: [] },
                { id: "P3-10", name: "Prepare and seal master model for molding", start: "2026-01-30", end: "2026-01-30", status: "todo", subtasks: [] },
                { id: "P3-11", name: "Construct and secure mold containment box", start: "2026-01-31", end: "2026-01-31", status: "todo", dependencies: "P3-10", subtasks: [] },
                { id: "P3-12", name: "Accurately measure and mix silicone compound", start: "2026-02-01", end: "2026-02-01", status: "todo", dependencies: "P3-11", subtasks: [] },
                { id: "P3-13", name: "Carefully pour silicone into mold box", start: "2026-02-02", end: "2026-02-02", status: "todo", dependencies: "P3-12", subtasks: [] },
                { id: "P3-14", name: "Allow silicone to fully cure", start: "2026-02-03", end: "2026-02-04", status: "todo", dependencies: "P3-13", subtasks: [] },
                { id: "P3-15", name: "Demold master model from silicone mold", start: "2026-02-05", end: "2026-02-05", status: "todo", dependencies: "P3-14", subtasks: [] },
                { id: "P3-16", name: "Trim, clean, and finish the new silicone mold", start: "2026-02-06", end: "2026-02-06", status: "todo", dependencies: "P3-15", subtasks: [] }
            ]
        },
        {
            id: "proj-4",
            shortId: "P4",
            name: "The Iris",
            category: "High-Hanging",
            status: "Moving to critical R&D phase.",
            nextSteps: "Build physical prototype for live-fire testing on a gun range.",
            blockers: "Designing and validating an effective recoil dampening system.",
            peopleIds: ["contact-19", "contact-6", "contact-13"],
            history: [
                { date: "2025-08-05", event: "Owen approved moving directly to physical prototyping, bypassing extensive simulation." },
                { date: "2025-07-10", event: "Received complete working board and confirmed successful fitment in 3D printed enclosure." }
            ],
            deadline: null,
            tasks: []
        },
        {
            id: "proj-5",
            shortId: "P5",
            name: "Tunable RF Bobbin",
            category: "Low-Hanging",
            status: "In design iteration loop.",
            nextSteps: "Rebuild SolidWorks model as a parametric design to sync with Kaizer's simulations.",
            blockers: "Awaiting final dimensions from Kaizer's simulations.",
            peopleIds: ["contact-19", "contact-3", "contact-11"],
            history: [
                { date: "2025-09-20", event: "Owen working in it" },
                { date: "2025-08-11", event: "Began investigating RF can manufacturing options due to new dimensions from Kaizer." },
                { date: "2025-08-05", event: "Decision made to rebuild the CAD model as a parametric design." }
            ],
            deadline: null,
            tasks: []
        },
        {
            id: "proj-6",
            shortId: "P6",
            name: "Neuro Arc / 'Tsebo' Project",
            category: "Low-Hanging",
            status: "Awaiting delivery of correct TOF lens samples.",
            nextSteps: "Track delivery of new TOF lens samples from Hornix.",
            blockers: "Delivery of correct TOF lenses.",
            peopleIds: ["contact-19", "contact-14", "contact-15", "contact-11", "contact-16", "contact-4", "contact-17"],
            history: [
                { date: "2026-01-28", event: "new sensor we soldered on the arc doesnt work" },
                { date: "2026-01-28", event: "need to incorporate breather for a ambient air sensor . I'm thinking of using a snap in breather" },
                { date: "2026-01-23", event: "recieced light pipes and other stufff" },
                { date: "2026-01-12", event: "Ordered light pipes, batteries and arc pcbs from procurement" },
                { date: "2026-01-12", event: "Enclosures delivered end of last year.\nInitial testing: all components fit.\nWaiting for Kyle's feedback on field testing." },
                { date: "2026-01-12", event: "Getting components together for 2 field units" },
                { date: "2025-11-24", event: "Ordered another test batch needed to consolidate changes and finalize mechanics." },
                { date: "2025-11-21", event: "Solder Jig works.\nMoving to final checks on enclosure.\nNeed to print more enclosures since Keenan is happy with TOF." },
                { date: "2025-11-20", event: "Paused working on other projects" },
                { date: "2025-10-10", event: "Keenan testing lenses.\nBattery contact Jig parts being 3D printed with Henry." },
                { date: "2025-10-03", event: "Keenan testing lenses, waiting to see which TOF lens is suitable.\nWaiting for quote for PCB jig." },
                { date: "2025-09-26", event: "Found a grommet earlier this week.\nSent it to Tremayne." },
                { date: "2025-09-19", event: "Waiting for TOF lens.\nLooking for cable grommet to incorporate into design.\nApplied changes discussed in design review" },
                { date: "2025-09-12", event: "Enclosures samples arrived\nMidframe design needs adjustments\nSchedules design review" },
                { date: "2025-09-05", event: "Ordered new TOF lens samples from Hornix after identifying part number mismatch." },
                { date: "2025-09-02", event: "Received incorrect TOF sensor lenses. Discovered CAD part number was wrong. Hornix offered free replacements." },
                { date: "2025-08-29", event: "3D printing for prototypes has been paid for." },
                { date: "2025-08-11", event: "The designs for the light pipe and PIR sensor openings were completed. The design of the blanking plugs is in progress." },
                { date: "2025-08-07", event: "The Fresnel lenses were received from Digikey and handed over for testing." },
                { date: "2025-08-06", event: "The design for the polarity indicator was completed." },
                { date: "2025-08-05", event: "The dual compressible clip solution was confirmed as a viable fix for the battery contact issue. Tremayne requested polarity indication on the enclosure." },
                { date: "2025-08-04", event: "A critical issue was found during testing: the battery did not make proper contact with the PCB terminals." },
                { date: "2025-08-01", event: "The first PCB was received and fitted, which revealed that the battery clips were difficult to solder in place during assembly." },
                { date: "2025-07-31", event: "The order for the TOF optical lens samples was placed with Hornix." },
                { date: "2025-07-18", event: "The 3D printed samples of calvin design were received from Solid Edge. Openings for PIR and TOF needed to be incorporated into design." },
                { date: "2025-06-12", event: "The project was first logged and its scope as a tiny IoT device fitted with a tim of flight sensor and passive infra red" }
            ],
            deadline: null,
            tasks: [
                { id: "P6-1", name: "Manufacture V2 Prototype", start: "2025-09-01", end: "2025-09-22", status: "todo", subtasks: [], earliestStart: 0, earliestFinish: 22, latestFinish: 22, latestStart: 0, slack: 0 },
                { id: "P6-2", name: "Closing Processes", start: "2025-09-18", end: "2025-09-24", dependencies: "P6-1", status: "todo", subtasks: [], earliestStart: 22, earliestFinish: 29, latestFinish: 29, latestStart: 22, slack: 0 },
                { id: "P6-3", name: "Send Henry 3D print files for ARC jig", start: "2025-09-15", end: "2025-09-15", status: "todo", subtasks: [] },
                { id: "P6-4", name: "Identify light pipe suppliers and obtain quotes", start: "2026-01-12", end: "2026-01-12", status: "todo", subtasks: [] },
                { id: "P6-5", name: "Place order for light pipes", start: "2026-01-13", end: "2026-01-13", status: "todo", dependencies: "P6-4", subtasks: [] },
                { id: "P6-6", name: "Identify AAA battery suppliers and obtain quotes", start: "2026-01-12", end: "2026-01-12", status: "todo", subtasks: [] },
                { id: "P6-7", name: "Place order for AAA batteries", start: "2026-01-13", end: "2026-01-13", status: "todo", dependencies: "P6-6", subtasks: [] },
                { id: "P6-8", name: "Identify PCB manufacturers and obtain quotes", start: "2026-01-12", end: "2026-01-13", status: "todo", subtasks: [] },
                { id: "P6-9", name: "Place order for PCBs", start: "2026-01-14", end: "2026-01-14", status: "todo", dependencies: "P6-8", subtasks: [] },
                { id: "P6-10", name: "Receive and verify light pipes shipment", start: "2026-01-14", end: "2026-01-14", status: "todo", dependencies: "P6-5", subtasks: [] },
                { id: "P6-11", name: "Receive and verify AAA batteries shipment", start: "2026-01-14", end: "2026-01-14", status: "todo", dependencies: "P6-7", subtasks: [] },
                { id: "P6-12", name: "Receive and verify PCBs shipment", start: "2026-01-15", end: "2026-01-15", status: "todo", dependencies: "P6-9", subtasks: [] },
                { id: "P6-13", name: "Assemble two sample units", start: "2026-01-16", end: "2026-01-16", status: "todo", dependencies: "P6-10,P6-11,P6-12", subtasks: [] }
            ]
        },
        {
            id: "proj-12",
            shortId: "P7",
            name: "Water Flow Sensor",
            category: "High-Hanging",
            status: "On Hold.",
            nextSteps: "Awaiting completion of PCB redesign by Tremayne.",
            blockers: "Completely blocked by Tremayne's PCB redesign.",
            peopleIds: ["contact-14", "contact-18"],
            history: [
                { date: "2025-06-12", event: "Project logged; dependency on Tremayne's PCB redesign established." }
            ],
            deadline: null,
            tasks: []
        },
        {
            id: "proj-13",
            shortId: "P8",
            name: "Handed Over Projects",
            category: "Handed Over",
            status: "Archived. Monitoring for escalations.",
            nextSteps: "Monitor for any issues that require your involvement.",
            blockers: "None for you unless issues are escalated.",
            peopleIds: ["contact-17", "contact-4"],
            history: [
                { date: "2025-06-25", event: "Initial projects handed over." }
            ],
            deadline: null,
            handedOverItems: [
                { name: "Potted PCB Enclosure", lastUpdate: "Handed over after CAD modification was completed.", handoverDate: "2025-07-17" },
                { name: "Tortoise Enclosure", lastUpdate: "Handed over for mass production authorization.", handoverDate: "2025-06-25" },
                { name: "neroMODA", lastUpdate: "Handed over for logistics.", handoverDate: "2025-06-25" }
            ],
            tasks: []
        },
        {
            id: "proj-1761119459219",
            shortId: "P9",
            name: "neroNEXUS Sensor Array",
            category: "High-Hanging",
            status: "Newly created.",
            nextSteps: "Define initial tasks and milestones.",
            blockers: null,
            peopleIds: [],
            history: [
                { date: "2026-01-09", event: "ordered 3d printed parts from solid edge and fasteners" },
                { date: "2026-01-06", event: "Registered the drawing numbers" },
                { date: "2025-12-15", event: "3d printed a prototype , now adjusting sizing" },
                { date: "2025-10-31", event: "sat with owen looking through the preliminary design and he had some concerns surrounding teh bulkhead, cable gland and temp sensor in relation to bulkhead and potting compound." },
                { date: "2025-10-28", event: "ordered temp sensor should be here" },
                { date: "2025-10-22", event: "Talked to Kaizer about overmould and we are looking into making a mock overmould using epoxy to waterproof it" },
                { date: "2025-10-22", event: "Project created." },
                { date: "2025-10-21", event: "ordered temp sensor" }
            ],
            deadline: null,
            tasks: [
                { id: "P9-1", name: "Concept Generation", start: "2025-10-22", end: "2025-10-29", status: "todo", subtasks: [] }
            ]
        },
        {
            id: "proj-1762237785559",
            shortId: "P10",
            name: "SCM 90 degree adaptor",
            category: "Low-Hanging",
            status: "Newly created.",
            nextSteps: "Define initial tasks and milestones.",
            blockers: null,
            peopleIds: [],
            history: [
                { date: "2025-11-14", event: "roller dimensions changed to 10.3" },
                { date: "2025-11-04", event: "Project created." },
                { date: "2025-11-03", event: "Asked procurement to get acetal rollers x9" }
            ],
            deadline: null,
            tasks: []
        },
        {
            id: "proj-1762245498986",
            shortId: "P11",
            name: "Passive poynt antennas",
            category: "High-Hanging",
            status: "Newly created.",
            nextSteps: "Define initial tasks and milestones.",
            blockers: null,
            peopleIds: [],
            history: [
                { date: "2025-11-04", event: "Project created." },
                { date: "2025-11-03", event: "ORdered disk antenna and copper patch antenna" }
            ],
            deadline: null,
            tasks: []
        },
        {
            id: "proj-1767593551474",
            shortId: "P12",
            name: "neroHub Test Jig",
            category: "High-Hanging",
            status: "Newly created.",
            nextSteps: "Define initial tasks and milestones.",
            blockers: null,
            peopleIds: [],
            history: [
                { date: "2026-02-25", event: "done with design need to setup review" },
                { date: "2026-01-15", event: "talked to Tevin about general design. Recieved the layout design structure" },
                { date: "2026-01-05", event: "Project created." }
            ],
            deadline: null,
            tasks: []
        },
        {
            id: "proj-1768545199066",
            shortId: "P13",
            name: "neroQUAD speed sensor drill jig",
            category: "Low-Hanging",
            status: "Newly created.",
            nextSteps: "Define initial tasks and milestones.",
            blockers: null,
            peopleIds: [],
            history: [
                { date: "2026-01-16", event: "design done" },
                { date: "2026-01-16", event: "ordered bushings" },
                { date: "2026-01-16", event: "Project created." }
            ],
            deadline: null,
            tasks: []
        },
        {
            id: "proj-1772455085028",
            shortId: "P14",
            name: "neroNexus microphone",
            category: "High-Hanging",
            status: "Newly created.",
            nextSteps: "Define initial tasks and milestones.",
            blockers: null,
            peopleIds: [],
            history: [
                { date: "2026-03-02", event: "Project created." }
            ],
            deadline: null,
            tasks: []
        }
    ],
    contacts: [
        { id: "contact-1", name: "Zanke", role: "Lead Mechanical Designer", company: "Internal", phone: "+27 82 123 4567", email: "zanke@example.com", tags: ["Technical Lead", "Design Authority"] },
        { id: "contact-2", name: "Jordan", role: "Enclosure Design Lead", company: "Internal", phone: "+27 79 987 6543", email: "jordan@example.com", tags: ["Critical Path", "Neuroplexus"] },
        { id: "contact-3", name: "Kaizer", role: "PCB & RF Simulation Engineer", company: "Internal", phone: null, email: "kaizer@example.com", tags: ["Simulation", "Electronics"] },
        { id: "contact-4", name: "Android Zeng", role: "Primary Supplier Contact", company: "HK Riteng", phone: "+86 138 0013 8000", email: "android.zeng@hkriteng.com", tags: ["Supplier", "Neuroplexus", "Procurement"] },
        { id: "contact-5", name: "Gavin O'Conner", role: "Injection Molding Specialist", company: "Repro Supplies", phone: "+27 11 555 0101", email: "gavin@reprosupplies.co.za", tags: ["Supplier", "Molding", "Water Sensor"] },
        { id: "contact-6", name: "Owen", role: "Project Sponsor", company: "Internal", phone: null, email: "owen.hatting@nerospec.com", tags: ["Decision Maker", "The Iris", "Mechanical Engineering Manager"] },
        { id: "contact-7", name: "Keanu", role: "Team Member", company: "Internal", phone: null, email: "keanu@example.com", tags: ["TDT.kit"] },
        { id: "contact-9", name: "Wynand", role: "Cabinet Supplier", company: "Innovative Cabinets", phone: null, email: "wynand@innovativecabinets.com", tags: ["Supplier", "TDT.kit"] },
        { id: "contact-10", name: "Marketing Dept.", role: "Department", company: "Internal", phone: null, email: "marketing@example.com", tags: ["Stakeholder"] },
        { id: "contact-11", name: "Jared", role: "3d printing company", company: "Solid Edge", phone: null, email: null, tags: ["Tooling", "CAD"] },
        { id: "contact-12", name: "Henry", role: "Team Member", company: "Internal", phone: null, email: "henry@example.com", tags: ["Water Sensor"] },
        { id: "contact-13", name: "Lantern", role: "Prototyping Supplier", company: "Lantern Prototyping", phone: null, email: "contact@lanternproto.com", tags: ["Supplier", "The Iris"] },
        { id: "contact-14", name: "Tremayne", role: "PCB Design Engineer", company: "Internal", phone: null, email: "tremayne@example.com", tags: ["Electronics", "Neuro Arc", "Water Flow Sensor"] },
        { id: "contact-15", name: "Microtronix", role: "Supplier", company: "Microtronix", phone: null, email: "sales@microtronix.co.za", tags: ["Supplier", "Electronics"] },
        { id: "contact-16", name: "Hornix", role: "Lens Supplier", company: "Hornix", phone: null, email: "sales@hornix.com", tags: ["Supplier", "Optics", "Neuro Arc"] },
        { id: "contact-17", name: "Procurement Dept.", role: "Department", company: "Internal", phone: null, email: "procurement@example.com", tags: ["Stakeholder"] },
        { id: "contact-18", name: "Calvin", role: "Team Member", company: "Internal", phone: null, email: "calvin@example.com", tags: ["Water Flow Sensor"] },
        { id: "contact-19", name: "You", role: "Project Lead", company: "Internal", phone: null, email: "you@example.com", tags: ["Lead"] },
        { id: "contact-1768203439713", name: "Kyle Raubenheimer", role: "Business Development Manager", company: "Nerospec IoT", phone: null, email: "Kyle.Raubenheimer@nerospec.com", tags: [] }
    ]
};
