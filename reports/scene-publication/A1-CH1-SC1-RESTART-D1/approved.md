Three years after Geneva, Ian Yoo had reduced his life to systems that could fail independently.

At Coats Observatory, Atlantic weather passed over Paisley in layers of cloud, rain, and brief clear intervals. The old dome still dominated the building. Ian rarely opened it. Most of the sky he studied arrived on removable storage.

In the former instrument workshop, two second-hand GPU racks had become six. FPGA boards occupied a shielded cabinet; storage arrays filled a frame bolted to the masonry. Behind a safety partition stood the compact cryogenic test rig. He had rebuilt the power conditioning, clock distribution, and environmental monitoring twice.

The network terminal remained downstairs in the old public office. Downloads passed through checksums, removable media, and an isolated staging machine before entering the laboratory. No cloud compute, remote administration, or automatic updates. No license server that could end a calculation when somebody else's contract expired.

Ian called it independence.

Sarah Hayes had sent two messages during the first year. In the first she wrote:

You have built a bunker with a telescope on the roof.

Six months later:

Isolation is not the same thing as independence. Eventually you will need another instrument.

He had answered neither. Both remained in his correspondence archive. Keeping them had been easier than deciding what he would say. A failed calculation could be run again with one assumption changed. He had no equivalent procedure for reopening a conversation.

At 02:14 local time, the cluster completed another pass through fourteen months of archival astrometric data.

CANDIDATE RESIDUALS: 18,441

Ian drank cold coffee. Rain tapped the western windows; a stronger gust worked through the building as small sounds of timber and metal. He kept reading.

Most candidates would disappear under detector artifacts, cosmic-ray contamination, persistence, point-spread-function mismatch, or failed registration. Others would resolve into proper motion, parallax, extended source structure, or uncertainty the model had understated.

The remaining hazard was his own recognition of a pattern.

He had built the pipeline to distrust him.

Catalog positions and observatory metadata supplied the expected apparent motion across imaging epochs. Measured source centroids were compared with a forward model for each instrument. He was not trying to make a JWST image look like an HST image. Their apertures, wavelength responses, detectors, and distortion models differed.

Each solution retained the source identity, observation time, observer's barycentric position, centroid vector, covariance, wavelength band, and calibration state. The difference he wanted was simple to write:

$$ \Delta\theta_i = \theta_{\mathrm{observed},i} - \theta_{\mathrm{model},i} $$

Everything difficult was hidden inside the word model.

By 02:47, the screening had reduced the list to 312. Detector-position correlations cut it to 147; persistence flags to 81; extended morphology to 43. Catalog uncertainty absorbed another twenty-four. Removing known binaries left twelve.

He opened the first survivor. A compact quasar field, two JWST epochs, an apparent displacement that resolved into residual distortion near the detector edge. He recorded the rejection. The next failed under a color-dependent centroid shift, the third under guide-star reconstruction. The fourth was not the same source in both epochs.

The rejected entries stayed in the run history with their reasons. He removed them from the active list, not from the record of what the search had tried.

He worked through the list. By 03:31, four candidates remained. One was a sparse extragalactic field projected toward Perseus, archived by a team studying a distant galaxy population. Ian had selected it for its compact background references, not for anything expected to happen there.

The two JWST epochs were separated by one hundred and seventy-nine days.

The barycentric correction and observer ephemeris checked out. The distortion solution was current; the guide-star state was nominal. One compact source had an offset. So did a second and a third.

Ian sat straighter but left the vector scale unchanged. He printed the numerical table beside the plot. The sources occupied different detector positions and had different brightnesses. Their displacement directions agreed within the stated covariance.

Three sources were not three independent instruments. All had passed through the same telescope and reduction family.

He checked for a common detector axis and solar-elongation dependence. Neither gave an obvious explanation. Aberration and parallax were included in the forward model; ordinary proper motion of these extragalactic references was negligible at the working precision.

In the calibrated exposures he found no obvious corruption, cosmic-ray event, persistence trail, or saturation. That inspection did not establish that the calibration was right. It left him without a visible reason to reject the result.

The displacement was small enough to disappear into an accommodating calibration model. He wrote beneath the candidate ID:

DO NOT INTERPRET.

An earlier distortion calibration weakened the residual; a later one strengthened it slightly. Removing one source left the directional solution. Removing another widened the uncertainty. He kept the less convenient reductions beside the first.

Across the room, the Sector Four cartridge remained in its case.

He knew the trace it contained. If he used it now, every later choice of calibration, reference, and fitting window could become an attempt to recover a resemblance he already wanted. Leaving the cartridge closed could not erase his memory. It could keep that memory out of the next fit.

He went to the whiteboard.

ASTROMETRIC CANDIDATE A-173

Independent of Geneva analysis until external replication.

He underlined external. So far he had one telescope, one reduction family, and one field.

At 04:06, he went downstairs to search for the same field at another observatory and an earlier epoch. The public office was colder than the lab. He pulled his sleeves over his hands while the archive returned its matches.

Hubble had observed a partly overlapping region eleven years earlier. Different filters, resolution, and pointing geometry; several references remained visible.

The download estimate was twenty-three minutes. Ian went upstairs rather than watch it. He washed the coffee mug, attended to Rack Four's coolant-filter warning, and checked the cryogenic stand. When he returned, the files had arrived.

Checksums, removable storage, staging. He carried the data up through the building instead of connecting the machines. The procedure added delay. At least he could account for where that delay came from.

By 05:02, the HST field was reconstructed in its native astrometric frame. He modeled the instruments separately and brought the resulting positions and uncertainties into a common reference frame, keeping their calibration assumptions visible.

The older sources were faint. One was unusable; two survived with wider covariance. The first JWST epoch remained compatible with their long-baseline positions under ordinary motion and parallax. The second did not. Changing the weighting and removing a reference preserved the sign of the discrepancy.

At 05:41, he wrote:

HST archival baseline: compatible with JWST epoch 1.

JWST epoch 2: coherent residual across multiple compact sources.

Instrument-independent confirmation: NOT YET.

HST supplied a history. It had not observed the recent deviation. The absence of that displacement in an older exposure did not tell him when, or why, anything had changed.

At 06:03, he searched radio astrometry. Most optical references were unsuitable for very long baseline interferometry. Expanding the search found one compact radio source nearby on the sky, observed repeatedly for geodetic calibration. It was not one of his three optical sources.

The public metadata showed three useful epochs: one before the JWST deviation, two after.

Radio telescopes on continental baselines offered different receivers, signal paths, and calibration problems. A compatible radio result would make an explanation confined to JWST optics less persuasive. It would not make the two sources identical, or turn every error into an independent one.

Ian felt his pulse quicken. He took his hand off the download control and opened the notebook.

Excitement changes thresholds. Freeze analysis criteria before opening values.

He wrote the test:

Fit the VLBI source under its established proper-motion/parallax model.

Compute post-fit residual vectors.

Do not rotate or rescale to match optical data.

Test whether the later residual direction is statistically compatible with the optical anomaly direction within combined covariance.

Record failure if not.

He saved and timestamped the criteria before opening the solutions.

The first epoch was nominal. The second showed an offset. The third showed another in the same quadrant. Their amplitudes differed from the optical values, but the later directions remained compatible within the combined uncertainty.

He had not tested identical amplitude, equal phase, or a common cause. A neighboring source with a compatible direction was support for another investigation, not a duplicate measurement of the same event.

At 06:47, the heating came on. A pipe clicked behind the whiteboard. Ian flinched, then looked at the three names he had written there: JWST, HST, VLBI.

He could already arrange them into a persuasive sentence. He opened a new file instead.

NULL ENSEMBLE.

The search had begun with thousands of candidates. He needed to know how often a search that extensive could find an alignment at least as convincing under ordinary residuals. Testing only the final field would forget how many opportunities he had given himself to find it.

He built controls matched in source density, astrometric uncertainty, epoch spacing, and detector-position distribution. The selection procedure had to search those controls too.

The computation would take hours. He tried to stay awake for it.

At 08:12, he woke with his head on the desk and a painful neck. The cluster was still running. For several seconds he could not remember why the monitors held covariance matrices. Then the reason returned, followed by the excitement.

Rack Four reported a temperature warning. He dealt with that before sitting down again.

At 09:26, the ensemble completed.

CONTROL REALIZATIONS: 100,000

ALIGNMENTS >= CANDIDATE A-173: 417

About four cases in a thousand, under the selection model he had constructed. Not the probability that A-173 was an illusion, and not the probability that his preferred explanation was true. Errors missing from the controls were missing from the answer.

He felt relief before disappointment. A result this qualified did not yet require him to bring Geneva out of its cabinet. The damaged machine, the restricted archive, the reason he was here could remain a separate problem a little longer.

He saved the output and wrote:

False-alignment rate ~4.2 x 10^-3 under current selection model.

$$ p_{\mathrm{null}} \approx 4.2\times10^{-3} $$

NOT DISCOVERY.

Three weeks passed. He reprocessed lower-level calibrated products, changed centroid estimators and reference catalogs, excluded detector regions, modeled chromatic terms, and injected synthetic shifts to check recovery bias.

One implementation bug briefly doubled the apparent significance. Correcting it weakened the result without removing it. He kept the failed implementation's output with the correction note. The more attractive number no longer belonged in his summary. He changed the whiteboard before making coffee. Leaving the stronger result visible for another hour would make it no more defensible, but he knew how easily a number became familiar.

Meanwhile he searched for future observations. The field's position relative to the Sun restricted JWST's access; he could not order continuous monitoring. HST might supply some epochs, VLBI others. Comparing nonsimultaneous measurements would depend on how slowly the residual evolved.

He saved a trajectory from the simplest phenomenological fit. At the next accessible optical epoch, it predicted a larger displacement along the same projected direction. A return to baseline would fail that prediction, not erase every earlier measurement.

One observing request was rejected, another queued, a third unanswered. He submitted again without Geneva or spacetime in the description:

Unexpected coherent astrometric residual across compact background references; independent epoch requested for calibration discrimination.

It described the work he could defend. He disliked how much easier it was to send once he had removed why it mattered to him.

Two months after A-173 survived the first screening, an email arrived from Dr. Elena Marovic, an astrometrist in Leiden.

Dr. Yoo,

Your reduction notes are irritatingly thorough.

He read on.

We repeated the centroid extraction from the publicly available frames without using your residual vectors as priors. We see something in the same direction, but our significance is lower. Before you become excited: I still think this is probably calibration.

Her software, reference selection, and centroid method differed. The sign survived with larger uncertainty. These were still the same archived exposures, not another observation. She had tested his reduction without inheriting its answer.

He wanted to send the trajectory. Instead he replied:

Please do not compare against my modeled trajectory yet. Send only your centroid vectors, timestamps, covariance matrices, and calibration exclusions.

Three minutes later:

That was already my plan.

Ian almost smiled. Her disagreement had arrived with data he could use. He reread the last sentence of her first message. Probably calibration. He wanted her to be wrong, but she had attached the work that could let him find out. He left her wording intact beside the result.

That afternoon he added to the whiteboard:

FIRST EXTERNAL REDUCTION

Compatible. Not decisive.

Next requirement: temporal evolution.

Four months after identifying A-173, another JWST observing opportunity opened. One visit was delayed; another executed. Part of the data remained under the observing team's exclusive access.

Ian requested access and received no answer. He contacted Marovic. She knew someone on the program who could reach the principal investigator. Messages passed through people whose schedules did not match the timetable on his wall. A week passed without the packet he needed.

His laboratory could finish a calculation while a request remained unread. None of the equipment he had installed could turn that calculation into another exposure.

He could build compute and control electronics. He could preserve what entered the room. He could not build another JWST.

Sarah's message was still downstairs.

Eventually you will need another instrument.

He left the request open rather than withdraw it. There was no alternative instrument waiting behind his refusal.

On the one hundred and seventy-sixth day after he first identified A-173, Marovic sent the agreed packet: centroid vectors, observation epochs, covariance, and calibration exclusions. No causal interpretation.

Ian brought it through staging. He kept the earlier predicted curve closed while processing the new positions. He remembered its direction; this was not blindness. The saved prediction could at least prevent him from quietly changing what he had asked the next epoch to do.

The three optical references showed offsets. Their combined uncertainty narrowed, and the displacement had increased along the direction suggested by the earlier epochs.

He opened the saved prediction. The new result lay close to it, not exactly on it. He kept the difference in the fit.

Across the accumulated epochs, a periodic component was now supported under the fitted time-series model:

$$ f \approx 1.2\times10^{-7}\,\mathrm{Hz} $$

The corresponding period was approximately:

$$ T \approx 9.6\times10^{1}\,\mathrm{days} $$

Roughly ninety-six days. A timescale inferred from sparse samples, not a clock he had watched complete uninterrupted cycles.

Something in the fitted structure reminded him of Sector Four. It was not the same raw frequency; the local machine record and the astronomical data occupied radically different timescales. Recognition gave him a question. It could not supply the comparison.

For nearly six months he had kept the Geneva trace out of the astronomical reduction. A-173 now had several optical epochs, an older HST baseline, neighboring radio support, an external reduction, and a temporal fit. Each had a different limitation. Together they justified the next test, not its outcome.

He crossed to the cabinet and lifted out the cartridge. Dust marked one edge of the case. He wiped it with his thumb and set it beside the isolated reader.

He knew the directory he would find.

ACTUATOR COMMAND STREAM

LOCAL PHASE METROLOGY

PROTECTION TELEMETRY

FINAL LOCAL RING BUFFER

Local machine memory. No complete NGC event archive, no independent explanation waiting to be extracted from it.

He reached for the connector, then opened his notebook instead.

PREDICTION BEFORE COMPARISON

If the astronomical residual and Sector Four share a common dynamical structure, an independently measured frequency ratio and phase relation should survive a single locked global scaling transform.

No free time warping.

No local frequency tuning.

Amplitude and constant phase offset only after global scale is fixed.

Since London, he had wanted enough information to leave no competing account. Tonight he had written conditions under which another account could survive his own. He still intended to reduce those alternatives until only one remained. A test allowed to refuse him was the strongest route he knew toward that end.

He signed the page, dated it, and left the cartridge disconnected.
