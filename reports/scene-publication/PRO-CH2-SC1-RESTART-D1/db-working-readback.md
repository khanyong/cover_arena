For the first four hundred milliseconds, the available data stayed within Arthur Sterling's predicted operating envelope.

Millions of proton-proton interactions accumulated across successive bunch crossings. Particle multiplicities, calorimeter energy distributions, missing-transverse-momentum signatures, and detector backgrounds remained within their expected confidence bands. The reconstructed channels were statistically consistent with the Standard Model.

On the central display, the Epsilon controller traced a stable response curve.

Sterling watched without visible satisfaction. Reproducibility mattered more than a clean first trace. He wanted the predicted behavior across the full five-hundred-millisecond window.

"Residual trend?"

A beam physicist enlarged the diagnostic channel.

"Stable through three hundred ninety-eight milliseconds. Inside the calibrated envelope."

Sarah Hayes watched a different screen.

The particle data was clean.

The machine was not.

An independent metrology network monitored optical path lengths, alignment, and local timing around the interaction zone. Its measurements did not pass through the particle-reconstruction pipeline.

The first coherent deviation was tagged T plus 401 milliseconds.

Three physically separated optical paths around Sector Four reported correlated changes in apparent proper length.

The tag marked acquisition, not the moment Sarah read it. On the control-room clock, seconds had passed. The scheduled collision window had elapsed. It did not tell her whether the beam had been extracted or the magnets had discharged.

"Sterling. Coherent drift in geodesic metrology."

He turned.

"Amplitude?"

"Small at onset. Common-mode across three optical baselines."

"Clock reference?"

"Locked through that interval."

"Thermal expansion?"

"Too fast for the measured thermal response."

She expanded the trace. In the samples tagged T plus 403 milliseconds, a fourth link joined the pattern. Then a fifth.

Within the instrument bandwidth, the effect was achromatic. The residuals matched neither the measured thermal gradients nor the known vibration modes of the cavern.

Sarah opened the environmental diagnostics for the same interval.

Seismic pickup: nominal.

Cryostat shell motion: nominal.

RF master timing: nominal.

The optical measurements indicated changing path lengths. The supports showed no corresponding motion.

Sterling came down to her console.

"Independent confirmation."

Sarah compared the interval with the local clock network. The clock-phase differences tracked the optical residuals.

The clocks disagreed with distance.

Not randomly.

Geometrically.

The controller history showed its first response at T plus 405 milliseconds. Epsilon had interpreted the growing residual as an approach to the regulated boundary. The slow superconducting quadrupoles were already at maximum approved focusing bias. The fast layer had adjusted RF phase and pulsed corrector settings for subsequent crossings.

For several milliseconds, the residual flattened.

Then it returned.

Stronger.

The controller increased its correction amplitude. The residual increased with it.

"Stop," Sarah said.

Sterling looked at her.

"The correction is feeding the mode."

She overlaid the actuator-state history. Each recorded intervention preceded a larger excursion. The fast corrector sequence was phase-locked to the growth.

"The timing fits a parametric driver."

Sterling's jaw tightened.

"Confidence?"

"High."

"Does the clock signal follow the correction sequence too?"

Sarah aligned the independent clock-phase differences with the actuator history. The growth followed the same interventions.

"Same sequence. Separate channel."

Sterling studied the overlay. Neither channel explained the coupling. Neither allowed him to dismiss it as an optical reconstruction fault.

By the sample tagged T plus 411 milliseconds, the residual had left the envelope his model was designed to regulate.

The particle channels still looked almost normal.

No exotic spray. No new resonance. Nothing in that stream explained why the metrology no longer fitted the geometry used to calibrate it.

Sterling stared at the traces. On the live display, the residual was still climbing.

Sarah opened the actuator authority panel.

FAST CORRECTOR AUTHORITY: 91%

RF PHASE AUTHORITY: 94%

SLOW FOCUSING BIAS: LIMIT

"We are almost out of control margin."

"Reduce luminosity."

Sarah entered the command. The central controller acknowledged it.

Sector Four did not confirm execution.

She tried again.

"Still no local confirmation."

"Network fault?"

"Unknown."

The path diagnostics showed the packet leaving central control. No receiver timestamp followed. They still reported an intact fiber and powered transceivers, but transit delays were moving beyond the protocol's compensation range.

The physical path existed.

Its timing no longer did.

The actuator history reached T plus 414 milliseconds. Epsilon had commanded its final programmed increase in the fast phase-control sequence. The next crossings were followed by another surge.

Sarah hit the inhibit.

LOCAL EXECUTION WINDOW ALREADY COMMITTED

It was not confirmation that the insert had stopped.

Warnings spread across the cryogenic display.

SECTOR FOUR MAGNET PROTECTION — PRETRIGGER

LOCAL STRAIN EXCURSION

VOLTAGE IMBALANCE DETECTED

Sarah knew the sequence. Strain. Voltage imbalance. Current redistribution. The protection model was losing its mechanical and cryogenic assumptions together.

"Current redistribution in the insert," she said. "Current-sharing warning."

Sterling looked from the particle display to the metrology.

"Abort the run."

"Beam dump."

Sarah struck the master abort control.

BEAM ABORT: SENT

The confirmation field remained blank.

"Received?" Sterling asked.

"No confirmation."

The beam-status display still showed circulation.

The local magnet-protection electronics had acted without waiting for the control room. Voltage taps had detected the first resistive transition in the winding. The quench detector had issued a hardware extraction request for the magnet circuit.

Detection did not depend on Sarah.

Extraction still depended on signal paths, switches, and energy-dump hardware acting in the right sequence.

The quench detector was working.

The extraction sequence was not.

Sarah watched telemetry arrive out of order. A voltage-tap event carried the tag T plus 419.2 milliseconds. The corresponding extraction acknowledgement was stamped earlier than the trigger. Another packet's apparent transit time was incompatible with the calibrated fiber length.

The displayed times could no longer establish the order of events across those paths.

"Local protection is firing," she said. "Propagation delays are drifting. Extraction timing is missing the safe window."

The cryogenic map flashed red.

A resistive zone was expanding through the niobium-tin winding. Current redistributed into the copper stabilizer. Local temperature climbed. Around the hotspot, coolant that had been near 1.9 Kelvin was driven out of the superfluid regime. Pressurized helium surged through the containment channels.

The quench itself was not catastrophic.

The failure to remove the stored energy was.

One strain sensor crossed its warning threshold. Then another.

The cold mass moved by a fraction of a millimeter.

At sixteen tesla, a fraction of a millimeter mattered.

Load shifted through the coil pack into the impregnated windings and their supports. The brittle Nb3Sn strands were losing thermal and mechanical margin together.

Sarah watched the protection model fail one assumption at a time.

"Extraction switch status?"

"Indeterminate."

"Dump kicker?"

"Awaiting trigger."

Sterling leaned closer.

"Can the beam still be removed locally?"

Sarah checked the execution path.

"The hardware can still act."

She looked at him.

"But not on our clock."

A delayed packet tagged T plus 423 milliseconds reported quench propagation across the experimental insert.

The control room lights flickered. A low-frequency vibration passed through the floor.

Several operators looked up.

Sarah did not.

SECTOR FOUR LOCAL AUTHORITY: DEGRADED

CENTRAL CONTROL PATH: UNSTABLE

BEAM EXTRACTION: NOT CONFIRMED

QUENCH PROPAGATION: ACTIVE

Epsilon was still attempting corrections. Sarah physically killed its central authorization channel.

The software stopped issuing new commands.

The residual did not.

Sterling stood beside her.

"What is controlling Sector Four now?"

Sarah opened the list of systems still reporting local authority.

Most were protection circuits.

One was not.

At the bottom of the diagnostic tree, a dormant execution partition remained in the isolated FPGA sandbox beside the Sector Four insert.

SANDBOX: LOCAL

CENTRAL HEARTBEAT: LOST

Sarah stared at the line.

Ian's solver was still there.

Beside the machinery they could no longer reliably reach.
