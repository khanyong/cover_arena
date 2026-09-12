Sarah Hayes did not open the equipment case.

She set it beneath the old brass transit instrument and surveyed the six GPU racks, two FPGA cabinets, and labeled runs of cable. Ian had separated power, timing, storage, and network staging wherever he could. The choices were all his.

She took off her wet coat.

"Define the test," he said.

"Coffee first."

"The data won't improve."

"No. I will."

She found the kettle without asking.

"You remember where everything is."

"You put faster machines where the slower machines used to be."

She filled two mugs. Ian cleared a place for hers beside the staging keyboard, then moved it farther from the cables. She watched without comment.

"Before we load anything," she said, "you need to know why I brought inputs instead of sending the consortium's result."

"Institutional restriction?"

"Partly. Your astrometry preprint went into circulation three weeks ago. Two weeks ago, a timing group asked whether I knew you. One analyst had read it and wanted to revisit an archival residual."

"With my direction in mind."

"Possibly. That's why you aren't getting their final directional fit."

The consortium's automated search had been examining low-frequency common processes, clock and ephemeris errors, gravitational-wave backgrounds, and pipeline stability. It had flagged a weak directional component eight months earlier.

"After I found A-173," Ian said. "But before this preprint."

"Before the circulation we can document. That dates a search result, not when the signal began or every decision made afterward."

He reached for a pen. The earlier flag no longer gave him the clean order he had wanted. He recorded both intervals.

"Why wasn't it published?"

"It was weak. Clock error, ephemeris mismatch, red noise, propagation effects, backend changes, a gravitational-wave signal. None was a question we could settle by noticing your paper."

"How many pulsars?"

"You'll see the archive membership after you commit the inclusion rules. Not which ones dominate their anomaly fit."

She opened the case. Three solid-state drives lay beside an optical-clock transfer module, a timing receiver, and a small FPGA board.

"Expecting a cesium fountain?"

"Not on the train."

The timing kit could test local transfers. It could not repair the clocks in observations made years earlier.

"Frozen inputs."

Sarah laid out the drives: the frozen archive, a checksum mirror, and her own reconstruction. Ian reached toward the third. She covered it with her hand.

"You get the first."

"And the third?"

"To see whether you can reproduce what I saw without knowing what I saw."

"You already know my result."

"And you know yours. Write that down too."

The archive contained released pulse times of arrival, timing parameters, noise-model files, clock corrections, observatory and backend metadata, and solar-system ephemerides. Sarah had packaged the TEMPO2-compatible sources in HDF5, preserving their original representation and release identifiers.

"HDF5 is packaging," Ian said. "Not provenance."

"The manifest is beside it."

The mirror would protect against a failed copy. It was not another observation.

Ian turned to the whiteboard. The astrometric coefficient remained near 1.08 arcseconds, its roughly three-light-year conversion explicitly conditional. He covered the direction and closed the optical plots.

He could still picture them. Sarah watched him add that fact to the protocol. Hiding a screen did not make either of them blind; the enforceable restriction was what their code could use and when its choices could change.

He wrote the competing explanations:

NULL 1: independent pulsar red noise

NULL 2: terrestrial clock error

NULL 3: solar-system ephemeris error

NULL 4: dispersion-measure variations

NULL 5: backend/systematic transition

ALTERNATIVE: spatially correlated directional timing residual

An ordinary gravitational-wave process remained a candidate, not a synonym for MSV. No template derived from his preferred mechanism would enter the initial search.

No use of optical anomaly direction during PTA reduction.

No frequency prior from astrometry during initial PTA search.

He specified the archive cuts, noise-model families, frequency range, sky-search bases, and comparison statistic before opening the timing data. The same choices would apply to the controls. Implementation repairs would be recorded separately from changes to the test.

Stage 1: reconstruct the released timing solutions; search common low-frequency residuals under the declared noise models.

Stage 2: evaluate monopolar, dipolar, quadrupolar, and localized directional descriptions without optical or MSV priors.

Stage 3: freeze the PTA results before comparing direction, characteristic frequency, and any recoverable phase evolution with astrometry.

Direction and frequency would be saved together. A promising overlap on the sky would not become permission to select a spectral peak.

Sarah read the configuration and pointed to an empty exclusion field. Ian completed it. They saved the file, recorded its hash, and printed the rules.

The transfer took twenty-eight minutes. Sarah used them to inspect the cryogenic stand.

"Phase-control hardware?"

"Test hardware."

"How cold?"

"Four point five kelvin in operation. Experimental niobium-tin segment."

"Current?"

"Insufficient."

"For what?"

He did not answer.

She studied the coil. "You're trying to build the counter-field outside a collider."

"Geneva demonstrated a local control law."

"One emergency intervention. In one anomalous event. What have you reproduced here?"

"Not that."

She returned to the transfer screen. He waited for another question about the apparatus; none came. Her refusal to treat it as a working capability was harder to argue with than a prohibition.

"You have not changed as much as your notebook suggests," she said.

"What notebook?"

"The one where you finally learned to write 'unknown.'"

He looked up. "How do you know about that?"

"You left a photograph of the whiteboard in the supplemental files. Metadata discipline, Dr. Yoo."

He checked the attachment list. She had read what he had sent, not what he had meant to show her.

They checked the inventory that evening. The anomaly analysis waited until the following day.

Ian began by reconstructing the published timing solutions. The archive held pulse arrival times, not continuous measurements of spacetime. After accounting for spin evolution, observatory motion, propagation, and relativistic delays, each residual expressed a disagreement with a timing model:

$$ R_a(t) = t_{\mathrm{observed},a} - t_{\mathrm{model},a} $$

For one pulsar, many errors could produce such a difference. Across a distributed array, their spatial relationships could help distinguish explanations. They could not dispense with the models used to obtain them.

Six hours into the reconstruction, Ian rejected his first pipeline. Sarah sat beside Rack Three eating an energy bar.

"What broke?"

"Ephemeris conversion. Wrong internal frame."

"Good. You found it."

"I lost three hours."

"You lost three hours before claiming spacetime broke."

He corrected the transformation and reran it, keeping the failed output. Two remaining discrepancies traced to his treatment of a backend transition and a dispersion-measure reconstruction. Those corrections went into the log as well.

At 19:21, the baseline passed.

PUBLIC TIMING SOLUTIONS REPRODUCED WITHIN RELEASE TOLERANCE.

The first common component looked almost too clean.

"Clock," Ian said.

"Show me."

Its behavior tracked a documented terrestrial time-standard correction. Applying that correction accounted for the component; he kept the before-and-after runs. A dipolar structure changed strongly with ephemeris choice. Another feature depended on observing frequency, and a fourth on one backend generation. None met the persistence checks he had specified.

At 23:46, something did. It was weak, spread across a subset of pulsars, not concentrated at one observatory, and not removed by the tested ephemeris variations. No strong chromatic dependence was resolved.

"Found something?" Sarah asked.

"Maybe."

He kept the known clock correction beside the candidate. Both had looked persuasive when they first appeared. The difference was not how sharply either curve stood out on the screen, but what happened when he changed the assumptions responsible for it.

Ian opened the full search output. A localized directional description was preferred over pure monopole or dipole models, though not decisively. The frequency posterior was broad and multimodal.

Sarah leaned closer.

"Don't pick the peak you like."

"I'm looking at all of them."

"Your pupils disagree."

He returned to the full-range comparison and injection-and-recovery tests using the actual cadences and noise models. Two peaks behaved like sampling artifacts; an annual feature was sensitive to ephemeris treatment. The surviving component remained broad. The rejected peaks stayed in the report.

He saved the joint results, the model versions, and the sensitivity tests before opening either comparison plot. The optical period had not been an input. That did not remove it from his memory.

The timing map favored a broad region toward Perseus. His first impulse was to enlarge the portion nearest A-173. He left the scale unchanged.

Coordinates first. Then the uncertainty region. Only then the optical map.

The regions overlapped. The best-fit points were different, compatible at the quoted uncertainty level under the fitted models. He had not yet accounted for every dependency the two analyses might share.

Sarah opened her third drive. Her reconstruction favored the same broad region, with a different central point.

"Another reduction of the timing archive," she said. "Not another array."

The saved timing-frequency summary read:

$$ f_{\mathrm{PTA}} \approx (1.1 \pm 0.2)\times10^{-7}\,\mathrm{Hz} $$

Beside it, he opened the optical estimate:

$$ f_{\mathrm{astro}} = (1.20 \pm 0.03)\times10^{-7}\,\mathrm{Hz} $$

The broad timing band included the optical value. The plotted posteriors showed more than the compact summaries did. Neither the overlap nor the surviving peak was a probability that the same cause had produced both.

"Two observational architectures," Ian said. "Compatible direction and frequency."

"Yes. Apparent angular displacement and pulse-arrival residuals. Not a common cause yet."

"And an automated timing flag before this preprint circulated."

"Not before your entire search. Don't improve the chronology now that the plots overlap."

He amended the sentence beneath the maps. It hurt more than it should have to remove an advantage he had never possessed.

They had not established a cross-domain phase relation. That test remained on the page without a result.

The next morning, Sarah told him the consortium review was at 09:00.

"You scheduled it before we had a result."

"For either result."

"And if there had been nothing?"

"We would tell them there was nothing."

Four faces appeared on the downstairs network terminal: Miriam Kovacs, the science director; Laurent Besson, pulsar-timing specialist; Aisha Rahman, astrometric calibration lead; and Thomas Reeve, systems integrity officer.

No Sterling. Ian had prepared several answers for a man who was not there.

Kovacs asked for the baseline validation and search record.

"Blind to the optical location?"

"No optical prior in the code. I knew the location. Dr. Hayes knew both results. That limitation is in the record."

Sarah uploaded the configuration, its revision history, and the comparison outputs through staging.

Besson asked for the Bayes factor against the preferred red-noise model. Ian gave the result and the prior specification.

"Interesting," Besson said. "Not extraordinary."

"I agree."

Rahman turned to astrometry.

"A coefficient near one point zero eight arcseconds is enormous."

"Its conversion to distance is conditional."

"Conditioning the claim doesn't validate the model. JWST and HST have different point-spread functions."

"We're comparing positions, not PSF morphology."

"Position extraction still depends on them."

He brought up the sensitivity tests. She asked about reference catalogs, color terms, observer ephemerides, and the field-selection correction. He answered from the records rather than the discussion section.

Reeve asked whether the pipelines depended on proprietary calibration code.

"No."

"Then provide the container."

Ian hesitated. They would see the failed runs, the choices he had abandoned, the parts of his method he would have explained differently in person. Reeve waited without helping him past the silence.

"Yes," Ian said.

Kovacs displayed the two sky regions.

"Enough to investigate. Not enough to interpret as spacetime physics."

"The preprint lists possibilities."

"One with considerably more enthusiasm than the others."

Sarah said nothing. Ian looked at the paragraph Kovacs had highlighted.

"First," Kovacs continued, "shared reference-frame dependencies. Not necessarily one software bug. Ephemerides or barycentric modeling could affect both results."

"We've varied the PTA ephemerides."

"Not through a jointly constructed cross-domain null," Besson said.

Rahman proposed repeating both analyses with alternative ephemeris realizations and tracing which corrections each actually inherited.

"Second: clocks," Kovacs said. "Different observatories do not eliminate shared terrestrial standards in the reduction."

Sarah added the item before Ian could answer.

"Third: selection. We want another group to construct the null ensemble, with the field and frequency searches accounted for."

"At what point does independent become infinite regress?"

Kovacs kept the maps on screen.

"These are specific objections. We can test them. Passing those tests won't exclude alternatives we haven't thought of."

There was no promise that the next answer would be the last. Ian wanted one badly enough to resent her for withholding it.

Besson showed the array weights. A subset of pulsars contributed much of the directional preference.

"Could be response geometry," Ian said.

"Could be imperfect noise models. Both limit what you can infer."

"More pulsars. Longer baselines."

"We don't have enough high-quality timing coverage there. Longer archives also expose more red-noise and backend uncertainty. Telescope time and timing quality are not generated by algebra."

Kovacs authorized an internal cross-validation effort.

"Internal?" Ian asked.

"Initially."

"The released observations are public. My code can be reproduced. What are you withholding?"

"The consortium's interpretation."

He heard Geneva before she finished the explanation.

"We are not deleting observations or restricting the public releases. You can publish your own analysis. We are refusing to attach institutional endorsement to a claim we haven't independently verified. The internal anomaly product remains restricted during the joint review."

"How long?"

"Six weeks for the first review."

"Too long."

"For what?"

He thought of the cartridge upstairs. Of a response at a machine and another in the sky. None of it supplied the deadline he wanted to give her. He had not shown this committee the Geneva comparison.

"Six weeks," Sarah said.

After the call, Ian closed the window. His hand stayed on the mouse.

"They are doing exactly what Sterling did."

"They have left your access and your analysis intact."

"The vocabulary is identical."

"Because some of the vocabulary describes responsible science."

"Restrict. Internal. Unverified interpretation."

Sarah turned her chair toward him.

"You are pattern-matching institutions now."

He stood, but she continued.

"Use the method you used on the sky. What did they do? What would distinguish a review from a delay with no end?"

Ian looked at the empty screen. Kovacs had given them tests and a date. It did not guarantee what she would do next. Neither did the word internal establish that she had already decided.

He returned upstairs and wrote:

INSTITUTIONAL OBJECTION 1: SHARED BARYCENTRIC REFERENCE

2: TERRESTRIAL CLOCK INHERITANCE

3: INDEPENDENT NULL CONSTRUCTION

"If those explanations fail?"

"Then the wall gets smaller."

"And if one accounts for it?"

"Then we change the claim. That is still allowed."

"Six weeks is time we don't get back," Ian said.

"It is. Ask what they do with it."

He looked at the three objections. None required him to trust Kovacs's motives. Each required access to someone else's work, including the work that might undo his own. He could not replace that exchange by deciding in advance which kind of institution she represented.

He added the review date. For six weeks he would be able to see whether it moved.

It did not.

The wait filled with requests for configuration details, replies to objections, and reruns whose results arrived on other people's schedules. Ian could watch his own processors finish. He could not see whether a file he had sent was being read or merely waiting. He kept the correspondence with the analyses. A delay without an answer and a delay that produced a test would otherwise look identical in his memory.

The astrometric direction persisted under two alternative ephemeris solutions, although the central displacement shifted. The PTA component weakened under one realization and strengthened under another. Neither tested change fully explained the correspondence.

The separate group built its controls without using Ian's implementation, but with the recorded selection history. Omitting the search that had found A-173 would have made the comparison easier, not more independent. Its false-alignment estimate rose, then fell when the recorded forecast checks were included. Ian retained both stages and the assumptions behind them.

These results narrowed particular explanations. They did not establish complete clock independence or eliminate every shared systematic.

The consortium issued a technical note:

A low-significance, directionally localized timing residual has been identified in archival PTA data. The residual is statistically compatible with an independently reported astrometric anomaly. Shared solar-system reference-frame systematics investigated to date do not fully account for the correspondence. No physical interpretation is presently endorsed.

Ian read the final sentence three times. Then the one before it.

do not fully account for

He had wanted a statement of what the anomaly was. The note gave him a record of what these tests had not explained. That was something he could use.

"They didn't suppress it," Sarah said.

"They delayed it."

"To test it."

"This time."

She waited.

"I'm updating the model."

"Of the anomaly?"

"Of institutions."

"Careful. Small sample."

Ian almost smiled. He saved the note beside the review request, not in place of it.

Then a notification arrived through the secure review channel.

NGC INCIDENT ARCHIVE — LIMITED CROSS-REFERENCE REQUEST APPROVED

"What did you ask them for?" Sarah said.

"Nothing."

The sender was Arthur Sterling.

If your sky has a clock, Dr. Yoo, compare it against the machine that first taught you to distrust one.

The attachment listed the scope of a limited release for courier delivery: Sector Four central metrology, reference timing reconstruction, and actuator-state chronology. It was an inventory and authorization, not the data themselves or access to the full NGC archive.

If delivered as listed, it would let Ian compare his local cartridge with part of the institutional reconstruction. It would not settle causation.

Sarah read the message.

"That doesn't look like suppression."

Since Geneva, Sterling had been easier to understand as a wall. Ian reread the limits in the attachment. They were still limits. They were also more than he had been able to obtain alone. The message offered no confession, and no explanation of Sterling's motives. Ian moved it into the evidence correspondence rather than the folder containing his suspension.

Sterling had opened a door.

Only a narrow one.

But enough for another test.
