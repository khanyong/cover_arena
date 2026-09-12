The third clock had left them less than half a second of high-rate data.

At 07:03, Ian placed the Sector Four cartridge on the Hidden Node workbench. Sarah kept the engineering record beside it.

"Definition first."

"We defined the next test."

"The question. What are you going to put into it?"

"Local FPGA commands and readbacks, phase metrology, protection telemetry. The ring buffer around stabilization."

"Not the NGC archive."

"One surviving clock domain."

The checksum matched Sarah's old record; the limited central reconstruction supplied a separate cross-check on event order. Neither turned file integrity into a calibration of the oscillator. Its characterized stability belonged in the uncertainty, not under the hash.

Sarah wrote:

THIRD CLOCK

A local hardware record of how Sector Four evolved during the Geneva anomaly.

She taped it beside the optical and PTA conclusions. Where light appeared. When pulses arrived. When the machine acted. Ian had spent years with the cartridge in a cabinet; seeing its limits on the wall made it look smaller than the object he had carried out of Geneva.

The retained high-rate window spanned four hundred and eighty-six milliseconds. It was a fragment, not the duration of the incident or the conversations in the control room. Most channels served beam control, diagnostics, or protection. The most dramatic interval began when his counter-field took effect.

Ian selected it.

"Out," Sarah said.

"The response is strongest there."

"And your solver helped make it."

"We can deconvolve the actuator response."

"As a separate analysis. First we need a candidate you didn't impose."

He moved the boundary to the first recorded counter-field actuation, not the later moment of matched cancellation. Where that boundary was uncertain, the overlap stayed outside the comparison. Less than a hundred milliseconds of useful anomaly growth remained.

The plateau disappeared behind the exclusion bar. It was the part he could remember helping to produce. He had replayed it when the institutional account left too little room for what he and Sarah had done. Now the strongest part of that defense was the part he could not use for this question. He saved it with the response-analysis material rather than dragging the boundary back.

PRIMARY CROSS-DOMAIN TEST WINDOW: BEFORE COUNTER-FIELD ACTUATION

That did not make the earlier machine passive. Epsilon corrections had already moved RF phase and beam orbit; current sharing and quench onset had changed electrical conditions. Some sensors saturated. Ian kept command and actuator readback beside the metrology so a driven response would not be mislabeled an untouched vacuum signal.

The retained measurements came from three local phase loops, two optical path monitors, and one usable propagation-delay series. Protection events supplied timing anchors. Directly command-dependent and saturated channels stayed excluded. Their sensor map recorded common supports and references rather than declaring six streams independent.

"It's barely a machine," Ian said.

"Enough to ask a smaller question."

They began with frequency, not alignment. The optical posterior from the earlier reduction remained:

$$
f_{\mathrm{astro}} \approx (1.19 \pm 0.06)\times10^{-7}\,\mathrm{Hz}
$$

The PTA estimate was broader:

$$
f_{\mathrm{PTA}} \approx (1.1 \pm 0.2)\times10^{-7}\,\mathrm{Hz}
$$

Geneva's characteristic mode was many orders faster. Ian fitted the selected local record without an astronomical frequency target. He knew the earlier comparisons; closing their windows did not erase them. The new fit used the declared sensor subsets and frequency-search range, with the short record's uncertainty retained.

Removing one optical path monitor shifted the central value slightly and widened the uncertainty. The primary mode remained. He saved the posterior and its definition before reopening the optical estimate.

The frequency ratio set the time scaling:

$$
\Lambda_t = \frac{f_{\mathrm{Geneva}}}{f_{\mathrm{astro}}}
$$

Frequencies estimated separately did not make their later shape descriptors statistically independent. They came from the same records. Ian carried those dependencies into the comparison specification.

GLOBAL DILATION FACTOR DETERMINED FROM SEPARATELY FITTED FREQUENCIES.

FROZEN BEFORE THIS SHAPE COMPARISON.

Sarah signed beneath him. They were fixing the next calculation, not certifying that no one had looked before. Her signature made the restriction harder to treat as a private preference. To change it now he would have to say what he was changing, to someone who had seen why he wanted it.

The records shared no physical phase origin. A constant offset could align the chosen comparison coordinates; it could not identify a propagation delay between Geneva and the sky. Amplitudes also belonged to different measurements: angular displacement, pulse-arrival residual, local phase. Without a response model, their absolute magnitudes could not be equated.

They allowed the frozen global scaling with its uncertainty, one amplitude normalization per observable family, and one constant phase offset in the Geneva-optical comparison. No independent shifts for individual harmonics. PTA retained its lower-resolution timing role.

NO LOCAL TIME WARPING

NO FREQUENCY TUNING AFTER FREEZE

NO PIECEWISE PHASE ADJUSTMENT

NO MACHINE-LEARNING ALIGNMENT

"That last one is for somebody else," Ian said.

"Then they won't have to ask."

His likelihood implementation still offered three extra freedoms. Separate harmonic offsets came first.

"Different instrument responses," he said.

"Then you need their calibration. Not an offset for every disagreement."

He removed them from the active comparison. A small correction to the global dilation followed.

"Frequency uncertainty."

"Carry the frozen posterior through the calculation. Don't choose a new ratio because the shoulders match."

He rewrote that step. The quadratic time drift needed no argument. He disabled it while Sarah was still reading the parameter list. All three proposals remained in the version history.

For each record they used a dimensionless cycle coordinate:

$$
u = f_{\mathrm{char}}(t-t_0)
$$

The reference epoch was explicit. One unit represented one characteristic cycle, not the same physical duration across systems. Geneva's reduced model was evaluated only at coordinates supported by actual astronomical measurements, with no invented epochs or unconstrained extension of its short record.

The points were sparse. The first shape comparison was rejected.

Primary extrema roughly aligned; secondary structure did not. The optical reconstruction had a shoulder where Geneva had a sharper inflection. Ian checked the implementation, frozen scaling, covariance, and sensor selection. He found no error that removed the mismatch.

His cursor returned to the channel list.

"The mismatch may be instrument response," he said.

"Then establish the response independently."

"We don't have that model."

"Then the mismatch stays."

He closed the list. For fifteen minutes they worked without speaking.

"What are the physical quantities?" Sarah asked at last.

"Different projections. A timing residual can integrate a frequency shift. Astrometry measures angular displacement. Local phase is neither."

"Then why must their traces be equal?"

"They don't have to. We were testing whether the narrower window admitted that stronger relation."

It did not. The failed all-domain solve had offered too many transformations; this more restricted test rejected the simple one they had chosen. Neither supplied a response law. He had wanted a shorter route between the records. The mismatch was where that route ended.

Ian kept WAVEFORM MATCH on the failed result and opened a new page:

DECOMPOSITION

"Not a rescue," Sarah said.

"A different question."

The changed question would have to travel with the result. He could not present the next calculation as the test they had meant to run all along.

They listed measurable descriptors: characteristic frequency, secondary-to-primary and third-to-primary mode ratios where supported, relative modal phase, the secondary feature's fractional cycle position, and rise-to-relaxation asymmetry.

Geneva supplied local phase and delay measurements. The optical descriptors came from discrete centroids fitted under the declared phenomenological basis. PTA could constrain only the lowest-order timing family usefully.

PTA IS A VALIDATION DOMAIN, NOT THE HIGH-RESOLUTION FINGERPRINT DOMAIN.

The mode ratios remained near two and three in the richer records. Familiar harmonics did little to distinguish their candidate from ordinary oscillatory structure.

Under the recorded phase convention, Geneva gave:

$$
\Delta\phi_{21,G} \approx 1.36\,\mathrm{rad}
$$

Its uncertainty depended on channel selection. The optical estimate remained:

$$
\Delta\phi_{21,O} \approx 1.4 \pm 0.2\,\mathrm{rad}
$$

Compatible, but not a phase invariant independent of reference epoch and response. The secondary shoulder's fractional position and the rise-relaxation asymmetry were also similar. Together they formed a descriptor vector:

$$
\mathbf{v} = (r_2, r_3, \Delta\phi_{21}, \xi_2, \eta)
$$

The entries represented the two mode ratios, relative phase, secondary-feature position, and asymmetry. They recorded conventions, component scaling, and covariance with the definitions. Normalizing a vector's length did not decide the relative weight of its entries.

"Do not call them invariants," Sarah said.

Ian changed the filename. He had already used the word in an earlier version. That version stayed in the history they would send.

The normalized comparison returned:

SHAPE COHERENCE: 0.99998

Ian leaned closer. Sarah asked him to open the definition beside the output.

"Near collinearity under this feature metric," he said.

"Five entries. How many strongly constrained in both?"

"Four. Two are near-harmonic ratios."

"And some assumptions are shared."

He nodded, still looking at the digits. They were easier to remember than the qualifications. He imagined sending them to Sterling alone, with no sentence before or after. It would take a second. The explanation would take pages, and Sterling would read those first. Ian opened the definition file. He wrote directly underneath the score.

0.99998 IS A NORMALIZED SHAPE-COHERENCE METRIC.

IT IS NOT A P-VALUE, POSTERIOR PROBABILITY, OR CAUSATION PROBABILITY.

The printed precision belonged to a computed score, not five-decimal knowledge of nature. They kept its dependence on the feature representation visible.

The controls cost more than the comparison. They preserved cadence, measurement covariance, search bands, Geneva channel structure, sensor noise, and the declared extraction procedure. A-173's selection history and the alternative decompositions also mattered. This representation had been chosen after a waveform failure on familiar data; freezing it now did not make that history disappear.

Sarah added phase-randomized controls. Marovic supplied alternative astrometric calibration residuals. Kovacs contributed low-frequency timing-noise realizations. Established shared references were varied jointly where represented. Unmodeled dependencies could still escape the ensemble.

Before launching, they recorded the PTA frequency and directional conditions as a separate validation stage. It would not be another five-dimensional fingerprint. The earlier optical/PTA analysis was not a fresh, independent confirmation to multiply into this one.

They fixed the control family before inspecting its tail.

One million realizations. Estimated completion: eleven hours.

Thirty-eight minutes later, Rack Two throttled. A GPU hotspot crossed its limit, clock speed dropped, and one worker aborted.

"Again?" Ian said.

"Not the filter."

Sarah closed the partial-result window before he could read it.

"We can resume."

"After checking the hardware."

He wanted to explain why the completed trials should remain valid. She was already opening the rear plenum. He joined her instead. A circulation fan had intermittent bearing drag. Ian held the plenum open while Sarah checked it. The noise was ordinary now that he was listening for a damaged bearing rather than an answer. His workstation kept its unfinished job; the fan required hands.

They replaced it and checked memory and saved state. No corruption was detected. The failure had slowed computation and interrupted a worker; it had not altered the source timestamps or erased a scientific phase relation. The interrupted partition resumed from its last validated checkpoint.

"Happy?" Ian asked.

"Very."

"Your standards for happiness are poor."

"My standards are observable."

The job finished after midnight. They were upstairs, away from the tail display. At 00:41 they entered the Hidden Node together.

NULL REALIZATIONS: 1,000,000

REALIZATIONS WITH SHAPE COHERENCE >= 0.99998: 11

The empirical exceedance fraction was:

$$
\widehat{r}_{\mathrm{null}} = \frac{11}{1\,000\,000} = 1.1\times10^{-5}
$$

"Eleven in a million," Ian said.

"Under this null. With the search history we represented."

"Not the probability that the cause is shared."

Sarah pulled up a chair. Until then she had remained standing. Ian noticed before he looked back at the count. She was no longer examining the screen from over his shoulder. He moved the keyboard between them, then wondered whether he had done it to share the work or to hear her agree. She opened the control summary.

They applied the declared PTA stage to the eleven surviving realizations. Nine failed frequency compatibility. One failed directional support. One survived.

"Don't divide one by a million and call it the probability of coincidence," Sarah said.

"One survivor can't give us a precise tail estimate."

They expanded the tail study with importance sampling. Those targeted draws needed weights back to the declared null, with weight stability and sampling uncertainty checked; they were not interchangeable with the original direct draws from the null. The estimate remained small under that procedure, not universal across all explanations.

Sarah wrote:

JOINT STRUCTURAL CORRESPONDENCE IS DIFFICULT TO REPRODUCE UNDER TESTED NULLS.

Ian added:

COMMON PHYSICAL CAUSE NOT ESTABLISHED.

They signed both lines.

The next morning, Marovic requested the feature-definition history before discussing the score.

"Frozen before 0.99998?"

"Before that result. After the waveform failure."

"Anything discarded or transformed after the score?"

"No. The earlier changes are in the log."

Sarah described the abandoned waveform-equality test and the missing response functions. Marovic read the sequence rather than merely checking the latest timestamp.

"You all enjoy failed tests too much," Ian said.

"Because failed tests make surviving tests expensive."

She asked for the wavelength limits, the radio dispersion test, and the direction estimates. No chromatic dependence had been detected at current precision. The timing candidate lacked detectable inverse-square radio-frequency scaling. Directional support remained broad; the parallax-like scale stayed conditional. Geneva's metrology-axis reconstruction was compatible under its projection model, not an independently established source bearing.

"Different observables failing in different ways," Marovic said.

"Not unrelated errors," Sarah added.

Marovic nodded. "Send both statements."

Sterling received the reduced package that afternoon: feature definitions and preprocessing hashes, local provenance and the limited central cross-check, astrometric statistics, the PTA posterior, control construction, and the failed-test log. He did not request the full Hidden Node environment.

Two hours later he called.

"Your point-nine-nine-nine-nine-eight is a similarity metric."

"Yes."

"The tail estimate depends on the null family. And you've excluded your own strongest intervention."

"From fingerprint selection. Not from the archive. Earlier machine forcing remains a limitation."

Sterling looked down at the package.

"The scaling?"

"Separately fitted characteristic frequencies. Their frozen uncertainty is propagated, not refitted to the shape."

"Freedom afterward?"

"Amplitude normalization and one constant phase offset in the optical-Geneva comparison. No local warping, nonlinear frequency correction, or learned alignment."

Sterling was quiet for a moment.

"That is considerably more interesting."

Ian felt his shoulders loosen. He had wanted the sentence from this particular man. Nothing on the screen had changed while Sterling said it.

"Now tell me what you think it means."

"Geneva and the optical anomaly admit a similar reduced description under that scaling. PTA supports a compatible low-frequency family and broad region. They may be sampling one underlying process."

"May. Which caused which?"

"We haven't established that either caused the other. Or that they share one source."

"Then we agree. You've found a fingerprint candidate."

After the call, Ian stood at the wall. He had repeated every limitation correctly. The word candidate still sounded like something withheld from him. He read his own signed conclusion. It was no stronger than Sterling's. Hearing the limit from someone else had changed how it felt, not what he could defend. He kept both pages on the wall.

Sarah asked what was missing.

"They're dynamical descriptors. Another basis could change some of them. A response model could alter the phase."

He looked toward the Geneva loop records.

"And those?" she asked.

"Actual local phase-transfer measurements around closed paths. The sky doesn't have that coverage."

"Or a phase sensor in Perseus."

"We need more angular samples. To constrain a transport reconstruction, then ask whether its loop structure survives."

"Not call it winding because you can draw a contour."

He struck winding from the proposed observation objective, leaving it in his private questions.

The next weeks were spent obtaining something computation could not supply. Ian and Marovic identified four possible background references around the region. One was too faint, another had radio structure, and a third entered poor visibility. The fourth was suitable. A missing part of the geometry had become a specific observing request.

Ian submitted proposals. Marovic called colleagues; Sarah contacted the orbital metrology consortium. Kovacs requested continued PTA work. Sterling endorsed the measurement, not the interpretation.

The requested observations address a defined cross-domain calibration question arising from the NGC incident review and subsequent independent astronomical measurements.

Ian read the sentence twice. It offered no account of his suspension. It asked for something he needed now. He attached it to the proposal without making it say more.

The request received priority review and telescope time. For once the waiting had a precise shape: one poorly sampled part of the field, one additional measurement that might make the present reconstruction worse. Ian wrote that possibility beside the expected vector.

Thirty-seven days later the new optical epoch arrived. Ian and Sarah extracted centroid, timestamp, and covariance before displaying the predicted vector. They knew the expected direction; the safeguard was the recorded prediction and unchanged reduction, not blindness.

The vector agreed within uncertainty. It reduced a gap in the angular sampling, not every gap around a continuous path.

"Nearly closed," Ian said.

"Topology does not care about nearly."

"You've been reading."

"I've been surviving you."

Adding the point changed the reconstructed transport field less than expected. Most admitted reconstructions now separated zero from the sign associated with the Geneva-like branch. The other reconstructions remained. This was a model-derived angular-transport proxy, not a direct measurement of the same phase loop. Its apparent sign still needed a test across representations.

Ian reached to rename the summary.

"Candidate," Sarah said.

He left the word.

That night he returned alone to read the three columns.

ASTROMETRY

A ruler across months.

PTA

A clock across years.

GENEVA

A machine clock across milliseconds.

Their units and measurement routes differed. Their reductions still had dependencies. What survived was smaller than a common waveform: a set of relationships that remained unusual under the controls they had constructed.

Ian opened his notebook.

DECOMPOSITION RESULT

The declared Geneva-optical feature comparison remains compatible after amplitude normalization and one frequency-derived global time scaling, with uncertainty propagated.

No local time warping is required for that comparison.

The PTA record supplies lower-resolution temporal and directional support, not the five-component shape vector.

He began the next line:

Therefore the same process—

He crossed it out. Then:

Therefore the datasets are consistent with a common underlying dynamical structure.

Direction of causation: unknown.

Next question: what survives not merely scale, but representation?

He closed the notebook. The conditional distance scale did not connect the records into a causal journey. Nor did the new point turn an inferred contour into an observed one. He wanted both gaps closed. They were finally specific enough to put in a request.

The third clock had not told them what caused Geneva. It had made a coincidence harder to reproduce under the declared tests.

Ian switched off the displays. The last page stayed on the desk, with the crossed-out line still legible.
