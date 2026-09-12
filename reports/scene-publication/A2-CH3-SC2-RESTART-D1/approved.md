Aris erased Ian's field map.

Not metaphorically.

At 07:12 the morning after the Test Fourteen review, Ian entered the magnet-design room and found half the whiteboard empty. His phase-control geometry, current-density contours, and field-uniformity map were gone. Only the coordinate axes remained.

"Where is it?"

Aris had a cable cross-section open on his screen. "Archived. I needed the board."

"There were three other boards."

"Those have useful things on them."

Sarah sat behind two timing displays. She had known he was doing it. Ian looked from her to the surviving axes. Yesterday he had retired the winding. He had not expected its replacement to begin by removing his work from the wall.

"What are you designing without the field?"

"The thing that has to survive long enough to make one."

Aris drew two concentric circles and marked a small region inside them.

"Fourteen's damage was here. The whole winding didn't have to get hot. An acceptable average didn't protect this part."

"The protection sequence ran."

"It ran as designed. That wasn't enough to save the conductor. Stop designing to averages."

"The model resolves current density spatially."

"In an idealized conductor volume. Your perturbations weren't enough."

He added strands, contacts, copper stabilizer, insulation, and structure. "Somewhere in here, a few cubic millimeters can become the entire experiment."

"Hotspot."

"Eventually."

"Before that, current sharing."

The superconducting paths could cease to carry all the transport current while the measured resistive signal was still small. Copper took a share; heating could reduce the local critical current further. The redistribution might remain recoverable. Fourteen had not. Aris wrote the partition for the same conductor section:

$$
I_{\mathrm{transport}} = I_{\mathrm{sc}} + I_{\mathrm{Cu}}
$$

current-sharing margin = local, not average

He handed Ian the marker. "Design around it."

Ian began with the field requirement.

"Thermal boundary first."

"That reverses the problem."

"Exactly. Your model allows a family of fields. You keep giving me one."

"The optimized one."

"For geometric efficiency."

Ian looked at the archived solution on his laptop. Phase fold per ampere, per stored energy, spatial error. Those terms mattered. They had not kept the winding usable. He opened a new specification beside the old one.

The old objective was still legible on the screen. Adding a safety factor beneath it would have let him preserve the same ordering: first his field, then everyone else's corrections. He put the new file on the larger display instead. Aris brought his chair to the table.

The list grew:

geometric response

field error

peak B

dB/dt

conductor strain

estimated coupling loss

coolant pressure drop

local enthalpy margin

actuator bandwidth

"This is ugly."

"Physical," Aris said.

"Too many competing minima."

"And limits you don't get to trade away for a better optical result," Sarah said. "You also forgot observability. I need to see a local problem before it becomes an average-voltage problem."

"More sensors."

"Better placement. Thermal channels are late. Section voltages help, but they don't explain themselves. Strain may help. Acoustic channels can reveal mechanical events; they aren't enough for primary protection."

She added a tenth entry.

distributed quench observability

Ian left it in place. Aris was waiting for a cable requirement, Sarah for a state she could detect. Neither could build the missing terms from his field map.

The old impregnated Nb3Sn pack had given him precision: rigid support, little movement, a geometry he could calculate. But the same construction restricted heat removal from the region that failed.

"Rigid isn't the same as stable," Aris said.

"It reduces motion and field error."

"Useful. Not enough for this pulse family. Your heat has to get out."

The CICC cross-section replaced the damage image. Twisted superconducting and copper strands, successive sub-bundles, a steel conduit, coolant space within the cable. Ian had handled the candidate sample before they built Fourteen. Now Aris needed a design, not his recognition of it.

"Field quality. Current distribution. Coupling loss," Ian said. "We gain cooling and inherit all three."

"And joints, pressure drop, manufacturing variation."

"This is your solution?"

Aris pointed to the damaged conductor. "That was my old solution." Then the screen. "This is the next argument."

Ian enlarged the voids between the strands. The coolant needed those spaces. They also left him an internal geometry he could not simply read from the outside. He could not ask Aris to fill those spaces and still claim their cooling in the model.

The first prototype was not a magnet. It was four meters of cable.

Vance secured a qualification window on an existing Nb3Sn cabling line after another program slipped. Aris refused to call it luck.

"Luck is when the slot exists. This is someone finding out before anyone else."

"The other customer was six weeks late," Vance said.

"And now they're behind us?" Ian asked.

"They kept their slot. We bought the maintenance gap."

"Predator," Aris said.

The sample arrived in Denver eleven days later. No winding. Ian followed the crate into the conductor laboratory instead of the optical bay.

Four meters occupied very little of the fixture. He had imagined something closer to the shape they would eventually energize. Aris checked the end connections before looking at the cable itself. An answer here could discard a design before anyone spent months forming it into a magnet.

In its fixture, controlled-pressure helium entered one end of the conduit and left the other. The test required dense single-phase flow. Inlet and outlet temperatures, pressure drop, and segmented voltage taps described parts of the sample's state. They did not reveal every internal temperature. Transverse background and pulsed-field coils supplied the conditions chosen to represent the proposed modulation.

Sarah read the procedure. "No geometric experiment."

"We could put an optical path through it," Ian said.

"No. Because if something changes, you'll want to keep the cable. This test is designed to damage it."

Aris tapped the specimen designation, not the protection settings. Ian closed the optical layout. Fourteen remained retired; this article existed to establish what the replacement could withstand.

Test Fifteen raised current below the full target and characterized baseline loss. The inlet stayed stable, the outlet warmed slightly, pressure drop agreed with the model. Transverse modulation increased the loss without a local voltage anomaly.

"Nothing happened," Ian said.

"Exactly."

Sixteen increased modulation frequency. Seventeen increased amplitude. Eighteen changed helium mass flow. Nineteen reduced flow until the thermal margin narrowed.

A small voltage signature consistent with current sharing appeared. When the pulse ended, the resistive component fell below detection. No quench developed. They repeated the test, then repeated it again. Onset occupied a narrow range, not one fixed current.

Aris highlighted flow, field, temperature, and pulse history.

"Current sharing isn't a switch. It's a surface."

"In state space."

"Your language. Use it."

Ian wrote:

$$
M_{\mathrm{cs}} = I_c(B,T,\varepsilon) - I_{\mathrm{transport}}
$$

A positive value represented remaining current margin under the chosen critical-current criterion. Capacity and transport current had to describe the same electrical scale; the cable total could conceal an overloaded strand. Aris wrote beneath it:

local

history-dependent

Sarah added:

observable with delay

"This is becoming graffiti."

"It's becoming a machine."

The next problem was recovery. At modest excursions the sample recovered after the pulse. At deeper excursions it did not. Aris kept both sets of records, including the runs that made the candidate look worse. Ian wanted to stop once the easier transitions repeated.

"I have the easy side," Aris said. "I need the cliff."

"You don't design at the cliff. You design away from it."

"How far?"

Ian moved his proposed operating line away from the last data point. He could not yet say how far was enough.

Test Twenty-Three entered a short resistive state. Local voltage rose; outlet temperature followed. The automatic system ended the pulse, and transport current was reduced. The voltage persisted before it peaked and fell. This time cooling and reduced current allowed recovery without a destructive quench.

"Protection alone didn't save it," Sarah said.

"Cooling plus reduced current," Aris said.

The command had changed the conditions. It had not removed the heat by itself.

"So CICC solves it."

"This four-meter sample recovered."

"At representative current density and field."

"One current density. One field orientation. One spectrum."

Ian looked again at the conditions attached to the trace. He had begun writing the next winding requirement in the margin. Now he moved it to another page, leaving the sample's field orientation and pulse spectrum with the result.

"Congratulations," Aris said. "You're learning to hate evidence."

They compared three cable variants, changing twist pitch and examining coupling loss alongside redistribution. The lowest measured coupling loss did not give the best recovery. The likely compromise was the middle variant, not because the middle was a principle but because the other measurements mattered too.

Current had to travel through the superconducting paths, redistribute when they lost margin, and reach the stabilizer without outrunning cooling and protection. Ian kept the loss plot beside the recovery plot. One no longer ranked the samples for him.

Sarah changed the controller in parallel. It already had authority to abort. Now the hardware envelope would shape an otherwise permitted pulse before an abort became necessary.

"Protection shouldn't alter normal operation."

"Not unless the state approaches the envelope."

"Then my requested geometry isn't what gets executed."

"The request never described the whole hardware state."

"And recording the state makes it repeatable?"

"It lets us test repeatability under comparable conditions. It doesn't make two different waveforms identical."

Her diagram had three layers.

SUPERVISORY REQUEST

LOCAL PHASE CONTROL

LOCAL PROTECTION ENVELOPE

The supervisor requested a state. Local phase control generated a permitted actuator pattern. The protection envelope could reduce or terminate it using the available hardware measurements. Ian followed the new connection into the phase controller. The veto was no longer only the end of his experiment; it could change the result while the experiment continued.

Sampling remained fifty kilohertz: twenty microseconds between samples. Ian proposed one hundred kilohertz.

"Faster sampling doesn't make every sensor faster," Sarah said.

"The electrical channels?"

"Some. Not the whole chain. Acquisition, filtering, cross-channel validation, decision, actuator path. The sample interval is not our only latency."

"Less filtering. More parallel work."

"Noise trips matter. We're already parallel. A faster FPGA isn't the missing part."

"What is?"

"The part where reality takes time."

She separated fast electrical channels from slower thermal and mechanical measurements. Low-inductance auxiliary windings and RF/optical phase actuators could change the fast pattern. The energy-rich CICC bias winding required a different response.

"Eighteen microseconds nominal, sampled input to drive command," she said. "Add almost twenty waiting for the next sample: about thirty-eight for those two stages. Not from hidden heating to a completed field response. Anything outside that measured path remains outside the number."

"The main field isn't a microsecond actuator."

"Exactly."

The new drawing retained protected current commutation and controlled bias decay. A zero command would not dispose of the stored energy. Ian stopped trying to put the main winding inside the fast path's timing box.

By Test Twenty-Eight, electrical and cryogenic measurements supported an operating-margin estimator. It was not the true local critical-current margin; part of that state remained unobserved. Sarah labeled the estimate:

$$
\widehat{M}(t) = F(I,B,V_{\mathrm{section}},T_{\mathrm{in}},T_{\mathrm{out}},\Delta P,\varepsilon,\mathrm{history})
$$

"Too many empirical terms. Hard to extrapolate."

"Then we limit where we use it."

Three zones governed requests within the qualified test envelope.

GREEN — full requested modulation permitted

AMBER — modulation envelope reduced

RED — auxiliary abort / main protection transition

Amber was a control condition, not a claim that current sharing had already begun. Its reduction depended on estimated state. Ian opened the trial record and made space for the request, the executed waveform, and the conditions that separated them.

A reduced pulse would not pass the original request by acquiring a new label. It would remain a different execution to analyze.

He had made room for failure in the log. This required room for a result he had not requested but could still use. He widened the columns until both waveforms fitted without one obscuring the other.

The first full-length prototype came after Test Thirty. It was a CICC bias winding for the Denver optical geometry, within the existing power and cryogenic infrastructure. More plumbing, joints, and instrumentation than the old coil. Aris called it Mark II. Ian called it temporary. Sarah used the asset number.

The first energization took three hours. Ian complained once. Helium flow and pressure had to stabilize before current rose through conservative plateaus. At each plateau they compared measured strain with the structural model.

The winding moved outward under Lorentz loading. Expected in direction; different enough in shape to disturb the target field.

"Position error," Ian said.

"Elastic deformation."

"Same consequence."

"Different cause."

Ian calculated the auxiliary correction. It consumed eight percent of the auxiliary phase budget before the intended modulation began.

"Metal," Aris said.

Ian left the consumed capacity visible. The strain channels had cost him no phase budget while they were merely instrumentation. Now their measurements occupied a part of the waveform he had intended for the experiment. A correction on the screen still required real actuator range. The solver now used measured winding deformation before generating the field request; it did not pretend the structure had returned to the drawing.

"At Geneva, the equation told the machine what to do."

"The machine told us what it could do then too," Sarah said.

"Less explicitly."

"We had less time."

Denver had given him time to read the gauges before committing the next pulse. He kept them in the input set.

Test Thirty-Three applied the first full phase-control pulse through Mark II. The optical line registered a propagation advance of one hundred and thirty-six picoseconds. No current-sharing signature was resolved. Outlet helium temperature rose and returned; the voltage and structural channels showed no anomaly.

"Again," Ian said.

Thirty-Four reproduced the response. Thirty-Five changed pulse orientation: the optical sign reversed, while the thermal response remained nearly symmetric.

Thirty-Six increased duty cycle. Before the final pulse the margin estimate entered amber, and the controller reduced modulation amplitude by six percent of the request.

"You clipped the field."

"The machine clipped the field."

"The commanded geometry wasn't executed."

"Then analyze the executed geometry."

The optical shift was smaller, in the direction the reduced execution led him to expect. Ian kept both waveforms in view. Comparison against the executed state still needed its uncertainties; it could not turn a clipped request into an exact prediction success. Nor could a better Mark II result repair Fourteen's missed frozen range.

Sarah waited while he separated the comparisons. She did not smile.

He could obtain a cleaner-looking sequence by showing only the requests. The six-percent reduction would disappear, along with the reason the last point had moved. He exported the executed trace with the optical data.

Thirty-Seven deliberately forced amber by reducing helium flow within the tested envelope. The same request produced a smaller modulation and optical response. Restoring flow restored the full response. No quench developed; no current-sharing signature was detected.

The controller had kept the experiment running under a changed cooling condition.

"Closed-loop hardware constraint," Ian said.

"Your equation finally knows the cable exists," Aris said.

Thirty-Eight went closer to the boundary. A section voltage developed a small resistive signature consistent with current sharing. The controller reduced auxiliary modulation; local voltage fell. The transient resolved within milliseconds, without a full abort or main dump.

"Active recovery," Ian said. "Triggered by controller reduction."

"Supported by controller reduction," Sarah said.

The records supported a recovery involving reduced loss, current redistribution, and heat removal. They had not watched every strand regain margin. Ian put the electrical and cryogenic traces beside the executed pulse. The change of command belonged in the explanation, but not alone.

Vance attended Test Forty.

"Cycles?"

"Two hundred equivalent modulation cycles at the current test level," Aris said.

"Damage?"

"None detected."

"Current-sharing excursions?"

"Three intentional. Also two incidental minor entries into amber. No destructive quench."

"Cryogenic margin?"

"Characterized over the tested conditions. Not every internal state measured."

"Manufacturing repeatability?"

"One full prototype."

Vance moved to Sarah without writing yes against it.

"Safe-state transitions passed the specified tests for one sensor dropout, one failed voltage channel, and one simulated actuator fault," she said.

"Fast path?"

"Eighteen microseconds nominal from sampled input to command. About thirty-eight with adverse sample timing. Not a worst-case bound from physical onset. Main-bias decay is separate."

Then Ian.

"The optical response follows changes in executed configuration across the tests. Current or dissipation alone hasn't explained the full pattern. The interpretation remains open."

The report retained its restrictions: one prototype, a limited operating range, no external replication result in this review. These tests advanced parts of the six-month gate. They did not close all of it.

Vance pointed to the spool, the conductor, the controller.

"You've made light early enough. You've made metal survive. You've made the machine say no. What is the next thing the geometry has to move?"

Ian knew what he wanted to ask. Aris already had the fixture in procurement. Neither fact was a measurement.

The object arrived two days later: a cylinder of high-purity tungsten, nominally two thousand kilograms. Dense, mechanically stable, with a weak paramagnetic response that still had to be measured. Aris had rejected lead as too soft and depleted uranium with a brief explanation.

"Because I enjoy sleeping."

The cylinder rested in a steel transport cradle beneath the crane. Ian walked around it. No polish. No symbolic shape. Just mass.

"Do not call it antigravity," Sarah said.

"I wasn't."

Aris brought a magnetic survey probe. "Before either of you gets philosophical, we characterize the block."

"The certificate says two thousand kilograms."

"Nominal."

Load-cell calibration, density distribution, magnetic susceptibility, temperature, center of mass. Ian read the list before offering an objection. The cylinder had arrived as one number on a certificate. Around it, Aris was already finding surfaces, load paths, temperatures, and places where an ordinary force could make them wrong.

"Three days measuring a block."

"Four if it annoys me."

That evening he returned to the conductor laboratory. The failed Fourteen section remained in its evidence tray beside a CICC sample. Neither object was operating. In the bay, Mark II had survived tests by accommodating motion, redistribution, cooling, and reductions he had not requested.

Ian opened his notebook.

CURRENT-SHARING BOUNDARY

He wrote:

The operating boundary is not simply where superconductivity ends.

It is where the machine must begin responding before local loss becomes self-amplifying.

Below it:

Protection does not create operating margin.

Cooling does not replace control.

Control does not replace conductor stability.

Field geometry cannot be specified independently of any of them.

He added:

The executed solution is the intersection of what the equation requests and what the hardware can survive.

He read it twice, then wrote estimated limits beneath it. The sentence was useful shorthand. The amber trace showed how much could depend on what they knew late.

Outside, technicians positioned the nominal two-ton cylinder beneath the test frame. Ian closed the notebook and went to see how they would support it.

The next question was heavier.

Literally.

First, they would measure what it took to hold the cylinder still.
