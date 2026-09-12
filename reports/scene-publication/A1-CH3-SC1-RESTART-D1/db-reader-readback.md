The first cross-domain solve did not converge.

At 06:14, the Hidden Node produced seventeen pages of diagnostics, two unstable eigenmodes, and a final line Ian disliked on principle.

SOLUTION NOT IDENTIFIABLE UNDER CURRENT PARAMETERIZATION

Sarah read it over his shoulder.

"Good."

"The transform is underconstrained."

"Which means the machine refused to invent one."

Geneva's sub-second waveform admitted too many correspondences with the astronomical time base. Scale, phase, and mode assignment could trade against one another. The irregular PTA sampling and broad noise model added alternatives rather than choosing among them.

Ian had wanted one transformation. The solver had returned a family. He read the diagnostics again, looking for a fault he could repair without changing the question. Nothing there entitled him to select the member he liked.

He saved the failed run before closing it.

The specification from last night lay beside the keyboard. Changing it was still possible. Calling the next run a continuation would be easy too. He put a fresh sheet beside it rather than write over the parameters they had left running. Sarah moved her coffee to give him room.

"What survives if we throw away the pictures?" Sarah asked.

"We already closed the plots."

"The fields behind them. The structure between samples. What can we compare without that?"

"Centroids. Arrival-time residuals. Geneva hardware event times."

"Covariance."

"Always. But reduction can destroy information."

"Yes. A smaller test can miss something. It can also show which part of the detail was carrying your result."

They began with astrometry. Ian called the proposed output a decimated field.

"Which observations are you removing?"

"None. The comparison fields."

"Then say reduction."

Sarah typed INSTRUMENT-INDEPENDENT SUFFICIENT STATISTICS.

"Sufficient for which model?" he asked.

She left her hands on the keyboard, then replaced the heading.

REDUCED CROSS-INSTRUMENT OBSERVABLES

The optical packet retained eight fields:

source identifier,

observatory,

barycentric timestamp,

centroid displacement vector,

full covariance matrix,

wavelength band,

calibration family,

observer barycentric state vector.

The images, PSF diagnostics, and distortion surfaces remained archived. They were needed to check the extraction, but would not enter the shared comparison as extra observations. Calibration dependencies traveled with the table; changing its format did not remove them.

Sarah separated the older HST measurements from the recent epochs. Ian objected to her heading ANOMALY EPOCHS. She changed the pair to HISTORICAL EPOCHS and RECENT EPOCHS without arguing. He watched her do it, then changed his own filename from decimated to reduced.

The older HST data anchored source positions and constrained ordinary motion. They did not date the anomaly's onset. JWST supplied the strongest recent optical measurements; intermediate HST epochs added coverage where available.

The accumulated observations now occupied rows rather than surfaces.

"It looks weaker," Ian said.

Sarah enlarged one covariance entry.

"It is harder to hide what we don't know."

VLBI stayed separate. Its atmospheric delays, station clocks, and source structure belonged in the radio reduction. Ian wanted to carry every nuisance parameter into one shared fit.

"We still need cross-domain covariance."

"Where we can establish it," Sarah said. "Different instruments don't make the errors independent. Neither does putting them in one matrix make the unknown terms known."

They retained the radio group's reduced positions and uncertainty information, with the shared celestial references identified. There would be no forced image registration or common PSF model. Unknown dependencies remained limitations, not zeros inserted for convenience.

At 09:18 they recorded the comparison rules.

No fitted rotation chosen to improve overlap.

All vectors transformed only through declared celestial-frame transformations.

No amplitude normalization before directional comparison.

No interpolated point counted as an additional measurement.

Model and comparison choices fixed before the new outputs were exchanged.

"We already know where some of this overlaps," Ian said.

"Write that too."

The new record could constrain their next choices. It could not make the data unseen again.

The reduced optical table broke Ian's simple amplitude model. One reference source moved less than predicted; another moved more. Their directions remained coherent within uncertainty. The expected smooth amplitude pattern did not.

"Source structure," he said. "Microlensing contamination. Underestimated covariance."

"Possible explanations. Which have you established?"

He looked at the third source. It would have been easy to give it another parameter.

"The amplitude field fails under this model."

DIRECTIONAL COHERENCE SURVIVES. SIMPLE AMPLITUDE MORPHOLOGY DOES NOT.

He saved the result without rescaling the sources into agreement.

The field had looked continuous on his screen. In the table, each source occupied its own row and kept its own discrepancy. He moved between them with the cursor, unable to find a place where the transition could be made smooth without adding something.

Next they revisited the period. Earlier fits had used the observed epochs; there were no invented samples to delete. This time they compared a broader low-frequency model family and propagated its sensitivity through the sparse observations. The familiar smooth curve no longer stood in for that range of solutions.

The earlier frequency estimate, (1.20 ± 0.03) × 10^-7 Hz, broadened to:

$$
f_{\mathrm{astro,discrete}} \approx (1.19 \pm 0.06)\times10^{-7}\,\mathrm{Hz}
$$

The corresponding period was:

$$
T \approx 97 \pm 5\,\mathrm{days}
$$

"Twice the uncertainty," Ian said.

"For the family we're admitting now."

He replaced the narrower entry in the comparison packet. Ninety-six and a half days could remain a descriptive label. The test would use the broader posterior. He kept the earlier fit beside it, with the changed assumptions attached.

The PTA packet retained each timestamped residual, uncertainty, observing band, noise-model state, observatory identifier, and timing-model version. Its second-stage summary contained low-frequency coefficients, covariance, and the separately fitted directional contribution.

"Ugly," Sarah said.

"Good?"

"No. Actually ugly."

Several pulsars carried most of the directional information. One had large red-noise uncertainty; another shared covariance with an annual term. Accounting more conservatively for those uncertainties broadened the sky region. The optical direction remained compatible with it, less impressively than before.

PTA LOCALIZATION BROADENS UNDER CONSERVATIVE NOISE MODEL. OPTICAL REGION REMAINS INSIDE HIGH-PROBABILITY SUPPORT.

Miriam Kovacs joined from Budapest at 13:04.

"I reviewed your reduced tables. Your astrometry is cleaner than your timing. The localization is less stable than your earlier summary suggests."

"That summary didn't include this reduction."

"Then keep both. Why are you still calling it a direction?"

"The posterior is localized relative to the full sky. Broadly. Not enough to identify a source."

Kovacs shared a control simulation. Synthetic red noise, sampled on the actual PTA schedule, had produced localized patches. One overlapped the optical region.

"Ten thousand realizations," she said.

The displayed overlap rate was higher than Ian wanted.

"Conditioned on frequency compatibility?" Sarah asked.

"Not yet."

"Then it isn't the joint test," Ian said.

"Correct. We're building that now. This tests what your directional overlap is worth by itself."

He had prepared to defend an objection she had already accepted. Sarah waited while he wrote down its narrower scope.

"And stop saying 'two clocks pointing to the same place,'" Kovacs added.

Ian opened his draft heading. The phrase was there. He removed it before closing the call.

On paper beside the workstation, Sarah wrote:

DIRECTION = SUPPORTING EVIDENCE

TIME STRUCTURE = POTENTIALLY STRONGER

The PTA frequency search had not used the optical value as a prior. That was useful. But a broad posterior containing the optical band was not an exact measurement of the same period.

Ian wrote:

PTA frequency does not "measure 96.5 days."

It supports a low-frequency component compatible with the optical band.

Phase was harder. Angular displacement and pulse-arrival residuals were different observables. A common process need not drive them with equal phase. Ian reached for the MSV response equations.

"Later," Sarah said. "First ask whether the residuals are related without making that theory supply the relationship."

"We still need a model."

"A statistical one. Declare it. Don't call it model-independent."

They recorded an empirical lag search. At the actual optical epochs, they compared the measured displacements and their covariance with the PTA-only predictive component. One global lag was allowed, not local stretching or a theory-chosen phase relation. Evaluating a model at an observed time did not create another observation.

The preferred lag was nonzero, but broad.

"Zero?" Sarah asked.

"Inside the quoted two-sigma interval."

He recorded the diagnostic separately from the direction-and-frequency test.

EMPIRICAL LAG WEAKLY CONSTRAINED. NO UNIQUE PHASE RELATION YET.

It did not supply an additional successful test or a measured propagation delay.

At 17:32, Marovic joined them remotely.

"You've thrown away half the information."

"From this comparison," Sarah said. "Not the archive."

"And you allowed it?"

"Eventually," Ian said.

Marovic could reproduce the reduced analysis without his rendered fields. The third source's amplitude still troubled her, but the directional residual remained across both optical pipelines. The historical HST baseline still resisted an ordinary proper-motion explanation under the tested models. The parallax-like coefficient remained near 1.08 arcseconds, conditionally stable, not a new distance measurement.

"What would you sign?" Sarah asked.

Marovic considered the table.

"Multiple compact background references, observed across independent optical reduction pipelines and supported by radio astrometry, exhibit a slowly evolving coherent angular displacement that is not explained by tested calibration, proper-motion, or simple chromatic systematics."

Ian copied her wording. The pipelines shared observations; the radio support was directional. Neither qualification vanished when she put her name to the sentence.

"I would not yet sign 'geometric disturbance,'" she added.

"I would."

"I know."

"Achromatic. Radio compatible. Parallax-like."

"Within sensitivity. Directionally. Model-dependent."

Ian looked from her screen to Sarah.

"Are you both doing this intentionally?"

"Yes," they said together.

He laughed, briefly. The third source was still wrong for his model when he looked back. For a moment he could leave it wrong without being alone with it.

The next morning they exchanged jobs. Sarah took the optical packet; Ian took PTA. Marovic supplied frozen astrometry without the final direction label, and Kovacs supplied timing data without the finished sky map. Both operators remembered earlier results. They concealed the new intermediate outputs from each other, not the history from themselves.

Ian turned his monitor away from Sarah's desk. He wanted to ask how far she had got. Instead he checked the input version on his own screen. Neither packet would be revised to accommodate the other's result.

They saved direction and frequency outputs together, hashed them, and printed the records before exchanging anything. The common-frame transformation used the declared conventions, with no fitted rotation. The numerical comparison finished before either plot appeared.

CALCULATING SPHERICAL OVERLAP...

OPTICAL DIRECTION INSIDE PTA 68% SUPPORT REGION: NO

Ian's stomach tightened.

INSIDE PTA 95% SUPPORT REGION: YES

"At ninety-five percent," he said.

"Inside a broad region. Not a ninety-five-percent probability that the signals are related."

He wanted to call it a pass. He saved both lines instead. He had asked the comparison to disregard his preferred picture; it had done so, and now he wanted the picture back.

The data did not owe him one.

The optical frequency retained its broader discrete-data posterior. The PTA result remained:

$$
f_{\mathrm{PTA}} \approx (1.1 \pm 0.2)\times10^{-7}\,\mathrm{Hz}
$$

Their ranges overlapped substantially. The joint test carried those uncertainties rather than replacing either posterior with its best-fitting number.

Sarah placed her printed output beside his. Neither could change a coefficient now without making a different run. Ian checked the recorded versions before reading the values together. The two pages looked less satisfying than an overlay, but another reader could follow the exchange without trusting either of them.

The control ensemble repeated optical field selection, pulsar-phase randomization, alternative red-noise realizations, ephemeris variations, and the searched low-frequency bands. Cadence and the recorded selection process stayed in the procedure. Known shared-reference effects had to be varied together. Geneva was not an input. The lag diagnostic was not included in the direction-plus-frequency score.

One hundred thousand trials took three hours. Sarah went upstairs and returned ten minutes later to find Ian watching.

"Leave."

"I'm not changing anything."

"On the computer, no."

He followed her. Upstairs he began describing the result he hoped would appear. Sarah put the kettle on and let him reach the condition himself.

"If it does," he said.

When they returned, the completed output read:

JOINT NULL REALIZATIONS: 100,000

REALIZATIONS WITH >= OBSERVED DIRECTIONAL + FREQUENCY COMPATIBILITY: 63

The empirical exceedance fraction was:

$$
\widehat{r}_{\mathrm{null}} = \frac{63}{100\,000} = 6.3\times10^{-4}
$$

Sixty-three under this control procedure. Not the probability that coincidence was the true explanation, or that MSV was correct. A systematic absent from the controls remained absent from the answer.

"Interesting," Sarah said.

Ian almost asked for a stronger word. Instead he opened the control specification beside the count.

"Yes."

They extended the ensemble to one million realizations overnight. The rate remained of the same order. More simulated trials had not added an observation or turned a reanalysis of known data into a prospective discovery.

Ian wrote:

CROSS-DOMAIN CORRESPONDENCE SURVIVES SEPARATE RE-REDUCTION AND THE SPECIFIED JOINT NULL TEST.

PHYSICAL CAUSE UNDETERMINED.

The failed all-domain solve remained beside this narrower result. It had asked more than these two datasets now answered.

"Now I would show Sterling," Sarah said.

Ian looked toward the limited Geneva release.

"I want the machine in the comparison."

"After we finish testing what the timing result inherits from Earth."

"We've varied the ephemerides."

"And seen the result change. That's a reason to examine the dependence, not cross it off."

He left the drive where it was.

Before closing the workstation, Ian opened an optical image. Sarah turned.

"Not for significance," he said.

Tiny background sources filled the field. He displayed the residual arrows, then removed them. Without the overlay, the sky looked ordinary. Nothing visible announced the failure of his amplitude model or the count they had just obtained.

"Without the centroids, nobody would notice."

"That is often how instruments work."

"About three light-years, under the parallax interpretation."

She did not have to add the condition this time.

"Don't fall in love with the picture."

He closed it. The image remained available to anyone checking how the centroids had been extracted. What he relinquished was its power to make the gaps look measured.

He placed the two reduced summaries side by side. They were smaller than the account he had hoped to give Sterling. He still wanted that account. For now he left the missing parts visible.

The second clock still had to earn its independence.
