Test One lasted eleven milliseconds.

Nothing happened.

That was considered a success.

The new superconducting test article sat inside a vacuum-jacketed cryostat in Denver's high bay. Enough instrumentation surrounded it that Ian thought the machine looked less like an experiment than an argument no one trusted.

Aris had chosen wind-and-react for this assembly. The reacted Nb3Sn winding was insulated and vacuum impregnated, with copper stabilizer beside the superconducting strands and support carrying Lorentz loads into a stainless outer frame. It was not his final architecture. There was no final machine.

Could the phase-fold response survive a stronger field regime without being buried beneath electromagnetic and thermal artifacts? First the hardware had to survive without an optical result to recommend it.

Test One applied only auxiliary phase modulation. No optical kilometer. No tungsten. No geometric claim. Current rose, held, and fell. Voltage taps remained quiet; strain followed calculation. Temperature movement stayed below the fast sensors' resolution.

TEST 01 — PASS

Aris read it. "That means it failed to fail."

"It performed as designed."

"Same thing at this stage."

Test Two increased modulation amplitude by seven percent. Three changed rise time. Four kept amplitude constant and extended the flat-top. Five repeated Four under an altered control sequence, with the sequence labels withheld from analysis.

Test Six introduced the optical delay line. The response returned at higher amplitude; the artifact checks found no new explanation for it. Seven reversed the phase pattern and the propagation response reversed sign. Eight repeated the result with a separately calibrated timing chain. Separate calibration did not remove every shared dependency.

Test Nine failed before energization. A cryogenic valve-position sensor disagreed with the physical indicator.

"The valve is open," Ian said.

"The controller does not know that."

"The flow sensor confirms it."

"The protection architecture requires state agreement."

"It's a bad sensor."

"Then replace it."

They did. Before repeating Nine, they deliberately injected the fault and confirmed that the controller refused operation. The failed attempt stayed in the log beside the replacement and the repeat. Ian could see exactly what had changed before the next run was allowed.

"Best result of the week," Aris said.

"We didn't energize."

"Exactly."

By Test Eleven, the propagation advance had reached ninety-three picoseconds. The fiber was still one kilometer. Auxiliary amplitude had increased, and the response had begun to depart upward from the linear approximation.

Ian opened his phenomenological model:

$$
\Phi_{\mathrm{eff}} = \int \beta(s)\,\mathcal{C}(s,A)\,\mathrm{d}s
$$

Here A represented auxiliary control-field amplitude within the compared bias and waveform family. At low amplitude:

$$
\mathcal{C}(s,A) \approx 1 - \alpha(s)A
$$

"The second-order term is positive," he said.

"In what?" Sarah asked.

"The advance response. Not a positive correction to C."

"And C is still the model."

He left the measured curve beside the fit. The new points gave him a reason to investigate curvature, not a local measurement of connectivity.

"My loss curve is curving faster," Aris called.

Bulk estimates still put the winding comfortably below quench conditions. But the changing field drove loss within strands, between them, and through coupling and stabilizer paths. Superconducting transport did not make all that heat disappear.

"Margin?"

"Enough for Twelve."

"And Thirteen?"

"Probably."

Ian frowned.

"You want certainty from hardware now?"

Test Twelve lasted forty milliseconds. The programmed modulation produced one hundred and twelve picoseconds, followed by a resolved temperature rise. Ian wanted more amplitude. Aris wanted to know why the winding took longer to recover.

PASS — CONDITIONAL

"Conditional on what?"

"Post-pulse thermal recovery."

The temperature channels settled over milliseconds rather than the modeled sub-millisecond local equilibration in several instrumented regions. Sensor lag was possible. So was thermal diffusion through epoxy. The traces did not tell them the temperature of every strand.

"Then we don't know the conductor is hotter," Ian said.

"Correct."

"So?"

"So we wait until we do."

A reduced-amplitude repeat recovered slowly too. Aris stopped the program for eight hours. No quench, no insulation fault, no degradation resolved in critical-current verification at the available test point. The recovery discrepancy remained.

The eight-hour hold would appear in the test log, not on the optical curve. Twelve and Thirteen could sit close together on that plot, with none of the waiting between them. Ian looked from one record to the other.

Aris reduced the permissible pulse-energy envelope.

"One unresolved thermal discrepancy," Ian said.

"Two."

"One repeated discrepancy."

"Which makes it worse."

"The bulk margin is still large."

"Bulk isn't where coils die."

Ian knew what the sensors omitted. The unanswered dimensions on his earlier clamp sketch had not gone away when this larger article arrived. Now he enlarged the recovery trace instead of the optical one. Aris left the revised limit on screen while he did it.

Test Thirteen used lower peak modulation, a more conservative ramp, and longer recovery. It reached one hundred and eighteen picoseconds. Ian attributed the improvement to the reshaped pulse keeping the field in an effective region longer. A static amplitude fit alone could not establish that history dependence.

"Better response. Less peak field," he said.

"That I like."

Ian opened the executed waveform. "The rise could be slower."

"How much?" Sarah asked.

"Twenty percent below this rise rate."

She marked it as a proposal, not a change to the stored Test Thirteen pulse. "Less tracking bandwidth, if that state still works. Not a slower protection path."

"For this state."

"And we check the loss for this conductor," Aris said.

For fifteen minutes, the three of them agreed. Vance arrived behind the safety glass and looked suspicious.

"Did someone quit?"

"No," Sarah said.

"Then why is everyone calm?"

"We found a better pulse," Aris said.

Vance asked about physics, control, and thermal load. For once, all three answers were improved.

"That sounds expensive."

He left.

Test Fourteen was not supposed to be dramatic.

No one doubled the field. No one disabled protection. No one overrode Aris. All three technical leads reviewed the envelope the night before.

They would repeat the stored Test Thirteen pulse at five percent higher main bias, leaving auxiliary modulation unchanged. The comparison would test the combined bias-plus-phase configuration, not simply buy a larger optical number. Ian predicted an eleven-to-fourteen-percent increase over Thirteen. Sarah froze the prediction.

Aris's revised model put mechanical and cryogenic margins within the accepted envelope. AC loss would rise modestly. The recorded recovery discrepancy and derating remained in the review; neither had been erased by Test Thirteen's success.

Sarah added automatic abort if a fast temperature channel exceeded the Test Twelve excursion before flat-top. Voltage-imbalance and conservative strain limits stayed unchanged.

"No human decision once the pulse starts."

At 10:17, the high bay cleared. The magnet hall was empty. Ian sat at optical analysis, Sarah at control, Aris at the cryogenic and protection panel. Vance watched from the room above.

The article had been at operating temperature for hours. Main bias rose slowly to its plateau. Temperature, helium pressure, strain, and voltage held steady.

"Bias established."

"Control armed."

"Metrology stable."

Sarah did not count down.

"Test Fourteen executing."

The auxiliary current rose. Ian was watching the optical trace when the protection display changed.

PROTECTION CONDITION MET

The intervening sequence was already in the log. Twenty picoseconds, forty, sixty, eighty-four. Then one hundred and thirty-one as the auxiliary waveform approached flat-top. One hundred and thirty-eight. The trace was still moving when the system withdrew the pulse.

There had been no interval for them to debate those numbers. T-seven had risen; a local voltage residual had developed across the upper inner turn group. T-eight followed. Neither individual signal had yet reached its trip limit. The FPGA combined temperature slope, voltage imbalance, current state, and the correction for the expected inductive contribution. The combined condition qualified.

The abort command left eighteen microseconds after that sample. Sampling at fifty kilohertz allowed almost another twenty microseconds of waiting in an unfavorable sample phase: roughly thirty-eight to the command across those two stages. That was not a bound on hidden heating, sensor delay, or the time required to remove a field.

The auxiliary current began decaying into its designated dump path. The optical response returned toward baseline.

The main winding did not return with it.

Voltage continued rising across the affected section. The main protection system initiated its separate energy-extraction sequence. Switches established the external resistance path; current decayed under the protection limits. Stored magnetic energy did not disappear because the auxiliary command had changed.

The hall alarm was low and mechanical. On the screen, the current trace bent downward. T-seven accelerated, then T-eight; a third sensor farther along began to move. The surface readings did not reveal the core peak. Helium pressure rose, with relief protection available, while the current continued falling.

Electrical containment came first. Thermal recovery would take longer.

"Test Fourteen terminated," Sarah said.

For the next thirty seconds, no one discussed physics.

Event first. Interpretation later.

Aris called current decay and dump voltage nominal, pressure within relief margin, insulation clean, no ground fault. A technician confirmed peak structural strain below allowable. Sarah checked the optics: no lost timing reference, no detector saturation, phase-control system safe.

"Peak passed at the sensor," Aris said.

"Core?"

"Unknown."

Ian saw the last valid optical point before abort: one hundred and forty-one picoseconds, with its measurement uncertainty. He kept it off the conversation.

His cursor rested beside it while Aris called the remaining channels. Nothing required him to close the optical window. He reduced it anyway, making room for the current decay.

At one minute, Sarah froze the analysis state. Raw logs were copied and hashed; controller state was preserved. No fault was reset and no alarm cleared. Cooling continued. The record would not be cleaned up with the machine.

Vance entered.

"People?"

"Safe," Sarah said.

"Hardware?"

"Unknown," Aris said.

"Containment?"

"Safe."

Only then: "Physics?"

"Later," Ian said.

"Good."

Aris allowed further electrical diagnostics only after cryogenic conditions stabilized. Hours, not minutes. The cryostat stayed closed while they checked resistance, insulation, low-current continuity, voltage taps, acoustic records, strain history, and flow response.

At 14:31, one winding section showed a small, reproducible change in electrical behavior. Not open. Not shorted. Different.

"Damage," Aris said.

"You don't know that."

"I know enough to stop using it."

"Permanent?" Sarah asked.

"Maybe. Warm-up and inspection."

"That takes days," Ian said. "We can characterize at lower current. The section is continuous."

"No."

"We need to know whether the phase response changed."

"You don't know the conductor state."

"We can operate below the damaged region's current-sharing threshold."

"You do not know where that threshold is anymore."

"Derate it."

"Based on what? Yesterday's conductor?"

Ian had the previous limit open. There was no measured replacement to type beneath it.

"Yesterday's conductor is gone."

The controlled warm-up began that evening. Technicians disconnected only what the procedure permitted. Ian stood behind the observation window with Sarah and reopened the optical result.

"About nineteen percent," he said. "Prediction was eleven to fourteen."

"Then the frozen range didn't cover it."

"The nonlinear term—"

"Later. What failed first?"

He followed the loss proxy, temperature, and voltage traces. The reconstruction was local heating, lost critical-current margin, current sharing, added resistive heating, and growth into quench. Not every step had been directly measured at the hotspot.

"Don't jump over it because the optical number is more interesting," Sarah said.

The forensic review began the next morning. Aris covered the conference-room wall with measured channels: main and auxiliary current, voltage differences, temperature, strain, helium pressure, optical response, protection triggers. Sarah aligned them to the local hardware clock and marked a reference:

t = 0

The first resolved departure of the AC-loss proxy from the pre-test thermal/electrical model, selected for reconstructing this event. Not pulse start, and not proof of the physical onset of heating.

"Model residual?"

"Operational marker."

The proxy departed during the ramp, hundreds of microseconds before a temperature sensor resolved a change. T-seven followed, then the local voltage residual.

"Then current sharing," Sarah said.

"Voltage residual is evidence consistent with current sharing," Ian said.

She kept the distinction on the timeline. Sensor response, filtering, and alignment still limited what ordering they could resolve. Next came the combined criterion, auxiliary abort, continuing resistive growth while main current remained, and main energy extraction.

"That's the accident," Aris said.

"Not the quench?"

"The quench is the visible part. This is where the architecture lost the argument."

Their reconstruction put more interstrand coupling loss in the combined bias-and-modulation state than the simplified cable model allowed. The impregnated package provided support but limited rapid local heat removal. The analysis did not give them a thermometer inside every strand or a unique microscopic history.

Part of the transport current could move from superconducting paths into resistive ones, including copper stabilizer. That added Joule heating; it did not abolish the other losses. Aris put the elementary relation beside the complicated traces:

$$
P_{\mathrm{resistive}} = I^2 R
$$

I and R had to describe the same resistive path, or a consistently defined effective section. Total winding current could not simply be assigned to one copper path. Their inferred feedback was local resistance and heating consuming margin while substantial current remained. Removing auxiliary drive had not removed that current.

"We treated it like a high-field magnet with a fast perturbation," Aris said. "It wants to be a pulsed machine sitting inside a high-field magnet."

"The pulse stayed inside the calculated budget."

"Calculated."

He pointed at the loss trace.

"Metal voted."

When the cryostat could finally be opened, the damage was small enough to disappoint Ian. No crater, no melted coil. Insulation near the suspected hotspot was discolored. Microscopy and electrical tests found localized thermal and mechanical degradation around one turn group.

"That stopped the test?"

"That plus everything around it you can't see."

"It barely looks damaged."

"Reality has poor production design."

Aris indicated strands, interfaces, contact pressure, copper paths, epoxy without touching the evidence. Ian's model resolved current density across a volume; the damaged interfaces demanded a finer account.

"Current finds the actual material."

Sarah brought the protection report. The next qualifying acquisition had followed an identifiable condition near a sample boundary; command processing took approximately eighteen microseconds. Their reconstructed condition-to-command interval for this event was under thirty.

"Not a new worst case," she said. "The sampling-plus-command allowance is still near thirty-eight. Sensor response outside that interval and current decay remain separate."

"Could faster protection have prevented the quench?"

"Might have reduced the peak," Aris said. "We haven't established that counterfactual. It wouldn't give this pulse a sustainable heat budget."

"The auxiliary could shut down faster."

"You're trying to solve a thermal-architecture problem with a faster emergency stop."

"Protection is not operating margin," Sarah said.

Ian kept the improved timing proposal. He stopped offering it as permission to repeat the pulse. A machine living at the edge of its emergency stop would be a repeated accident with good reflexes.

Eventually they returned to the optical result. The second timing chain agreed until abort. The advance began before resolved conductor-temperature movement and returned toward baseline with auxiliary withdrawal; the later quench did not reproduce a comparable response. Those checks preserved the measured result, not a complete exclusion of every thermal or electromagnetic mechanism.

"So the optical result survives," Sarah said.

Ian looked at the frozen forecast beside it. The nominal comparison was about nineteen percent, not eleven to fourteen. Measurement uncertainty and the aborted pulse's comparison window still belonged in the analysis. A nonlinear extension fitted afterward could not pass the original prediction or complete the interrupted test.

After inspection, Vance convened the design review at 18:00. No financial people. Two senior magnet engineers who had not worked on the article joined the four of them.

"Outside the approved envelope?"

"No," Aris said.

"Operator error? Protection disabled?"

"Neither," Sarah said.

"Known hardware defect?"

"None diagnosed. The recovery discrepancy was known. We derated for it."

"Unnecessary test?"

"No," Ian said.

"Then I don't care whose fault it is."

One engineer looked up.

"I care what assumption failed."

Aris put the loss and cooling reconstruction before him. The revised operating model had still overestimated local margin under the combined state.

"Physics model?"

"The advance exceeded the frozen range," Ian said. "Curvature remains worth testing. That doesn't turn this prediction into a success."

"Did geometry break the conductor?"

"Our requested field imposed the load. The evidence doesn't require an exotic heating mechanism to explain the failure."

"Control?"

"Protection followed its defined sequence and limited the consequences," Sarah said. "It didn't supply operating margin. This event doesn't qualify every fault case."

The second magnet engineer judged the present package a poor basis for repeated fast modulation at higher amplitude. Low-duty demonstrations were a different question, requiring a known hardware state.

"Fix?"

"Different conductor package," Aris said.

"Not just cooling?" Ian asked.

Aris wrote:

CICC

Cable-in-conduit conductor. Superconducting and copper strands inside a structural conduit, helium flowing through the internal voids. Ian recognized the architecture of the sample Aris had put beside his notebook. A candidate then; a design task now. Not a qualified replacement.

"Conductor position tolerance. Field quality," Ian said.

"Different tolerances. Field correction."

"Joints?"

"Worse."

"Inductance?"

"Architecture dependent."

"AC loss?"

"We design the twist, cabling, coupling paths, and pulse spectrum together. Internal cooling doesn't guarantee lower loss."

"Structural load?"

"Conduit and its supports. We still have to calculate them."

"It changes the field model."

"Good."

Vance asked how long until a prototype could test the architecture.

"Months. How many, I don't know yet."

Fusion-class experience could help, one engineer said. Ian pointed out the different dynamic regime. No one called experience a qualification result.

"Can we continue with the existing winding?" Vance asked.

"Possibly at lower amplitude, after requalification," Aris said. "Not on yesterday's limits."

"Science can continue. Scaling cannot," Sarah said.

Ian looked at the damaged turn group. They could spend time establishing a reduced envelope for an article that no longer matched the earlier measurements. He had been asking for that chance since 14:31.

"We shouldn't keep using it for primary measurements either."

"Why?" Aris asked.

"Its post-quench state isn't the pre-test article. Comparisons across Fourteen become harder."

He moved the proposed low-current run off the active plan. The old run remained in the record. The space on the schedule would stay empty until they had another article worth testing. He could not describe that change as a faster way forward.

"So retire it."

Aris nodded. Vance closed the meeting.

"New architecture. Bring me the capacity requirements before you bring me the price."

Sarah expected more distributed sensing and different actuator separation. Ian needed the actual conductor geometry and its allowed modulation spectrum before he could revise the field solution.

"How long?"

"I'll know when I see Aris's preliminary cable geometry."

Vance accepted the dependency. He did not replace it with a date. The new design work did not close the remaining endurance, fault, cancellation, or replication requirements.

After the meeting, Ian returned to the inspection stand. A red tag hung on the failed article.

NOT FOR ENERGIZATION

He stopped behind the line. Sarah joined him.

"You look offended."

"The response increased."

"Yes."

"And we're rebuilding the machine."

"Because the machine failed."

They stood without speaking. Ian could still picture the optical trace reaching higher as the winding lost margin. He had not asked to override protection. He had wanted the next point all the same.

"At Geneva I kept returning to what the optical record meant," he said. "The quench belonged to the magnet team's report."

"It wasn't incidental to them."

"No."

He had known that before Denver. This time he had asked those people to make the machine, and now he had agreed to take it away from their program.

Aris brought the damaged section in a transparent evidence tray and placed it on the bench.

"So that's the vote," Ian said.

"Unanimous."

Ian opened his notebook.

TEST FOURTEEN

Observation: a larger propagation advance remained measurable before abort, with agreement from the second timing chain over the valid interval.

Observation: the AC-loss proxy exceeded the pre-test model during auxiliary rise; local temperature and voltage channels changed before the combined protection criterion qualified.

Observation: auxiliary withdrawal and main energy extraction followed. Electrical containment held. Later inspection found conductor-package damage.

Inference: underestimated local loss and inadequate heat removal consumed margin, with current sharing and resistive heating developing into quench.

Model test: the nominal optical increase exceeded the frozen eleven-to-fourteen-percent range. The original prediction remains unsuccessful; a revised nonlinear explanation needs another test.

Inference: the present impregnated Nb3Sn architecture is unsuitable for continued scaling in the required fast-modulation regime.

Physics success does not imply hardware viability.

Aris read the line. "Better."

Ian did not tell him to stop reading. Below the failed prediction he wrote:

The response had survived.

He looked through the glass at the opened winding, then added:

The conductor had not.
