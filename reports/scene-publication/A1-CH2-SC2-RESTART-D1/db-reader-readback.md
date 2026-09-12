The Geneva data arrived at 04:18.

Sterling's office had sent the authorized release by bonded scientific courier: two encrypted solid-state drives in a tamper-evident case, with a paper custody record long enough to make Sarah smile. The observatory's network terminal had no connection to Ian's laboratory.

He turned the case over.

"Two drives. One would have been enough."

"Mirror copies," Sarah said, signing the receipt. "One would have been enough if evidence never failed."

The seals carried asset-control numbers, transfer times, receiving authorization, and a manifest identifier. Sterling had made the release bureaucratically boring. Ian inspected the last page as though an explanation might have been filed behind it.

"You wanted a secret envelope," Sarah said. "Preferably with a confession."

"Open it."

They checked the inventory against the authorization received upstairs. No detector event stream, complete beam diagnostics, or unrestricted incident database. The six listed sections were present:

SECTOR FOUR CENTRAL METROLOGY SUMMARY

REFERENCE TIMING RECONSTRUCTION

FAST-ACTUATOR STATE HISTORY

MACHINE-PROTECTION EVENT CHRONOLOGY

SURVEY FRAME / LOCAL GEOMETRY TRANSFORM

INCIDENT REVIEW CALIBRATION NOTES

A read-only file carried Sterling's signature. Ian opened it.

Dr. Yoo,

This release contains only material the incident review concluded can be separated from restricted detector and personnel records without destroying provenance. It is not the complete NGC archive. Do not represent it as such.

The local cartridge in your possession contains the actuator's memory. This package contains part of the machine's reconstruction of the same interval. Neither contains the event in full.

A. Sterling

"Accurate," Sarah said.

"He always did enjoy boundaries."

"Your local phase measurements remained coherent inside their clock domain. This is a central chronology reconstructed from a damaged distribution system. We need to know where they agree, not choose which one we trust."

Ian closed the note. She had not asked him to surrender his copy. He disconnected the reader, closed the transport case, and carried it toward the rear corridor.

"Where are we going?"

"Down."

Behind an unlabeled service door, stone steps led beneath the observatory. Sarah stopped at the threshold.

"You let me work upstairs without mentioning this."

"You didn't need it for that analysis."

"Bunker."

"Archive room."

"That is exactly what a person with a bunker says."

The room had once held photographic plates and municipal astronomy records. Ian had retained the shelving. A freestanding insulated enclosure occupied the center without touching the stone walls. It rested on vibration-isolated mounts, with conditioned power and a filtered, desiccated heat-exchange loop. No network cable entered.

A sign on the inner door read:

NO EXTERNAL TIMING SOURCE DURING ANALYSIS

Inside were two desks, three monitors, a modest GPU workstation, two FPGA timing boards, a local oscillator rack, write-blocked storage interfaces, and a printer. An analog clock hung on the wall.

"That better be decorative."

"It is."

Sarah examined the rack. A rubidium reference supplied long-term stability; an oven-controlled crystal provided the comparison for short-interval measurements. The FPGA boards checked the delivered references and replayed test intervals. Software analysis used recorded timestamps, not the room's present clock.

"No GPS discipline?"

"Not during a run. No corrections arriving after the inputs are loaded."

"That doesn't remove the clocks used when the data were taken."

"Those dependencies stay in the files."

She nodded. The room controlled what could change here. It could not make the archives independent of their history.

"What do you call it?"

"Comparison room."

"Terrible. Does the director know it exists? Facilities?"

"Yes. The insurer too, unfortunately."

"Then technically not hidden. I'm still calling it the Hidden Node."

She put her case on the second desk. Ian moved a stack of blank paper to make room.

The ingestion checks took forty-one minutes. They compared file hashes, sizes, export records, and calibration identifiers with Sterling's manifest. These were frozen copies, not a live connection to the restricted archive. The mirror drive went back into its protective sleeve.

Ian's Sector Four cartridge was mounted read-only. Sarah calculated its hashes and opened the checksum record she had retained from the incident review.

All matched.

"You kept it."

"The fingerprint. Not another copy of the data."

"Why?"

"Because you had the data."

LOCAL CARTRIDGE MATCHES INCIDENT-REVIEW ENGINEERING HASH RECORD

The record could not tell them whether every sensor had been right. It could answer a different accusation: that Ian had rewritten this copy after leaving Geneva. He printed the comparison and checked the date on Sarah's original record. She had kept it through the years when he had not answered her messages.

"It doesn't explain the event," he said.

"No."

He laid the sheet beside Sterling's note, not beneath it.

The two records could now be examined together. That was all the match entitled him to say. He read it again anyway. For years he had been responsible for the copy and for every claim he had made from it. Sarah's old record answered one question he had carried alone. It did not require her to agree with his theory.

"Load the clocks."

Four tracks appeared:

CENTRAL MASTER

SECTOR FOUR LOCAL

FAST ACTUATOR

PROTECTION COUNTER

They were four records, not four independent time standards. The central system had distributed the master epoch through stabilized fiber. Sector Four's local oscillator supported autonomous protection; the fast-actuator FPGA sampled in that domain. Protection hardware also kept an event counter through central-network failure.

For the first 380 milliseconds of the collision train, their relationship was ordinary. In the later incident records, the alignment broke down. Reception order, assigned timestamps, and reconstructed machine states no longer gave the same sequence.

Ian enlarged a late acknowledgement.

"The path isn't monotonic in central coordinate time."

"The assigned times aren't," Sarah said. "We haven't measured time running backward."

The fiber had not been severed. Optical power and transceiver temperatures remained within tolerance. A brief rise in bit errors did not account for the timing shift. Sector Four's oscillator drift stayed within its characterization envelope; actuator order and protection counts remained internally consistent.

"Local time survived better than distributed time," she said.

"A changing propagation delay."

"A candidate explanation. First we reproduce the reconstruction."

Their first comparison would be Geneva against Geneva. Recovery of the machine did not by itself validate the clock mapping. They needed shared events: quench thresholds, current requests, measured RF steps, dump triggers, interlocks, and the onset of energy extraction. A request and its measured response occupied separate rows.

For each anchor they retained the local FPGA tick, central timestamp, protection count, sensor response, and latency uncertainty. Ten events aligned under the normal transform. The next four did not. By event seventeen, the central assignment lagged the local state by tens of microseconds. By event twenty-two, the discrepancy had changed sign.

"Clock drift can't do that," Ian said.

"A difference can cross zero. What matters is whether the measured drift can account for this one."

It could not within the recorded bounds. Software queues were still a possible source of delay, so they repeated the comparison without software-transported timestamps. The discrepancy persisted among hardware-stamped events. Ian kept the excluded records in a separate view.

"Fixed propagation fails."

"Then don't hold it fixed."

They fitted a constrained mapping:

$$
t_{\mathrm{central}} = a\,t_{\mathrm{local}} + b + \delta\tau(t_{\mathrm{local}})
$$

The calibrated rate ratio was a. The fixed offset b included the nominal path delay; delta tau represented its time-varying departure. A negative departure was not a negative travel time. The allowed mappings had to preserve forward progression and remain within the clock and path constraints.

Sarah pointed at the last term.

"This is the dangerous one."

"Because it contains the anomaly."

"Because it can contain anything if we let it."

They used reference-pulse arrivals, fiber round-trip measurements, and optical path monitors to constrain it, not the counter-field waveform they hoped to compare later. A round trip alone could not assign delay to each direction; where reciprocity was uncertain, that uncertainty remained. The actuator chronology served as a check, not a curve to fit at will.

The inferred delay departure grew, reached an extremum, reversed, and approached nominal after stabilization. Within uncertainty, the mapping reproduced the incident reconstruction and reconciled the local event sequence. It did not repair either archive by replacing its timestamps.

Ian checked the anchors he had expected to be least reliable. They no longer needed to be discarded merely because the central assignment disagreed with the cartridge. Some still carried uncertainties too large to settle a fine ordering. He left those rows unresolved. The reconstruction had become more usable without becoming complete.

Sarah printed:

CENTRAL AND LOCAL EVENT ORDER RECONCILABLE WITHOUT ALTERING EITHER RAW CLOCK STREAM.

"Under variable propagation model," Ian said.

She added the qualification, then:

MODEL CAUSE OPEN.

At 15:20 she made him go upstairs. The refrigerator held milk, mustard, two eggs, an unlabeled container, and three energy drinks. Ian directed her to the oats.

"Congratulations. You remain technically alive."

They ate porridge at the public lecture table beneath faded astronomical posters. Ian kept looking toward the basement door.

"Geneva will still be there in twenty minutes."

"The data will."

Sarah put down her spoon.

"The event ended. The explanation didn't."

He watched rain gather at the window. He knew the distinction. It did not change the urgency with which he had been reading the records.

"You sound like my mother."

Sarah waited.

"She put the cremation records beside the custody papers. The times couldn't describe the same physical sequence. She kept saying that proved the account was wrong. Not why."

He had never told her this much. Her spoon stayed on the table.

"Did you keep the papers?"

"She did. Copies of everything."

"Then the question is still there. You don't have to keep yourself in the room for it."

Ian turned the bowl until a chip in the rim faced away from him. Sarah resumed eating without asking how his mother was, or whether an answer had ever come. He was grateful for the question she had chosen instead.

Back downstairs, she closed the sky maps. Before comparing directions, they would reconstruct Geneva's metrology axis using the survey geometry and sensor responses. Both knew the optical region. They recorded that limitation rather than call the exercise blind.

The chosen sensor subsets, exclusions, weighting alternatives, and coordinate conversion went into the plan before the new axis was calculated. Closing Perseus on a screen did not erase it from memory.

The survey frame ran longitudinally along the beamline, horizontally across it, and vertically. The incident residuals did not follow any one machine axis. Using the surveyed responses, they reconstructed the principal directions of the metrology pattern. One dominated; two were weaker.

Sarah checked the mounts.

"These share a support."

"Removing them costs coverage."

"Keep the full solution. Run the reduced set beside it."

The direction broadened but remained identifiable. Omitting an instrument family did not remove it. Changing the weights shifted it within the broader region. Ian saved every variant, including the least convenient one.

He could see the cost of each exclusion in the widening angular region. The full set gave a sharper answer. The restricted set was harder to defend against chance. Sarah did not choose between them for him; she required both to remain visible. He had installed enough storage never to need an excuse for deleting one.

GENEVA DOMINANT METROLOGY AXIS — LOCAL FRAME

They froze the reconstruction, then applied the survey orientation and the event-epoch terrestrial-to-celestial transformation. Earth orientation, survey uncertainty, and uncertain event timing entered the angular uncertainty. None came from today's basement clock.

An axis did not choose an arrow. Two antipodal regions appeared. Ian printed both before opening A-173.

One crossed the broad optical region toward Perseus. The other had no corresponding candidate in the current comparison. It remained on the plot.

"Within the combined uncertainty," Ian said.

Sarah waited.

"The dominant Geneva metrology axis is directionally compatible with the astrometric anomaly region."

"And is a deformation axis a source bearing?"

"Not without a response model."

That qualification cost him the line he had already imagined drawing from Switzerland. He put it beneath the result.

The null analysis took the rest of the day. It had to include the optical search footprint, Geneva's directional sensitivity, and the chance of either end of an axis overlapping the broad target region. Ian's older decompositions also counted: different sensor subsets, bases, and regularizations tried before this protocol existed.

The apparent strength weakened when those choices entered the controls. Directional compatibility remained, but the result was less exceptional than the first comparison suggested. They retained the original and corrected analyses together.

DIRECTIONAL COMPATIBILITY: PERSISTENT UNDER MODEL-MULTIPLICITY CORRECTION. NOT UNIQUE EVIDENCE OF COMMON ORIGIN.

"What would convince you?" Ian asked.

"Of what?"

"That they're the same phenomenon."

"Define what survives between them. Not just a region on a map."

"Mode ratios. Holonomy. Winding."

"If you can extract them from both sets of measurements. I don't want you inventing a topological invariant because your theory has one."

He opened the local phase channels. This part he knew how to calculate. That familiarity made him hesitate before labeling the output.

The next morning, they reconstructed a loop quantity from independently measured, oriented phase-transfer increments on closed sensor paths:

$$
\Delta\Phi_{\mathrm{loop}} = \sum_k \Delta\phi_k
$$

These were measured links aligned within the local timing domain, with calibration and phase-wrap conventions retained. Differences of one fitted phase at each node would sum to zero by construction; they were not using those to manufacture closure. Instrument delays, nonreciprocity, and alignment error still belonged in the uncertainty.

Before the incident, the sum was consistent with zero. During growth, a nonzero closure residual appeared. During counter-field stabilization, its dominant component fell and a smaller finite residual remained.

"Winding," Ian said.

Sarah pointed at the channel definition.

"Closed-loop phase accumulation."

He left the output on screen and changed the heading.

OBSERVED: non-zero closed-loop phase accumulation under the stated calibration.

INTERPRETATION: candidate winding / holonomy-like structure.

No integer winding had been measured. Nor did an optical link circuit become a measurement of spacetime holonomy merely because it closed.

The smaller residual mattered. His counter-field had not returned every channel to its earlier state. He kept the post-stabilization section at the same scale as the growth interval rather than crop it away. A comparison built only from the part that approached zero would ask a different question.

Astronomy gave them less. Background-source displacements sampled neighboring sky directions, but they did not form a ring of local phase sensors. Ian proposed interpolating a transport field around a closed angular contour.

"Minimum curvature?" Sarah asked.

"Or a Gaussian process."

"Either supplies what lies between the samples. How much of your loop would be that choice?"

He examined the source coverage. He could make a contour; he could not make it observed.

"We have samples," she said.

Ian left the astronomical loop column blank. Other field models remained available for exploratory comparison. This particular quantity did not.

At 13:11 the oscillator monitor sounded one tone.

Ian stopped the timing replays. The delivered rubidium and crystal references had diverged beyond their pre-set tolerance. Room temperature and supply power were normal. Sarah opened the rack: one distribution amplifier was seven degrees warmer than its earlier reading.

The fan still turned. Air barely moved at the intake.

"Filter."

Ian reached for the cartridge.

"State first."

He withdrew his hand. They photographed the rack, saved the temperature and reference-comparison logs, and marked the affected interval before changing anything. Then they replaced the restricted filter.

Within twenty minutes the amplifier cooled and the measured reference relationship moved toward baseline. That implicated the distribution path; it did not establish that the atomic oscillator itself had failed. They repeated the reference checks before accepting new replay measurements.

The replacement filter sat clean in its frame. Ian looked at the old one lying on the desk. He had thought about shielding, reference stability, and ways an institution might contaminate his inputs. The obstruction had accumulated inside the room he maintained.

Ian marked the out-of-tolerance timing runs invalid for use and kept their outputs. The archives had not changed. A warming amplifier could compromise newly measured test intervals, not rewrite yesterday's stored timestamps. They reran the affected checks and any analyses that had consumed those results.

Sarah looked at the invalid-run list.

"That is why I came."

"To clean filters?"

"To make the machine capable of telling us no."

He wrote the filter change into the same record as the celestial comparison. It looked trivial there. Removing it would have made the page easier to admire.

On the third day after delivery, Sterling called the upstairs conference terminal. Sarah had arranged it. She told Ian before answering; he had time to decide where to stand and spent it reading the summary he had already checked.

Sterling appeared older, with more gray at the temples and the same controlled posture.

"Dr. Hayes. Dr. Yoo. The package?"

"Manifest and provenance checked," Sarah said. "We reproduced the central-local chronology under the constrained variable-delay model."

"That was the incident review's conclusion."

Ian spoke.

"You called it timing-distribution failure of unknown origin."

"That was the statement the data supported."

The old argument was available in every word. Sarah opened the new metrology-axis summary instead.

Sterling asked about shared supports, instrument-family exclusions, weighting, and the survey transformation. She showed the variants rather than only the selected axis.

Ian had prepared for Sterling to contest the release or defend the committee. Instead he was asking which channels shared a mounting structure. Ian could answer that. He moved closer to the terminal and opened the sensor list Sarah was using. The conversation became easier when he stopped trying to conduct the one he had expected.

"Directionally compatible with the astrometric region," Ian said.

"Blind?"

"No. We knew the optical direction. It wasn't an input to the reconstruction. The new choices were recorded first; the older choices are included in the controls."

"Both poles?"

"Retained."

Ian gave the corrected result. Sterling considered it.

"Interesting. Not sufficient."

"I know."

Sterling's attention shifted from the summary to Ian.

"You sound different."

"I have more data."

"What physical claim are you prepared to make?"

Ian glanced toward the basement door.

"The Geneva incident and the astronomical anomaly admit compatible reduced descriptions across direction and limited mode structure. I cannot establish a common origin from that."

"Good."

Ian disliked how much he had wanted the word. It had changed neither the measurements nor the uncertainty on his summary.

"And the order of causes?" Sterling asked. "An external disturbance before Geneva? Geneva influencing something elsewhere? Both responding to another process?"

"We can't discriminate among those accounts. Not ruling one out doesn't establish a physical route for it."

"Then do not let the distance tempt you into a story."

"About three light-years, if the parallax-like interpretation is physical."

"I read the preprint. You are measuring arrival structure. Do not confuse that with origin."

Ian looked at the reception dates. They did not supply an emission history at the inferred location, or a measured propagation speed for the proposed disturbance. Sterling had not offered a preferred cause. There was nothing in that answer to defeat.

After the call Ian printed three lines:

ARRIVAL TIME ≠ ORIGIN TIME

DIRECTION ≠ CAUSATION

STRUCTURAL MATCH ≠ COMMON SOURCE

"They're all negative," he said.

"They keep three questions open."

He put them beside the axis reconstruction. The arrows on the plot now looked less like a route someone had traveled.

That evening they allowed four panels onto one screen: Geneva local phase, central reconstruction, astrometric displacement, and PTA direction. There was no artistic overlay, but Ian's eye supplied one. The patterns seemed to lean toward the same explanation.

"Turn off the display," Sarah said.

"We need the numbers."

"Then leave those."

He closed the plots. The tables still contained fitted fields, mode assignments, and interpolated structures. Hiding their pictures had not removed their assumptions.

They listed what each analysis contributed.

GENEVA LOCAL

Local phase-transfer samples and closure residual; metrology-axis reconstruction; actuator requests and measured responses.

GENEVA CENTRAL

Reference-pulse and path-monitor records; reconstructed event order; actuator chronology and protection recovery.

ASTROMETRY

Centroid displacements; achromaticity within current limits; a parallax-like fit; an approximately 96.5-day component; a broad Perseus-direction solution.

PTA

Low-frequency residual structure in a multi-year archive; a broad compatible sky region; a frequency posterior compatible with the optical result.

"Four panels," Ian said. "Three observational architectures."

"And dependencies between them. Local and central Geneva are not two independent events."

He marked the shared measurements and reference systems. The timing group's early flag preceded the documented preprint circulation, not his whole optical search. They had already corrected that chronology upstairs. It stayed corrected here.

"If a structure survives all three?"

"Then ask whether the transformation preserves it without tuning each dataset separately."

"One constrained family. No local warping."

"And no matching a Geneva oscillator frequency directly to ninety-six days."

Ian reached toward where a whiteboard would have been upstairs. There was shelving. He took fresh printer paper.

CROSS-DOMAIN DECOMPOSITION

Find what survives scale.

"Almost poetic," Sarah said.

"A specification."

They worked past midnight. Geneva's dynamics occupied fractions of a second; the sky's fitted evolution occupied months. PTA sampling extended irregularly across years. Amplitudes described different observables, and absolute phase lacked a common origin. Familiar harmonic ratios were not distinctive enough. The unavailable astronomical loop stayed blank.

The proposed cross-domain transform was not the clock-reconciliation mapping. One related records of the same event; the other asked whether different observations admitted a common reduced description. Success at the first did not guarantee that the second was identifiable.

Ian wanted to retain the rich structure of each dataset. He could state constraints on the search, but he could not yet show that they selected one solution. They saved the transform class, allowed parameters, input versions, and comparison rules. This was an exploratory solve on known data, not a new prospective observation.

At 01:37 Sarah closed her terminal. Ian continued typing.

"Start it and leave," she said.

He submitted the job.

ESTIMATED COMPLETION: 06:12

"Leave the room."

"I designed the room."

"And now it needs isolation from you."

He watched the progress bar reach two percent.

"I can monitor convergence."

"The diagnostics will be saved. If a branch fails, we keep it. We don't rescue it while it's running."

The choices would still be his in the morning. For this run they had to remain the choices he had written down. He checked that the health alarms were armed, then switched off the analysis displays. No safety monitor depended on his watching the fit.

Sarah closed the inner door, then the outer. The enclosure disappeared behind old stone and an unlabeled entrance. Rain struck the dome above them. The computations continued on incident records and the accumulated sky data, without either observer selecting a promising branch.

"What if it matches?" Ian asked in the corridor.

"Then we try to break it."

"And if it survives?"

"Then we find someone who doesn't want it to. Not an enemy. A skeptic."

"Sterling. He already knows."

"He knows the question."

She started up the stairs.

"He does not know the answer."

At the top Ian looked back. Since London, he had wanted truth to be what remained when every variable was known. Tonight he was leaving a calculation he had designed to expose what its inputs could not decide. He still hoped it would leave him one answer. He would not be there to help it choose.

Sometimes progress meant refusing to look at the answer until the test had stopped moving.

Below them, the computation continued.

No observer watched.

No interpretation adjusted it.

For this run, at least, the center would stay fixed.
