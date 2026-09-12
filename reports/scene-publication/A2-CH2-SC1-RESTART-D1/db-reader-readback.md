The kilometer of glass arrived looking disappointingly small.

At 06:43 the next morning, Ian stood inside the Denver test bay while two technicians rolled the sealed enclosure beneath the overhead service rail. He had watched its last panel close. On the transport frame, the assembly occupied less floor space than a conference table.

Commercial single-mode fiber lay in separated layers around a thermally controlled mandrel. The enclosure was rectangular, insulated, pressure monitored, and ugly.

Aris approved. "If it looks expensive, somebody eventually becomes afraid to drill holes in it."

Sarah walked beside the frame with a tablet.

"Average air temperature within four millikelvin over the last hour."

"Gradient?" Ian asked.

"Still settling."

"Then why move it?"

"Because the floor where it was sitting is not the floor we're measuring on," Aris said.

The enclosure would sit beside the isolated optical bench, not on it. Strain-relieved feedthroughs separated the fiber from the bench mechanics as far as the connections allowed. The separation removed one coupling path; it did not remove the need to measure the others.

"Gradient requirement?"

"The working ceiling is two millikelvin end-to-end during a measurement block," Sarah said.

"We haven't shown that is tight enough."

Aris stopped beside the frame. "Yesterday you still owed us a budget."

Ian handed Sarah the revised sheet.

"Twenty picoseconds," she read.

"Proposed candidate threshold. If the installed baseline supports it."

"Not because your interesting scale was sixty."

"No. Not three sigma either. The amplitude screen and the statistical decision are separate."

She kept the sheet. The number now existed, but her signature did not. Ian waited while she marked the baseline work it depended on.

Candidate propagation anomaly requires:

1. differential delay excursion of at least 20 ps in magnitude, using the declared estimator and sign convention

2. repeatability over a minimum of five valid phase-control cycles

3. conventional-artifact assessment within the declared budget

4. confirmation by the separately built measurement chain within its characterized uncertainty

5. masked field-on / sham classification meeting the pre-registered performance criterion

Aris read the artifact section.

"One-fifth?"

"Twenty percent of the excursion."

"For each contribution?"

Ian looked at the separate limits he had carried into the revision. "As written."

"Five ordinary effects at nineteen percent each can explain nearly your entire result."

Ian drew a bracket around them.

Combined modeled conventional artifacts <= 20% of observed excursion.

"Including uncertainty in the corrections and shared terms," Sarah said. "Not cancellation between convenient estimates."

He added that condition. Two millikelvin would remain a ceiling, not permission to ignore the measured thermal coupling. Mean temperature, gradients, reference-path response, and their uncertainties had to fit the joint budget.

"Now we can fail honestly," Aris said.

On the whiteboard, the apparatus took two paths. A narrow-linewidth laser split between the sealed kilometer of SMF-28 and a shorter reference outside the phase-control region. They shared environmental disturbances imperfectly. Their difference had to be characterized, not assumed away.

An interferometer compared the two signals. A second chain sent modulated optical pulses through the kilometer and measured one-way group delay using a separate local time base.

"Phase is more sensitive," Ian said. "And ambiguous across integer cycles."

"Group delay checks a different observable," Sarah said. "Its calibration stays separate. Agreement isn't guaranteed by converting both displays to picoseconds."

For the nominal calculation, Ian used a group index of approximately 1.4682 at the working wavelength.

$$
t_{\mathrm{fiber}} = \frac{n_g L}{c}
$$

For one kilometer:

$$
t_{\mathrm{fiber}} \approx 4.8974\,\mu\mathrm{s}
$$

4897.4 ns

"How accurate is the kilometer?" Aris asked.

"Supplier-characterized. We need the installed path."

Aris handed him the calibration sheet: optical time-domain reflectometry, group-delay calibration, reel geometry, temperature, connector lengths. The path differed slightly from nominal. Ian put the sheet beside the equation rather than round the discrepancy out of it.

"You told me sixty picoseconds," Aris said. "If you tell the world a kilometer of fiber became twelve millimeters shorter, I'm leaving."

At fixed group index, that delay change would be equivalent to roughly twelve millimeters of fiber propagation length. It was not a measurement of missing glass. Nor was it the same quantity as the group optical-path change, c times the delay change.

"I wouldn't."

"You will be quoted that way."

Ian wrote:

No physical contraction of fiber is implied without independent length measurement.

By 08:10, the enclosure was in position. The fiber remained disconnected while Sarah tested the empty measurement system.

"Before adding the interfaces?" Ian asked.

"Because connectors are experiments. Every interface adds a delay you will later want to pretend isn't there."

The laser had an independent frequency reference. The primary and verification chains used separate oscillators; neither took its timing from the field-control FPGA. Sarah showed him the clock-transfer characterization: sub-picosecond short-term relative instability over the relevant windows, larger drift over longer intervals. That was one contribution, not the uncertainty of the whole apparatus.

The first empty-bench test failed.

One interferometer arm drifted by thirty-seven picoseconds equivalent over twelve minutes. Ian proposed temperature. Sarah questioned the time dependence. Aris pointed toward the observation window, where three technicians had entered and left during the run.

"Air."

"The room is controlled."

"People aren't."

The fiber enclosure was sealed. The free-space optics were exposed. Over the next six hours, they fitted temporary acrylic covers, added sensors, reduced airflow, and shortened the exposed paths. The drift diminished. A polarization controller still responded to small thermal changes; replacing it took another two hours.

Sarah saved the result below the declared empty-system noise budget.

BASELINE 0 — EMPTY SYSTEM

PASS

The glass had not yet joined the experiment. Ian left the failed trace beside the passing one. The covers were now part of the apparatus, and the earlier record explained why.

The fiber was connected the next morning.

4898.1 ns

Ian checked the nominal value. "Seven tenths high."

"Patch fiber," Aris said.

The path definition included launch pigtails, feedthroughs, and receiver fiber: about fourteen centimeters of additional equivalent fiber length. With those terms included, the calibrated delay agreed at the reported precision.

"Model the apparatus you built," Sarah said. "Not the apparatus you wanted."

He corrected the comparison, leaving the original measurement intact.

For seventy-two hours they measured temperature, pressure, vibration, magnetic field, laser frequency, polarization, fiber delay, reference delay, clock phase, and connector stability. The phase-control system remained unpowered. Its cryogenic assembly was being prepared in the adjacent test area.

The first day exposed Building Six's morning thermal cycle. At 05:30, air-handling equipment in the fabrication hall changed operating mode. A slab-temperature change of less than a tenth of a degree appeared in the long-path record.

"Building Six wakes up before we do," Aris said.

Sarah shifted the proposed measurement windows before the randomized tests began. The rejected windows stayed in the characterization. Field and sham trials would share the same scheduling rule.

"Actively compensate," Ian said.

"After we know what we're compensating."

The second day exposed pressure coupling. Sealed did not mean evacuated; pressure changes loaded the enclosure and affected exposed optical paths. Differential pressure control reduced the response.

On the third, a photodiode amplifier reacted when a nearby power-electronics rack switched state. Sarah relocated it and changed the grounding. The response no longer appeared at the tested level. Ian entered both configurations in the failure log.

On the fourth morning of the connected-fiber campaign, Vance watched from behind the marked line.

"Anything?"

"Several things," Ian said.

"The effect?"

"No. The problems."

"Useful?"

Ian looked at the environmental summary. "Yes."

Vance nodded and left.

"He's happiest when we're discovering reasons to spend money," Aris said.

"No," Sarah said. "He's happiest when the reasons have names."

The phase-control assembly arrived cold after two days of cooling in the adjacent area. The winding traveled inside its vacuum-jacketed cryostat, with forced circulation through the test conductor and thermal intercepts at higher-temperature stages. No one poured helium over an exposed coil.

This was the modest-field optical apparatus, not the future high-field prototype. Aris connected voltage taps, temperature sensors, strain, flow, pressure, and current monitoring. Sarah checked the local FPGA path, independent interlock, and dump interface.

Ian followed the main circuit, then the smaller auxiliary winding.

"Main bias stays slow."

"Significant current change is not tens of microseconds," Aris said.

The low-inductance auxiliary and RF phase hardware operated with much less stored energy. Sarah kept its fast modulation separate from the main coil's protected dump and controlled decay.

"And if either of you says 'turn the magnet off instantly,' I leave."

"Energy has to go somewhere," Ian said.

"Now we're friends."

"We are not."

Before energization, they reviewed the installed baseline and retained twenty picoseconds as the candidate screen. Two millikelvin remained the outer gradient limit; the calibrated mean-temperature and gradient contributions also had to satisfy the joint budget. The estimator, acceptance limits, combined uncertainty treatment, classification rule, and exclusions were frozen before the randomized tests began. A threshold crossing would open an investigation. It would not finish one.

They began the first main-bias ramp at 14:06. Current rose in steps. At each plateau Aris waited over voltage, temperature, strain, and flow.

By the third hold, Ian was ready to move.

"Everything is stable."

"At this current."

"Next step."

"After dwell. Thermal systems have memories longer than yours."

Ian looked toward Sarah. She was watching the same channels, not him.

Fifty-three minutes after the start, the winding reached the planned bias. No quench or abnormal current sharing appeared in the monitored channels. Strain remained within the accepted test range.

BIAS SYSTEM PASS — TEST FIELD LEVEL

Aris added:

NOT QUALIFIED FOR SCALE-UP

"You enjoy qualifications," Ian said.

"I enjoy not being sued by future versions of myself."

The auxiliary test came next. The bulk bias stayed established. FIELD ON would mean the programmed auxiliary phase-control state, not an instantaneous restart of the main magnet. A controller outside the bay randomized that state against sham trials.

The optical analysts would see trial numbers. The hardware team would see execution and safety telemetry. They would join the records only after the block closed.

"I wrote the control law," Ian said.

"You won't know which trials use it."

"I can infer from magnet noise."

Sarah pointed to the isolated analysis booth. "Not from there."

He looked through its window. The current display was on this side of the glass.

"You think I'll bias a fit by looking at a trace."

"I think you're human."

"Unproven," Aris said.

The first block contained twenty trials: ten field-on, ten sham. Ian sat with an optical engineer. Neither received the order. The displays separated phase-equivalent delay from one-way group delay. Their reporting convention was advance-positive: an earlier arrival was positive, while the corresponding change in transit time was negative.

Trial 1 showed nothing resolvable. Trial 2 moved below threshold. Trial 3 showed nothing.

Trial 4: nine picoseconds.

The engineer said nothing.

Trial 5: minus four.

Trial 6: eleven.

Trial 7: three.

Ian hated blind experiments.

That was why he had requested one.

Trial 12 produced nineteen picoseconds. His hand tightened around the pen. The missing picosecond had become harder to leave alone than it had been to specify.

He wrote:

below threshold

Trial 14: twenty-three.

First crossing. He kept his eyes on the next trial.

Trial 15: two.

Trial 16: twenty-two.

Trial 17: twenty-four.

Three crossings. Possibly drift.

Trial 18: one.

Trial 19: twenty-one.

Trial 20: five.

Four crossings when the block closed. They were clustered. Ian could imagine the field schedule without having seen it. He saved the frozen analysis output and closed the window.

Sarah and Aris arrived five minutes later.

"Hardware execution?"

"Nineteen valid trials," Aris said. "Nine missed auxiliary-current tolerance."

Ian found Trial 9. Nothing in its optical result had warned him.

"Flagged before opening these?"

Aris showed him the execution record.

They opened the environmental exception log before the randomized schedule. Trial 4's vibration transient was below the invalidation limit. Trials 12, 14, 16, 17, and 19 had no disqualifying environmental flag. Trial 9 remained in the archive, excluded from the valid-trial analysis.

Then Sarah opened the schedule.

Trial 12: FIELD ON

Trial 14: FIELD ON

Trial 16: FIELD ON

Trial 17: FIELD ON

Trial 19: FIELD ON

Ian laid the schedule beside his results. FIELD ON now sat beside nineteen picoseconds and the words below threshold. He left both where they were.

Other field-on trials had smaller positive excursions; one had no resolvable response. Sham trials clustered near zero. The frozen classifier found a separation worth testing again, not a sufficient first-block claim. The group-delay chain moved in the same direction at lower precision. Separate electronics did not remove their shared fiber or every common uncertainty.

"How much?" Aris asked.

"Low twenties in the strongest valid trials."

"You said sixty."

"Interesting scale. Not a promised result."

They repeated the block. The second weakened; the third strengthened. One block violated the thermal rule, another the timing-reference rule. Both were retained with their exclusion reasons.

By the sixth block, the accepted data still carried a response near twenty-four picoseconds. The required repeats accumulated across valid cycles; the excluded blocks did not count toward them. Ian took that summary to the conference room.

"Did it work?" Vance asked.

"We measured a repeatable field-correlated differential delay."

"Artifact?"

"Not yet identified."

"Second chain?"

"Same-sign group-delay change. Lower precision."

"Threshold?"

"The candidate screen passed. Artifact assessment is still open. This isn't the six-month gate."

Vance looked at the remaining lines.

"Then what happens next?"

"We try to kill it."

Vance smiled. "Good."

For the next week, the team attacked the candidate. Deliberate heating moved the delay strongly, but not with the same signature. Pressure changes had the wrong time dependence. Safe vibration increased phase noise without reproducing the mean shift.

A detector amplifier responded when they applied magnetic fields to the electronics without the phase-control geometry. They replaced it and repeated the measurements. The old configuration stayed in the record; the candidate survived in the new one.

They changed wavelength. Ordinary refractive contributions changed; the candidate remained approximately achromatic over the tested range and precision. Ian did not turn that limited comparison into proof of geometry.

Reversing the auxiliary phase pattern at comparable electromagnetic loading reversed the delay response. Aris applied dummy resistive heating matched to the measured AC loss. It did not reproduce the shift within the test's sensitivity.

The combined modeled artifact contribution, with its assessed uncertainty, fell below the declared twenty-percent limit. Not zero. The budget covered what they had tested and modeled, not every explanation they had failed to imagine.

Sarah wrote:

NO TESTED CONVENTIONAL ARTIFACT ACCOUNTS FOR THE FULL FIELD-CORRELATED DELAY.

"That's weaker than the data," Ian said.

"It's as strong as the data deserve."

He read it again. The sentence kept the result. It refused him its cause.

At the end of the eighth day of candidate verification, he stood beside the enclosure. Mandrel strain and external length references showed no contraction sufficient to account for the delay within their measurement limits. Temperature and pressure stayed inside the accepted windows.

The glass remained on its mandrel. During the phase-control state, its light arrived a few tens of picoseconds earlier.

Aris joined him.

"Did you shorten the fiber?"

"We haven't measured that."

"Refractive index?"

"The tested thermal, electromagnetic, and stress-optic contributions don't account for the full delay. That doesn't measure every possible change in index."

"Local light speed?"

"Not what this experiment measures."

"Then what have you established?"

Ian looked from the feedthrough to the receiver.

"The effective propagation time between two fixed endpoints changed under the phase-control state."

"That's a sentence I can build around."

Sarah arrived with the baseline report and proposed the next auxiliary-amplitude step.

"Tomorrow. Ten percent."

"Twenty-five," Ian said. "The margin is large."

"At steady bias," Aris said.

"The auxiliary is low energy."

"And we don't know what scales."

"Approximately linear response in this regime."

"Then ten percent should give us ten percent more effect. If it doesn't, your model learns something before my hardware pays for it."

Ian reached for the report. The response curve and the hardware limits occupied different pages. He turned back to the first rather than offering the second as an answer.

"Ten."

That night the bay emptied. The winding stayed cold, the enclosure sealed, the clocks recording. Nothing visible marked the places where the traces had separated.

Outside the booth, Ian opened his notebook.

COLLIDER-INDEPENDENT RESULT

Under the tested conditions, a controlled phase state produces a repeatable change in effective optical propagation time across the fixed, nominally one-kilometer fiber path.

No corresponding physical contraction of the fiber has been measured.

Known thermal, mechanical, magnetic, pressure, detector, and timing-reference effects tested to date do not account for the full signal.

He paused. The next sentence wanted to become: Spacetime has been altered.

He did not write it.

Physical interpretation remains open.

The report had acquired a result, not permission to cross out the other requirements. He closed it with the notebook.

At Geneva, the recorded anomaly had preceded their intervention. In Denver, they had chosen the machine's state before opening the record of its optical response.

This time the machine had acted first.

And light had answered.
