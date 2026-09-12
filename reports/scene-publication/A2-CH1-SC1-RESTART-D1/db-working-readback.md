Denver appeared beneath Ian as a problem in scale.

Runways cut into open land. Warehouses and freight yards extended beneath the descending wing; beyond the highway interchanges, the Rockies rose abruptly from the plain. He watched until the aircraft turned and the mountains disappeared behind the fuselage.

His notebook lay open on the tray table.

DENVER TEST OBJECTIVE

Reproduce measurable local geometric response outside collider infrastructure.

Demonstrate controlled cancellation.

Find the hardware failure envelope before scale-up.

He had shortened the requirements during the flight. Beneath them he added:

Do not confuse capital with validation.

He closed the notebook before touchdown.

No one met him at passenger arrivals. A message gave a pickup point at Jeppesen and a vehicle registration. The driver of the black electric utility vehicle checked his passport against a tablet, took his single bag, and said nothing more. Ian preferred that.

They headed south, then west toward an industrial corridor. He had imagined Vance in a tower overlooking Denver. Instead they passed distribution centers, aircraft maintenance facilities, battery storage, and machine shops. After twenty minutes they turned through a guarded gate.

ATLAS SYSTEMS CAMPUS — EAST RANGE

Ian knew Atlas through the companies that depended on it: launch providers using its propellant contracts, battery manufacturers buying its metals, communications firms leasing ground infrastructure. Its energy interests secured priority power access. Governments hired its disaster logistics; competitors rented its warehouses.

Vance did not always own the thing.

He owned the interval between needing it and getting it.

There was no central tower. Service roads wide enough for heavy transporters connected fabrication, cryogenics, power electronics, and environmental testing. A rail spur entered a high bay. Ian counted the transformers behind a substation's blast walls.

"Redundant feeds," the driver said.

"Grid plus?"

"Battery and turbine."

"Island capable?"

"Parts of the campus."

"For how long?"

The driver smiled. "I just drive."

Sarah waited inside Building Six with safety glasses on her head and two coffees.

"You knew when I'd arrive."

"I knew when your flight landed. I also know how roads work."

He took the cup. Through the next gate he could see a display of laboratory safety states.

"You've been busy."

"They started before I got here. You're going to hate it."

"Why?"

"It works."

The gate accepted her badge, paused over his temporary credential, then admitted him. He stopped long enough for Sarah to look back. Visitor access: neither reinstatement nor experimental authority. He had come for equipment he could not assemble alone, and the first machine had made him wait for someone else's permission.

"You gave them my passport details?"

"Corporate security needed them for visitor clearance."

"You could have told me."

"You would have asked eighteen questions."

"I have eighteen now."

"Save them."

A glazed corridor overlooked the fabrication floor. Below, a superconducting coil the size of a small room rested on a rotating fixture. Another had been cut open, exposing copper, insulation, reinforcement, and cooling passages. Ian stopped with his coffee halfway to his mouth.

"What is that?"

"Failure. Ask Aris."

Only Aris Thorne's boots were visible beneath an open magnet assembly. Sarah stopped at the safety line and called twice.

"If you brought him in without glasses, I'm going to complain."

Ian took a pair from the visitor rack.

"He has glasses."

"Then I'm still going to complain. I haven't decided why yet."

Aris rolled out and stood. Mid-fifties, Ian guessed; gray in his beard, a black stain on one sleeve, no laboratory coat. They shook hands. Aris said he had read Ian's paper.

"I didn't understand half of it. The half I understood was expensive."

He led them to the opened coil. It had failed during a pulsed-field test eighteen months earlier. Local heating had darkened one region; insulation was damaged beside a support removed to expose the strained conductor.

"Worked exactly as calculated," Aris said.

"Then why is it cut apart?"

"Because 'as calculated' lasted seven shots."

Ian leaned closer without touching it.

"Transverse loading?"

"And accumulated strain degradation."

"Nb3Sn?"

"Beautiful material. High field. Miserable personality."

"Niobium-tin doesn't have a personality."

"Then you've never paid for enough of it. After reaction, don't treat it like copper. Bending, clamping, cycling—your support design can cost you critical current."

"At what strain?"

"Which conductor, heat treatment, loading history, field, temperature?"

"A useful range."

"I want the actual conductor."

Ian bent to see where the support had been removed. Aris moved aside. From above, the damage had looked like a place to mark on a diagram. Close to it, Ian could follow layers that had been wound, treated, fitted, and tested before anyone knew which surface they would need to expose.

They moved between failed assemblies. Copper stabilization had bought time and still lost to local heating. Electrical protection had worked while repeated loading damaged a winding's support. A manifold stable under static tests had oscillated under flow. A joint's micro-ohms became unacceptable heat at operating current.

Ian knew the mechanisms. At Coats he had dealt with failures one at a time, usually his own. Here the next example was already waiting before he had finished examining the last.

"You keep all this?"

"Successful hardware lies."

Ian looked at him.

Aris pointed across the bay. "That coil tells you it worked. This one tells you why it almost did."

In a smaller laboratory, a mock-up of Ian's Coats coil occupied a steel table. The geometry came from files Sarah had sent. The conductor was larger, the winding support different, and temperature sensors surrounded it.

"You changed the coil."

"Yes."

"Without my latest field model."

"Your latest model doesn't make fiberglass stronger."

Ian walked around the table. "That clamp is too stiff. Radial constraint changes alignment under field."

"How much?"

"I need to calculate."

"Good. Now we're talking."

Ian set down his cup and opened the notebook. Aris waited instead of answering for him. The silence was different from a question at a review panel. The clamp was between them. Ian could object to it precisely enough that Aris could make another one, or keep explaining why the latest model had not arrived.

"It's a failure rig," Sarah said. "Not a validated implementation of your geometry. We can bracket loads before we build the science article."

"Not every coupling term."

"Then mark what the rig doesn't cover," Aris said. "And what we can test without it."

Ian drew the clamp beside his proposed winding. He had come prepared to defend the geometry, not to give someone a load case. Aris pulled the sample toward the light so he could see the support.

The next room contained controls: three racks, local timing, optical references, and power-electronics interfaces. No central workstation.

"Distributed FPGA," Ian said.

"Local," Sarah corrected. "Fast protection and phase actuation belong here. The supervisory system requests states. It doesn't close the fastest loop."

"Latency?"

"Under twenty microseconds on the bench, from a sampled input to the drive command. Current prototype samples at fifty kilohertz."

"Twenty microseconds between samples. An event just after one can wait almost another twenty."

"Yes."

"So nearly forty to the command, including the sampling wait but before anything outside that measured path."

"And command isn't field response. The current has to change in real hardware. We'll measure that separately."

Aris looked at him. "My part."

Sarah pointed to the protection interface. "If central software dies, the local protection can still issue its defined action. That doesn't promise every load survives."

"You rebuilt Sector Four."

"I rebuilt the part of Sector Four that saved us."

He followed the connections. It was not the collider, but he recognized where authority had stopped being permission from another room. Sarah was not showing him how to command the whole facility. She was showing him what would remain able to act when that command failed. He left his notebook open at the interface rather than at the field equation.

At the far end, Marcus Vance was listening to a phone. In shirtsleeves, gray at the temples, he looked less distinctive than in interviews. Ian's attention moved to the wall behind him.

No share prices. Components: conductor billet, copper strand, niobium, tin, stainless jacket, helium compressor, cryogenic valve, high-current bus, power semiconductor, precision oscillator, radiation-hardened FPGA, vacuum vessel.

The columns read:

CURRENT SUPPLIER

ALTERNATE

MONTHLY CAPACITY

QUALIFICATION TIME

TOOLING LEAD

SINGLE-POINT FAILURE

Among the entries:

26 MONTHS

41 MONTHS

NO SECOND SOURCE

EXPORT LICENSE

FURNACE CAPACITY FULL

Vance listened to the end of an answer, asked one more question, and ended the call. They exchanged names. Ian had been preparing to explain why the rupture model remained conditional. The man looked at him, then at a row on the wall, as though the unanswered question there had survived the interruption.

"How long to make the conductor?"

"We haven't finalized the architecture."

"Current best estimate."

"That depends on the field requirement."

"Use the conservative requirement."

"I don't use ballparks for unvalidated hardware."

Vance turned to Aris.

"Existing route? Years, if you want enough."

"How many?"

"Define enough."

"Now I have two of you."

Ian looked back at the wall. "We don't know whether a planetary system is justified."

"I'm asking for the first item whose lead time is longer than we can afford to take discovering we need it."

"We haven't measured an intercept date. The branch may not be moving toward Earth. The distance interpretation could be wrong."

"I read the report. I didn't bring you here because I think you've dated the end of the world. Some things take seven years to build even when everyone agrees they should exist."

Vance indicated qualified Nb3Sn strand capacity: repeatable kilometer lengths, the performance range Aris wanted. Ian asked how many vendors could supply it.

"Not enough," Aris said.

A large cryogenic compressor had an eighteen-to-twenty-four-month delivery estimate; a custom system would take longer. Power-converter qualification depended on architecture.

"Everything does," Ian said. "Freeze it early and we buy the wrong design."

"Yes. So we don't freeze it. We reserve the things that take longest to create."

"Capacity."

"Capacity. Not a finished machine."

Ian understood the distinction. He had not expected someone to spend money on it while the geometry remained open.

"And if we choose a conductor those facilities can't make?"

"Then some capacity is useless to us. I need the alternatives before I buy it."

Vance had not solved the uncertainty. He had given it a purchasing consequence. Ian looked again at the ALTERNATE column. Several blanks would have to stay blank until he and Aris could agree on what they were asking for.

In a conference room overlooking fabrication, four printed pages lay on an otherwise bare table. Vance gave him the first.

MONTH 0 — physics architecture open

MONTH 6 — conductor down-select

MONTH 12 — full-scale local prototype

MONTH 24 — pilot manufacturing line

MONTH 36 — multi-site production readiness

Beyond that were question marks.

"You made this before meeting me."

"Sarah sent the preliminary requirements. Aris?"

"Month twelve should be eighteen."

Vance crossed out twelve and wrote eighteen.

Ian watched the pen. "You just added six months."

"If twelve months is fiction, twelve months buys us nothing. Optimism is not acceleration."

"Then twenty-four and thirty-six need checking too," Ian said.

"Against the dependencies. Not by erasing the objection."

Vance left the later dates as proposed milestones, not promises. Ian had expected a contest over the first correction. Instead he had been given the revised sheet. He pulled it closer and marked the tests that would have to precede a down-select.

Aris stayed by the window while he wrote. Vance did not fill the silence with a revised completion date. The twelve was still readable beneath the stroke. Ian had seen deadlines survive an objection by moving it into a footnote. Here the objection had changed the page they were all using.

The second page listed production: conductor tonnage, furnace slots, copper extrusion, cable jacketing, helium assembly, converter test stands, metrology, specialty welders, cryogenic technicians.

"Which estimates are wrong?"

"I don't know," Ian said.

"Conductor's low by at least three if his field envelope survives," Aris said.

"It won't survive. The architecture changes."

"Less field?"

"Field used differently."

"Then I keep the estimate until your maybe becomes copper."

Ian kept his pen off the quantity. A different field solution would have to change more than the word conservative above it.

The third sheet was headed:

FAILURE SEQUENCE

PHYSICS FAILS

CONTROL FAILS

POWER FAILS

CRYOGENICS FAIL

CONDUCTOR FAILS

STRUCTURE FAILS

SUPPLY FAILS

MANUFACTURING FAILS

REGULATORY FAILS

CAPITAL FAILS

"Physics first. Capital last."

"If physics fails, the rest buys no such machine. Money is usually easier than qualified capacity."

"You say that because you have money."

"Yes. Money can buy a factory. It cannot buy five years yesterday."

Ian looked again at the furnace slots. Vance could alter a purchasing priority. The process still had to happen.

The fourth page contained one question.

WHAT MUST BE TRUE IN SIX MONTHS THAT IS NOT TRUE TODAY?

"The effect reproduced outside collider infrastructure," Ian said. "Masked test conditions and a repeatable result."

"Without destroying the hardware," Aris added.

"That isn't a physics requirement."

"That's why I'm here."

"Local control with a measured safe failure envelope," Sarah said.

Vance wrote them down.

"Artifact discrimination," Ian added. "Thermal, magnetic, mechanical, optical, timing. Channels that let us distinguish those contributions rather than rename an unexplained residual."

Vance wrote:

INDEPENDENT ARTIFACT TESTS

"You don't ask whether the rupture model is right," Ian said.

"Can you settle it in six months?"

"No."

"Then it isn't the six-month question."

Ian read the proposed gate again. Nothing on it promised to make his account of Geneva correct. A positive result would still require interpretation; a negative one could end this version of the program. He had brought the unresolved causal diagram to Denver. For the first time that day he took it out of his bag and put it beside the four sheets.

Aris returned to the glass. Technicians were removing another section of insulation below them.

"Your rise time makes Sarah unhappy. Your amplitude makes me unhappy."

"Not design criteria."

"My unhappy has units of megapascals. Raise current and field, magnetic pressure grows roughly with B squared. The load reaches the conductor through a real support. Strain and AC loss take away margin."

"Larger conductor."

"More mass."

"Better cooling."

"More plumbing."

"Lower temperature."

"More refrigeration."

"Segmented winding. Distributed drive."

"More joints and more things that can fail."

Ian looked at the opened coil. "Every solution creates another problem."

"Now you understand engineering."

"He absolutely does not," Sarah said.

Vance asked what would kill the experiment fastest.

"Control latency with unmodeled field growth," Sarah said.

"Heat," Aris said.

Ian considered the mock-up. "Wrong boundary conditions."

Vance nodded. "Different answers. I don't need consensus from people solving different problems."

He assigned each of them a task. Ian: what geometry must do. Sarah: what the machine could be permitted to attempt. Aris: what matter would tolerate.

"And I make sure you don't discover in two years that the only qualified supplier has a forty-month queue."

"So you own procurement."

"No." Vance looked toward the supply wall. "I own waiting."

In the high bay, a test area occupied a rectangle of floor. Nearly thirty meters of optical bench line, environmental enclosures, shielded cable trays, and a cryogenic interface platform. Much of it was unfinished.

"Where's the experiment?"

"Not built," Sarah said. "This is the room it will fail in. Floor vibration and magnetic background mapped. Thermal gradients mapped. Pressure and humidity logged. Local timing installed. Optical baseline still going in."

"Before the design."

"Things that remain useful across designs."

Ian walked its length. Each unfinished connection meant work somebody had begun from an incomplete description of his needs. He wanted to correct it. First he would have to ask which parts were provisional.

At the cryogenic platform, two technicians worked while the visitors passed. Neither looked up for an explanation of the sky. Ian stepped around a cable tray and waited for them to clear a narrow gap. The room had a sequence of work already under way. His arrival had not made every task his to interrupt.

Aris indicated an enclosure against the wall. "One-kilometer spool goes there. SMF-28."

"Why that length?"

"A measurable differential delay in an environment we can control and repeat," Sarah said.

"One way? About 4.9 microseconds."

"Approximately. We'll establish the installed baseline."

"Reference path?"

"Separate path. Shared equipment and environmental coupling stay in the error budget."

"Mechanical isolation?"

"If you find sixty picoseconds," Aris said, "I'll spend days trying to make it thermal before you call it geometry."

"Sarah sent the envelope?"

"The proposed range," she said. "For designing the metrology, not a measured effect. Would you rather order it after the model is final?"

He looked along the bench again. A theory did not need to be settled for the next instrument to take time.

A technician wheeled a shipping case into the bay. Aris read the label.

"Early."

"Four hours against the last delivery estimate," Vance said.

"How?"

"Changed aircraft."

"Cost?"

"Less than four hours."

Aris laughed. It was optical phase hardware from California. Ian asked whether Vance had rerouted a flight.

"No. I bought priority on cargo already moving. Four hours here gives Aris a night shift before the enclosure closes tomorrow."

Aris watched the case pass the bench. "That matters."

"Delay compounds."

Marcus Vance did not move faster than everyone else.

He moved the queue.

They finished in a room overlooking both work areas. Sunlight had moved west, making the mountain ridges sharp beyond the glass. Vance joined Ian at the window.

"Beautiful."

"The logistics?"

"The mountains. I'm allowed one non-industrial preference."

After a moment he asked whether Ian thought the front existed.

"I don't know."

Vance nodded. Ian waited for him to ask again.

"That's enough for you?"

"For what?"

"Funding this."

"No. What matters is a potentially extreme consequence, verification taking months, and manufacturing taking years."

"Probability unknown. You can't calculate expected loss."

"Not from what you've given me. We still have to decide what to learn before the queues get longer."

"And if the premise is wrong?"

"Then some of what we reserve is wasted. That belongs in the decision too."

He pointed out the furnace booked for thirty-four months, the compressor line sold out for twenty, the copper mill with two larger customers ahead of Atlas.

"Uncertainty does not stop queues."

The bookings did not tell Ian whether a front existed. They told him when equipment might become unavailable even to someone who could pay. He held the two thoughts apart while Vance answered another call.

Aris entered carrying a cut section of conductor. He placed it on the table. Ian lifted it, surprised by the weight.

"CICC?"

"Cable-in-conduit. Candidate architecture."

The cut end exposed superconducting and copper strands inside a steel jacket, with space for coolant through the bundle. Ian turned it to inspect the passage. The design made room for helium; no helium was flowing through the object in his hands.

"Forced-flow helium."

"When it's a circuit. This is a sample."

"Strand layout? Critical current?"

"Not frozen."

"Then why give it to me?"

"You keep saying field. I want you to start saying conductor."

"The field is the objective."

"The conductor is what fails."

Aris offered his hand for the sample. Ian held it a moment longer, examining the jacket. There would be dimensions, material batches, and joints behind the geometry he had sketched. He put it down between them rather than return it.

Sarah came in behind him. "And the controller decides whether it gets the chance."

Vance put away his phone. "And the factory decides whether there's another one when it does."

Four languages. One machine that did not yet exist.

Ian set the sample beside his notebook. It covered the corner of the winding sketch. He moved the paper rather than the metal.

Vance opened the door. "Tomorrow at eight. Your apocalypse."

"It isn't—"

"I know. Tell me what's observed, what's inferred, how wrong you might be, and what waiting six months costs."

"Some of that is unknown."

"Then put 'unknown' where unknown belongs."

He turned to Aris. "You tell me what breaks."

"Everything."

"Rank it. Sarah, tell everyone how fast it has to react."

"And you?" Ian asked.

"I decide what we buy before you're sure you need it."

Vance left. Below, more of the damaged winding had been exposed under white work lights. Ian had kept failed analyses; Aris kept machines that had required people, furnaces, and months before they could fail. Each proposed replacement would consume those things again.

Aris said, "Don't fall in love with your first machine."

"I haven't designed it."

Aris tapped the notebook. "In there. The first machine is always beautiful because nothing has had time to damage it. Reality improves the design."

"Violently," Sarah said.

"Usually."

Ian looked toward the optical enclosure, the local racks, the unfinished cryogenic platform. At Geneva he had used infrastructure already in place. At Coats he had built around what he could obtain. Here he would have to state what each part needed from the others before anyone could promise to make it.

He wrote:

NEW CONSTRAINT

The geometry does not get to ignore the machine that produces it.

Aris read over his shoulder. "Better."

"Don't read my notebook."

"Then stop leaving it open."

Sarah watched him go. "You're going to work well together."

Ian did not answer. He turned back to the clamp sketch and wrote dimensions to check beside the load he could not yet specify. The blank now belonged to a question Aris was waiting for him to answer.

The sample held the page flat.
